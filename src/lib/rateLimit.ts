type Bucket = { count: number; resetAt: number }

// In-memory, so limits are per server process and reset on restart
const buckets = new Map<string, Bucket>()
const MAX_BUCKETS = 10_000

/** Counts one attempt against `key`. Returns true once `limit` is exceeded within the window. */
export function isRateLimited(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now()

  if (buckets.size >= MAX_BUCKETS) {
    for (const [k, b] of buckets) if (b.resetAt <= now) buckets.delete(k)
    // Still full of live entries: drop the oldest so memory stays bounded
    for (const k of buckets.keys()) {
      if (buckets.size < MAX_BUCKETS) break
      buckets.delete(k)
    }
  }

  const bucket = buckets.get(key)
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs })
    return false
  }

  bucket.count++
  return bucket.count > limit
}

/**
 * Client IP for rate limiting. Uses the LAST x-forwarded-for entry: that's the one our own
 * proxy added, so a client can't spoof it. If another proxy or CDN is ever put in front of
 * Caddy, revisit this or every visitor will share the CDN's limit.
 */
export function getRateLimitIp(forwardedFor: string | null | undefined): string {
  return forwardedFor?.split(',').pop()?.trim() || 'unknown'
}
