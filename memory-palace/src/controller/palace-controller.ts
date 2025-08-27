/*
 * Memory Palace Controller
 * Manages the knowledge graph and coordinates between Joplin and RAG
 */

import { RAGConnector, Embedding, KnowledgeCluster } from '../bridge/rag-connector';

interface NoteNode {
    id: string;
    title: string;
    embedding: number[];
    connections: Map<string, number>; // noteId -> similarity score
    cluster?: string;
    created: number;
    updated: number;
}

export class MemoryPalaceController {
    private ragConnector: RAGConnector;
    private notes: Map<string, NoteNode> = new Map();
    private clusters: Map<string, KnowledgeCluster> = new Map();
    private similarityThreshold: number = 0.7;
    
    constructor(ragConnector: RAGConnector) {
        this.ragConnector = ragConnector;
    }
    
    /**
     * Add or update a note in the knowledge graph
     */
    addNote(id: string, title: string, embedding: number[]): NoteNode {
        const existing = this.notes.get(id);
        
        const node: NoteNode = {
            id,
            title,
            embedding,
            connections: existing?.connections || new Map(),
            cluster: existing?.cluster,
            created: existing?.created || Date.now(),
            updated: Date.now()
        };
        
        this.notes.set(id, node);
        
        // Update connections with existing notes
        this.updateConnections(node);
        
        return node;
    }
    
    /**
     * Update similarity connections for a note
     */
    private updateConnections(node: NoteNode) {
        this.notes.forEach((otherNode, otherId) => {
            if (otherId === node.id) return;
            
            const similarity = this.calculateSimilarity(node.embedding, otherNode.embedding);
            
            if (similarity >= this.similarityThreshold) {
                node.connections.set(otherId, similarity);
                otherNode.connections.set(node.id, similarity);
            }
        });
    }
    
    /**
     * Calculate cosine similarity between embeddings
     */
    private calculateSimilarity(embedding1: number[], embedding2: number[]): number {
        if (embedding1.length !== embedding2.length) return 0;
        
        let dotProduct = 0;
        let norm1 = 0;
        let norm2 = 0;
        
        for (let i = 0; i < embedding1.length; i++) {
            dotProduct += embedding1[i] * embedding2[i];
            norm1 += embedding1[i] * embedding1[i];
            norm2 += embedding2[i] * embedding2[i];
        }
        
        norm1 = Math.sqrt(norm1);
        norm2 = Math.sqrt(norm2);
        
        if (norm1 === 0 || norm2 === 0) return 0;
        
        return dotProduct / (norm1 * norm2);
    }
    
    /**
     * Detect semantic clusters in the knowledge graph
     */
    async detectClusters(): Promise<KnowledgeCluster[]> {
        try {
            // Use RAG's clustering service
            const clusters = await this.ragConnector.detectClusters(3);
            
            // Update local cluster assignments
            clusters.forEach(cluster => {
                this.clusters.set(cluster.id, cluster);
                
                // Assign cluster to notes
                cluster.notes.forEach(noteId => {
                    const note = this.notes.get(noteId);
                    if (note) {
                        note.cluster = cluster.id;
                    }
                });
            });
            
            return clusters;
        } catch (error) {
            console.error('Cluster detection failed:', error);
            
            // Fallback to local clustering
            return this.detectClustersLocally();
        }
    }
    
    /**
     * Local fallback clustering using simple distance-based approach
     */
    private detectClustersLocally(): KnowledgeCluster[] {
        const clusters: KnowledgeCluster[] = [];
        const visited = new Set<string>();
        let clusterId = 0;
        
        this.notes.forEach((node, nodeId) => {
            if (visited.has(nodeId)) return;
            
            // Start new cluster
            const clusterNotes: string[] = [nodeId];
            visited.add(nodeId);
            
            // Find connected notes
            const queue = [nodeId];
            while (queue.length > 0) {
                const currentId = queue.shift()!;
                const current = this.notes.get(currentId)!;
                
                current.connections.forEach((score, connectedId) => {
                    if (!visited.has(connectedId) && score >= 0.8) {
                        visited.add(connectedId);
                        clusterNotes.push(connectedId);
                        queue.push(connectedId);
                    }
                });
            }
            
            // Create cluster if size threshold met
            if (clusterNotes.length >= 3) {
                const cluster: KnowledgeCluster = {
                    id: `cluster_${clusterId++}`,
                    name: this.generateClusterName(clusterNotes),
                    centroid: this.calculateCentroid(clusterNotes),
                    notes: clusterNotes,
                    theme: this.detectTheme(clusterNotes),
                    coherence_score: this.calculateCoherence(clusterNotes)
                };
                
                clusters.push(cluster);
                this.clusters.set(cluster.id, cluster);
                
                // Update note cluster assignments
                clusterNotes.forEach(noteId => {
                    const note = this.notes.get(noteId);
                    if (note) {
                        note.cluster = cluster.id;
                    }
                });
            }
        });
        
        return clusters;
    }
    
    /**
     * Generate cluster name from note titles
     */
    private generateClusterName(noteIds: string[]): string {
        const titles = noteIds.map(id => this.notes.get(id)?.title || '');
        
        // Find common words
        const wordFreq = new Map<string, number>();
        titles.forEach(title => {
            title.toLowerCase().split(/\s+/).forEach(word => {
                if (word.length > 3) {
                    wordFreq.set(word, (wordFreq.get(word) || 0) + 1);
                }
            });
        });
        
        // Get most common word
        let maxFreq = 0;
        let commonWord = 'Cluster';
        wordFreq.forEach((freq, word) => {
            if (freq > maxFreq) {
                maxFreq = freq;
                commonWord = word;
            }
        });
        
        return commonWord.charAt(0).toUpperCase() + commonWord.slice(1) + ' Cluster';
    }
    
    /**
     * Calculate centroid of cluster embeddings
     */
    private calculateCentroid(noteIds: string[]): number[] {
        const embeddings = noteIds
            .map(id => this.notes.get(id)?.embedding)
            .filter(e => e !== undefined) as number[][];
        
        if (embeddings.length === 0) return [];
        
        const dimensions = embeddings[0].length;
        const centroid = new Array(dimensions).fill(0);
        
        embeddings.forEach(embedding => {
            for (let i = 0; i < dimensions; i++) {
                centroid[i] += embedding[i];
            }
        });
        
        for (let i = 0; i < dimensions; i++) {
            centroid[i] /= embeddings.length;
        }
        
        return centroid;
    }
    
    /**
     * Detect theme from note titles and content
     */
    private detectTheme(noteIds: string[]): string {
        // Simple theme detection based on titles
        const titles = noteIds.map(id => this.notes.get(id)?.title || '').join(' ');
        
        // Look for common patterns
        if (titles.match(/project|task|work/i)) return 'Project Management';
        if (titles.match(/idea|thought|concept/i)) return 'Ideas & Concepts';
        if (titles.match(/meeting|notes|discussion/i)) return 'Meeting Notes';
        if (titles.match(/research|study|paper/i)) return 'Research';
        if (titles.match(/personal|diary|journal/i)) return 'Personal';
        
        return 'General Knowledge';
    }
    
    /**
     * Calculate cluster coherence score
     */
    private calculateCoherence(noteIds: string[]): number {
        if (noteIds.length < 2) return 1;
        
        let totalSimilarity = 0;
        let comparisons = 0;
        
        for (let i = 0; i < noteIds.length; i++) {
            for (let j = i + 1; j < noteIds.length; j++) {
                const note1 = this.notes.get(noteIds[i]);
                const note2 = this.notes.get(noteIds[j]);
                
                if (note1 && note2) {
                    totalSimilarity += this.calculateSimilarity(
                        note1.embedding,
                        note2.embedding
                    );
                    comparisons++;
                }
            }
        }
        
        return comparisons > 0 ? totalSimilarity / comparisons : 0;
    }
    
    /**
     * Get all notes for visualization
     */
    async getAllNotes(): Promise<Array<{
        id: string;
        title: string;
        position: number[];
        connections: Array<{id: string; strength: number}>;
        cluster?: string;
    }>> {
        const notes: any[] = [];
        
        this.notes.forEach((node, id) => {
            // Convert embedding to 3D position (simplified PCA)
            const position = [
                node.embedding.slice(0, 100).reduce((a, b) => a + b, 0) / 10,
                node.embedding.slice(100, 200).reduce((a, b) => a + b, 0) / 10,
                node.embedding.slice(200, 300).reduce((a, b) => a + b, 0) / 10
            ];
            
            const connections: any[] = [];
            node.connections.forEach((strength, connectedId) => {
                connections.push({ id: connectedId, strength });
            });
            
            notes.push({
                id: node.id,
                title: node.title,
                position,
                connections,
                cluster: node.cluster
            });
        });
        
        return notes;
    }
    
    /**
     * Get all clusters
     */
    async getClusters(): Promise<KnowledgeCluster[]> {
        return Array.from(this.clusters.values());
    }
    
    /**
     * Find similar notes to a given note
     */
    async findSimilar(noteId: string, topK: number = 10): Promise<Array<{
        id: string;
        title: string;
        similarity: number;
    }>> {
        const node = this.notes.get(noteId);
        if (!node) return [];
        
        const similarities: Array<{id: string; similarity: number}> = [];
        
        this.notes.forEach((otherNode, otherId) => {
            if (otherId === noteId) return;
            
            const similarity = this.calculateSimilarity(node.embedding, otherNode.embedding);
            similarities.push({ id: otherId, similarity });
        });
        
        // Sort by similarity
        similarities.sort((a, b) => b.similarity - a.similarity);
        
        // Take top K and add titles
        return similarities.slice(0, topK).map(item => ({
            id: item.id,
            title: this.notes.get(item.id)?.title || 'Untitled',
            similarity: item.similarity
        }));
    }
    
    /**
     * Get notes at a specific point in time
     */
    getNotesAtTime(timestamp: number): NoteNode[] {
        return Array.from(this.notes.values()).filter(
            note => note.created <= timestamp
        );
    }
    
    /**
     * Sync with RAG system
     */
    async syncWithRAG(): Promise<number> {
        // This would fetch updates from the RAG system
        // For now, return 0 updates
        return 0;
    }
    
    /**
     * Export knowledge graph for backup
     */
    exportGraph(): string {
        const data = {
            notes: Array.from(this.notes.entries()),
            clusters: Array.from(this.clusters.entries()),
            metadata: {
                exportDate: new Date().toISOString(),
                noteCount: this.notes.size,
                clusterCount: this.clusters.size
            }
        };
        
        return JSON.stringify(data, null, 2);
    }
    
    /**
     * Import knowledge graph from backup
     */
    importGraph(jsonData: string): void {
        try {
            const data = JSON.parse(jsonData);
            
            // Restore notes
            this.notes.clear();
            data.notes.forEach(([id, node]: [string, NoteNode]) => {
                this.notes.set(id, {
                    ...node,
                    connections: new Map(Object.entries(node.connections || {}))
                });
            });
            
            // Restore clusters
            this.clusters.clear();
            data.clusters.forEach(([id, cluster]: [string, KnowledgeCluster]) => {
                this.clusters.set(id, cluster);
            });
            
            console.info(`Imported ${this.notes.size} notes and ${this.clusters.size} clusters`);
        } catch (error) {
            console.error('Failed to import graph:', error);
            throw error;
        }
    }
}