import { z } from 'zod';
/**
 * Structured output schemas for subagent analysis results
 * Uses Zod for runtime validation and converts to JSON Schema for SDK
 */
export declare const CodeQualityResultSchema: z.ZodObject<{
    file: z.ZodString;
    issues: z.ZodArray<z.ZodObject<{
        line: z.ZodNumber;
        severity: z.ZodEnum<{
            critical: "critical";
            high: "high";
            medium: "medium";
            low: "low";
            info: "info";
        }>;
        category: z.ZodEnum<{
            security: "security";
            performance: "performance";
            maintainability: "maintainability";
            style: "style";
            "bug-risk": "bug-risk";
            "best-practice": "best-practice";
        }>;
        description: z.ZodString;
        suggestion: z.ZodString;
    }, z.core.$strip>>;
    overallScore: z.ZodNumber;
    summary: z.ZodString;
}, z.core.$strip>;
export declare const TestCoverageResultSchema: z.ZodObject<{
    file: z.ZodString;
    hasTests: z.ZodBoolean;
    testFiles: z.ZodArray<z.ZodString>;
    untestedPaths: z.ZodArray<z.ZodObject<{
        type: z.ZodEnum<{
            function: "function";
            class: "class";
            branch: "branch";
            "edge-case": "edge-case";
        }>;
        location: z.ZodString;
        priority: z.ZodEnum<{
            critical: "critical";
            high: "high";
            medium: "medium";
            low: "low";
        }>;
        reasoning: z.ZodString;
        suggestedTest: z.ZodString;
    }, z.core.$strip>>;
    coverageEstimate: z.ZodNumber;
    summary: z.ZodString;
}, z.core.$strip>;
export declare const RefactoringSuggestionSchema: z.ZodObject<{
    file: z.ZodString;
    suggestions: z.ZodArray<z.ZodObject<{
        type: z.ZodEnum<{
            "extract-function": "extract-function";
            rename: "rename";
            modernize: "modernize";
            simplify: "simplify";
            "pattern-improvement": "pattern-improvement";
        }>;
        location: z.ZodString;
        impact: z.ZodEnum<{
            high: "high";
            medium: "medium";
            low: "low";
        }>;
        description: z.ZodString;
        before: z.ZodString;
        after: z.ZodString;
        benefits: z.ZodString;
    }, z.core.$strip>>;
    summary: z.ZodString;
}, z.core.$strip>;
export type CodeQualityResult = z.infer<typeof CodeQualityResultSchema>;
export type TestCoverageResult = z.infer<typeof TestCoverageResultSchema>;
export type RefactoringSuggestion = z.infer<typeof RefactoringSuggestionSchema>;
type JsonSchema = Record<string, unknown>;
/**
 * Convert Zod schemas to JSON Schema for SDK structured outputs
 * Per SDK docs: https://platform.claude.com/docs/en/agent-sdk/structured-outputs
 * Use $refStrategy: 'root' to properly inline all $ref definitions
 */
export declare const CodeQualityResultJSONSchema: JsonSchema;
export declare const TestCoverageResultJSONSchema: JsonSchema;
export declare const RefactoringSuggestionJSONSchema: JsonSchema;
export {};
//# sourceMappingURL=analysis-results.d.ts.map