export interface RateLimitRule {
  /** Requests in different buckets are counted separately */
  bucket: string;
  max: number;
  windowSeconds: number;
}

export interface RateLimiter {
  /** Counts one request from this caller; false when the caller is over the limit */
  consume(rule: RateLimitRule, caller: string): Promise<boolean>;
}
