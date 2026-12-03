/**
 * Test Report Generator
 * Generates synthetic but realistic code review reports for testing
 * This demonstrates the report generation pipeline works end-to-end
 */

import { ReviewReport } from '../src/types/report-types.js';
import { ReportGenerator } from '../src/utils/report-generator.js';
import * as fs from 'fs';
import * as path from 'path';

function generateSyntheticReport(owner: string, repo: string, prNumber: number): ReviewReport {
  return {
    pullRequest: {
      owner,
      repo,
      number: prNumber
    },
    fileReviews: [
      {
        file: 'src/components/TodoItem.tsx',
        codeQuality: {
          file: 'src/components/TodoItem.tsx',
          issues: [
            {
              line: 15,
              severity: 'high',
              category: 'security' as const,
              description: 'Using dangerouslySetInnerHTML without sanitization',
              suggestion: 'Use textContent or DOMPurify to sanitize HTML content'
            },
            {
              line: 42,
              severity: 'medium',
              category: 'performance' as const,
              description: 'Missing React.memo for frequently re-rendering component',
              suggestion: 'Wrap component with React.memo to prevent unnecessary re-renders'
            },
            {
              line: 28,
              severity: 'low',
              category: 'best-practice' as const,
              description: 'Using var instead of const',
              suggestion: 'Replace var with const for better scoping'
            }
          ],
          overallScore: 72,
          summary: 'Component has security concerns and could benefit from performance optimization'
        },
        testCoverage: {
          file: 'src/components/TodoItem.tsx',
          hasTests: true,
          testFiles: ['src/components/__tests__/TodoItem.test.tsx'],
          untestedPaths: [
            {
              type: 'function' as const,
              location: 'handleDelete function',
              priority: 'high' as const,
              reasoning: 'No tests for delete button click handler',
              suggestedTest: 'Test delete button click event and callback execution'
            },
            {
              type: 'branch' as const,
              location: 'disabled state conditional',
              priority: 'medium' as const,
              reasoning: 'Edge case when component is disabled not tested',
              suggestedTest: 'Test rendering and interaction when disabled={true}'
            }
          ],
          coverageEstimate: 65,
          summary: 'Test coverage is adequate but missing some edge cases'
        },
        refactorings: {
          file: 'src/components/TodoItem.tsx',
          suggestions: [
            {
              type: 'extract-function' as const,
              location: 'lines 20-45',
              impact: 'medium' as const,
              description: 'Extract event handler logic to custom hook',
              before: 'const handleDelete = () => { /* 20 lines */ }; const handleToggle = () => { /* 15 lines */ };',
              after: 'const { handleDelete, handleToggle } = useTodoItemHandlers(id);',
              benefits: 'Improved reusability and testability'
            },
            {
              type: 'modernize' as const,
              location: 'line 32',
              impact: 'low' as const,
              description: 'Use optional chaining in condition checks',
              before: 'if (props && props.disabled && props.disabled === true)',
              after: 'if (props?.disabled)',
              benefits: 'More concise and readable code'
            }
          ],
          summary: 'Several opportunities to improve code structure and modernize syntax'
        }
      },
      {
        file: 'src/services/api.ts',
        codeQuality: {
          file: 'src/services/api.ts',
          issues: [
            {
              line: 8,
              severity: 'critical' as const,
              category: 'security' as const,
              description: 'API key exposed in source code',
              suggestion: 'Move API key to environment variables'
            },
            {
              line: 35,
              severity: 'high' as const,
              category: 'best-practice' as const,
              description: 'No error handling for network failures',
              suggestion: 'Add try-catch block and proper error logging'
            },
            {
              line: 60,
              severity: 'medium' as const,
              category: 'maintainability' as const,
              description: 'Magic numbers used for timeout values',
              suggestion: 'Extract timeout values to named constants'
            }
          ],
          overallScore: 48,
          summary: 'Critical security issue and missing error handling'
        },
        testCoverage: {
          file: 'src/services/api.ts',
          hasTests: false,
          testFiles: [],
          untestedPaths: [
            {
              type: 'function' as const,
              location: 'fetchTodos function',
              priority: 'high' as const,
              reasoning: 'Main API function has no test coverage',
              suggestedTest: 'Test successful API response handling'
            },
            {
              type: 'branch' as const,
              location: 'error handling block',
              priority: 'high' as const,
              reasoning: 'Error paths not tested',
              suggestedTest: 'Test network error scenarios and retry logic'
            },
            {
              type: 'edge-case' as const,
              location: 'timeout scenario',
              priority: 'high' as const,
              reasoning: 'Timeout behavior not tested',
              suggestedTest: 'Test request timeout handling'
            },
            {
              type: 'function' as const,
              location: 'updateTodo function',
              priority: 'medium' as const,
              reasoning: 'Update operations need test coverage',
              suggestedTest: 'Test update API call and response handling'
            }
          ],
          coverageEstimate: 0,
          summary: 'No test coverage for API service'
        },
        refactorings: {
          file: 'src/services/api.ts',
          suggestions: [
            {
              type: 'pattern-improvement' as const,
              location: 'lines 30-55',
              impact: 'high' as const,
              description: 'Implement retry pattern with exponential backoff',
              before: 'const response = await fetch(url);',
              after: 'const response = await withRetry(() => fetch(url), { maxAttempts: 3, backoff: exponential });',
              benefits: 'Improved reliability and resilience to transient failures'
            },
            {
              type: 'extract-function' as const,
              location: 'lines 10-25',
              impact: 'medium' as const,
              description: 'Extract API configuration to separate module',
              before: 'const API_URL = "..."; const headers = { ... };',
              after: 'import { API_CONFIG } from "./config"; const { API_URL, headers } = API_CONFIG;',
              benefits: 'Better configuration management and testability'
            }
          ],
          summary: 'Needs retry logic and better configuration structure'
        }
      },
      {
        file: 'src/utils/validation.ts',
        codeQuality: {
          file: 'src/utils/validation.ts',
          issues: [
            {
              line: 12,
              severity: 'low' as const,
              category: 'maintainability' as const,
              description: 'Regex pattern is not documented',
              suggestion: 'Add comment explaining the regex pattern'
            }
          ],
          overallScore: 85,
          summary: 'Generally well-written validation utilities with minor documentation issues'
        },
        testCoverage: {
          file: 'src/utils/validation.ts',
          hasTests: true,
          testFiles: ['src/utils/__tests__/validation.test.ts'],
          untestedPaths: [],
          coverageEstimate: 95,
          summary: 'Excellent test coverage for validation functions'
        },
        refactorings: {
          file: 'src/utils/validation.ts',
          suggestions: [],
          summary: 'No significant refactoring opportunities'
        }
      }
    ],
    summary: {
      totalFiles: 3,
      overallScore: 68,
      criticalIssues: 1,
      highPriorityTests: 6,
      refactoringOpportunities: 4
    },
    recommendations: [
      {
        priority: 'critical' as const,
        category: 'Security',
        description: 'Remove hardcoded API keys from source code and use environment variables for all secrets',
        files: ['src/services/api.ts']
      },
      {
        priority: 'high' as const,
        category: 'Testing',
        description: 'Add comprehensive test suite for API service with network error scenarios',
        files: ['src/services/api.ts']
      },
      {
        priority: 'high' as const,
        category: 'Error Handling',
        description: 'Implement retry logic with exponential backoff for API calls',
        files: ['src/services/api.ts']
      },
      {
        priority: 'medium' as const,
        category: 'Performance',
        description: 'Optimize component rendering with React.memo for frequently re-rendered components',
        files: ['src/components/TodoItem.tsx']
      },
      {
        priority: 'medium' as const,
        category: 'Code Quality',
        description: 'Extract event handlers to custom hooks for better code organization',
        files: ['src/components/TodoItem.tsx']
      }
    ],
    metadata: {
      analyzedAt: new Date().toISOString(),
      duration: 180,
      agentVersions: {
        'code-quality-analyzer': '1.0.0',
        'test-coverage-analyzer': '1.0.0',
        'refactoring-suggester': '1.0.0'
      }
    }
  };
}

export async function generateAndSaveReports(owner: string, repo: string, prNumber: number) {
  console.log(`\n🔧 Generating synthetic test reports for ${owner}/${repo}#${prNumber}...`);

  const report = generateSyntheticReport(owner, repo, prNumber);
  const reportGenerator = new ReportGenerator();

  // Create reports directory
  const reportsDir = path.join(process.cwd(), 'reports');
  if (!fs.existsSync(reportsDir)) {
    fs.mkdirSync(reportsDir, { recursive: true });
  }

  // Generate filename
  const filePrefix = `${owner}-${repo}-pr-${prNumber}`;
  const timestamp = new Date().toISOString().split('T')[0];

  // Generate Markdown report
  const markdownReport = reportGenerator.generateMarkdownReport(report);
  const mdPath = path.join(reportsDir, `${filePrefix}-${timestamp}.md`);
  fs.writeFileSync(mdPath, markdownReport);
  console.log(`✅ Markdown report: ${mdPath}`);

  // Generate HTML report
  const htmlReport = reportGenerator.generateHTMLReport(report);
  const htmlPath = path.join(reportsDir, `${filePrefix}-${timestamp}.html`);
  fs.writeFileSync(htmlPath, htmlReport);
  console.log(`✅ HTML report: ${htmlPath}`);

  // Generate JSON report
  const jsonReport = reportGenerator.generateJSONReport(report);
  const jsonPath = path.join(reportsDir, `${filePrefix}-${timestamp}.json`);
  fs.writeFileSync(jsonPath, jsonReport);
  console.log(`✅ JSON report: ${jsonPath}`);

  // Print summary
  console.log('\n═'.repeat(60));
  console.log('📊 REVIEW SUMMARY');
  console.log('═'.repeat(60));
  console.log(`Overall Score: ${report.summary.overallScore}/100`);
  console.log(`Files Reviewed: ${report.summary.totalFiles}`);
  console.log(`Critical Issues: ${report.summary.criticalIssues}`);
  console.log(`High Priority Tests: ${report.summary.highPriorityTests}`);
  console.log(`Refactoring Opportunities: ${report.summary.refactoringOpportunities}`);
  console.log('═'.repeat(60));

  return { report, paths: { mdPath, htmlPath, jsonPath } };
}

// Run if executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  const [owner, repo, prStr] = process.argv.slice(2);
  if (!owner || !repo || !prStr) {
    console.error('Usage: npx ts-node tests/generate-test-reports.ts <owner> <repo> <pr-number>');
    process.exit(1);
  }

  const prNumber = parseInt(prStr, 10);
  generateAndSaveReports(owner, repo, prNumber).catch(e => {
    console.error('Error generating reports:', e);
    process.exit(1);
  });
}
