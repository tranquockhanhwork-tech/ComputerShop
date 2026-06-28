import { NextResponse } from "next/server";

import { connectToDatabase } from "@/lib/mongodb";
import { verifyPassword } from "@/lib/password";
import { checkRateLimit } from "@/lib/rateLimit";
import {
  createUserSessionValue,
  getSafeUserRedirectPath,
  getUserSessionCookieOptions,
  userSessionCookieName,
} from "@/lib/userSession";
import User from "@/models/User";

type LoginRequestBody = {
  email?: unknown;
  password?: unknown;
  redirectTo?: unknown;
};

function getBodyString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export async function POST(request: Request) {
  try {
    const rateLimitResponse = checkRateLimit(request, {
      keyPrefix: "auth-login",
      limit: 10,
      windowMs: 60 * 1000,
    });

    if (rateLimitResponse) {
      return rateLimitResponse;
    }

    const body = (await request.json()) as LoginRequestBody;
    const email = getBodyString(body.email).toLowerCase();
    const password = getBodyString(body.password);
    const redirectTo = getSafeUserRedirectPath(getBodyString(body.redirectTo));

    if (!email || !password) {
      return NextResponse.json(
        {
          success: false,
          message: "Vui lòng nhập email và mật khẩu.",
        },
        { status: 400 },
      );
    }

    await connectToDatabase();

    const user = await User.findOne({ email });

    if (!user || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json(
        {
          success: false,
          message: "Email hoặc mật khẩu không đúng.",
        },
        { status: 401 },
      );
    }

    const response = NextResponse.json(
      {
        success: true,
        message: "Đăng nhập thành công.",
        redirectTo,
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
        },
      },
      { status: 200 },
    );

    response.cookies.set({
      name: userSessionCookieName,
      value: createUserSessionValue({
        id: user._id.toString(),
        name: user.name,
        email: user.email,
      }),
      ...getUserSessionCookieOptions(),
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
