import { createHmac, timingSafeEqual } from "node:crypto";

import { cookies } from "next/headers";

import { connectToDatabase } from "@/lib/mongodb";
import { getRequiredSessionSecret } from "@/lib/sessionSecret";
import User from "@/models/User";

export const userSessionCookieName = "novagear-user-session";
export const userSessionMaxAge = 60 * 60 * 24 * 30;

export type UserSessionPayload = {
  userId: string;
  name: string;
  email: string;
  issuedAt: number;
  expiresAt: number;
};

export type CurrentUser = {
  id: string;
  name: string;
  email: string;
  createdAt?: string;
};

function safeStringEquals(value: string, expectedValue: string) {
  const valueBuffer = Buffer.from(value);
  const expectedBuffer = Buffer.from(expectedValue);

  if (valueBuffer.length !== expectedBuffer.length) {
    return false;
  }

  return timingSafeEqual(valueBuffer, expectedBuffer);
}

function getUserSessionSecret() {
  return getRequiredSessionSecret(
    "USER_SESSION_SECRET",
    "novagear-user-session-development-secret",
  );
}

function encodeSessionPayload(payload: UserSessionPayload) {
  return Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
}

function decodeSessionPayload(payload: string) {
  return JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as UserSessionPayload;
}

function signSessionPayload(payload: string) {
  return createHmac("sha256", getUserSessionSecret())
    .update(payload)
    .digest("base64url");
}

export function createUserSessionValue(user: {
  id: string;
  name: string;
  email: string;
}) {
  const now = Date.now();
  const payload = encodeSessionPayload({
    userId: user.id,
    name: user.name,
    email: user.email,
    issuedAt: now,
    expiresAt: now + userSessionMaxAge * 1000,
  });
  const signature = signSessionPayload(payload);

  return `${payload}.${signature}`;
}

export function verifyUserSessionValue(sessionValue?: string) {
  if (!sessionValue) {
    return null;
  }

  const [payload, signature, extra] = sessionValue.split(".");

  if (!payload || !signature || extra !== undefined) {
    return null;
  }

  const expectedSignature = signSessionPayload(payload);

  if (!safeStringEquals(signature, expectedSignature)) {
    return null;
  }

  try {
    const sessionPayload = decodeSessionPayload(payload);

    if (sessionPayload.expiresAt <= Date.now()) {
      return null;
    }

    return sessionPayload;
  } catch {
    return null;
  }
}

export async function getUserSession() {
  const cookieStore = await cookies();

  return verifyUserSessionValue(cookieStore.get(userSessionCookieName)?.value);
}

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const session = await getUserSession();

  if (!session) {
    return null;
  }

  await connectToDatabase();

  const user = await User.findById(session.userId)
    .select("name email createdAt")
    .lean<{
      _id: {
        toString(): string;
      };
      name: string;
      email: string;
      createdAt?: Date;
    } | null>();

  if (!user) {
    return null;
  }

  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    createdAt: user.createdAt?.toISOString(),
  };
}

export function getUserSessionCookieOptions() {
  return {
    httpOnly: true,
    maxAge: userSessionMaxAge,
    path: "/",
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
  };
}

export function getExpiredUserSessionCookieOptions() {
  return {
    httpOnly: true,
    maxAge: 0,
    path: "/",
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
  };
}

export function getSafeUserRedirectPath(redirectTo?: string | null) {
  if (
    !redirectTo ||
    !redirectTo.startsWith("/") ||
    redirectTo.startsWith("//") ||
    redirectTo.includes("\\") ||
    redirectTo.startsWith("/login") ||
    redirectTo.startsWith("/register")
  ) {
    return "/account";
  }

  return redirectTo;
}
