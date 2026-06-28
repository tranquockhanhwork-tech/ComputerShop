import { NextResponse } from "next/server";

import {
  adminSessionCookieName,
  createAdminSessionValue,
  getAdminSessionCookieOptions,
  getSafeAdminRedirectPath,
  validateAdminCredentials,
} from "@/lib/adminSession";
import { checkRateLimit } from "@/lib/rateLimit";

type LoginRequestBody = {
  username?: unknown;
  password?: unknown;
  redirectTo?: unknown;
};

function getLoginBodyValue(value: unknown) {
  return typeof value === "string" ? value : "";
}

export async function POST(request: Request) {
  try {
    const rateLimitResponse = checkRateLimit(request, {
      keyPrefix: "admin-login",
      limit: 5,
      windowMs: 60 * 1000,
    });

    if (rateLimitResponse) {
      return rateLimitResponse;
    }

    const body = (await request.json()) as LoginRequestBody;
    const username = getLoginBodyValue(body.username);
    const password = getLoginBodyValue(body.password);
    const redirectTo = getSafeAdminRedirectPath(getLoginBodyValue(body.redirectTo));

    if (!username || !password) {
      return NextResponse.json(
        {
          success: false,
          message: "Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.",
        },
        { status: 400 },
      );
    }

    const validation = validateAdminCredentials(username, password);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: validation.message,
        },
        { status: validation.status },
      );
    }

    const response = NextResponse.json(
      {
        success: true,
        message: "Đăng nhập thành công.",
        redirectTo,
      },
      { status: 200 },
    );

    response.cookies.set({
      name: adminSessionCookieName,
      value: createAdminSessionValue(),
      ...getAdminSessionCookieOptions(),
    });

    return response;
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "Dữ liệu đăng nhập không hợp lệ.",
      },
      { status: 400 },
    );
  }
}
