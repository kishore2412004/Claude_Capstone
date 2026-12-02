/**
 * Test Coverage Analyzer Agent Definition
 *
 * Evaluates test completeness and suggests specific test cases.
 */

import { AgentDefinition } from '@anthropic-ai/claude-agent-sdk';
import { TEST_COVERAGE_ANALYZER_PROMPT } from '../prompts/test-coverage-analyzer.prompt.js';

export const testCoverageAnalyzer: AgentDefinition = {
  prompt: TEST_COVERAGE_ANALYZER_PROMPT,
  description: 'Evaluates test coverage for source files and suggests specific test cases. Compares source code with test files, identifies untested functions and edge cases, estimates coverage, and prioritizes test suggestions by criticality.'
};
