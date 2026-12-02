/**
 * Code Quality Analyzer Agent Definition
 *
 * Analyzes code for security vulnerabilities, performance issues, and maintainability concerns.
 */

import { AgentDefinition } from '@anthropic-ai/claude-agent-sdk';
import { CODE_QUALITY_ANALYZER_PROMPT } from '../prompts/code-quality-analyzer.prompt.js';

export const codeQualityAnalyzer: AgentDefinition = {
  prompt: CODE_QUALITY_ANALYZER_PROMPT,
  description: 'Analyzes code for security vulnerabilities, performance issues, maintainability concerns, and best practices violations. Examines source files, identifies issues with line numbers and severity, and provides actionable suggestions.'
};
