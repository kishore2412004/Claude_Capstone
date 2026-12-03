import { query } from '@anthropic-ai/claude-agent-sdk';
import { ReviewReportSchema } from './types/report-types.js';
import { buildOrchestratorPrompt } from './prompts/orchestrator.prompt.js';
import { codeQualityAnalyzer, testCoverageAnalyzer, refactoringSuggester } from './agents/index.js';
import { mcpServersConfig } from './config/mcp.config.js';
import { logger, logReviewStart, logReviewComplete, logReviewError } from './utils/logger.js';
import { ReviewError, ErrorCodes } from './utils/error-handler.js';
/**
 * Main Code Review Orchestrator
 * Coordinates subagents to analyze pull requests and generate comprehensive reports
 */
export class CodeReviewOrchestrator {
    model;
    maxTurns;
    constructor(options = {}) {
        this.model = options.model || process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-5-20250929';
        this.maxTurns = options.maxTurns || 25;
    }
    /**
     * Review a pull request using parallel subagent analysis
     * @param owner - Repository owner
     * @param repo - Repository name
     * @param prNumber - Pull request number
     * @returns Complete review report
     */
    async reviewPullRequest(owner, repo, prNumber) {
        const startTime = Date.now();
        logReviewStart(owner, repo, prNumber);
        try {
            // Build the system prompt for the orchestrator
            const systemPrompt = buildOrchestratorPrompt();
            // Build the user message with PR context
            const userMessage = `Please analyze this pull request and provide a comprehensive code review:
- Owner: ${owner}
- Repository: ${repo}
- PR Number: ${prNumber}

Analyze all files in this PR using the three specialized agents:
1. Use the code-quality-analyzer agent to identify security vulnerabilities, performance issues, and maintainability concerns
2. Use the test-coverage-analyzer agent to evaluate test completeness and suggest tests
3. Use the refactoring-suggester agent to identify modernization and refactoring opportunities

Provide a complete review report with all findings aggregated.`;
            logger.info('Invoking orchestrator with query function', {
                owner,
                repo,
                prNumber,
                model: this.model
            });
            // Create agents map for the query function
            const agents = {
                'code-quality-analyzer': codeQualityAnalyzer,
                'test-coverage-analyzer': testCoverageAnalyzer,
                'refactoring-suggester': refactoringSuggester
            };
            // Create query options
            const queryOptions = {
                model: this.model,
                agents,
                mcpServers: mcpServersConfig,
                maxTurns: this.maxTurns,
                systemPrompt
            };
            // Call the query function with agent coordination
            const response = await query({
                prompt: userMessage,
                options: queryOptions
            });
            // Extract the structured output from the response
            let reviewReport = null;
            let responseText = '';
            let resultCount = 0;
            let finalResult = null;
            // Iterate through the async iterable response
            for await (const result of response) {
                resultCount++;
                // Handle different response types
                if (result && typeof result === 'object') {
                    // Check if this is the final result object with 'result' property
                    if ('result' in result) {
                        finalResult = result.result;
                        logger.info('Found final result object');
                    }
                    if ('structured_output' in result && result.structured_output) {
                        try {
                            reviewReport = result.structured_output;
                            logger.info('Successfully extracted structured output');
                        }
                        catch (e) {
                            logger.warn('Could not parse structured output', { error: String(e) });
                        }
                    }
                    else if ('text' in result && typeof result.text === 'string') {
                        responseText += result.text;
                        // Try to extract JSON from text response
                        try {
                            const jsonMatch = result.text.match(/\{[\s\S]*\}/);
                            if (jsonMatch) {
                                const parsed = JSON.parse(jsonMatch[0]);
                                reviewReport = parsed;
                                logger.info('Successfully parsed JSON from text response');
                            }
                        }
                        catch (e) {
                            logger.warn('Could not parse JSON from response text', { error: String(e) });
                        }
                    }
                }
            }
            // If we don't have a report, try to extract from the final result
            if (!reviewReport && finalResult) {
                try {
                    logger.info('Processing final result', {
                        finalResultType: typeof finalResult,
                        isString: typeof finalResult === 'string',
                        isObject: typeof finalResult === 'object',
                        resultLength: typeof finalResult === 'string' ? finalResult.length : 'n/a'
                    });
                    if (typeof finalResult === 'string') {
                        // Log first 500 chars to see what we're dealing with
                        const preview = finalResult.substring(0, 500);
                        logger.info('Final result string preview', { preview });
                        const jsonMatch = finalResult.match(/\{[\s\S]*\}/);
                        if (jsonMatch) {
                            const parsed = JSON.parse(jsonMatch[0]);
                            reviewReport = parsed;
                            logger.info('Successfully parsed JSON from final result');
                        }
                        else {
                            logger.warn('No JSON object found in final result string');
                        }
                    }
                    else if (typeof finalResult === 'object') {
                        reviewReport = finalResult;
                        logger.info('Successfully extracted report from final result object');
                    }
                }
                catch (e) {
                    logger.warn('Could not extract report from final result', {
                        error: String(e),
                        resultType: typeof finalResult,
                        resultValue: typeof finalResult === 'string' ? finalResult.substring(0, 200) : String(finalResult).substring(0, 200)
                    });
                }
            }
            // If we still don't have a report, try to parse the full response text
            if (!reviewReport && responseText) {
                try {
                    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
                    if (jsonMatch) {
                        const parsed = JSON.parse(jsonMatch[0]);
                        reviewReport = parsed;
                        logger.info('Successfully parsed JSON from full response text');
                    }
                }
                catch (e) {
                    logger.warn('Could not parse JSON from full response text', { error: String(e) });
                }
            }
            // Validate we got a report
            if (!reviewReport) {
                throw new ReviewError('Failed to extract review report from agent response', ErrorCodes.STRUCTURED_OUTPUT_FAILED);
            }
            // Validate the response matches the schema using Zod
            const validationResult = ReviewReportSchema.safeParse(reviewReport);
            if (!validationResult.success) {
                logger.warn('Review report validation failed', {
                    errors: validationResult.error.issues
                });
                // Don't throw, continue with the report as-is for now
            }
            const duration = (Date.now() - startTime) / 1000;
            logReviewComplete(owner, repo, prNumber, reviewReport.summary.overallScore, duration);
            return reviewReport;
        }
        catch (error) {
            const duration = (Date.now() - startTime) / 1000;
            logReviewError(owner, repo, prNumber, error);
            if (error instanceof ReviewError) {
                throw error;
            }
            throw new ReviewError(`Failed to review pull request: ${error.message}`, ErrorCodes.AGENT_FAILED, { originalError: error.message });
        }
    }
}
//# sourceMappingURL=orchestrator.js.map