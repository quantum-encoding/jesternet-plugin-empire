/*
 * JesterNet Code Engine - Core analysis and processing
 */

interface CodeBlock {
    content: string;
    language: string;
    lineNumber: number;
    startPos: number;
    endPos: number;
}

interface AnalysisResult {
    language: string;
    complexity: number;
    linesOfCode: number;
    maintainabilityIndex: number;
    suggestions: string[];
    issues: Issue[];
    metrics: CodeMetrics;
}

interface Issue {
    type: 'error' | 'warning' | 'info';
    line: number;
    message: string;
    severity: 'critical' | 'high' | 'medium' | 'low';
}

interface CodeMetrics {
    cyclomaticComplexity: number;
    cognitiveComplexity: number;
    linesOfCode: number;
    duplicatedLines: number;
    technicalDebt: string;
    testCoverage: number;
}

export class CodeEngine {
    private supportedLanguages = [
        'javascript', 'typescript', 'python', 'rust', 'go', 'java', 
        'cpp', 'c', 'csharp', 'php', 'ruby', 'scala', 'kotlin',
        'swift', 'dart', 'sql', 'html', 'css', 'yaml', 'json'
    ];

    async analyzeCode(code: string, language?: string): Promise<AnalysisResult> {
        const detectedLanguage = language || await this.detectLanguage(code);
        
        const metrics = await this.calculateMetrics(code, detectedLanguage);
        const issues = await this.findIssues(code, detectedLanguage);
        const suggestions = await this.generateSuggestions(code, detectedLanguage, metrics);
        
        return {
            language: detectedLanguage,
            complexity: metrics.cyclomaticComplexity,
            linesOfCode: metrics.linesOfCode,
            maintainabilityIndex: this.calculateMaintainabilityIndex(metrics),
            suggestions,
            issues,
            metrics
        };
    }

    extractCodeBlocks(markdown: string): CodeBlock[] {
        const blocks: CodeBlock[] = [];
        const codeBlockRegex = /```(\\w+)?\\n([\\s\\S]*?)```/g;
        let match;
        let lineNumber = 1;

        while ((match = codeBlockRegex.exec(markdown)) !== null) {
            const language = match[1] || 'text';
            const content = match[2];
            const startPos = match.index;
            const endPos = match.index + match[0].length;
            
            // Calculate line number
            const beforeBlock = markdown.substring(0, startPos);
            lineNumber = beforeBlock.split('\\n').length;

            blocks.push({
                content: content.trim(),
                language,
                lineNumber,
                startPos,
                endPos
            });
        }

        return blocks;
    }

    private async detectLanguage(code: string): Promise<string> {
        // Simple heuristic-based language detection
        const patterns = {
            javascript: [/function\\s+\\w+/, /const\\s+\\w+\\s*=/, /=>/],
            typescript: [/interface\\s+\\w+/, /type\\s+\\w+\\s*=/, /:.*=>/, /as\\s+\\w+/],
            python: [/def\\s+\\w+/, /import\\s+\\w+/, /from\\s+\\w+\\s+import/, /if\\s+__name__\\s*==\\s*[\"']__main__[\"']/],
            rust: [/fn\\s+\\w+/, /let\\s+mut/, /struct\\s+\\w+/, /impl\\s+\\w+/],
            go: [/func\\s+\\w+/, /package\\s+\\w+/, /import\\s*\\(/, /var\\s+\\w+/],
            java: [/public\\s+class/, /public\\s+static\\s+void/, /import\\s+java/],
            cpp: [/#include\\s*</, /std::/, /namespace\\s+\\w+/, /class\\s+\\w+/],
            c: [/#include\\s*</, /int\\s+main/, /printf\\s*\\(/, /malloc\\s*\\(/],
            csharp: [/using\\s+System/, /namespace\\s+\\w+/, /public\\s+class/, /Console\\.WriteLine/],
            php: [/<\\?php/, /\\$\\w+/, /function\\s+\\w+/, /echo\\s+/],
            ruby: [/def\\s+\\w+/, /class\\s+\\w+/, /require\\s+/, /puts\\s+/],
            sql: [/SELECT\\s+/, /FROM\\s+/, /WHERE\\s+/, /INSERT\\s+INTO/],
            yaml: [/^\\s*\\w+:\\s*/, /^\\s*-\\s+/, /\\${/, /!!\\w+/],
            json: [/^\\s*{/, /^\\s*\\[/, /\"\\w+\":\\s*/, /:\\s*\\[/]
        };

        for (const [lang, regexes] of Object.entries(patterns)) {
            const matches = regexes.filter(regex => regex.test(code)).length;
            if (matches >= 2) {
                return lang;
            }
        }

        return 'text';
    }

    private async calculateMetrics(code: string, language: string): Promise<CodeMetrics> {
        const lines = code.split('\\n');
        const nonEmptyLines = lines.filter(line => line.trim().length > 0);
        
        return {
            cyclomaticComplexity: this.calculateCyclomaticComplexity(code, language),
            cognitiveComplexity: this.calculateCognitiveComplexity(code, language),
            linesOfCode: nonEmptyLines.length,
            duplicatedLines: this.findDuplicatedLines(lines),
            technicalDebt: this.calculateTechnicalDebt(code, language),
            testCoverage: 0 // Would need actual test execution
        };
    }

    private calculateCyclomaticComplexity(code: string, language: string): number {
        const complexityPatterns = {
            javascript: [/if\\s*\\(/, /else\\s+if/, /while\\s*\\(/, /for\\s*\\(/, /case\\s+/, /catch\\s*\\(/, /&&/, /\\|\\|/],
            typescript: [/if\\s*\\(/, /else\\s+if/, /while\\s*\\(/, /for\\s*\\(/, /case\\s+/, /catch\\s*\\(/, /&&/, /\\|\\|/],
            python: [/if\\s+/, /elif\\s+/, /while\\s+/, /for\\s+/, /except\\s*:/, /and\\b/, /or\\b/],
            rust: [/if\\s+/, /else\\s+if/, /while\\s+/, /for\\s+/, /match\\s+/, /&&/, /\\|\\|/],
            java: [/if\\s*\\(/, /else\\s+if/, /while\\s*\\(/, /for\\s*\\(/, /case\\s+/, /catch\\s*\\(/, /&&/, /\\|\\|/]
        };

        const patterns = complexityPatterns[language] || complexityPatterns.javascript;
        let complexity = 1; // Base complexity

        for (const pattern of patterns) {
            const matches = code.match(new RegExp(pattern.source, 'g'));
            if (matches) {
                complexity += matches.length;
            }
        }

        return complexity;
    }

    private calculateCognitiveComplexity(code: string, language: string): number {
        // Simplified cognitive complexity calculation
        const nestingLevel = this.calculateNestingLevel(code, language);
        const logicalOperators = (code.match(/(&&|\\|\\||and\\b|or\\b)/g) || []).length;
        const switchStatements = (code.match(/(switch|match)\\s*\\(/g) || []).length;
        
        return nestingLevel * 2 + logicalOperators + switchStatements * 3;
    }

    private calculateNestingLevel(code: string, language: string): number {
        const lines = code.split('\\n');
        let maxNesting = 0;
        let currentNesting = 0;

        for (const line of lines) {
            const trimmed = line.trim();
            
            // Increase nesting for control structures
            if (this.isControlStructure(trimmed, language)) {
                currentNesting++;
                maxNesting = Math.max(maxNesting, currentNesting);
            }
            
            // Decrease nesting for closing braces
            if (this.isClosingStructure(trimmed, language)) {
                currentNesting = Math.max(0, currentNesting - 1);
            }
        }

        return maxNesting;
    }

    private isControlStructure(line: string, language: string): boolean {
        const patterns = {
            javascript: /^(if|while|for|try|function|class|switch)\\s*\\(/,
            typescript: /^(if|while|for|try|function|class|switch|interface)\\s*\\(/,
            python: /^(if|while|for|try|def|class|with)\\s+/,
            rust: /^(if|while|for|match|fn|impl|struct)\\s+/,
            java: /^(if|while|for|try|public|private|class|switch)\\s+/
        };

        const pattern = patterns[language] || patterns.javascript;
        return pattern.test(line);
    }

    private isClosingStructure(line: string, language: string): boolean {
        if (language === 'python') {
            // Python uses indentation, harder to detect closures
            return false;
        }
        return line === '}' || line === '})' || line === '};';
    }

    private findDuplicatedLines(lines: string[]): number {
        const lineCount = new Map<string, number>();
        let duplicated = 0;

        for (const line of lines) {
            const trimmed = line.trim();
            if (trimmed.length > 10) { // Only consider meaningful lines
                const count = lineCount.get(trimmed) || 0;
                lineCount.set(trimmed, count + 1);
                
                if (count === 1) { // First duplicate found
                    duplicated += 2; // Original + first duplicate
                } else if (count > 1) {
                    duplicated += 1; // Additional duplicates
                }
            }
        }

        return duplicated;
    }

    private calculateTechnicalDebt(code: string, language: string): string {
        const issues = this.findBasicIssues(code, language);
        const debtMinutes = issues.length * 15; // 15 minutes per issue
        
        if (debtMinutes < 60) {
            return `${debtMinutes}min`;
        } else if (debtMinutes < 1440) {
            return `${Math.round(debtMinutes / 60)}h`;
        } else {
            return `${Math.round(debtMinutes / 1440)}d`;
        }
    }

    private findBasicIssues(code: string, language: string): string[] {
        const issues: string[] = [];
        
        // Long lines
        const lines = code.split('\\n');
        lines.forEach((line, index) => {
            if (line.length > 120) {
                issues.push(`Line ${index + 1}: Line too long (${line.length} characters)`);
            }
        });

        // TODO/FIXME comments
        const todos = code.match(/(TODO|FIXME|HACK|XXX).*$/gm);
        if (todos) {
            issues.push(...todos.map(todo => `Unresolved: ${todo.trim()}`));
        }

        // Magic numbers (simplified)
        const magicNumbers = code.match(/\\b\\d{2,}\\b/g);
        if (magicNumbers) {
            issues.push(`${magicNumbers.length} potential magic numbers found`);
        }

        return issues;
    }

    private async findIssues(code: string, language: string): Promise<Issue[]> {
        const issues: Issue[] = [];
        const lines = code.split('\\n');

        lines.forEach((line, index) => {
            // Check for common issues
            if (line.trim().length === 0) return;

            // Long parameter lists
            if (line.includes('(') && line.includes(')')) {
                const paramCount = (line.match(/,/g) || []).length + 1;
                if (paramCount > 5) {
                    issues.push({
                        type: 'warning',
                        line: index + 1,
                        message: `Function has ${paramCount} parameters (consider reducing)`,
                        severity: 'medium'
                    });
                }
            }

            // Nested ternary operators
            const ternaryCount = (line.match(/\\?.*:/g) || []).length;
            if (ternaryCount > 1) {
                issues.push({
                    type: 'warning',
                    line: index + 1,
                    message: 'Nested ternary operators reduce readability',
                    severity: 'low'
                });
            }

            // Empty catch blocks (simplified)
            if (line.includes('catch') && line.includes('{}')) {
                issues.push({
                    type: 'error',
                    line: index + 1,
                    message: 'Empty catch block',
                    severity: 'high'
                });
            }
        });

        return issues;
    }

    private async generateSuggestions(code: string, language: string, metrics: CodeMetrics): Promise<string[]> {
        const suggestions: string[] = [];

        if (metrics.cyclomaticComplexity > 10) {
            suggestions.push('Consider breaking down complex functions into smaller ones');
        }

        if (metrics.linesOfCode > 100) {
            suggestions.push('This function is quite long. Consider splitting it into smaller functions');
        }

        if (metrics.duplicatedLines > 5) {
            suggestions.push('Remove duplicated code by extracting common functionality');
        }

        // Language-specific suggestions
        switch (language) {
            case 'javascript':
            case 'typescript':
                if (code.includes('var ')) {
                    suggestions.push('Use const/let instead of var for better scoping');
                }
                if (code.includes('==') && !code.includes('===')) {
                    suggestions.push('Use strict equality (===) instead of loose equality (==)');
                }
                break;
            
            case 'python':
                if (code.includes('import *')) {
                    suggestions.push('Avoid wildcard imports, import specific modules instead');
                }
                break;
            
            case 'rust':
                if (code.includes('unwrap()')) {
                    suggestions.push('Consider proper error handling instead of unwrap()');
                }
                break;
        }

        return suggestions;
    }

    private calculateMaintainabilityIndex(metrics: CodeMetrics): number {
        // Simplified maintainability index calculation
        const baseScore = 100;
        const complexityPenalty = metrics.cyclomaticComplexity * 2;
        const sizePenalty = Math.log(metrics.linesOfCode) * 5;
        const duplicatePenalty = metrics.duplicatedLines * 3;
        
        return Math.max(0, baseScore - complexityPenalty - sizePenalty - duplicatePenalty);
    }

    async generateAPIDocumentation(code: string): Promise<string> {
        // Extract function signatures, classes, interfaces
        const functions = this.extractFunctions(code);
        const classes = this.extractClasses(code);
        
        let apiDoc = '# API Documentation\\n\\n';
        
        if (classes.length > 0) {
            apiDoc += '## Classes\\n\\n';
            for (const cls of classes) {
                apiDoc += `### ${cls.name}\\n\\n${cls.description}\\n\\n`;
                if (cls.methods.length > 0) {
                    apiDoc += '#### Methods\\n\\n';
                    for (const method of cls.methods) {
                        apiDoc += `- **${method.name}**: ${method.description}\\n`;
                    }
                    apiDoc += '\\n';
                }
            }
        }
        
        if (functions.length > 0) {
            apiDoc += '## Functions\\n\\n';
            for (const func of functions) {
                apiDoc += `### ${func.name}\\n\\n${func.description}\\n\\n`;
                apiDoc += `**Parameters:** ${func.parameters.join(', ')}\\n\\n`;
                apiDoc += `**Returns:** ${func.returnType}\\n\\n`;
            }
        }
        
        return apiDoc;
    }

    private extractFunctions(code: string): any[] {
        const functions = [];
        const functionRegex = /(?:function|def|fn)\\s+(\\w+)\\s*\\(([^)]*)\\)/g;
        let match;
        
        while ((match = functionRegex.exec(code)) !== null) {
            const name = match[1];
            const params = match[2].split(',').map(p => p.trim()).filter(p => p);
            
            functions.push({
                name,
                parameters: params,
                returnType: 'unknown',
                description: `Function ${name} with ${params.length} parameter(s)`
            });
        }
        
        return functions;
    }

    private extractClasses(code: string): any[] {
        const classes = [];
        const classRegex = /class\\s+(\\w+)/g;
        let match;
        
        while ((match = classRegex.exec(code)) !== null) {
            const name = match[1];
            const methods = this.extractMethodsFromClass(code, name);
            
            classes.push({
                name,
                description: `Class ${name}`,
                methods
            });
        }
        
        return classes;
    }

    private extractMethodsFromClass(code: string, className: string): any[] {
        // Simplified method extraction
        const methods = [];
        const lines = code.split('\\n');
        let inClass = false;
        
        for (const line of lines) {
            if (line.includes(`class ${className}`)) {
                inClass = true;
                continue;
            }
            
            if (inClass && (line.includes('function') || line.includes('def') || line.includes('fn'))) {
                const methodMatch = line.match(/(function|def|fn)\\s+(\\w+)/);
                if (methodMatch) {
                    methods.push({
                        name: methodMatch[2],
                        description: `Method ${methodMatch[2]}`
                    });
                }
            }
            
            // Simple class end detection
            if (inClass && line.trim() === '}' && line.indexOf('}') < 2) {
                inClass = false;
            }
        }
        
        return methods;
    }

    async generateArchitectureDiagram(code: string): Promise<string> {
        // Generate a simple Mermaid diagram based on code structure
        const functions = this.extractFunctions(code);
        const classes = this.extractClasses(code);
        
        let diagram = 'graph TD\\n';
        
        // Add classes
        for (const cls of classes) {
            diagram += `  ${cls.name}[${cls.name}]\\n`;
            for (const method of cls.methods) {
                diagram += `  ${cls.name} --> ${method.name}\\n`;
            }
        }
        
        // Add standalone functions
        for (const func of functions) {
            diagram += `  ${func.name}[${func.name}()]\\n`;
        }
        
        return diagram;
    }

    async analyzeProject(): Promise<any> {
        // This would analyze an entire project structure
        return {
            name: 'Current Project',
            description: 'Generated project analysis',
            technologies: [],
            structure: {}
        };
    }
}