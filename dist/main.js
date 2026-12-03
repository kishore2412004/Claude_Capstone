import * as dotenv from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';
import { CodeReviewOrchestrator } from './orchestrator.js';
import { ReportGenerator } from './utils/report-generator.js';
import { logger } from './utils/logger.js';
// Load environment variables
dotenv.config();
/**
 * Main entry point for the Claude Multi-Agent Code Review System
 * Usage: npm run dev <owner> <repo> <pr-number>
 */
async function main() {
    const [owner, repo, prStr] = process.argv.slice(2);
    try {
        // ============================================
        // 1. Validate command line arguments
        // ============================================
        if (!owner || !repo || !prStr) {
            console.error('❌ Missing required arguments');
            console.error('Usage: npm run dev <owner> <repo> <pr-number>');
            console.error('Example: npm run dev anthropic anthropic-sdk 123');
            process.exit(1);
        }
        const prNumber = parseInt(prStr, 10);
        if (isNaN(prNumber) || prNumber <= 0) {
            console.error('❌ PR number must be a valid positive integer');
            console.error(`Received: "${prStr}"`);
            process.exit(1);
        }
        // ============================================
        // 2. Validate authentication
        // ============================================
        const hasAnthropicAPI = process.env.ANTHROPIC_API_KEY;
        const hasAWSCredentials = process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY;
        if (!hasAnthropicAPI && !hasAWSCredentials) {
            console.error('❌ Authentication not configured. Please set ONE of the following:');
            console.error('');
            console.error('Option 1 - Anthropic API (recommended for local development):');
            console.error('  ANTHROPIC_API_KEY=sk-ant-...');
            console.error('');
            console.error('Option 2 - AWS Bedrock:');
            console.error('  AWS_ACCESS_KEY_ID=...');
            console.error('  AWS_SECRET_ACCESS_KEY=...');
            console.error('  AWS_REGION=us-east-1 (or your region)');
            process.exit(1);
        }
        if (hasAWSCredentials) {
            if (!process.env.AWS_REGION) {
                console.error('❌ AWS_REGION is required when using AWS Bedrock');
                process.exit(1);
            }
            console.log('🔐 Using AWS Bedrock authentication');
            logger.info('Using AWS Bedrock for authentication');
        }
        else {
            console.log('🔐 Using Anthropic API authentication');
            logger.info('Using Anthropic API for authentication');
        }
        // ============================================
        // 3. Validate ANTHROPIC_MODEL
        // ============================================
        const model = process.env.ANTHROPIC_MODEL;
        if (!model) {
            console.error('❌ ANTHROPIC_MODEL environment variable is required');
            console.error('');
            console.error('For Anthropic API, set:');
            console.error('  ANTHROPIC_MODEL=claude-sonnet-4-5-20250929');
            console.error('  or');
            console.error('  ANTHROPIC_MODEL=claude-haiku-4-5-20251001');
            console.error('');
            console.error('For AWS Bedrock, set:');
            console.error('  ANTHROPIC_MODEL=us.anthropic.claude-sonnet-4-5-20250929-v1:0');
            process.exit(1);
        }
        console.log(`📋 Analyzing PR: ${owner}/${repo}#${prNumber}`);
        console.log(`🤖 Using model: ${model}`);
        console.log('');
        // ============================================
        // 4. Create orchestrator and run analysis
        // ============================================
        const orchestrator = new CodeReviewOrchestrator({ model });
        const reviewReport = await orchestrator.reviewPullRequest(owner, repo, prNumber);
        // ============================================
        // 5. Generate reports in multiple formats
        // ============================================
        console.log('📝 Generating reports...');
        const reportGenerator = new ReportGenerator();
        // Create reports directory if it doesn't exist
        const reportsDir = path.join(process.cwd(), 'reports');
        if (!fs.existsSync(reportsDir)) {
            fs.mkdirSync(reportsDir, { recursive: true });
        }
        // Generate filename based on PR
        const filePrefix = `${owner}-${repo}-pr-${prNumber}`;
        const timestamp = new Date().toISOString().split('T')[0];
        // Generate Markdown report
        const markdownReport = reportGenerator.generateMarkdownReport(reviewReport);
        const mdPath = path.join(reportsDir, `${filePrefix}-${timestamp}.md`);
        fs.writeFileSync(mdPath, markdownReport);
        console.log(`✅ Markdown report: ${mdPath}`);
        // Generate HTML report
        const htmlReport = reportGenerator.generateHTMLReport(reviewReport);
        const htmlPath = path.join(reportsDir, `${filePrefix}-${timestamp}.html`);
        fs.writeFileSync(htmlPath, htmlReport);
        console.log(`✅ HTML report: ${htmlPath}`);
        // Generate JSON report
        const jsonReport = reportGenerator.generateJSONReport(reviewReport);
        const jsonPath = path.join(reportsDir, `${filePrefix}-${timestamp}.json`);
        fs.writeFileSync(jsonPath, jsonReport);
        console.log(`✅ JSON report: ${jsonPath}`);
        // ============================================
        // 6. Print summary to console
        // ============================================
        console.log('');
        console.log('═'.repeat(60));
        console.log('📊 REVIEW SUMMARY');
        console.log('═'.repeat(60));
        console.log(`Overall Score: ${reviewReport.summary.overallScore}/100`);
        console.log(`Files Reviewed: ${reviewReport.summary.totalFiles}`);
        console.log(`Critical Issues: ${reviewReport.summary.criticalIssues}`);
        console.log(`High Priority Tests: ${reviewReport.summary.highPriorityTests}`);
        console.log(`Refactoring Opportunities: ${reviewReport.summary.refactoringOpportunities}`);
        console.log('═'.repeat(60));
        console.log('');
        console.log('✨ Code review complete!');
        console.log('');
    }
    catch (error) {
        console.error('❌ Error during code review:');
        if (error instanceof Error) {
            console.error(`  ${error.message}`);
            logger.error('Code review failed', {
                error: error.message,
                stack: error.stack
            });
        }
        else {
            console.error('  Unknown error occurred');
            logger.error('Code review failed with unknown error', {
                error: String(error)
            });
        }
        process.exit(1);
    }
}
main();
//# sourceMappingURL=main.js.map