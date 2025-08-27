/*
 * JesterNet AI Provider - AI-powered code analysis and generation
 */

interface AIRequest {
    action: string;
    code: string;
    language?: string;
    model?: string;
    context?: string;
}

interface AIResponse {
    success: boolean;
    result: string;
    confidence?: number;
    suggestions?: string[];
}

export class AICodeProvider {
    private endpoint: string;
    private defaultModel: string;

    constructor() {
        this.endpoint = 'http://localhost:41185/ai'; // JesterNet Chronicle server
        this.defaultModel = 'claude';
    }

    async explainCode(code: string, language?: string): Promise<string> {
        const response = await this.sendAIRequest({
            action: 'explain',
            code,
            language,
            context: 'The user wants a clear, technical explanation of what this code does, how it works, and any important patterns or concepts used.'
        });

        return response.result || 'Unable to generate explanation';
    }

    async suggestOptimizations(code: string, language?: string): Promise<string> {
        const response = await this.sendAIRequest({
            action: 'optimize',
            code,
            language,
            context: 'Analyze this code for performance improvements, algorithmic optimizations, and better practices. Provide specific, actionable suggestions.'
        });

        return response.result || 'No optimization suggestions available';
    }

    async suggestRefactoring(code: string, language?: string): Promise<string> {
        const response = await this.sendAIRequest({
            action: 'refactor',
            code,
            language,
            context: 'Suggest refactoring improvements for better code structure, readability, maintainability, and following best practices.'
        });

        return response.result || 'No refactoring suggestions available';
    }

    async generateTests(code: string, language?: string): Promise<string> {
        const response = await this.sendAIRequest({
            action: 'generate-tests',
            code,
            language,
            context: 'Generate comprehensive unit tests for this code. Include edge cases, error conditions, and normal use cases.'
        });

        return response.result || 'Unable to generate tests';
    }

    async generateDocumentation(code: string, language?: string): Promise<string> {
        const response = await this.sendAIRequest({
            action: 'document',
            code,
            language,
            context: 'Generate comprehensive documentation for this code including function descriptions, parameters, return values, usage examples, and any important notes.'
        });

        return response.result || 'Unable to generate documentation';
    }

    async generateReadme(projectAnalysis: any): Promise<string> {
        const response = await this.sendAIRequest({
            action: 'generate-readme',
            code: JSON.stringify(projectAnalysis),
            context: 'Generate a comprehensive README.md file for this project including description, installation, usage, features, and any other relevant information.'
        });

        return response.result || this.generateFallbackReadme(projectAnalysis);
    }

    async analyzeCodeComplexity(code: string, language?: string): Promise<any> {
        const response = await this.sendAIRequest({
            action: 'analyze-complexity',
            code,
            language,
            context: 'Analyze the complexity of this code and provide insights about cyclomatic complexity, cognitive load, and maintainability concerns.'
        });

        if (response.success) {
            try {
                return JSON.parse(response.result);
            } catch {
                return { analysis: response.result };
            }
        }

        return { analysis: 'Unable to analyze complexity' };
    }

    async detectCodeSmells(code: string, language?: string): Promise<any[]> {
        const response = await this.sendAIRequest({
            action: 'detect-smells',
            code,
            language,
            context: 'Identify code smells in this code including long methods, duplicated code, large classes, inappropriate intimacy, and other maintainability issues.'
        });

        if (response.success) {
            try {
                const result = JSON.parse(response.result);
                return Array.isArray(result) ? result : [result];
            } catch {
                return [{ type: 'general', description: response.result }];
            }
        }

        return [];
    }

    async suggestArchitecture(code: string, language?: string): Promise<string> {
        const response = await this.sendAIRequest({
            action: 'suggest-architecture',
            code,
            language,
            context: 'Analyze this code and suggest architectural improvements, design patterns, or structural changes that would improve the design.'
        });

        return response.result || 'No architectural suggestions available';
    }

    async generateCodeReview(code: string, language?: string): Promise<string> {
        const response = await this.sendAIRequest({
            action: 'code-review',
            code,
            language,
            context: 'Provide a comprehensive code review including feedback on code quality, potential issues, best practices, security concerns, and suggestions for improvement.'
        });

        return response.result || 'Unable to generate code review';
    }

    async explainError(errorMessage: string, code: string, language?: string): Promise<string> {
        const response = await this.sendAIRequest({
            action: 'explain-error',
            code: `Error: ${errorMessage}\\n\\nCode:\\n${code}`,
            language,
            context: 'Explain this error message in the context of the provided code. Include what caused the error and how to fix it.'
        });

        return response.result || 'Unable to explain error';
    }

    async generateCodeFromDescription(description: string, language: string): Promise<string> {
        const response = await this.sendAIRequest({
            action: 'generate-code',
            code: description,
            language,
            context: `Generate ${language} code based on this description. The code should be complete, functional, and follow best practices.`
        });

        return response.result || 'Unable to generate code';
    }

    private async sendAIRequest(request: AIRequest): Promise<AIResponse> {
        try {
            const response = await fetch(this.endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'User-Agent': 'JesterNet-Code-Oracle/1.0'
                },
                body: JSON.stringify({
                    model: request.model || this.defaultModel,
                    action: request.action,
                    content: request.code,
                    language: request.language,
                    context: request.context,
                    timestamp: new Date().toISOString(),
                    source: 'code-oracle'
                })
            });

            if (!response.ok) {
                console.warn(`AI request failed: ${response.statusText}`);
                return this.getFallbackResponse(request);
            }

            const data = await response.json();
            return {
                success: true,
                result: data.result || data.content || data.response,
                confidence: data.confidence,
                suggestions: data.suggestions
            };
        } catch (error) {
            console.error('AI Provider Error:', error);
            return this.getFallbackResponse(request);
        }
    }

    private getFallbackResponse(request: AIRequest): AIResponse {
        const fallbacks = {
            explain: 'This code performs operations based on the provided input. For detailed analysis, ensure the JesterNet Chronicle server is running.',
            optimize: 'Optimization suggestions require AI analysis. Please ensure the JesterNet Chronicle server is accessible.',
            refactor: 'Refactoring suggestions require AI analysis. Please check your connection to the JesterNet Chronicle server.',
            'generate-tests': 'Test generation requires AI assistance. Please verify the JesterNet Chronicle server is running.',
            document: 'Documentation generation requires AI processing. Please ensure proper server connectivity.',
            'generate-readme': this.generateFallbackReadme({}),
            'analyze-complexity': 'Complexity analysis requires AI processing.',
            'detect-smells': 'Code smell detection requires AI analysis.',
            'suggest-architecture': 'Architecture suggestions require AI analysis.',
            'code-review': 'Code review requires AI processing.',
            'explain-error': 'Error explanation requires AI analysis.',
            'generate-code': 'Code generation requires AI assistance.'
        };

        return {
            success: false,
            result: fallbacks[request.action] || 'Analysis requires AI processing. Please ensure the JesterNet Chronicle server is running.',
            confidence: 0
        };
    }

    private generateFallbackReadme(projectAnalysis: any): string {
        return `# Project README

## Overview
This project was analyzed by JesterNet Code Oracle.

## Installation
\`\`\`bash
# Add installation instructions here
npm install
\`\`\`

## Usage
\`\`\`bash
# Add usage examples here
npm start
\`\`\`

## Features
- Feature 1
- Feature 2
- Feature 3

## Development
\`\`\`bash
# Development setup
npm run dev
\`\`\`

## Contributing
Please read the contributing guidelines before submitting pull requests.

## License
Add license information here.

---
*Generated by JesterNet Code Oracle*
`;
    }

    // Health check method
    async checkAIConnection(): Promise<boolean> {
        try {
            const response = await fetch(`${this.endpoint}/health`, {
                method: 'GET',
                timeout: 5000
            });
            return response.ok;
        } catch {
            return false;
        }
    }

    // Set custom endpoint (for different AI services)
    setEndpoint(endpoint: string): void {
        this.endpoint = endpoint;
    }

    // Set default model
    setDefaultModel(model: string): void {
        this.defaultModel = model;
    }

    // Get available models (if supported by the backend)
    async getAvailableModels(): Promise<string[]> {
        try {
            const response = await fetch(`${this.endpoint}/models`);
            if (response.ok) {
                const data = await response.json();
                return data.models || ['claude', 'gpt-4', 'gemini'];
            }
        } catch (error) {
            console.error('Failed to fetch available models:', error);
        }

        return ['claude', 'gpt-4', 'gemini']; // Default fallback
    }
}