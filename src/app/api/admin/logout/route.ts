import { NextResponse } from "next/server";

import {
  adminSessionCookieName,
  getExpiredAdminSessionCookieOptions,
} from "@/lib/adminSession";

export async function POST() {
  const response = NextResponse.json(
    {
      success: true,
      message: "Đã đăng xuất.",
    },
    { status: 200 },
  );

  response.cookies.set({
    name: adminSessionCookieName,
    value: "",
    ...getExpiredAdminSessionCookieOptions(),
  });

  return response;
}
