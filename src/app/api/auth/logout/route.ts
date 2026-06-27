import { NextResponse } from "next/server";

import {
  getExpiredUserSessionCookieOptions,
  userSessionCookieName,
} from "@/lib/userSession";

export async function POST() {
  const response = NextResponse.json(
    {
      success: true,
      message: "Đã đăng xuất.",
    },
    { status: 200 },
  );

  response.cookies.set({
    name: userSessionCookieName,
    value: "",
    ...getExpiredUserSessionCookieOptions(),
  });

  return response;
}
