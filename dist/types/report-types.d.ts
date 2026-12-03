import { z } from 'zod';
/**
 * Complete Review Report Schema
 * Aggregates all subagent results into a unified report
 */
export declare const ReviewReportSchema: z.ZodObject<{
    pullRequest: z.ZodObject<{
        owner: z.ZodString;
        repo: z.ZodString;
        number: z.ZodNumber;
    }, z.core.$strip>;
    fileReviews: z.ZodArray<z.ZodObject<{
        file: z.ZodString;
        codeQuality: z.ZodObject<{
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
        testCoverage: z.ZodObject<{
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
        refactorings: z.ZodObject<{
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
    }, z.core.$strip>>;
    summary: z.ZodObject<{
        totalFiles: z.ZodNumber;
        overallScore: z.ZodNumber;
        criticalIssues: z.ZodNumber;
        highPriorityTests: z.ZodNumber;
        refactoringOpportunities: z.ZodNumber;
    }, z.core.$strip>;
    recommendations: z.ZodArray<z.ZodObject<{
        priority: z.ZodEnum<{
            critical: "critical";
            high: "high";
            medium: "medium";
            low: "low";
        }>;
        category: z.ZodString;
        description: z.ZodString;
        files: z.ZodArray<z.ZodString>;
    }, z.core.$strip>>;
    metadata: z.ZodObject<{
        analyzedAt: z.ZodString;
        duration: z.ZodNumber;
        agentVersions: z.ZodRecord<z.ZodString, z.ZodString>;
    }, z.core.$strip>;
}, z.core.$strip>;
/**
 * TypeScript type inferred from Zod schema
 */
export type ReviewReport = z.infer<typeof ReviewReportSchema>;
type JsonSchema = Record<string, unknown>;
export declare const ReviewReportJSONSchema: JsonSchema;
export {};
//# sourceMappingURL=report-types.d.ts.map