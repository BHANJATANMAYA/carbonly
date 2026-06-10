/**
 * Simple client-side token bucket rate limiter to prevent API abuse.
 */

interface RateLimitConfig {
  maxTokens: number;
  refillRateMs: number; // Time in ms to refill 1 token
}

class TokenBucketRateLimiter {
  private tokens: number;
  private lastRefill: number;
  private maxTokens: number;
  private refillRateMs: number;

  constructor(config: RateLimitConfig = { maxTokens: 10, refillRateMs: 6000 }) {
    // 6000ms refill rate = 1 token per 6s = 10 tokens per minute
    this.maxTokens = config.maxTokens;
    this.refillRateMs = config.refillRateMs;
    this.tokens = config.maxTokens;
    this.lastRefill = Date.now();
  }

  private refill(): void {
    const now = Date.now();
    const msSinceLast = now - this.lastRefill;
    const tokensToAdd = Math.floor(msSinceLast / this.refillRateMs);
    
    if (tokensToAdd > 0) {
      this.tokens = Math.min(this.maxTokens, this.tokens + tokensToAdd);
      this.lastRefill = this.lastRefill + (tokensToAdd * this.refillRateMs);
    }
  }

  public check(): { allowed: boolean; remaining: number; msToReset: number } {
    this.refill();
    
    if (this.tokens >= 1) {
      this.tokens -= 1;
      const msToReset = this.refillRateMs - (Date.now() - this.lastRefill);
      return {
        allowed: true,
        remaining: Math.floor(this.tokens),
        msToReset: Math.max(0, msToReset)
      };
    }
    
    const msToReset = this.refillRateMs - (Date.now() - this.lastRefill);
    return {
      allowed: false,
      remaining: 0,
      msToReset: Math.max(0, msToReset)
    };
  }
}

// Global instance
const limiter = new TokenBucketRateLimiter();

export function checkRateLimit() {
  return limiter.check();
}
