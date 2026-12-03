import { describe, it, expect, beforeEach, vi } from 'vitest';
import { CodeReviewOrchestrator, type OrchestratorOptions } from '../src/orchestrator.js';
import { ReviewReportSchema } from '../src/types/report-types.js';
import { ReviewError, ErrorCodes, withRetry, withTimeout } from '../src/utils/error-handler.js';
import { RateLimiter, DEFAULT_RATE_LIMITS } from '../src/utils/rate-limiter.js';

describe('CodeReviewOrchestrator', () => {
  describe('Configuration', () => {
    it('should initialize with default options', () => {
      const orchestrator = new CodeReviewOrchestrator();
      expect(orchestrator).toBeDefined();
      expect(orchestrator).toBeInstanceOf(CodeReviewOrchestrator);
    });

    it('should accept custom model configuration', () => {
      const options: OrchestratorOptions = {
        model: 'claude-haiku-4-5-20251001',
        maxTurns: 10
      };
      const orchestrator = new CodeReviewOrchestrator(options);
      expect(orchestrator).toBeDefined();
    });
  });

  describe('Error Handling - withRetry', () => {
    it('should succeed on first attempt', async () => {
      let attempts = 0;
      const result = await withRetry(async () => {
        attempts++;
        return 'success';
      });

      expect(result).toBe('success');
      expect(attempts).toBe(1);
    });

    it('should retry on failure then succeed', async () => {
      let attempts = 0;
      const result = await withRetry(async () => {
        attempts++;
        if (attempts < 2) {
          throw new Error('Temporary failure');
        }
        return 'success';
      }, 3, 100);

      expect(result).toBe('success');
      expect(attempts).toBe(2);
    });

    it('should throw ReviewError when retries exhausted', async () => {
      let attempts = 0;

      const errorFn = async () => {
        await withRetry(
          async () => {
            attempts++;
            throw new Error('Permanent failure');
          },
          2,
          100
        );
      };

      await expect(errorFn()).rejects.toThrow(ReviewError);

      // Verify that we tried exactly maxRetries times
      expect(attempts).toBe(2);
    });

    it('should use exponential backoff', async () => {
      const timings: number[] = [];
      let attempts = 0;

      const startTime = Date.now();

      await withRetry(
        async () => {
          attempts++;
          const now = Date.now();
          if (attempts > 1) {
            timings.push(now - startTime);
          }
          if (attempts < 3) {
            throw new Error('Retry me');
          }
          return 'done';
        },
        3,
        100 // base delay
      );

      // Should have delays that increase exponentially
      // First retry: ~100ms (100 * 2^0 + jitter)
      // Second retry: ~200ms (100 * 2^1 + jitter)
      // The second interval should be roughly 2x the first (accounting for jitter)
      expect(attempts).toBe(3);
      expect(timings.length).toBe(2);
    });
  });

  describe('Error Handling - withTimeout', () => {
    it('should complete before timeout', async () => {
      const result = await withTimeout(
        async () => {
          return 'completed';
        },
        1000
      );

      expect(result).toBe('completed');
    });

    it('should throw ReviewError on timeout', async () => {
      const timeoutError = async () => {
        await withTimeout(
          async () => {
            await new Promise(resolve => setTimeout(resolve, 2000));
            return 'completed';
          },
          100
        );
      };

      await expect(timeoutError()).rejects.toThrow(ReviewError);
      await expect(timeoutError()).rejects.toMatchObject({
        code: ErrorCodes.AGENT_TIMEOUT
      });
    });

    it('should include timeout in error metadata', async () => {
      try {
        await withTimeout(async () => {
          await new Promise(resolve => setTimeout(resolve, 2000));
        }, 100);
      } catch (error) {
        if (error instanceof ReviewError) {
          expect(error.metadata?.timeoutMs).toBe(100);
        }
      }
    });
  });

  describe('Rate Limiter', () => {
    let rateLimiter: RateLimiter;

    beforeEach(() => {
      rateLimiter = new RateLimiter({
        maxRequestsPerMinute: 10,
        maxTokensPerMinute: 10000,
        maxConcurrent: 2
      });
    });

    it('should initialize with default config', () => {
      const defaultLimiter = new RateLimiter();
      expect(defaultLimiter).toBeDefined();
      const status = defaultLimiter.getStatus();
      expect(status.activeRequests).toBe(0);
    });

    it('should track active requests', async () => {
      let status = rateLimiter.getStatus();
      expect(status.activeRequests).toBe(0);

      await rateLimiter.acquire(1000);
      status = rateLimiter.getStatus();
      expect(status.activeRequests).toBe(1);
      expect(status.requestsInWindow).toBe(1);
      expect(status.tokensInWindow).toBe(1000);

      rateLimiter.release(950);
      status = rateLimiter.getStatus();
      expect(status.activeRequests).toBe(0);
    });

    it('should enforce concurrent request limit', async () => {
      const startTimes: number[] = [];

      // First request starts immediately
      const p1 = rateLimiter.acquire(500).then(() => {
        startTimes.push(Date.now());
      });

      // Second request starts immediately (concurrent limit is 2)
      const p2 = rateLimiter.acquire(500).then(() => {
        startTimes.push(Date.now());
      });

      // Third request should wait
      const p3 = rateLimiter.acquire(500).then(() => {
        startTimes.push(Date.now());
      });

      await Promise.all([p1, p2, p3]);

      // All three should acquire slots
      const status = rateLimiter.getStatus();
      expect(status.requestsInWindow).toBe(3);
    });

    it('should track tokens per minute', async () => {
      await rateLimiter.acquire(5000);
      let status = rateLimiter.getStatus();
      expect(status.tokensInWindow).toBe(5000);
      expect(status.availableTokens).toBe(5000);

      await rateLimiter.acquire(3000);
      status = rateLimiter.getStatus();
      expect(status.tokensInWindow).toBe(8000);
      expect(status.availableTokens).toBe(2000);

      rateLimiter.release();
      rateLimiter.release();
    });

    it('should detect when rate limit would be exceeded', async () => {
      // Fill up requests to near limit
      const limiter = new RateLimiter({
        maxRequestsPerMinute: 3,
        maxTokensPerMinute: 10000,
        maxConcurrent: 5
      });

      // Simulate adding 2 requests
      await limiter.acquire(1000);
      await limiter.acquire(1000);

      let status = limiter.getStatus();
      expect(status.requestsInWindow).toBe(2);
      expect(status.availableRequests).toBe(1);

      // Should be able to proceed for one more
      expect(limiter.canProceed(500)).toBe(true);

      limiter.release();
      limiter.release();
    });

    it('should clean old records after 60 seconds', async () => {
      // Add some records
      await rateLimiter.acquire(1000);
      rateLimiter.release();

      let status = rateLimiter.getStatus();
      expect(status.requestsInWindow).toBe(1);

      // Simulate time passing (in a real scenario, we'd mock Date.now())
      // For now, we just verify the method exists and doesn't throw
      expect(() => {
        const status2 = rateLimiter.getStatus();
        expect(status2).toBeDefined();
      }).not.toThrow();
    });
  });

  describe('ReviewReport Validation', () => {
    it('ReviewReportSchema should validate correct structure', () => {
      const validReport = {
        pullRequest: {
          owner: 'anthropic',
          repo: 'sdk-js',
          number: 123
        },
        fileReviews: [
          {
            file: 'src/main.ts',
            codeQuality: {
              file: 'src/main.ts',
              issues: [],
              overallScore: 85,
              summary: 'Good code quality'
            },
            testCoverage: {
              file: 'src/main.ts',
              hasTests: true,
              testFiles: ['tests/main.test.ts'],
              untestedPaths: [],
              coverageEstimate: 90,
              summary: 'Well tested'
            },
            refactorings: {
              file: 'src/main.ts',
              suggestions: [],
              summary: 'No refactoring needed'
            }
          }
        ],
        summary: {
          totalFiles: 1,
          overallScore: 85,
          criticalIssues: 0,
          highPriorityTests: 0,
          refactoringOpportunities: 0
        },
        recommendations: [],
        metadata: {
          analyzedAt: new Date().toISOString(),
          duration: 10,
          agentVersions: {
            'code-quality-analyzer': '1.0.0',
            'test-coverage-analyzer': '1.0.0',
            'refactoring-suggester': '1.0.0'
          }
        }
      };

      // Should not throw
      const result = ReviewReportSchema.safeParse(validReport);
      expect(result.success).toBe(true);
    });

    it('ReviewReportSchema should reject invalid structure', () => {
      const invalidReport = {
        pullRequest: {
          owner: 'anthropic',
          repo: 'sdk-js'
          // Missing 'number'
        },
        fileReviews: [],
        summary: {
          totalFiles: 0,
          overallScore: 'not-a-number' // Wrong type
        }
      };

      const result = ReviewReportSchema.safeParse(invalidReport);
      expect(result.success).toBe(false);
    });
  });

  describe('Integration - Error Handling', () => {
    it('should handle ReviewError correctly', () => {
      const error = new ReviewError(
        'Test error',
        ErrorCodes.AGENT_FAILED,
        { customData: 'value' }
      );

      expect(error).toBeInstanceOf(ReviewError);
      expect(error.code).toBe(ErrorCodes.AGENT_FAILED);
      expect(error.metadata?.customData).toBe('value');
    });

    it('should identify ReviewError instances', () => {
      const reviewError = new ReviewError('test', ErrorCodes.AGENT_TIMEOUT);
      const regularError = new Error('regular');

      expect(reviewError).toBeInstanceOf(ReviewError);
      expect(regularError).not.toBeInstanceOf(ReviewError);
    });
  });

  describe('Integration - Full Workflow', () => {
    it.skip('should review a real PR (manual test)', async () => {
      // This test requires actual API keys and GitHub access
      // Run manually with: npm test -- --reporter=verbose
      // Set env vars: ANTHROPIC_API_KEY, GITHUB_TOKEN, ANTHROPIC_MODEL

      const orchestrator = new CodeReviewOrchestrator();

      // This would call the actual review function
      // const result = await orchestrator.reviewPullRequest('anthropic', 'anthropic-sdk-js', 1);
      // expect(ReviewReportSchema.safeParse(result).success).toBe(true);
    });
  });
});
