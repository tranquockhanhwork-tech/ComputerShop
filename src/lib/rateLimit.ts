import { NextResponse } from "next/server";

type RateLimitOptions = {
  keyPrefix: string;
  limit: number;
  windowMs: number;
};

type RateLimitRecord = {
  count: number;
  resetAt: number;
};

const rateLimitStore = new Map<string, RateLimitRecord>();

function getClientIp(request: Request) {
  const forwardedFor = request.headers.get("x-forwarded-for");

  if (forwardedFor) {
    return forwardedFor.split(",")[0]?.trim() || "unknown";
  }

  return (
    request.headers.get("x-real-ip")?.trim() ||
    request.headers.get("cf-connecting-ip")?.trim() ||
    "unknown"
  );
}

function pruneExpiredRecords(now: number) {
  if (rateLimitStore.size < 1000) {
    return;
  }

  for (const [key, record] of rateLimitStore.entries()) {
    if (record.resetAt <= now) {
      rateLimitStore.delete(key);
    }
  }
}

export function checkRateLimit(request: Request, options: RateLimitOptions) {
  const now = Date.now();
  const key = `${options.keyPrefix}:${getClientIp(request)}`;
  const existingRecord = rateLimitStore.get(key);
  const record =
    existingRecord && existingRecord.resetAt > now
      ? existingRecord
      : {
          count: 0,
          resetAt: now + options.windowMs,
        };

  record.count += 1;
  rateLimitStore.set(key, record);
  pruneExpiredRecords(now);

  if (record.count <= options.limit) {
    return null;
  }

  const retryAfterSeconds = Math.max(
    1,
    Math.ceil((record.resetAt - now) / 1000),
  );

  return NextResponse.json(
    {
      success: false,
      message: "Thao tác quá nhanh. Vui lòng thử lại sau.",
    },
    {
      status: 429,
      headers: {
        "Retry-After": String(retryAfterSeconds),
      },
    },
  );
}
