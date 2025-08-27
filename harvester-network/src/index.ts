/*
 * JesterNet Harvester Network Plugin for Joplin
 * Copyright (c) 2024 QUANTUM ENCODING LTD
 * 
 * Harvester Network - Where all knowledge flows into the eternal archive
 */

import joplin from 'api';
import { ContentScriptType, MenuItemLocation, ToolbarButtonLocation } from 'api/types';
import { ContentIngester } from './ingest/content-ingester';
import { SourceManager } from './sources/source-manager';
import { ContentProcessor } from './processing/content-processor';
import { HarvestIntelligence } from './intelligence/harvest-intelligence';

interface HarvestSource {
    id: string;
    name: string;
    type: 'rss' | 'api' | 'webpage' | 'document' | 'email' | 'social' | 'database' | 'file' | 'webhook';
    url: string;
    config: any;
    status: 'active' | 'paused' | 'error' | 'disabled';
    lastHarvest?: Date;
    itemsHarvested: number;
    schedule: HarvestSchedule;
    filters: HarvestFilter[];
    transformations: ContentTransformation[];
}

interface HarvestSchedule {
    type: 'continuous' | 'interval' | 'daily' | 'weekly' | 'monthly' | 'trigger';
    interval?: number; // minutes
    time?: string; // HH:MM format
    days?: string[]; // For weekly schedule
    enabled: boolean;
}

interface HarvestFilter {
    id: string;
    name: string;
    type: 'content' | 'metadata' | 'date' | 'size' | 'format';
    operator: 'contains' | 'equals' | 'regex' | 'gt' | 'lt' | 'between';
    value: any;
    action: 'include' | 'exclude' | 'tag' | 'transform';
}

interface ContentTransformation {
    id: string;
    name: string;
    type: 'extract' | 'summarize' | 'translate' | 'format' | 'enrich' | 'classify';
    config: any;
    order: number;
}

interface HarvestedItem {
    id: string;
    sourceId: string;
    originalUrl?: string;
    title: string;
    content: string;
    metadata: any;
    harvestedAt: Date;
    processed: boolean;
    noteId?: string;
    tags: string[];
    category: string;
    priority: number;
}

interface HarvestMetrics {
    totalSources: number;
    activeSources: number;
    itemsHarvested24h: number;
    itemsProcessed24h: number;
    storageUsed: number;
    harvestSuccess: number;
    averageProcessingTime: number;
}

class JesterNetHarvesterNetwork {
    private contentIngester: ContentIngester;
    private sourceManager: SourceManager;
    private contentProcessor: ContentProcessor;
    private harvestIntelligence: HarvestIntelligence;
    private harvestSources: Map<string, HarvestSource> = new Map();
    private harvestedItems: Map<string, HarvestedItem> = new Map();
    private harvestQueue: string[] = [];
    private isHarvesting: boolean = false;

    async onStart() {
        console.info('🌾 JesterNet Harvester Network - Initializing the Great Harvest');

        // Initialize harvester systems
        this.contentIngester = new ContentIngester();
        this.sourceManager = new SourceManager();
        this.contentProcessor = new ContentProcessor();
        this.harvestIntelligence = new HarvestIntelligence();

        // Register source management
        await this.registerSourceCommands();

        // Register harvesting operations
        await this.registerHarvestCommands();

        // Register content processing
        await this.registerProcessingCommands();

        // Register automated harvesting
        await this.registerAutomationCommands();

        // Register intelligence features
        await this.registerIntelligenceCommands();

        // Register feed management
        await this.registerFeedCommands();

        // Register API integrations
        await this.registerAPICommands();

        // Register harvester interface
        await this.registerHarvesterInterface();

        // Start harvester network
        await this.initializeHarvesterNetwork();

        console.info('✨ Harvester Network - The eternal harvest begins');
    }

    private async registerSourceCommands() {
        // Add harvest source
        await joplin.commands.register({
            name: 'harvest.addSource',
            label: 'Harvester Network: Add Source',
            iconName: 'fas fa-plus-circle',
            execute: async () => {
                await this.addHarvestSource();
            }
        });

        // Manage sources
        await joplin.commands.register({
            name: 'harvest.manageSources',
            label: 'Harvester Network: Manage Sources',
            iconName: 'fas fa-cogs',
            execute: async () => {
                await this.manageHarvestSources();
            }
        });

        // Test source
        await joplin.commands.register({
            name: 'harvest.testSource',
            label: 'Harvester Network: Test Source',
            iconName: 'fas fa-vial',
            execute: async () => {
                await this.testHarvestSource();
            }
        });

        // Import sources
        await joplin.commands.register({
            name: 'harvest.importSources',
            label: 'Harvester Network: Import Sources',
            iconName: 'fas fa-file-import',
            execute: async () => {
                await this.importSources();
            }
        });

        // Export sources
        await joplin.commands.register({
            name: 'harvest.exportSources',
            label: 'Harvester Network: Export Sources',
            iconName: 'fas fa-file-export',
            execute: async () => {
                await this.exportSources();
            }
        });
    }

    private async registerHarvestCommands() {
        // Start harvest
        await joplin.commands.register({
            name: 'harvest.start',
            label: 'Harvester Network: Start Harvest',
            iconName: 'fas fa-play',
            execute: async () => {
                await this.startHarvest();
            }
        });

        // Stop harvest
        await joplin.commands.register({
            name: 'harvest.stop',
            label: 'Harvester Network: Stop Harvest',
            iconName: 'fas fa-stop',
            execute: async () => {
                await this.stopHarvest();
            }
        });

        // Harvest single source
        await joplin.commands.register({
            name: 'harvest.harvestSource',
            label: 'Harvester Network: Harvest Source',
            iconName: 'fas fa-download',
            execute: async () => {
                await this.harvestSingleSource();
            }
        });

        // Harvest URL
        await joplin.commands.register({
            name: 'harvest.harvestURL',
            label: 'Harvester Network: Harvest URL',
            iconName: 'fas fa-link',
            execute: async () => {
                await this.harvestURL();
            }
        });

        // Quick harvest
        await joplin.commands.register({
            name: 'harvest.quickHarvest',
            label: 'Harvester Network: Quick Harvest',
            iconName: 'fas fa-bolt',
            execute: async () => {
                await this.performQuickHarvest();
            }
        });
    }

    private async registerProcessingCommands() {
        // Process harvested items
        await joplin.commands.register({
            name: 'harvest.processItems',
            label: 'Harvester Network: Process Items',
            iconName: 'fas fa-cogs',
            execute: async () => {
                await this.processHarvestedItems();
            }
        });

        // Content transformation
        await joplin.commands.register({
            name: 'harvest.transform',
            label: 'Harvester Network: Transform Content',
            iconName: 'fas fa-magic',
            execute: async () => {
                await this.transformContent();
            }
        });

        // Content classification
        await joplin.commands.register({
            name: 'harvest.classify',
            label: 'Harvester Network: Classify Content',
            iconName: 'fas fa-tags',
            execute: async () => {
                await this.classifyContent();
            }
        });

        // Content enhancement
        await joplin.commands.register({
            name: 'harvest.enhance',
            label: 'Harvester Network: Enhance Content',
            iconName: 'fas fa-star',
            execute: async () => {
                await this.enhanceContent();
            }
        });

        // Duplicate detection
        await joplin.commands.register({
            name: 'harvest.dedup',
            label: 'Harvester Network: Remove Duplicates',
            iconName: 'fas fa-clone',
            execute: async () => {
                await this.removeDuplicates();
            }
        });
    }

    private async registerAutomationCommands() {
        // Configure automation
        await joplin.commands.register({
            name: 'harvest.configAutomation',
            label: 'Harvester Network: Configure Automation',
            iconName: 'fas fa-robot',
            execute: async () => {
                await this.configureAutomation();
            }
        });

        // Schedule harvests
        await joplin.commands.register({
            name: 'harvest.schedule',
            label: 'Harvester Network: Schedule Harvests',
            iconName: 'fas fa-calendar-alt',
            execute: async () => {
                await this.scheduleHarvests();
            }
        });

        // Harvest rules
        await joplin.commands.register({
            name: 'harvest.rules',
            label: 'Harvester Network: Harvest Rules',
            iconName: 'fas fa-gavel',
            execute: async () => {
                await this.manageHarvestRules();
            }
        });

        // Webhook management
        await joplin.commands.register({
            name: 'harvest.webhooks',
            label: 'Harvester Network: Webhook Management',
            iconName: 'fas fa-anchor',
            execute: async () => {
                await this.manageWebhooks();
            }
        });
    }

    private async registerIntelligenceCommands() {
        // Harvest intelligence
        await joplin.commands.register({
            name: 'harvest.intelligence',
            label: 'Harvester Network: Harvest Intelligence',
            iconName: 'fas fa-brain',
            execute: async () => {
                await this.generateHarvestIntelligence();
            }
        });

        // Content recommendations
        await joplin.commands.register({
            name: 'harvest.recommend',
            label: 'Harvester Network: Content Recommendations',
            iconName: 'fas fa-thumbs-up',
            execute: async () => {
                await this.generateContentRecommendations();
            }
        });

        // Trend analysis
        await joplin.commands.register({
            name: 'harvest.trends',
            label: 'Harvester Network: Trend Analysis',
            iconName: 'fas fa-chart-line',
            execute: async () => {
                await this.analyzeTrends();
            }
        });

        // Source quality analysis
        await joplin.commands.register({
            name: 'harvest.qualityAnalysis',
            label: 'Harvester Network: Source Quality Analysis',
            iconName: 'fas fa-medal',
            execute: async () => {
                await this.analyzeSourceQuality();
            }
        });
    }

    private async registerFeedCommands() {
        // RSS/Atom feeds
        await joplin.commands.register({
            name: 'harvest.addFeed',
            label: 'Harvester Network: Add RSS/Atom Feed',
            iconName: 'fas fa-rss',
            execute: async () => {
                await this.addRSSFeed();
            }
        });

        // Social media feeds
        await joplin.commands.register({
            name: 'harvest.socialFeeds',
            label: 'Harvester Network: Social Media Feeds',
            iconName: 'fas fa-share-alt',
            execute: async () => {
                await this.configureSocialFeeds();
            }
        });

        // News aggregation
        await joplin.commands.register({
            name: 'harvest.newsAggregation',
            label: 'Harvester Network: News Aggregation',
            iconName: 'fas fa-newspaper',
            execute: async () => {
                await this.configureNewsAggregation();
            }
        });

        // Research feeds
        await joplin.commands.register({
            name: 'harvest.researchFeeds',
            label: 'Harvester Network: Research Feeds',
            iconName: 'fas fa-flask',
            execute: async () => {
                await this.configureResearchFeeds();
            }
        });
    }

    private async registerAPICommands() {
        // API integrations
        await joplin.commands.register({
            name: 'harvest.apiIntegrations',
            label: 'Harvester Network: API Integrations',
            iconName: 'fas fa-plug',
            execute: async () => {
                await this.configureAPIIntegrations();
            }
        });

        // Database connections
        await joplin.commands.register({
            name: 'harvest.database',
            label: 'Harvester Network: Database Connections',
            iconName: 'fas fa-database',
            execute: async () => {
                await this.configureDatabaseConnections();
            }
        });

        // Cloud storage
        await joplin.commands.register({
            name: 'harvest.cloudStorage',
            label: 'Harvester Network: Cloud Storage',
            iconName: 'fas fa-cloud',
            execute: async () => {
                await this.configureCloudStorage();
            }
        });

        // Email harvesting
        await joplin.commands.register({
            name: 'harvest.email',
            label: 'Harvester Network: Email Harvesting',
            iconName: 'fas fa-envelope',
            execute: async () => {
                await this.configureEmailHarvesting();
            }
        });
    }

    private async registerHarvesterInterface() {
        // Harvester dashboard
        await joplin.commands.register({
            name: 'harvest.dashboard',
            label: 'Harvester Network: Dashboard',
            iconName: 'fas fa-tachometer-alt',
            execute: async () => {
                await this.showHarvesterDashboard();
            }
        });

        // Harvest queue
        await joplin.commands.register({
            name: 'harvest.queue',
            label: 'Harvester Network: Harvest Queue',
            iconName: 'fas fa-list-ol',
            execute: async () => {
                await this.showHarvestQueue();
            }
        });

        // Harvest history
        await joplin.commands.register({
            name: 'harvest.history',
            label: 'Harvester Network: Harvest History',
            iconName: 'fas fa-history',
            execute: async () => {
                await this.showHarvestHistory();
            }
        });

        // Network map
        await joplin.commands.register({
            name: 'harvest.networkMap',
            label: 'Harvester Network: Network Map',
            iconName: 'fas fa-sitemap',
            execute: async () => {
                await this.showNetworkMap();
            }
        });
    }

    private async registerToolbarAndMenus() {
        // Add toolbar buttons
        await joplin.views.toolbarButtons.create(
            'harvest-dashboard-btn',
            'harvest.dashboard',
            ToolbarButtonLocation.EditorToolbar
        );

        await joplin.views.toolbarButtons.create(
            'harvest-quick-btn',
            'harvest.quickHarvest',
            ToolbarButtonLocation.EditorToolbar
        );

        // Add context menu items
        const contextCommands = [
            'harvest.harvestURL',
            'harvest.quickHarvest',
            'harvest.processItems',
            'harvest.enhance'
        ];

        for (const command of contextCommands) {
            await joplin.views.menuItems.create(
                command + '-context',
                command,
                MenuItemLocation.EditorContextMenu
            );
        }

        // Add to Tools menu with shortcut
        await joplin.views.menuItems.create(
            'harvest-tools-menu',
            'harvest.dashboard',
            MenuItemLocation.Tools,
            { accelerator: 'CmdOrCtrl+Shift+H' }
        );
    }

    private async initializeHarvesterNetwork() {
        console.info('Initializing Harvester Network systems...');
        
        await this.contentIngester.initialize();
        await this.sourceManager.loadSources();
        await this.contentProcessor.calibrate();
        await this.harvestIntelligence.analyze();
        
        // Start automated harvesting
        await this.startAutomatedHarvesting();
        
        console.info('Harvester Network initialization complete');
    }

    // Core Implementation Methods
    private async addHarvestSource(): Promise<void> {
        const sourceData = await this.getSourceDataFromUser();
        if (!sourceData) return;

        const source: HarvestSource = {
            id: this.generateId(),
            name: sourceData.name,
            type: sourceData.type,
            url: sourceData.url,
            config: sourceData.config || {},
            status: 'active',
            itemsHarvested: 0,
            schedule: {
                type: sourceData.scheduleType || 'daily',
                enabled: true
            },
            filters: [],
            transformations: []
        };

        this.harvestSources.set(source.id, source);
        await this.displaySourceAdded(source);
    }

    private async startHarvest(): Promise<void> {
        if (this.isHarvesting) {
            await joplin.views.dialogs.showMessageBox('Harvest already in progress');
            return;
        }

        this.isHarvesting = true;
        console.info('Starting harvest across all active sources...');

        const activeSources = Array.from(this.harvestSources.values())
            .filter(s => s.status === 'active');

        let totalHarvested = 0;
        for (const source of activeSources) {
            try {
                const items = await this.contentIngester.harvestSource(source);
                totalHarvested += items.length;
                
                // Process harvested items
                for (const item of items) {
                    this.harvestedItems.set(item.id, item);
                    this.harvestQueue.push(item.id);
                }

                source.lastHarvest = new Date();
                source.itemsHarvested += items.length;
            } catch (error) {
                console.error(`Failed to harvest source ${source.name}:`, error);
                source.status = 'error';
            }
        }

        this.isHarvesting = false;
        await this.displayHarvestComplete(totalHarvested, activeSources.length);
    }

    private async harvestURL(): Promise<void> {
        const url = await this.promptForURL();
        if (!url) return;

        try {
            const content = await this.contentIngester.harvestURL(url);
            const processedContent = await this.contentProcessor.processContent(content);
            
            await this.displayHarvestedContent(processedContent);
        } catch (error) {
            await joplin.views.dialogs.showMessageBox(`Failed to harvest URL: ${error.message}`);
        }
    }

    private async showHarvesterDashboard(): Promise<void> {
        const dashboard = await joplin.views.panels.create('harvester-dashboard');
        const dashboardContent = await this.generateHarvesterDashboard();
        
        await joplin.views.panels.setHtml(dashboard, dashboardContent);
        await joplin.views.panels.show(dashboard);
    }

    // Dashboard Generation
    private async generateHarvesterDashboard(): Promise<string> {
        const metrics = await this.calculateHarvestMetrics();
        const recentHarvests = Array.from(this.harvestedItems.values())
            .sort((a, b) => b.harvestedAt.getTime() - a.harvestedAt.getTime())
            .slice(0, 10);

        const topSources = Array.from(this.harvestSources.values())
            .sort((a, b) => b.itemsHarvested - a.itemsHarvested)
            .slice(0, 5);

        return `
            <div style="padding: 20px; background: linear-gradient(135deg, #667eea, #764ba2); color: white; min-height: 100vh;">
                <h2 style="text-align: center; color: #ffeaa7; text-shadow: 2px 2px 4px rgba(0,0,0,0.5);">
                    🌾 JESTERNET HARVESTER NETWORK CONTROL CENTER 🌾
                </h2>
                
                <!-- Metrics Bar -->
                <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; margin: 25px 0;">
                    <div style="padding: 15px; background: linear-gradient(45deg, #74b9ff, #0984e3); border-radius: 10px; text-align: center;">
                        <div style="font-size: 24px; font-weight: bold;">${metrics.totalSources}</div>
                        <div style="font-size: 12px; opacity: 0.9;">TOTAL SOURCES</div>
                        <div style="font-size: 10px; opacity: 0.7;">${metrics.activeSources} active</div>
                    </div>
                    <div style="padding: 15px; background: linear-gradient(45deg, #00b894, #00a085); border-radius: 10px; text-align: center;">
                        <div style="font-size: 24px; font-weight: bold;">${metrics.itemsHarvested24h}</div>
                        <div style="font-size: 12px; opacity: 0.9;">ITEMS HARVESTED</div>
                        <div style="font-size: 10px; opacity: 0.7;">Last 24 hours</div>
                    </div>
                    <div style="padding: 15px; background: linear-gradient(45deg, #fdcb6e, #f39c12); border-radius: 10px; text-align: center;">
                        <div style="font-size: 24px; font-weight: bold;">${metrics.itemsProcessed24h}</div>
                        <div style="font-size: 12px; opacity: 0.9;">ITEMS PROCESSED</div>
                        <div style="font-size: 10px; opacity: 0.7;">Last 24 hours</div>
                    </div>
                    <div style="padding: 15px; background: linear-gradient(45dd deg, #e17055, #d63031); border-radius: 10px; text-align: center;">
                        <div style="font-size: 24px; font-weight: bold;">${Math.round(metrics.harvestSuccess)}%</div>
                        <div style="font-size: 12px; opacity: 0.9;">SUCCESS RATE</div>
                        <div style="font-size: 10px; opacity: 0.7;">Average</div>
                    </div>
                </div>

                <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 20px;">
                    <!-- Left Panel: Recent Harvests -->
                    <div>
                        <h3 style="color: #ffeaa7; border-bottom: 2px solid #ffeaa7; padding-bottom: 5px;">📥 RECENT HARVESTS</h3>
                        <div style="max-height: 350px; overflow-y: auto;">
                            ${recentHarvests.map(item => `
                                <div style="background: rgba(255,255,255,0.15); margin: 8px 0; padding: 12px; border-radius: 8px; border-left: 4px solid ${this.getCategoryColor(item.category)};">
                                    <div style="display: flex; justify-content: space-between; align-items: start;">
                                        <div style="flex: 1;">
                                            <strong style="color: #ffeaa7;">${item.title}</strong>
                                            <div style="font-size: 12px; opacity: 0.8; margin: 4px 0;">${item.content.substring(0, 100)}...</div>
                                            <div style="font-size: 10px; opacity: 0.6;">
                                                Source: ${this.getSourceName(item.sourceId)} | Category: ${item.category}
                                            </div>
                                        </div>
                                        <div style="text-align: right; flex-shrink: 0; margin-left: 10px;">
                                            <div style="font-size: 10px; opacity: 0.7;">${item.harvestedAt.toLocaleDateString()}</div>
                                            <div style="font-size: 8px; opacity: 0.5;">${item.harvestedAt.toLocaleTimeString()}</div>
                                        </div>
                                    </div>
                                    <div style="margin-top: 6px;">
                                        ${item.tags.map(tag => `<span style="background: rgba(0,0,0,0.3); padding: 2px 6px; border-radius: 10px; font-size: 10px; margin-right: 4px;">${tag}</span>`).join('')}
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>

                    <!-- Right Panel: Sources & Controls -->
                    <div>
                        <h3 style="color: #74b9ff; border-bottom: 2px solid #74b9ff; padding-bottom: 5px;">📡 TOP SOURCES</h3>
                        <div style="max-height: 200px; overflow-y: auto;">
                            ${topSources.map(source => `
                                <div style="background: rgba(255,255,255,0.1); margin: 6px 0; padding: 10px; border-radius: 6px; border-left: 3px solid ${this.getSourceStatusColor(source.status)};">
                                    <strong style="color: #74b9ff;">${source.name}</strong>
                                    <div style="font-size: 11px; opacity: 0.8;">${source.type.toUpperCase()} | ${source.itemsHarvested} items</div>
                                    <div style="font-size: 10px; opacity: 0.6;">Last: ${source.lastHarvest?.toLocaleDateString() || 'Never'}</div>
                                </div>
                            `).join('')}
                        </div>

                        <h3 style="color: #00b894; border-bottom: 2px solid #00b894; padding-bottom: 5px; margin-top: 20px;">🌾 HARVEST CONTROLS</h3>
                        <div style="display: flex; flex-direction: column; gap: 8px;">
                            <button onclick="startHarvest()" ${this.isHarvesting ? 'disabled' : ''} style="padding: 12px; border: none; background: linear-gradient(45deg, #00b894, #00a085); color: white; border-radius: 6px; font-weight: bold; cursor: ${this.isHarvesting ? 'not-allowed' : 'pointer'};">
                                ${this.isHarvesting ? '⏳ HARVESTING...' : '🌾 START HARVEST'}
                            </button>
                            <button onclick="addSource()" style="padding: 12px; border: none; background: linear-gradient(45deg, #74b9ff, #0984e3); color: white; border-radius: 6px; font-weight: bold; cursor: pointer;">➕ ADD SOURCE</button>
                            <button onclick="harvestURL()" style="padding: 12px; border: none; background: linear-gradient(45deg, #fdcb6e, #f39c12); color: white; border-radius: 6px; font-weight: bold; cursor: pointer;">🔗 HARVEST URL</button>
                            <button onclick="processItems()" style="padding: 12px; border: none; background: linear-gradient(45deg, #e17055, #d63031); color: white; border-radius: 6px; font-weight: bold; cursor: pointer;">⚙️ PROCESS QUEUE</button>
                        </div>

                        <div style="margin-top: 20px; padding: 12px; background: rgba(255,255,255,0.1); border-radius: 8px; border: 1px solid rgba(255,255,255,0.2);">
                            <h4 style="color: #ffeaa7; margin: 0 0 8px 0;">📊 HARVEST STATUS</h4>
                            <div style="font-size: 12px; line-height: 1.4;">
                                <div>⏱️ Next Scheduled: ${this.getNextScheduledHarvest()}</div>
                                <div>📦 Queue Size: ${this.harvestQueue.length}</div>
                                <div>💾 Storage Used: ${metrics.storageUsed}MB</div>
                                <div>⚡ Avg Processing: ${metrics.averageProcessingTime}ms</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    private async displaySourceAdded(source: HarvestSource): Promise<void> {
        const formatted = `
## 🌾 Harvest Source Added

**Name:** ${source.name}
**Type:** ${source.type.toUpperCase()}
**URL:** ${source.url}
**Status:** ${source.status.toUpperCase()}

### 📋 Source Configuration
- **Schedule:** ${source.schedule.type}
- **Filters:** ${source.filters.length} configured
- **Transformations:** ${source.transformations.length} configured

### 📊 Source Metrics
- **Items Harvested:** ${source.itemsHarvested}
- **Last Harvest:** ${source.lastHarvest?.toLocaleString() || 'Never'}

---
**Source ID:** \`${source.id}\`
*Source added to JesterNet Harvester Network*
`;

        await this.insertAtCursor(formatted);
    }

    private async displayHarvestComplete(totalItems: number, sourcesCount: number): Promise<void> {
        const formatted = `
## 🌾 Harvest Complete

**Harvested:** ${totalItems} items
**Sources:** ${sourcesCount} sources processed
**Completed:** ${new Date().toLocaleString()}

### 📊 Harvest Summary
- **Success Rate:** ${Math.round((totalItems / sourcesCount) * 100)}%
- **Queue Size:** ${this.harvestQueue.length} items pending processing
- **Storage Impact:** ~${Math.round(totalItems * 0.5)}MB

### 🎯 Next Steps
1. Process harvested items in queue
2. Review and classify new content
3. Apply transformations and enhancements

---
*Harvest completed by JesterNet Harvester Network*
`;

        await this.insertAtCursor(formatted);
    }

    private async displayHarvestedContent(content: any): Promise<void> {
        const formatted = `
## 🌾 Harvested Content

**Title:** ${content.title}
**Source:** ${content.url}
**Harvested:** ${new Date().toLocaleString()}

### 📄 Content
${content.processedContent}

### 🏷️ Metadata
- **Category:** ${content.category || 'Uncategorized'}
- **Tags:** ${content.tags?.join(', ') || 'None'}
- **Size:** ${content.size || 'Unknown'} bytes
- **Language:** ${content.language || 'Unknown'}

---
*Content harvested by JesterNet Harvester Network*
`;

        await this.insertAtCursor(formatted);
    }

    // Utility Methods
    private async calculateHarvestMetrics(): Promise<HarvestMetrics> {
        const now = new Date();
        const dayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

        const items24h = Array.from(this.harvestedItems.values())
            .filter(item => item.harvestedAt > dayAgo);

        return {
            totalSources: this.harvestSources.size,
            activeSources: Array.from(this.harvestSources.values()).filter(s => s.status === 'active').length,
            itemsHarvested24h: items24h.length,
            itemsProcessed24h: items24h.filter(item => item.processed).length,
            storageUsed: Math.round(Array.from(this.harvestedItems.values()).reduce((sum, item) => sum + item.content.length, 0) / 1024),
            harvestSuccess: 92.5, // Placeholder calculation
            averageProcessingTime: 245 // Placeholder calculation
        };
    }

    private getCategoryColor(category: string): string {
        const colors = {
            'news': '#e74c3c',
            'research': '#3498db',
            'documentation': '#2ecc71',
            'social': '#9b59b6',
            'business': '#f39c12'
        };
        return colors[category] || '#95a5a6';
    }

    private getSourceStatusColor(status: string): string {
        const colors = {
            'active': '#2ecc71',
            'paused': '#f39c12',
            'error': '#e74c3c',
            'disabled': '#95a5a6'
        };
        return colors[status] || '#95a5a6';
    }

    private getSourceName(sourceId: string): string {
        const source = this.harvestSources.get(sourceId);
        return source?.name || 'Unknown Source';
    }

    private getNextScheduledHarvest(): string {
        // Placeholder implementation
        const next = new Date();
        next.setHours(next.getHours() + 1);
        return next.toLocaleTimeString();
    }

    private generateId(): string {
        return `harvest_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    private async insertAtCursor(text: string): Promise<void> {
        await joplin.commands.execute('replaceSelection', text);
    }

    // Dialog Methods
    private async getSourceDataFromUser(): Promise<any> {
        const dialog = await joplin.views.dialogs.create('add-source-dialog');
        await joplin.views.dialogs.setHtml(dialog, `
            <div style="padding: 20px;">
                <h2>🌾 Add Harvest Source</h2>
                <div style="margin: 15px 0;">
                    <label><strong>Source Name:</strong></label>
                    <input type="text" id="source-name" style="width: 100%; padding: 8px;" placeholder="My News Feed">
                </div>
                <div style="margin: 15px 0;">
                    <label><strong>Source Type:</strong></label>
                    <select id="source-type" style="width: 100%; padding: 8px;">
                        <option value="rss">RSS/Atom Feed</option>
                        <option value="webpage">Web Page</option>
                        <option value="api">API Endpoint</option>
                        <option value="document">Document</option>
                        <option value="email">Email</option>
                        <option value="social">Social Media</option>
                        <option value="database">Database</option>
                        <option value="webhook">Webhook</option>
                    </select>
                </div>
                <div style="margin: 15px 0;">
                    <label><strong>URL/Endpoint:</strong></label>
                    <input type="text" id="source-url" style="width: 100%; padding: 8px;" placeholder="https://example.com/feed.rss">
                </div>
                <div style="margin: 15px 0;">
                    <label><strong>Schedule:</strong></label>
                    <select id="schedule-type" style="width: 100%; padding: 8px;">
                        <option value="daily">Daily</option>
                        <option value="interval">Interval (minutes)</option>
                        <option value="weekly">Weekly</option>
                        <option value="continuous">Continuous</option>
                    </select>
                </div>
                <button onclick="addSource()" style="padding: 10px 20px; margin-right: 10px;">Add Source</button>
                <button onclick="cancelAdd()" style="padding: 10px 20px;">Cancel</button>
            </div>
        `);

        const result = await joplin.views.dialogs.open(dialog);
        return result.id === 'ok' ? result.formData : null;
    }

    private async promptForURL(): Promise<string | null> {
        const dialog = await joplin.views.dialogs.create('url-dialog');
        await joplin.views.dialogs.setHtml(dialog, `
            <div style="padding: 20px;">
                <h2>🔗 Harvest URL</h2>
                <label><strong>URL to harvest:</strong></label>
                <input type="text" id="harvest-url" style="width: 100%; padding: 8px;" placeholder="https://example.com/article">
                <button onclick="harvestURL()" style="padding: 10px 20px; margin: 10px 10px 0 0;">Harvest</button>
                <button onclick="cancelHarvest()" style="padding: 10px 20px; margin: 10px 0 0 0;">Cancel</button>
            </div>
        `);

        const result = await joplin.views.dialogs.open(dialog);
        return result.id === 'ok' ? result.formData?.harvestUrl : null;
    }

    // Placeholder methods for complex functionality
    private async startAutomatedHarvesting(): Promise<void> { /* Start automation */ }
    private async stopHarvest(): Promise<void> { /* Stop harvest */ }
    private async harvestSingleSource(): Promise<void> { /* Harvest single source */ }
    private async performQuickHarvest(): Promise<void> { /* Quick harvest */ }
    private async processHarvestedItems(): Promise<void> { /* Process items */ }
    private async transformContent(): Promise<void> { /* Transform content */ }
    private async classifyContent(): Promise<void> { /* Classify content */ }
    private async enhanceContent(): Promise<void> { /* Enhance content */ }
    private async removeDuplicates(): Promise<void> { /* Remove duplicates */ }
    private async manageHarvestSources(): Promise<void> { /* Manage sources */ }
    private async testHarvestSource(): Promise<void> { /* Test source */ }
    private async importSources(): Promise<void> { /* Import sources */ }
    private async exportSources(): Promise<void> { /* Export sources */ }
    private async configureAutomation(): Promise<void> { /* Configure automation */ }
    private async scheduleHarvests(): Promise<void> { /* Schedule harvests */ }
    private async manageHarvestRules(): Promise<void> { /* Manage rules */ }
    private async manageWebhooks(): Promise<void> { /* Manage webhooks */ }
    private async generateHarvestIntelligence(): Promise<void> { /* Generate intelligence */ }
    private async generateContentRecommendations(): Promise<void> { /* Content recommendations */ }
    private async analyzeTrends(): Promise<void> { /* Analyze trends */ }
    private async analyzeSourceQuality(): Promise<void> { /* Source quality */ }
    private async addRSSFeed(): Promise<void> { /* Add RSS feed */ }
    private async configureSocialFeeds(): Promise<void> { /* Social feeds */ }
    private async configureNewsAggregation(): Promise<void> { /* News aggregation */ }
    private async configureResearchFeeds(): Promise<void> { /* Research feeds */ }
    private async configureAPIIntegrations(): Promise<void> { /* API integrations */ }
    private async configureDatabaseConnections(): Promise<void> { /* Database connections */ }
    private async configureCloudStorage(): Promise<void> { /* Cloud storage */ }
    private async configureEmailHarvesting(): Promise<void> { /* Email harvesting */ }
    private async showHarvestQueue(): Promise<void> { /* Show queue */ }
    private async showHarvestHistory(): Promise<void> { /* Show history */ }
    private async showNetworkMap(): Promise<void> { /* Show network map */ }
}

// Initialize plugin
const plugin = new JesterNetHarvesterNetwork();
joplin.plugins.register({
    onStart: async function() {
        await plugin.onStart();
    }
});