import { createHmac, timingSafeEqual } from "node:crypto";

import { cookies } from "next/headers";

import { getRequiredSessionSecret } from "@/lib/sessionSecret";

export const adminSessionCookieName = "novagear-admin-session";
export const adminSessionMaxAge = 60 * 60 * 8;

type AdminSessionPayload = {
  username: string;
  issuedAt: number;
  expiresAt: number;
};

type AdminCredentialValidation =
  | {
      success: true;
    }
  | {
      success: false;
      status: number;
      message: string;
    };

export function getConfiguredAdminUsername() {
  return process.env.ADMIN_USERNAME?.trim() || "admin";
}

export function getConfiguredAdminPassword() {
  return process.env.ADMIN_PASSWORD?.trim() || process.env.ADMIN_API_TOKEN?.trim() || "";
}

function getAdminSessionSecret() {
  return getRequiredSessionSecret(
    "ADMIN_SESSION_SECRET",
    "novagear-admin-session-development-secret",
  );
}

export function safeStringEquals(value: string, expectedValue: string) {
  const valueBuffer = Buffer.from(value);
  const expectedBuffer = Buffer.from(expectedValue);

  if (valueBuffer.length !== expectedBuffer.length) {
    return false;
  }

  return timingSafeEqual(valueBuffer, expectedBuffer);
}

function encodeSessionPayload(payload: AdminSessionPayload) {
  return Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
}

function decodeSessionPayload(payload: string) {
  return JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as AdminSessionPayload;
}

function signSessionPayload(payload: string) {
  const secret = getAdminSessionSecret();

  if (!secret) {
    return "";
  }

  return createHmac("sha256", secret).update(payload).digest("base64url");
}

export function createAdminSessionValue() {
  const now = Date.now();
  const payload = encodeSessionPayload({
    username: getConfiguredAdminUsername(),
    issuedAt: now,
    expiresAt: now + adminSessionMaxAge * 1000,
  });
  const signature = signSessionPayload(payload);

  return `${payload}.${signature}`;
}

export function verifyAdminSessionValue(sessionValue?: string) {
  if (!sessionValue) {
    return false;
  }

  const [payload, signature, extra] = sessionValue.split(".");

  if (!payload || !signature || extra !== undefined) {
    return false;
  }

  const expectedSignature = signSessionPayload(payload);

  if (!expectedSignature || !safeStringEquals(signature, expectedSignature)) {
    return false;
  }

  try {
    const sessionPayload = decodeSessionPayload(payload);

    return (
      sessionPayload.expiresAt > Date.now() &&
      safeStringEquals(sessionPayload.username, getConfiguredAdminUsername())
    );
  } catch {
    return false;
  }
}

export async function isAdminSessionValid() {
  const cookieStore = await cookies();

  return verifyAdminSessionValue(cookieStore.get(adminSessionCookieName)?.value);
}

export function getAdminSessionCookieOptions() {
  return {
    httpOnly: true,
    maxAge: adminSessionMaxAge,
    path: "/",
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
  };
}

export function getExpiredAdminSessionCookieOptions() {
  return {
    httpOnly: true,
    maxAge: 0,
    path: "/",
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
  };
}

function getCookieValueFromRequest(request: Request, cookieName: string) {
  const cookieHeader = request.headers.get("cookie");

  if (!cookieHeader) {
    return undefined;
  }

  const cookie = cookieHeader
    .split(";")
    .map((item) => item.trim())
    .find((item) => item.startsWith(`${cookieName}=`));

  if (!cookie) {
    return undefined;
  }

  return decodeURIComponent(cookie.slice(cookieName.length + 1));
}

export function isAdminRequestSessionValid(request: Request) {
  return verifyAdminSessionValue(
    getCookieValueFromRequest(request, adminSessionCookieName),
  );
}

export function validateAdminCredentials(
  username: string,
  password: string,
): AdminCredentialValidation {
  const configuredPassword = getConfiguredAdminPassword();

  if (!configuredPassword) {
    return {
      success: false,
      status: 503,
      message:
        "Chưa cấu hình ADMIN_PASSWORD hoặc ADMIN_API_TOKEN cho chức năng đăng nhập.",
    };
  }

  if (
    !safeStringEquals(username.trim(), getConfiguredAdminUsername()) ||
    !safeStringEquals(password, configuredPassword)
  ) {
    return {
      success: false,
      status: 401,
      message: "Tên đăng nhập hoặc mật khẩu không đúng.",
    };
  }

  return {
    success: true,
  };
}

export function getSafeAdminRedirectPath(redirectTo?: string | null) {
  const isAdminPath = redirectTo === "/admin" || redirectTo?.startsWith("/admin/");

  if (
    !redirectTo ||
    !isAdminPath ||
    redirectTo.startsWith("//") ||
    redirectTo.includes("\\") ||
    redirectTo.startsWith("/admin/login")
  ) {
    return "/admin";
  }

  return redirectTo;
}
