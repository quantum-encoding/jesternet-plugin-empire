/*
 * JesterNet Memory Palace - The Great Incarnation
 * Giving the RAG a Body, Transforming Knowledge into a Living Organism
 * Copyright (c) 2024 QUANTUM ENCODING LTD
 */

import joplin from 'api';
import { ContentScriptType, MenuItemLocation, SettingItemType } from 'api/types';
import { RAGConnector } from './bridge/rag-connector';
import { PalaceRenderer } from './temple/palace-renderer';
import { MemoryPalaceController } from './controller/palace-controller';

class JesterNetMemoryPalace {
    private ragConnector: RAGConnector;
    private palaceRenderer: PalaceRenderer | null = null;
    private controller: MemoryPalaceController;
    private panelVisible: boolean = false;
    private palaceView: string | null = null;
    private processingQueue: Set<string> = new Set();
    
    async onStart() {
        console.info('🔱 JesterNet Memory Palace - Initiating the Great Incarnation');
        
        // Initialize subsystems
        this.ragConnector = new RAGConnector();
        this.controller = new MemoryPalaceController(this.ragConnector);
        
        // Register settings
        await this.registerSettings();
        
        // Register commands
        await this.registerCommands();
        
        // Register views
        await this.registerViews();
        
        // Register event listeners
        await this.registerEventListeners();
        
        // Initialize with existing notes
        await this.initializeKnowledgeGraph();
        
        console.info('✨ Memory Palace incarnation complete - The RAG has taken form!');
    }
    
    private async registerSettings() {
        // RAG connection settings
        await joplin.settings.registerSection('memoryPalace', {
            label: 'Memory Palace',
            iconName: 'fas fa-brain',
            description: 'Configure the Memory Palace knowledge visualization'
        });
        
        await joplin.settings.registerSettings({
            'memoryPalace.ragGateway': {
                value: 'http://localhost:8080',
                type: SettingItemType.String,
                section: 'memoryPalace',
                public: true,
                label: 'RAG Gateway URL',
                description: 'URL of the Knowledge Query System gateway'
            },
            'memoryPalace.autoEmbed': {
                value: true,
                type: SettingItemType.Bool,
                section: 'memoryPalace',
                public: true,
                label: 'Auto-embed new notes',
                description: 'Automatically generate embeddings for new notes'
            },
            'memoryPalace.clusterThreshold': {
                value: 3,
                type: SettingItemType.Int,
                section: 'memoryPalace',
                public: true,
                label: 'Minimum cluster size',
                description: 'Minimum notes to form a semantic room'
            },
            'memoryPalace.visualization': {
                value: 'semantic',
                type: SettingItemType.String,
                section: 'memoryPalace',
                public: true,
                label: 'Default visualization',
                description: 'Default view mode (semantic, temporal, project)',
                options: {
                    semantic: 'Semantic',
                    temporal: 'Temporal',
                    project: 'Project'
                }
            }
        });
    }
    
    private async registerCommands() {
        // Open Memory Palace command
        await joplin.commands.register({
            name: 'memoryPalace.open',
            label: 'Open Memory Palace',
            iconName: 'fas fa-project-diagram',
            execute: async () => {
                await this.toggleMemoryPalace();
            }
        });
        
        // Embed current note
        await joplin.commands.register({
            name: 'memoryPalace.embedNote',
            label: 'Embed current note',
            iconName: 'fas fa-vector-square',
            execute: async () => {
                const note = await joplin.workspace.selectedNote();
                if (note) {
                    await this.embedNote(note.id);
                }
            }
        });
        
        // Find similar notes
        await joplin.commands.register({
            name: 'memoryPalace.findSimilar',
            label: 'Find similar notes',
            iconName: 'fas fa-search-location',
            execute: async () => {
                const note = await joplin.workspace.selectedNote();
                if (note) {
                    await this.findAndShowSimilar(note.id);
                }
            }
        });
        
        // Detect clusters
        await joplin.commands.register({
            name: 'memoryPalace.detectClusters',
            label: 'Detect knowledge clusters',
            iconName: 'fas fa-object-group',
            execute: async () => {
                await this.detectAndVisualizeClusters();
            }
        });
        
        // Time travel mode
        await joplin.commands.register({
            name: 'memoryPalace.timeTravel',
            label: 'Time travel view',
            iconName: 'fas fa-history',
            execute: async () => {
                await this.activateTimeTravel();
            }
        });
        
        // Add menu items
        await joplin.views.menuItems.create(
            'memoryPalace-menu',
            'memoryPalace.open',
            MenuItemLocation.Tools,
            { accelerator: 'CmdOrCtrl+Shift+M' }
        );
    }
    
    private async registerViews() {
        // Create the palace view panel
        this.palaceView = await joplin.views.panels.create('memoryPalace-panel');
        await joplin.views.panels.setHtml(this.palaceView, this.getPalaceHTML());
        await joplin.views.panels.addScript(this.palaceView, './palace.js');
        await joplin.views.panels.addScript(this.palaceView, './three.min.js');
        
        // Register message handler for palace view
        await joplin.views.panels.onMessage(this.palaceView, async (message: any) => {
            return this.handlePalaceMessage(message);
        });
    }
    
    private async registerEventListeners() {
        // Listen for note changes
        await joplin.workspace.onNoteChange(async (event: any) => {
            if (await joplin.settings.value('memoryPalace.autoEmbed')) {
                // Queue for embedding
                this.queueNoteForEmbedding(event.id);
            }
        });
        
        // Listen for note selection
        await joplin.workspace.onNoteSelectionChange(async () => {
            const note = await joplin.workspace.selectedNote();
            if (note && this.palaceRenderer) {
                await this.highlightNoteInPalace(note.id);
            }
        });
        
        // Listen for sync complete
        await joplin.data.onSyncComplete(async () => {
            await this.syncWithRAG();
        });
    }
    
    private async initializeKnowledgeGraph() {
        console.info('📚 Initializing knowledge graph from existing notes...');
        
        // Get all notes
        const notes = await joplin.data.get(['notes'], {
            fields: ['id', 'title', 'body', 'updated_time'],
            limit: 100,
            order_by: 'updated_time',
            order_dir: 'DESC'
        });
        
        // Process in batches
        const batchSize = 10;
        for (let i = 0; i < notes.items.length; i += batchSize) {
            const batch = notes.items.slice(i, i + batchSize);
            await Promise.all(batch.map(note => this.embedNote(note.id, true)));
        }
        
        // Initial cluster detection
        await this.controller.detectClusters();
        
        console.info(`✅ Initialized with ${notes.items.length} notes`);
    }
    
    private async embedNote(noteId: string, silent: boolean = false) {
        if (this.processingQueue.has(noteId)) return;
        
        try {
            this.processingQueue.add(noteId);
            
            const note = await joplin.data.get(['notes', noteId], {
                fields: ['id', 'title', 'body']
            });
            
            if (!silent) {
                console.info(`🧠 Embedding note: ${note.title}`);
            }
            
            // Generate embedding via RAG
            const embedding = await this.ragConnector.embedNote(
                note.id,
                note.body,
                note.title
            );
            
            // Store in controller
            this.controller.addNote(note.id, note.title, embedding.vector);
            
            // Update palace if visible
            if (this.palaceRenderer) {
                await this.updatePalaceVisualization();
            }
            
            if (!silent) {
                await joplin.views.dialogs.showMessageBox(
                    `Note "${note.title}" embedded successfully`
                );
            }
        } catch (error) {
            console.error(`Failed to embed note ${noteId}:`, error);
        } finally {
            this.processingQueue.delete(noteId);
        }
    }
    
    private async findAndShowSimilar(noteId: string) {
        try {
            const similar = await this.ragConnector.findSimilar(noteId, 10);
            
            // Create results dialog
            const dialog = await joplin.views.dialogs.create('similar-notes-dialog');
            await joplin.views.dialogs.setHtml(dialog, this.formatSimilarNotes(similar));
            
            const result = await joplin.views.dialogs.open(dialog);
            if (result.id === 'open' && result.formData?.noteId) {
                await joplin.commands.execute('openNote', result.formData.noteId);
            }
        } catch (error) {
            console.error('Failed to find similar notes:', error);
            await joplin.views.dialogs.showMessageBox('Failed to find similar notes');
        }
    }
    
    private async detectAndVisualizeClusters() {
        try {
            const clusters = await this.controller.detectClusters();
            
            console.info(`🏛️ Detected ${clusters.length} knowledge clusters`);
            
            // Update palace visualization
            if (this.palaceRenderer) {
                clusters.forEach(cluster => {
                    this.palaceRenderer.createSemanticRoom(cluster);
                });
            }
            
            // Show summary
            await joplin.views.dialogs.showMessageBox(
                `Detected ${clusters.length} knowledge clusters:\n` +
                clusters.map(c => `- ${c.theme} (${c.notes.length} notes)`).join('\n')
            );
        } catch (error) {
            console.error('Failed to detect clusters:', error);
        }
    }
    
    private async toggleMemoryPalace() {
        this.panelVisible = !this.panelVisible;
        
        if (this.panelVisible) {
            await joplin.views.panels.show(this.palaceView);
            
            // Initialize renderer if needed
            if (!this.palaceRenderer) {
                // Wait for panel to be ready
                setTimeout(() => {
                    this.initializePalaceRenderer();
                }, 100);
            }
        } else {
            await joplin.views.panels.hide(this.palaceView);
        }
    }
    
    private async initializePalaceRenderer() {
        // Send init message to panel
        await joplin.views.panels.postMessage(this.palaceView, {
            type: 'init',
            data: {
                notes: await this.controller.getAllNotes(),
                clusters: await this.controller.getClusters()
            }
        });
    }
    
    private async updatePalaceVisualization() {
        if (!this.palaceView) return;
        
        await joplin.views.panels.postMessage(this.palaceView, {
            type: 'update',
            data: {
                notes: await this.controller.getAllNotes(),
                clusters: await this.controller.getClusters()
            }
        });
    }
    
    private async highlightNoteInPalace(noteId: string) {
        if (!this.palaceView) return;
        
        await joplin.views.panels.postMessage(this.palaceView, {
            type: 'highlight',
            noteId: noteId
        });
    }
    
    private async activateTimeTravel() {
        const dialog = await joplin.views.dialogs.create('time-travel-dialog');
        await joplin.views.dialogs.setHtml(dialog, `
            <div style="padding: 20px;">
                <h2>🕰️ Time Travel</h2>
                <p>Select a date to view your knowledge state:</p>
                <input type="date" id="travel-date" style="width: 100%; padding: 10px;">
                <div style="margin-top: 20px;">
                    <button onclick="submitForm()">Travel</button>
                    <button onclick="cancelForm()">Cancel</button>
                </div>
            </div>
        `);
        
        const result = await joplin.views.dialogs.open(dialog);
        if (result.id === 'ok' && result.formData?.date) {
            await this.showTimeState(new Date(result.formData.date));
        }
    }
    
    private async showTimeState(date: Date) {
        if (!this.palaceView) return;
        
        const timeline = await this.ragConnector.getKnowledgeTimeline(date);
        
        await joplin.views.panels.postMessage(this.palaceView, {
            type: 'timeTravel',
            timestamp: date.getTime(),
            timeline: timeline
        });
    }
    
    private async syncWithRAG() {
        console.info('🔄 Syncing with RAG system...');
        
        // Get latest embeddings from RAG
        const updates = await this.controller.syncWithRAG();
        
        if (updates > 0) {
            console.info(`✅ Synced ${updates} updates from RAG`);
            await this.updatePalaceVisualization();
        }
    }
    
    private queueNoteForEmbedding(noteId: string) {
        // Debounce embedding to avoid processing while typing
        if (this.processingQueue.has(noteId)) return;
        
        setTimeout(() => {
            this.embedNote(noteId, true);
        }, 5000); // Wait 5 seconds after last change
    }
    
    private async handlePalaceMessage(message: any) {
        switch (message.type) {
            case 'nodeSelected':
                await joplin.commands.execute('openNote', message.noteId);
                break;
                
            case 'findSimilar':
                await this.findAndShowSimilar(message.noteId);
                break;
                
            case 'requestEmbedding':
                await this.embedNote(message.noteId);
                break;
                
            case 'orchestrate':
                const result = await this.ragConnector.orchestrateAnalysis(
                    message.task,
                    message.notes
                );
                return result;
                
            default:
                console.warn('Unknown palace message:', message.type);
        }
    }
    
    private getPalaceHTML(): string {
        return `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body {
                        margin: 0;
                        padding: 0;
                        overflow: hidden;
                        background: #0a0a0f;
                        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                    }
                    #palace-container {
                        width: 100vw;
                        height: 100vh;
                        position: relative;
                    }
                    #controls {
                        position: absolute;
                        top: 20px;
                        left: 20px;
                        background: rgba(0, 0, 0, 0.7);
                        padding: 15px;
                        border-radius: 10px;
                        color: white;
                        z-index: 1000;
                    }
                    .control-button {
                        background: #4488ff;
                        color: white;
                        border: none;
                        padding: 8px 16px;
                        margin: 5px;
                        border-radius: 5px;
                        cursor: pointer;
                        transition: all 0.3s;
                    }
                    .control-button:hover {
                        background: #66aaff;
                        transform: scale(1.05);
                    }
                    #info-panel {
                        position: absolute;
                        top: 20px;
                        right: 20px;
                        background: rgba(0, 0, 0, 0.7);
                        padding: 15px;
                        border-radius: 10px;
                        color: white;
                        max-width: 300px;
                        z-index: 1000;
                    }
                    #timeline-slider {
                        position: absolute;
                        bottom: 40px;
                        left: 50%;
                        transform: translateX(-50%);
                        width: 60%;
                        z-index: 1000;
                    }
                    .loading {
                        position: absolute;
                        top: 50%;
                        left: 50%;
                        transform: translate(-50%, -50%);
                        color: white;
                        font-size: 24px;
                    }
                </style>
            </head>
            <body>
                <div id="palace-container">
                    <div class="loading">🔱 Incarnating the Memory Palace...</div>
                </div>
                
                <div id="controls">
                    <h3>🧠 Memory Palace</h3>
                    <button class="control-button" onclick="switchView('semantic')">Semantic View</button>
                    <button class="control-button" onclick="switchView('temporal')">Temporal View</button>
                    <button class="control-button" onclick="switchView('project')">Project View</button>
                    <button class="control-button" onclick="detectClusters()">Find Clusters</button>
                    <button class="control-button" onclick="resetView()">Reset View</button>
                </div>
                
                <div id="info-panel" style="display: none;">
                    <h4 id="node-title"></h4>
                    <p id="node-info"></p>
                    <button class="control-button" onclick="findSimilar()">Find Similar</button>
                </div>
                
                <input type="range" id="timeline-slider" min="0" max="100" value="100" 
                       style="display: none;" onchange="timeTravel(this.value)">
            </body>
            </html>
        `;
    }
    
    private formatSimilarNotes(similar: any[]): string {
        return `
            <div style="padding: 20px;">
                <h2>📍 Similar Notes</h2>
                <div style="max-height: 400px; overflow-y: auto;">
                    ${similar.map(note => `
                        <div style="padding: 10px; margin: 10px 0; background: #f0f0f0; border-radius: 5px; cursor: pointer;"
                             onclick="selectNote('${note.note_id}')">
                            <strong>${note.title}</strong>
                            <div style="color: #666;">Similarity: ${(note.score * 100).toFixed(1)}%</div>
                            <div style="color: #999; font-size: 0.9em;">${note.preview}</div>
                        </div>
                    `).join('')}
                </div>
                <div style="margin-top: 20px;">
                    <button onclick="submitForm()">Open Selected</button>
                    <button onclick="cancelForm()">Close</button>
                </div>
            </div>
        `;
    }
}

// Initialize plugin
const plugin = new JesterNetMemoryPalace();
joplin.plugins.register({
    onStart: async function() {
        await plugin.onStart();
    }
});