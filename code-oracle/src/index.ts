/*
 * JesterNet Code Oracle Plugin for Joplin
 * Copyright (c) 2024 QUANTUM ENCODING LTD
 * 
 * Live Code Intelligence - Where syntax becomes sacred scripture
 */

import joplin from 'api';
import { ContentScriptType, MenuItemLocation, ToolbarButtonLocation } from 'api/types';
import { CodeEngine } from './engine/code-engine';
import { LanguageAnalyzer } from './analyzers/language-analyzer';
import { AICodeProvider } from './providers/ai-provider';
import { CodeOracleInterface } from './interface/oracle-interface';

class JesterNetCodeOracle {
    private engine: CodeEngine;
    private analyzer: LanguageAnalyzer;
    private aiProvider: AICodeProvider;
    private interface: CodeOracleInterface;
    private activeNoteId: string | null = null;

    async onStart() {
        console.info('🔮 JesterNet Code Oracle - Awakening the Divine Intelligence');

        // Initialize core systems
        this.engine = new CodeEngine();
        this.analyzer = new LanguageAnalyzer();
        this.aiProvider = new AICodeProvider();
        this.interface = new CodeOracleInterface();

        // Register code analysis commands
        await this.registerCodeCommands();

        // Register live analysis system
        await this.registerLiveAnalysis();

        // Register AI assistance commands
        await this.registerAIAssistance();

        // Register code documentation generators
        await this.registerDocumentationGenerators();

        // Register code quality analyzers
        await this.registerQualityAnalyzers();

        // Register toolbar and context menus
        await this.registerUserInterface();

        // Start live monitoring
        await this.startLiveMonitoring();

        console.info('✨ Code Oracle - Ready to illuminate your code');
    }

    private async registerCodeCommands() {
        // Main code analysis command
        await joplin.commands.register({
            name: 'oracle.analyzeCode',
            label: 'Code Oracle: Analyze Selected Code',
            iconName: 'fas fa-search',
            execute: async () => {
                const code = await joplin.commands.execute('selectedText');
                if (code) {
                    const analysis = await this.engine.analyzeCode(code);
                    await this.insertAnalysis(analysis);
                }
            }
        });

        // Language-specific analysis
        await joplin.commands.register({
            name: 'oracle.detectLanguage',
            label: 'Code Oracle: Detect Programming Language',
            iconName: 'fas fa-code',
            execute: async () => {
                const code = await joplin.commands.execute('selectedText');
                if (code) {
                    const language = await this.analyzer.detectLanguage(code);
                    await this.interface.showLanguageInfo(language);
                }
            }
        });

        // Security analysis
        await joplin.commands.register({
            name: 'oracle.securityScan',
            label: 'Code Oracle: Security Vulnerability Scan',
            iconName: 'fas fa-shield-alt',
            execute: async () => {
                const code = await joplin.commands.execute('selectedText');
                if (code) {
                    const vulnerabilities = await this.analyzer.scanSecurity(code);
                    await this.insertSecurityReport(vulnerabilities);
                }
            }
        });

        // Performance analysis
        await joplin.commands.register({
            name: 'oracle.performanceAnalysis',
            label: 'Code Oracle: Performance Analysis',
            iconName: 'fas fa-tachometer-alt',
            execute: async () => {
                const code = await joplin.commands.execute('selectedText');
                if (code) {
                    const performance = await this.analyzer.analyzePerformance(code);
                    await this.insertPerformanceReport(performance);
                }
            }
        });
    }

    private async registerLiveAnalysis() {
        // Content script for real-time code highlighting
        await joplin.contentScripts.register(
            ContentScriptType.MarkdownItPlugin,
            'live-code-analysis',
            './contentScripts/liveCodeAnalysis.js'
        );

        // Live syntax checking
        await joplin.commands.register({
            name: 'oracle.toggleLiveSyntax',
            label: 'Code Oracle: Toggle Live Syntax Checking',
            iconName: 'fas fa-bug',
            execute: async () => {
                const enabled = await joplin.settings.value('oracle.liveSyntax');
                await joplin.settings.setValue('oracle.liveSyntax', !enabled);
                
                if (!enabled) {
                    this.startLiveSyntaxChecking();
                } else {
                    this.stopLiveSyntaxChecking();
                }
            }
        });

        // Code complexity meter
        await joplin.commands.register({
            name: 'oracle.showComplexity',
            label: 'Code Oracle: Show Code Complexity',
            iconName: 'fas fa-chart-line',
            execute: async () => {
                await this.showComplexityDashboard();
            }
        });
    }

    private async registerAIAssistance() {
        // Code explanation
        await joplin.commands.register({
            name: 'oracle.explainCode',
            label: 'Code Oracle: Explain This Code',
            iconName: 'fas fa-question-circle',
            execute: async () => {
                const code = await joplin.commands.execute('selectedText');
                if (code) {
                    const explanation = await this.aiProvider.explainCode(code);
                    await this.insertExplanation(explanation);
                }
            }
        });

        // Code optimization suggestions
        await joplin.commands.register({
            name: 'oracle.optimizeCode',
            label: 'Code Oracle: Suggest Optimizations',
            iconName: 'fas fa-magic',
            execute: async () => {
                const code = await joplin.commands.execute('selectedText');
                if (code) {
                    const optimizations = await this.aiProvider.suggestOptimizations(code);
                    await this.insertOptimizations(optimizations);
                }
            }
        });

        // Code refactoring suggestions
        await joplin.commands.register({
            name: 'oracle.refactorSuggestions',
            label: 'Code Oracle: Refactoring Suggestions',
            iconName: 'fas fa-tools',
            execute: async () => {
                const code = await joplin.commands.execute('selectedText');
                if (code) {
                    const suggestions = await this.aiProvider.suggestRefactoring(code);
                    await this.insertRefactoringSuggestions(suggestions);
                }
            }
        });

        // Generate unit tests
        await joplin.commands.register({
            name: 'oracle.generateTests',
            label: 'Code Oracle: Generate Unit Tests',
            iconName: 'fas fa-vial',
            execute: async () => {
                const code = await joplin.commands.execute('selectedText');
                if (code) {
                    const tests = await this.aiProvider.generateTests(code);
                    await this.insertTests(tests);
                }
            }
        });

        // Code documentation generation
        await joplin.commands.register({
            name: 'oracle.generateDocs',
            label: 'Code Oracle: Generate Documentation',
            iconName: 'fas fa-book',
            execute: async () => {
                const code = await joplin.commands.execute('selectedText');
                if (code) {
                    const docs = await this.aiProvider.generateDocumentation(code);
                    await this.insertDocumentation(docs);
                }
            }
        });
    }

    private async registerDocumentationGenerators() {
        // API documentation generator
        await joplin.commands.register({
            name: 'oracle.generateAPI',
            label: 'Code Oracle: Generate API Documentation',
            iconName: 'fas fa-file-code',
            execute: async () => {
                const code = await joplin.commands.execute('selectedText');
                if (code) {
                    const apiDocs = await this.engine.generateAPIDocumentation(code);
                    await this.insertAPIDocumentation(apiDocs);
                }
            }
        });

        // README generator for projects
        await joplin.commands.register({
            name: 'oracle.generateReadme',
            label: 'Code Oracle: Generate README',
            iconName: 'fas fa-readme',
            execute: async () => {
                const projectAnalysis = await this.engine.analyzeProject();
                const readme = await this.aiProvider.generateReadme(projectAnalysis);
                await this.createReadmeNote(readme);
            }
        });

        // Code architecture diagram
        await joplin.commands.register({
            name: 'oracle.architectureDiagram',
            label: 'Code Oracle: Generate Architecture Diagram',
            iconName: 'fas fa-sitemap',
            execute: async () => {
                const code = await joplin.commands.execute('selectedText');
                if (code) {
                    const diagram = await this.engine.generateArchitectureDiagram(code);
                    await this.insertDiagram(diagram);
                }
            }
        });
    }

    private async registerQualityAnalyzers() {
        // Code smell detection
        await joplin.commands.register({
            name: 'oracle.detectSmells',
            label: 'Code Oracle: Detect Code Smells',
            iconName: 'fas fa-nose',
            execute: async () => {
                const code = await joplin.commands.execute('selectedText');
                if (code) {
                    const smells = await this.analyzer.detectCodeSmells(code);
                    await this.insertCodeSmellReport(smells);
                }
            }
        });

        // Dependency analysis
        await joplin.commands.register({
            name: 'oracle.analyzeDependencies',
            label: 'Code Oracle: Analyze Dependencies',
            iconName: 'fas fa-project-diagram',
            execute: async () => {
                const code = await joplin.commands.execute('selectedText');
                if (code) {
                    const deps = await this.analyzer.analyzeDependencies(code);
                    await this.insertDependencyReport(deps);
                }
            }
        });

        // Technical debt calculator
        await joplin.commands.register({
            name: 'oracle.calculateDebt',
            label: 'Code Oracle: Calculate Technical Debt',
            iconName: 'fas fa-credit-card',
            execute: async () => {
                const code = await joplin.commands.execute('selectedText');
                if (code) {
                    const debt = await this.analyzer.calculateTechnicalDebt(code);
                    await this.insertDebtReport(debt);
                }
            }
        });
    }

    private async registerUserInterface() {
        // Add toolbar buttons
        await joplin.views.toolbarButtons.create(
            'oracle-analyze-btn',
            'oracle.analyzeCode',
            ToolbarButtonLocation.EditorToolbar
        );

        await joplin.views.toolbarButtons.create(
            'oracle-explain-btn',
            'oracle.explainCode',
            ToolbarButtonLocation.EditorToolbar
        );

        // Add context menu items
        const contextCommands = [
            'oracle.explainCode',
            'oracle.optimizeCode',
            'oracle.refactorSuggestions',
            'oracle.generateTests',
            'oracle.securityScan',
            'oracle.performanceAnalysis'
        ];

        for (const command of contextCommands) {
            await joplin.views.menuItems.create(
                command + '-context',
                command,
                MenuItemLocation.EditorContextMenu
            );
        }

        // Add to Tools menu
        await joplin.views.menuItems.create(
            'oracle-tools-menu',
            'oracle.analyzeCode',
            MenuItemLocation.Tools,
            { accelerator: 'CmdOrCtrl+Shift+O' }
        );
    }

    private async startLiveMonitoring() {
        // Listen for note changes to provide live feedback
        await joplin.workspace.onNoteChange(async (event: any) => {
            this.activeNoteId = event.id;
            
            const liveSyntax = await joplin.settings.value('oracle.liveSyntax');
            if (liveSyntax) {
                await this.performLiveAnalysis(event.id);
            }
        });

        // Listen for selection changes for context-aware suggestions
        await joplin.workspace.onNoteSelectionChange(async () => {
            const note = await joplin.workspace.selectedNote();
            this.activeNoteId = note ? note.id : null;
        });
    }

    private async performLiveAnalysis(noteId: string) {
        try {
            const note = await joplin.data.get(['notes', noteId], ['body']);
            const codeBlocks = this.engine.extractCodeBlocks(note.body);
            
            for (const block of codeBlocks) {
                const issues = await this.analyzer.findSyntaxErrors(block.content, block.language);
                if (issues.length > 0) {
                    await this.interface.showLiveErrors(issues, block.lineNumber);
                }
            }
        } catch (error) {
            console.error('Live analysis error:', error);
        }
    }

    private async startLiveSyntaxChecking() {
        console.info('🔮 Code Oracle: Live syntax checking enabled');
        await this.interface.showStatusMessage('Live syntax checking enabled', 'success');
    }

    private async stopLiveSyntaxChecking() {
        console.info('🔮 Code Oracle: Live syntax checking disabled');
        await this.interface.showStatusMessage('Live syntax checking disabled', 'info');
    }

    private async showComplexityDashboard() {
        if (!this.activeNoteId) return;
        
        const note = await joplin.data.get(['notes', this.activeNoteId], ['body']);
        const complexity = await this.analyzer.calculateComplexity(note.body);
        await this.interface.showComplexityDashboard(complexity);
    }

    // Analysis insertion methods
    private async insertAnalysis(analysis: any) {
        const formatted = this.interface.formatAnalysisResult(analysis);
        await this.insertAtCursor(formatted);
    }

    private async insertSecurityReport(vulnerabilities: any[]) {
        const report = this.interface.formatSecurityReport(vulnerabilities);
        await this.insertAtCursor(report);
    }

    private async insertPerformanceReport(performance: any) {
        const report = this.interface.formatPerformanceReport(performance);
        await this.insertAtCursor(report);
    }

    private async insertExplanation(explanation: string) {
        const formatted = `\\n\\n🔮 **Code Oracle Explanation:**\\n${explanation}\\n`;
        await this.insertAtCursor(formatted);
    }

    private async insertOptimizations(optimizations: string) {
        const formatted = `\\n\\n⚡ **Optimization Suggestions:**\\n${optimizations}\\n`;
        await this.insertAtCursor(formatted);
    }

    private async insertRefactoringSuggestions(suggestions: string) {
        const formatted = `\\n\\n🔧 **Refactoring Suggestions:**\\n${suggestions}\\n`;
        await this.insertAtCursor(formatted);
    }

    private async insertTests(tests: string) {
        const formatted = `\\n\\n🧪 **Generated Unit Tests:**\\n\`\`\`\\n${tests}\\n\`\`\`\\n`;
        await this.insertAtCursor(formatted);
    }

    private async insertDocumentation(docs: string) {
        const formatted = `\\n\\n📚 **Generated Documentation:**\\n${docs}\\n`;
        await this.insertAtCursor(formatted);
    }

    private async insertAPIDocumentation(apiDocs: string) {
        const formatted = `\\n\\n📋 **API Documentation:**\\n${apiDocs}\\n`;
        await this.insertAtCursor(formatted);
    }

    private async createReadmeNote(readme: string) {
        const title = `README - Generated ${new Date().toISOString().split('T')[0]}`;
        const newNote = await joplin.data.post(['notes'], null, {
            title: title,
            body: readme
        });
        
        await joplin.commands.execute('openNote', newNote.id);
    }

    private async insertDiagram(diagram: string) {
        const formatted = `\\n\\n🏗️ **Architecture Diagram:**\\n\`\`\`mermaid\\n${diagram}\\n\`\`\`\\n`;
        await this.insertAtCursor(formatted);
    }

    private async insertCodeSmellReport(smells: any[]) {
        const report = this.interface.formatCodeSmellReport(smells);
        await this.insertAtCursor(report);
    }

    private async insertDependencyReport(deps: any) {
        const report = this.interface.formatDependencyReport(deps);
        await this.insertAtCursor(report);
    }

    private async insertDebtReport(debt: any) {
        const report = this.interface.formatTechnicalDebtReport(debt);
        await this.insertAtCursor(report);
    }

    private async insertAtCursor(text: string) {
        await joplin.commands.execute('replaceSelection', text);
    }
}

// Initialize plugin
const plugin = new JesterNetCodeOracle();
joplin.plugins.register({
    onStart: async function() {
        await plugin.onStart();
    }
});