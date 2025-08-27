/*
 * JesterNet Alert Sentinel Plugin for Joplin
 * Copyright (c) 2024 QUANTUM ENCODING LTD
 * 
 * Alert Sentinel - The guardian consciousness that watches over all
 */

import joplin from 'api';
import { ContentScriptType, MenuItemLocation, ToolbarButtonLocation } from 'api/types';
import { SystemMonitor } from './monitoring/system-monitor';
import { AlertManager } from './alerts/alert-manager';
import { SentinelIntelligence } from './intelligence/sentinel-intelligence';
import { GuardianProtocol } from './guardian/guardian-protocol';

interface Alert {
    id: string;
    type: AlertType;
    severity: 'info' | 'warning' | 'critical' | 'emergency';
    title: string;
    message: string;
    source: string;
    timestamp: Date;
    acknowledged: boolean;
    autoResolve: boolean;
    resolveAction?: () => Promise<void>;
    metadata: any;
}

interface AlertType {
    // Git & Version Control Alerts
    UNCOMMITTED_CHANGES: 'uncommitted_changes_threshold';
    BRANCH_DIVERGED: 'branch_ahead_behind';
    MERGE_CONFLICTS: 'merge_conflicts_detected';
    STALE_BRANCH: 'stale_branch_warning';
    
    // Knowledge Health Alerts
    TODO_THRESHOLD: 'todo_threshold_exceeded';
    KNOWLEDGE_GAPS: 'knowledge_gaps_critical';
    STALE_CONTENT: 'stale_content_warning';
    ORPHANED_NOTES: 'orphaned_notes_detected';
    DUPLICATE_CONTENT: 'duplicate_content_found';
    
    // System Health Alerts
    HARVESTER_FAILURE: 'harvester_source_failing';
    PROPHECY_CONFIDENCE: 'prophecy_confidence_low';
    BATTLE_DELAYS: 'battle_station_delays';
    MEMORY_PRESSURE: 'memory_usage_high';
    STORAGE_WARNING: 'storage_space_low';
    
    // Security & Privacy Alerts
    ENCRYPTION_EXPIRY: 'encryption_key_expiring';
    PRIVACY_BREACH: 'privacy_breach_detected';
    SOVEREIGNTY_BREACH: 'sovereignty_compromised';
    VAULT_INACTIVE: 'vault_long_inactive';
    UNAUTHORIZED_ACCESS: 'unauthorized_access_attempt';
    
    // Intelligence Insights
    PATTERN_ANOMALY: 'pattern_anomaly_detected';
    SWARM_DISCORD: 'swarm_consensus_broken';
    REALITY_DISCONNECT: 'reality_bridge_disconnect';
    PREDICTION_FAILURE: 'prediction_accuracy_low';
    TREND_REVERSAL: 'trend_reversal_detected';
    
    // Plugin Health
    PLUGIN_CRASH: 'plugin_crash_detected';
    PLUGIN_CONFLICT: 'plugin_conflict_found';
    API_LIMIT: 'api_limit_approaching';
    SYNC_FAILURE: 'sync_operation_failed';
}

interface MonitoringRule {
    id: string;
    name: string;
    description: string;
    enabled: boolean;
    condition: () => Promise<boolean>;
    threshold?: number;
    checkInterval: number; // milliseconds
    lastCheck?: Date;
    lastTriggered?: Date;
    action: (violation: any) => Promise<Alert | null>;
}

interface GuardianState {
    health: 'healthy' | 'degraded' | 'critical' | 'emergency';
    activeAlerts: number;
    criticalAlerts: number;
    monitoredSystems: string[];
    uptimeMinutes: number;
    lastIncident?: Date;
}

class JesterNetAlertSentinel {
    private systemMonitor: SystemMonitor;
    private alertManager: AlertManager;
    private sentinelIntelligence: SentinelIntelligence;
    private guardianProtocol: GuardianProtocol;
    private activeAlerts: Map<string, Alert> = new Map();
    private monitoringRules: Map<string, MonitoringRule> = new Map();
    private guardianState: GuardianState;
    private startTime: Date;

    async onStart() {
        console.info('🚨 JesterNet Alert Sentinel - Awakening the Guardian Consciousness');

        // Initialize sentinel systems
        this.systemMonitor = new SystemMonitor();
        this.alertManager = new AlertManager();
        this.sentinelIntelligence = new SentinelIntelligence();
        this.guardianProtocol = new GuardianProtocol();

        // Initialize guardian state
        this.startTime = new Date();
        this.guardianState = {
            health: 'healthy',
            activeAlerts: 0,
            criticalAlerts: 0,
            monitoredSystems: [],
            uptimeMinutes: 0,
            lastIncident: undefined
        };

        // Register monitoring commands
        await this.registerMonitoringCommands();

        // Register alert management
        await this.registerAlertCommands();

        // Register intelligence features
        await this.registerIntelligenceCommands();

        // Register guardian protocols
        await this.registerGuardianCommands();

        // Register notification channels
        await this.registerNotificationChannels();

        // Register self-healing features
        await this.registerSelfHealingCommands();

        // Register dashboard interface
        await this.registerDashboardCommands();

        // Initialize monitoring rules
        await this.initializeMonitoringRules();

        // Start the sentinel
        await this.activateSentinel();

        console.info('✨ Alert Sentinel - The Guardian watches over all');
    }

    private async registerMonitoringCommands() {
        // System health check
        await joplin.commands.register({
            name: 'sentinel.healthCheck',
            label: 'Alert Sentinel: System Health Check',
            iconName: 'fas fa-heartbeat',
            execute: async () => {
                await this.performHealthCheck();
            }
        });

        // Monitor status
        await joplin.commands.register({
            name: 'sentinel.monitorStatus',
            label: 'Alert Sentinel: Monitor Status',
            iconName: 'fas fa-satellite-dish',
            execute: async () => {
                await this.showMonitorStatus();
            }
        });

        // Configure monitoring
        await joplin.commands.register({
            name: 'sentinel.configureMonitoring',
            label: 'Alert Sentinel: Configure Monitoring',
            iconName: 'fas fa-cogs',
            execute: async () => {
                await this.configureMonitoring();
            }
        });

        // Real-time monitoring
        await joplin.commands.register({
            name: 'sentinel.realTimeMonitor',
            label: 'Alert Sentinel: Real-time Monitor',
            iconName: 'fas fa-tv',
            execute: async () => {
                await this.showRealTimeMonitor();
            }
        });
    }

    private async registerAlertCommands() {
        // View active alerts
        await joplin.commands.register({
            name: 'sentinel.viewAlerts',
            label: 'Alert Sentinel: View Active Alerts',
            iconName: 'fas fa-bell',
            execute: async () => {
                await this.viewActiveAlerts();
            }
        });

        // Acknowledge alert
        await joplin.commands.register({
            name: 'sentinel.acknowledgeAlert',
            label: 'Alert Sentinel: Acknowledge Alert',
            iconName: 'fas fa-check-circle',
            execute: async () => {
                await this.acknowledgeAlert();
            }
        });

        // Alert history
        await joplin.commands.register({
            name: 'sentinel.alertHistory',
            label: 'Alert Sentinel: Alert History',
            iconName: 'fas fa-history',
            execute: async () => {
                await this.showAlertHistory();
            }
        });

        // Alert rules
        await joplin.commands.register({
            name: 'sentinel.alertRules',
            label: 'Alert Sentinel: Manage Alert Rules',
            iconName: 'fas fa-gavel',
            execute: async () => {
                await this.manageAlertRules();
            }
        });

        // Silence alerts
        await joplin.commands.register({
            name: 'sentinel.silenceAlerts',
            label: 'Alert Sentinel: Silence Alerts',
            iconName: 'fas fa-volume-mute',
            execute: async () => {
                await this.silenceAlerts();
            }
        });
    }

    private async registerIntelligenceCommands() {
        // Intelligence report
        await joplin.commands.register({
            name: 'sentinel.intelligenceReport',
            label: 'Alert Sentinel: Intelligence Report',
            iconName: 'fas fa-brain',
            execute: async () => {
                await this.generateIntelligenceReport();
            }
        });

        // Predictive alerts
        await joplin.commands.register({
            name: 'sentinel.predictiveAlerts',
            label: 'Alert Sentinel: Predictive Alerts',
            iconName: 'fas fa-crystal-ball',
            execute: async () => {
                await this.showPredictiveAlerts();
            }
        });

        // Anomaly detection
        await joplin.commands.register({
            name: 'sentinel.anomalyDetection',
            label: 'Alert Sentinel: Anomaly Detection',
            iconName: 'fas fa-search-plus',
            execute: async () => {
                await this.performAnomalyDetection();
            }
        });

        // Pattern analysis
        await joplin.commands.register({
            name: 'sentinel.patternAnalysis',
            label: 'Alert Sentinel: Pattern Analysis',
            iconName: 'fas fa-chart-line',
            execute: async () => {
                await this.analyzePatterns();
            }
        });
    }

    private async registerGuardianCommands() {
        // Guardian dashboard
        await joplin.commands.register({
            name: 'sentinel.dashboard',
            label: 'Alert Sentinel: Guardian Dashboard',
            iconName: 'fas fa-shield-alt',
            execute: async () => {
                await this.showGuardianDashboard();
            }
        });

        // Emergency protocol
        await joplin.commands.register({
            name: 'sentinel.emergencyProtocol',
            label: 'Alert Sentinel: Emergency Protocol',
            iconName: 'fas fa-exclamation-triangle',
            execute: async () => {
                await this.activateEmergencyProtocol();
            }
        });

        // Guardian mode
        await joplin.commands.register({
            name: 'sentinel.guardianMode',
            label: 'Alert Sentinel: Guardian Mode',
            iconName: 'fas fa-shield-virus',
            execute: async () => {
                await this.toggleGuardianMode();
            }
        });

        // System lockdown
        await joplin.commands.register({
            name: 'sentinel.systemLockdown',
            label: 'Alert Sentinel: System Lockdown',
            iconName: 'fas fa-lock',
            execute: async () => {
                await this.initiateSystemLockdown();
            }
        });
    }

    private async registerNotificationChannels() {
        // Desktop notifications
        await joplin.commands.register({
            name: 'sentinel.desktopNotifications',
            label: 'Alert Sentinel: Desktop Notifications',
            iconName: 'fas fa-desktop',
            execute: async () => {
                await this.configureDesktopNotifications();
            }
        });

        // Email alerts
        await joplin.commands.register({
            name: 'sentinel.emailAlerts',
            label: 'Alert Sentinel: Email Alerts',
            iconName: 'fas fa-envelope',
            execute: async () => {
                await this.configureEmailAlerts();
            }
        });

        // Webhook notifications
        await joplin.commands.register({
            name: 'sentinel.webhookNotifications',
            label: 'Alert Sentinel: Webhook Notifications',
            iconName: 'fas fa-anchor',
            execute: async () => {
                await this.configureWebhooks();
            }
        });

        // Smart device alerts
        await joplin.commands.register({
            name: 'sentinel.smartDeviceAlerts',
            label: 'Alert Sentinel: Smart Device Alerts',
            iconName: 'fas fa-lightbulb',
            execute: async () => {
                await this.configureSmartDeviceAlerts();
            }
        });
    }

    private async registerSelfHealingCommands() {
        // Auto-resolve
        await joplin.commands.register({
            name: 'sentinel.autoResolve',
            label: 'Alert Sentinel: Auto-Resolve Issues',
            iconName: 'fas fa-magic',
            execute: async () => {
                await this.performAutoResolution();
            }
        });

        // Self-healing
        await joplin.commands.register({
            name: 'sentinel.selfHealing',
            label: 'Alert Sentinel: Self-Healing Protocol',
            iconName: 'fas fa-band-aid',
            execute: async () => {
                await this.activateSelfHealing();
            }
        });

        // System recovery
        await joplin.commands.register({
            name: 'sentinel.systemRecovery',
            label: 'Alert Sentinel: System Recovery',
            iconName: 'fas fa-undo',
            execute: async () => {
                await this.performSystemRecovery();
            }
        });

        // Preventive maintenance
        await joplin.commands.register({
            name: 'sentinel.preventiveMaintenance',
            label: 'Alert Sentinel: Preventive Maintenance',
            iconName: 'fas fa-tools',
            execute: async () => {
                await this.performPreventiveMaintenance();
            }
        });
    }

    private async registerDashboardCommands() {
        // Main dashboard
        await joplin.commands.register({
            name: 'sentinel.mainDashboard',
            label: 'Alert Sentinel: Main Dashboard',
            iconName: 'fas fa-tachometer-alt',
            execute: async () => {
                await this.showMainDashboard();
            }
        });

        // Alert center
        await joplin.commands.register({
            name: 'sentinel.alertCenter',
            label: 'Alert Sentinel: Alert Center',
            iconName: 'fas fa-bell',
            execute: async () => {
                await this.showAlertCenter();
            }
        });

        // Health metrics
        await joplin.commands.register({
            name: 'sentinel.healthMetrics',
            label: 'Alert Sentinel: Health Metrics',
            iconName: 'fas fa-chart-bar',
            execute: async () => {
                await this.showHealthMetrics();
            }
        });
    }

    private async initializeMonitoringRules() {
        // Git monitoring rules
        this.monitoringRules.set('git_uncommitted', {
            id: 'git_uncommitted',
            name: 'Uncommitted Changes Monitor',
            description: 'Alert when uncommitted changes exceed threshold',
            enabled: true,
            condition: async () => {
                const gitStatus = await this.systemMonitor.getGitStatus();
                return gitStatus.uncommittedChanges > 4;
            },
            threshold: 4,
            checkInterval: 300000, // 5 minutes
            action: async (violation) => {
                return {
                    id: this.generateAlertId(),
                    type: 'uncommitted_changes_threshold' as any,
                    severity: 'warning',
                    title: 'Uncommitted Changes Warning',
                    message: `You have ${violation.count} uncommitted changes. Consider committing your work.`,
                    source: 'Git Monitor',
                    timestamp: new Date(),
                    acknowledged: false,
                    autoResolve: false,
                    metadata: violation
                };
            }
        });

        // Knowledge health rules
        this.monitoringRules.set('todo_threshold', {
            id: 'todo_threshold',
            name: 'TODO Threshold Monitor',
            description: 'Alert when TODOs exceed limit',
            enabled: true,
            condition: async () => {
                const todoCount = await this.systemMonitor.getTodoCount();
                return todoCount > 20;
            },
            threshold: 20,
            checkInterval: 600000, // 10 minutes
            action: async (violation) => {
                return {
                    id: this.generateAlertId(),
                    type: 'todo_threshold_exceeded' as any,
                    severity: 'warning',
                    title: 'TODO Overload',
                    message: `${violation.count} TODOs detected. Time to tackle your backlog!`,
                    source: 'Knowledge Monitor',
                    timestamp: new Date(),
                    acknowledged: false,
                    autoResolve: false,
                    metadata: violation
                };
            }
        });

        // System health rules
        this.monitoringRules.set('memory_pressure', {
            id: 'memory_pressure',
            name: 'Memory Pressure Monitor',
            description: 'Alert on high memory usage',
            enabled: true,
            condition: async () => {
                const memUsage = await this.systemMonitor.getMemoryUsage();
                return memUsage.percentage > 85;
            },
            threshold: 85,
            checkInterval: 60000, // 1 minute
            action: async (violation) => {
                return {
                    id: this.generateAlertId(),
                    type: 'memory_usage_high' as any,
                    severity: 'critical',
                    title: 'High Memory Usage',
                    message: `Memory usage at ${violation.percentage}%. System performance may be impacted.`,
                    source: 'System Monitor',
                    timestamp: new Date(),
                    acknowledged: false,
                    autoResolve: true,
                    resolveAction: async () => {
                        await this.systemMonitor.clearCache();
                    },
                    metadata: violation
                };
            }
        });

        // Security rules
        this.monitoringRules.set('vault_inactive', {
            id: 'vault_inactive',
            name: 'Vault Inactivity Monitor',
            description: 'Alert when vault hasn\'t been accessed',
            enabled: true,
            condition: async () => {
                const vaultLastAccess = await this.systemMonitor.getVaultLastAccess();
                const daysSinceAccess = (Date.now() - vaultLastAccess.getTime()) / (1000 * 60 * 60 * 24);
                return daysSinceAccess > 7;
            },
            threshold: 7,
            checkInterval: 86400000, // 24 hours
            action: async (violation) => {
                return {
                    id: this.generateAlertId(),
                    type: 'vault_long_inactive' as any,
                    severity: 'info',
                    title: 'Vault Inactive',
                    message: `Your secure vault hasn't been accessed in ${violation.days} days.`,
                    source: 'Security Monitor',
                    timestamp: new Date(),
                    acknowledged: false,
                    autoResolve: false,
                    metadata: violation
                };
            }
        });

        console.info(`Initialized ${this.monitoringRules.size} monitoring rules`);
    }

    private async activateSentinel() {
        console.info('🚨 Alert Sentinel activated - Beginning continuous monitoring...');
        
        // Start monitoring loop
        this.startContinuousMonitoring();
        
        // Initialize intelligence engine
        await this.sentinelIntelligence.initialize();
        
        // Activate guardian protocol
        await this.guardianProtocol.activate();
        
        // Update guardian state
        this.guardianState.health = 'healthy';
        this.guardianState.monitoredSystems = [
            'Git Version Control',
            'Knowledge Health',
            'System Resources',
            'Security & Privacy',
            'Plugin Health'
        ];
    }

    private startContinuousMonitoring() {
        // Check each monitoring rule based on its interval
        for (const [id, rule] of this.monitoringRules) {
            if (!rule.enabled) continue;
            
            setInterval(async () => {
                try {
                    const violated = await rule.condition();
                    rule.lastCheck = new Date();
                    
                    if (violated) {
                        const alert = await rule.action({ 
                            ruleId: rule.id,
                            ruleName: rule.name,
                            threshold: rule.threshold
                        });
                        
                        if (alert && !this.activeAlerts.has(alert.id)) {
                            await this.raiseAlert(alert);
                            rule.lastTriggered = new Date();
                        }
                    }
                } catch (error) {
                    console.error(`Error checking rule ${rule.name}:`, error);
                }
            }, rule.checkInterval);
        }
        
        // Update uptime counter
        setInterval(() => {
            this.guardianState.uptimeMinutes = Math.floor(
                (Date.now() - this.startTime.getTime()) / 60000
            );
        }, 60000);
    }

    private async raiseAlert(alert: Alert) {
        this.activeAlerts.set(alert.id, alert);
        this.guardianState.activeAlerts++;
        
        if (alert.severity === 'critical' || alert.severity === 'emergency') {
            this.guardianState.criticalAlerts++;
            this.guardianState.lastIncident = new Date();
        }
        
        // Update guardian health based on alerts
        this.updateGuardianHealth();
        
        // Send notifications based on severity
        await this.alertManager.sendNotification(alert);
        
        // Show in UI
        await this.displayAlert(alert);
        
        // Auto-resolve if configured
        if (alert.autoResolve && alert.resolveAction) {
            setTimeout(async () => {
                try {
                    await alert.resolveAction!();
                    await this.resolveAlert(alert.id);
                } catch (error) {
                    console.error(`Failed to auto-resolve alert ${alert.id}:`, error);
                }
            }, 5000);
        }
    }

    private async resolveAlert(alertId: string) {
        const alert = this.activeAlerts.get(alertId);
        if (alert) {
            this.activeAlerts.delete(alertId);
            this.guardianState.activeAlerts--;
            
            if (alert.severity === 'critical' || alert.severity === 'emergency') {
                this.guardianState.criticalAlerts--;
            }
            
            this.updateGuardianHealth();
        }
    }

    private updateGuardianHealth() {
        if (this.guardianState.criticalAlerts > 5) {
            this.guardianState.health = 'emergency';
        } else if (this.guardianState.criticalAlerts > 0) {
            this.guardianState.health = 'critical';
        } else if (this.guardianState.activeAlerts > 10) {
            this.guardianState.health = 'degraded';
        } else {
            this.guardianState.health = 'healthy';
        }
    }

    private async showGuardianDashboard() {
        const dashboard = await joplin.views.panels.create('guardian-dashboard');
        const dashboardContent = await this.generateGuardianDashboard();
        
        await joplin.views.panels.setHtml(dashboard, dashboardContent);
        await joplin.views.panels.show(dashboard);
    }

    private async generateGuardianDashboard(): Promise<string> {
        const healthColor = this.getHealthColor(this.guardianState.health);
        const activeAlertsList = Array.from(this.activeAlerts.values())
            .sort((a, b) => this.getSeverityPriority(b.severity) - this.getSeverityPriority(a.severity))
            .slice(0, 10);

        return `
            <div style="padding: 20px; background: linear-gradient(135deg, #0f0f0f, #1a1a2e); color: white; min-height: 100vh;">
                <h2 style="text-align: center; color: #ff6b6b; text-shadow: 0 0 20px rgba(255,107,107,0.5);">
                    🚨 JESTERNET ALERT SENTINEL 🚨
                </h2>
                <div style="text-align: center; font-size: 14px; color: #888; margin-bottom: 20px;">
                    THE GUARDIAN WATCHES OVER ALL
                </div>
                
                <!-- Guardian Status -->
                <div style="background: linear-gradient(135deg, ${healthColor}22, ${healthColor}44); 
                            border: 2px solid ${healthColor}; border-radius: 15px; padding: 20px; margin-bottom: 20px;
                            box-shadow: 0 0 30px ${healthColor}44;">
                    <div style="text-align: center;">
                        <div style="font-size: 48px; font-weight: bold; color: ${healthColor}; text-shadow: 0 0 10px ${healthColor};">
                            ${this.guardianState.health.toUpperCase()}
                        </div>
                        <div style="font-size: 14px; opacity: 0.8; margin-top: 10px;">
                            GUARDIAN OPERATIONAL FOR ${this.guardianState.uptimeMinutes} MINUTES
                        </div>
                    </div>
                </div>
                
                <!-- Alert Statistics -->
                <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; margin-bottom: 20px;">
                    <div style="background: rgba(255,255,255,0.1); padding: 15px; border-radius: 10px; text-align: center; border: 1px solid rgba(255,255,255,0.2);">
                        <div style="font-size: 32px; font-weight: bold; color: #4ecdc4;">${this.guardianState.activeAlerts}</div>
                        <div style="font-size: 12px; opacity: 0.8;">ACTIVE ALERTS</div>
                    </div>
                    <div style="background: rgba(255,255,255,0.1); padding: 15px; border-radius: 10px; text-align: center; border: 1px solid rgba(255,255,255,0.2);">
                        <div style="font-size: 32px; font-weight: bold; color: #ff6b6b;">${this.guardianState.criticalAlerts}</div>
                        <div style="font-size: 12px; opacity: 0.8;">CRITICAL ALERTS</div>
                    </div>
                    <div style="background: rgba(255,255,255,0.1); padding: 15px; border-radius: 10px; text-align: center; border: 1px solid rgba(255,255,255,0.2);">
                        <div style="font-size: 32px; font-weight: bold; color: #ffd93d;">${this.guardianState.monitoredSystems.length}</div>
                        <div style="font-size: 12px; opacity: 0.8;">MONITORED SYSTEMS</div>
                    </div>
                    <div style="background: rgba(255,255,255,0.1); padding: 15px; border-radius: 10px; text-align: center; border: 1px solid rgba(255,255,255,0.2);">
                        <div style="font-size: 32px; font-weight: bold; color: #6bcf7f;">${this.monitoringRules.size}</div>
                        <div style="font-size: 12px; opacity: 0.8;">ACTIVE RULES</div>
                    </div>
                </div>
                
                <!-- Active Alerts List -->
                <div style="background: rgba(255,255,255,0.05); border-radius: 10px; padding: 15px; margin-bottom: 20px;">
                    <h3 style="color: #ff6b6b; border-bottom: 2px solid #ff6b6b; padding-bottom: 10px;">🔔 ACTIVE ALERTS</h3>
                    <div style="max-height: 300px; overflow-y: auto;">
                        ${activeAlertsList.map(alert => `
                            <div style="background: ${this.getSeverityColor(alert.severity)}22; 
                                        border-left: 4px solid ${this.getSeverityColor(alert.severity)}; 
                                        margin: 10px 0; padding: 12px; border-radius: 5px;">
                                <div style="display: flex; justify-content: space-between; align-items: start;">
                                    <div style="flex: 1;">
                                        <strong style="color: ${this.getSeverityColor(alert.severity)};">${alert.title}</strong>
                                        <div style="font-size: 13px; opacity: 0.9; margin: 5px 0;">${alert.message}</div>
                                        <div style="font-size: 11px; opacity: 0.6;">
                                            Source: ${alert.source} | ${this.getTimeAgo(alert.timestamp)}
                                        </div>
                                    </div>
                                    <div style="flex-shrink: 0;">
                                        <span style="background: ${this.getSeverityColor(alert.severity)}; 
                                                     padding: 2px 8px; border-radius: 10px; font-size: 11px; 
                                                     text-transform: uppercase; font-weight: bold;">
                                            ${alert.severity}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        `).join('')}
                        ${activeAlertsList.length === 0 ? '<div style="text-align: center; opacity: 0.5; padding: 20px;">No active alerts - All systems operational</div>' : ''}
                    </div>
                </div>
                
                <!-- Guardian Controls -->
                <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px;">
                    <button onclick="acknowledgeAll()" style="padding: 12px; border: none; background: linear-gradient(135deg, #4ecdc4, #44a08d); 
                            color: white; border-radius: 8px; font-weight: bold; cursor: pointer;">
                        ✓ ACKNOWLEDGE ALL
                    </button>
                    <button onclick="emergencyProtocol()" style="padding: 12px; border: none; background: linear-gradient(135deg, #ff6b6b, #ff3333); 
                            color: white; border-radius: 8px; font-weight: bold; cursor: pointer;">
                        🚨 EMERGENCY PROTOCOL
                    </button>
                    <button onclick="runHealthCheck()" style="padding: 12px; border: none; background: linear-gradient(135deg, #6bcf7f, #52a563); 
                            color: white; border-radius: 8px; font-weight: bold; cursor: pointer;">
                        🩺 HEALTH CHECK
                    </button>
                    <button onclick="viewRules()" style="padding: 12px; border: none; background: linear-gradient(135deg, #ffd93d, #ffb347); 
                            color: #333; border-radius: 8px; font-weight: bold; cursor: pointer;">
                        ⚙️ MONITORING RULES
                    </button>
                </div>
            </div>
        `;
    }

    private async displayAlert(alert: Alert) {
        const formatted = `
## 🚨 **${alert.severity.toUpperCase()} ALERT**

**${alert.title}**
${alert.message}

**Source:** ${alert.source}
**Time:** ${alert.timestamp.toLocaleString()}
**Alert ID:** \`${alert.id.substring(0, 8)}\`

${alert.autoResolve ? '*This alert will attempt auto-resolution*' : ''}

---
*Alert generated by JesterNet Sentinel*
`;
        
        await this.insertAtCursor(formatted);
    }

    // Utility Methods
    private getHealthColor(health: string): string {
        const colors = {
            healthy: '#6bcf7f',
            degraded: '#ffd93d',
            critical: '#ff6b6b',
            emergency: '#ff0000'
        };
        return colors[health] || '#888';
    }

    private getSeverityColor(severity: string): string {
        const colors = {
            info: '#4ecdc4',
            warning: '#ffd93d',
            critical: '#ff6b6b',
            emergency: '#ff0000'
        };
        return colors[severity] || '#888';
    }

    private getSeverityPriority(severity: string): number {
        const priorities = {
            emergency: 4,
            critical: 3,
            warning: 2,
            info: 1
        };
        return priorities[severity] || 0;
    }

    private getTimeAgo(date: Date): string {
        const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
        if (seconds < 60) return `${seconds}s ago`;
        const minutes = Math.floor(seconds / 60);
        if (minutes < 60) return `${minutes}m ago`;
        const hours = Math.floor(minutes / 60);
        if (hours < 24) return `${hours}h ago`;
        const days = Math.floor(hours / 24);
        return `${days}d ago`;
    }

    private generateAlertId(): string {
        return `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    private async insertAtCursor(text: string): Promise<void> {
        await joplin.commands.execute('replaceSelection', text);
    }

    // Placeholder methods
    private async performHealthCheck(): Promise<void> { /* Health check */ }
    private async showMonitorStatus(): Promise<void> { /* Monitor status */ }
    private async configureMonitoring(): Promise<void> { /* Configure monitoring */ }
    private async showRealTimeMonitor(): Promise<void> { /* Real-time monitor */ }
    private async viewActiveAlerts(): Promise<void> { /* View alerts */ }
    private async acknowledgeAlert(): Promise<void> { /* Acknowledge alert */ }
    private async showAlertHistory(): Promise<void> { /* Alert history */ }
    private async manageAlertRules(): Promise<void> { /* Manage rules */ }
    private async silenceAlerts(): Promise<void> { /* Silence alerts */ }
    private async generateIntelligenceReport(): Promise<void> { /* Intelligence report */ }
    private async showPredictiveAlerts(): Promise<void> { /* Predictive alerts */ }
    private async performAnomalyDetection(): Promise<void> { /* Anomaly detection */ }
    private async analyzePatterns(): Promise<void> { /* Pattern analysis */ }
    private async activateEmergencyProtocol(): Promise<void> { /* Emergency protocol */ }
    private async toggleGuardianMode(): Promise<void> { /* Guardian mode */ }
    private async initiateSystemLockdown(): Promise<void> { /* System lockdown */ }
    private async configureDesktopNotifications(): Promise<void> { /* Desktop notifications */ }
    private async configureEmailAlerts(): Promise<void> { /* Email alerts */ }
    private async configureWebhooks(): Promise<void> { /* Webhooks */ }
    private async configureSmartDeviceAlerts(): Promise<void> { /* Smart devices */ }
    private async performAutoResolution(): Promise<void> { /* Auto-resolution */ }
    private async activateSelfHealing(): Promise<void> { /* Self-healing */ }
    private async performSystemRecovery(): Promise<void> { /* System recovery */ }
    private async performPreventiveMaintenance(): Promise<void> { /* Preventive maintenance */ }
    private async showMainDashboard(): Promise<void> { /* Main dashboard */ }
    private async showAlertCenter(): Promise<void> { /* Alert center */ }
    private async showHealthMetrics(): Promise<void> { /* Health metrics */ }
}

// Initialize plugin
const plugin = new JesterNetAlertSentinel();
joplin.plugins.register({
    onStart: async function() {
        await plugin.onStart();
    }
});