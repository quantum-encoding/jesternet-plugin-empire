/*
 * The Bridge - Sacred Synapse between Mind and Body
 * Connects the distributed RAG intelligence to Joplin
 */

import { io, Socket } from 'socket.io-client';

export interface Embedding {
    vector: number[];
    metadata: {
        note_id: string;
        title: string;
        timestamp: number;
        tags?: string[];
    };
}

export interface SimilarityResult {
    note_id: string;
    score: number;
    title: string;
    preview: string;
}

export interface KnowledgeCluster {
    id: string;
    name: string;
    centroid: number[];
    notes: string[];
    theme: string;
    coherence_score: number;
}

export class RAGConnector {
    private goGateway: string = 'http://localhost:8080';
    private pythonNLP: string = 'http://localhost:5000';
    private rustVector: string = 'http://localhost:8001';
    private nodeStream: string = 'ws://localhost:8002';
    private socket: Socket | null = null;
    
    private embeddings: Map<string, Embedding> = new Map();
    private clusters: Map<string, KnowledgeCluster> = new Map();
    
    constructor() {
        this.initializeStreaming();
    }
    
    /**
     * Initialize real-time streaming connection
     */
    private initializeStreaming() {
        this.socket = io(this.nodeStream, {
            transports: ['websocket'],
            reconnection: true,
            reconnectionAttempts: 5
        });
        
        this.socket.on('connect', () => {
            console.log('🔱 Memory Palace connected to RAG streaming service');
        });
        
        this.socket.on('cluster_update', (cluster: KnowledgeCluster) => {
            this.clusters.set(cluster.id, cluster);
            this.onClusterUpdate(cluster);
        });
        
        this.socket.on('new_connection', (data: any) => {
            this.onNewConnection(data);
        });
    }
    
    /**
     * Generate embedding for a note using Python NLP service
     */
    async embedNote(noteId: string, content: string, title: string): Promise<Embedding> {
        try {
            const response = await fetch(`${this.pythonNLP}/api/embed`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    text: content,
                    metadata: {
                        id: noteId,
                        title: title,
                        source: 'joplin'
                    }
                })
            });
            
            if (!response.ok) {
                throw new Error(`Embedding failed: ${response.statusText}`);
            }
            
            const result = await response.json();
            const embedding: Embedding = {
                vector: result.embedding,
                metadata: {
                    note_id: noteId,
                    title: title,
                    timestamp: Date.now(),
                    tags: result.extracted_tags
                }
            };
            
            // Cache locally
            this.embeddings.set(noteId, embedding);
            
            // Store in vector engine
            await this.storeEmbedding(embedding);
            
            return embedding;
        } catch (error) {
            console.error('Failed to generate embedding:', error);
            throw error;
        }
    }
    
    /**
     * Store embedding in Rust vector engine
     */
    private async storeEmbedding(embedding: Embedding): Promise<void> {
        await fetch(`${this.rustVector}/api/store`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                id: embedding.metadata.note_id,
                vector: embedding.vector,
                metadata: embedding.metadata
            })
        });
    }
    
    /**
     * Find similar notes using vector similarity search
     */
    async findSimilar(noteId: string, topK: number = 10): Promise<SimilarityResult[]> {
        const embedding = this.embeddings.get(noteId);
        if (!embedding) {
            throw new Error('Note not embedded yet');
        }
        
        const response = await fetch(`${this.rustVector}/api/search`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                query_embedding: embedding.vector,
                top_k: topK,
                similarity_threshold: 0.5
            })
        });
        
        const results = await response.json();
        return results.results.map((r: any) => ({
            note_id: r.document_id,
            score: r.similarity_score,
            title: r.metadata.title || 'Untitled',
            preview: r.metadata.preview || ''
        }));
    }
    
    /**
     * Query the knowledge system through Go gateway
     */
    async queryKnowledge(query: string, context?: string): Promise<any> {
        const response = await fetch(`${this.goGateway}/api/query`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                question: query,
                context: context || 'memory_palace_exploration',
                user_id: 'joplin_user',
                session_id: `session_${Date.now()}`
            })
        });
        
        return response.json();
    }
    
    /**
     * Detect semantic clusters in the knowledge graph
     */
    async detectClusters(minClusterSize: number = 3): Promise<KnowledgeCluster[]> {
        const response = await fetch(`${this.pythonNLP}/api/cluster`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                embeddings: Array.from(this.embeddings.values()),
                min_cluster_size: minClusterSize,
                algorithm: 'hdbscan'
            })
        });
        
        const clusters = await response.json();
        
        // Update local cluster cache
        clusters.forEach((cluster: KnowledgeCluster) => {
            this.clusters.set(cluster.id, cluster);
        });
        
        return clusters;
    }
    
    /**
     * Stream updates to RAG system
     */
    streamNoteUpdate(noteId: string, content: string) {
        if (this.socket && this.socket.connected) {
            this.socket.emit('note_update', {
                note_id: noteId,
                content: content,
                timestamp: Date.now()
            });
        }
    }
    
    /**
     * Get knowledge evolution timeline
     */
    async getKnowledgeTimeline(startDate?: Date, endDate?: Date): Promise<any> {
        const response = await fetch(`${this.goGateway}/api/timeline`, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
            params: {
                start: startDate?.toISOString(),
                end: endDate?.toISOString()
            }
        } as any);
        
        return response.json();
    }
    
    /**
     * Callbacks for real-time updates
     */
    protected onClusterUpdate(cluster: KnowledgeCluster) {
        // Override in subclass
        console.log('Cluster updated:', cluster.name);
    }
    
    protected onNewConnection(data: any) {
        // Override in subclass
        console.log('New connection discovered:', data);
    }
    
    /**
     * Orchestrate multi-agent analysis via Conductor Max
     */
    async orchestrateAnalysis(task: string, notes: string[]): Promise<any> {
        const response = await fetch(`${this.goGateway}/api/orchestrate`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                task: task,
                agents: ['researcher', 'analyst', 'synthesizer'],
                context: {
                    notes: notes,
                    embeddings: notes.map(id => this.embeddings.get(id))
                }
            })
        });
        
        return response.json();
    }
    
    /**
     * Cleanup and disconnect
     */
    destroy() {
        if (this.socket) {
            this.socket.disconnect();
        }
    }
}