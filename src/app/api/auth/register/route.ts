import { NextResponse } from "next/server";

import { connectToDatabase } from "@/lib/mongodb";
import { hashPassword } from "@/lib/password";
import { checkRateLimit } from "@/lib/rateLimit";
import {
  createUserSessionValue,
  getSafeUserRedirectPath,
  getUserSessionCookieOptions,
  userSessionCookieName,
} from "@/lib/userSession";
import User from "@/models/User";

type RegisterRequestBody = {
  name?: unknown;
  email?: unknown;
  password?: unknown;
  redirectTo?: unknown;
};

function getBodyString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function getErrorMessage(error: unknown) {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  ) {
    return "Email này đã được đăng ký.";
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Không thể tạo tài khoản.";
}

export async function POST(request: Request) {
  try {
    const rateLimitResponse = checkRateLimit(request, {
      keyPrefix: "auth-register",
      limit: 5,
      windowMs: 60 * 1000,
    });

    if (rateLimitResponse) {
      return rateLimitResponse;
    }

    const body = (await request.json()) as RegisterRequestBody;
    const name = getBodyString(body.name);
    const email = getBodyString(body.email).toLowerCase();
    const password = getBodyString(body.password);
    const redirectTo = getSafeUserRedirectPath(getBodyString(body.redirectTo));

    if (!name || !email || !password) {
      return NextResponse.json(
        {
          success: false,
          message: "Vui lòng nhập đầy đủ họ tên, email và mật khẩu.",
        },
        { status: 400 },
      );
    }

    if (!isValidEmail(email)) {
      return NextResponse.json(
        {
          success: false,
          message: "Email không hợp lệ.",
        },
        { status: 400 },
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        {
          success: false,
          message: "Mật khẩu cần ít nhất 6 ký tự.",
        },
        { status: 400 },
      );
    }

    await connectToDatabase();

    const existingUser = await User.findOne({ email }).select("_id").lean();

    if (existingUser) {
      return NextResponse.json(
        {
          success: false,
          message: "Email này đã được đăng ký.",
        },
        { status: 409 },
      );
    }

    const user = await User.create({
      name,
      email,
      passwordHash: hashPassword(password),
    });

    const response = NextResponse.json(
      {
        success: true,
        message: "Tạo tài khoản thành công.",
        redirectTo,
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
        },
      },
      { status: 201 },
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
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: getErrorMessage(error),
      },
      { status: 400 },
    );
  }
}
