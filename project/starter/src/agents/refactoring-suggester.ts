/**
 * Refactoring Suggester Agent Definition
 *
 * Identifies opportunities to improve code structure and modernize patterns.
 */

import { AgentDefinition } from '@anthropic-ai/claude-agent-sdk';
import { REFACTORING_SUGGESTER_PROMPT } from '../prompts/refactoring-suggester.prompt.js';

export const refactoringSuggester: AgentDefinition = {
  prompt: REFACTORING_SUGGESTER_PROMPT,
  description: 'Identifies opportunities to improve code structure and modernization. Analyzes code for extraction, naming, modern language features, and simplification. Provides before/after examples and benefits for each suggestion.'
};
