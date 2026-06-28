import { NextResponse } from "next/server";

import {
  getConfiguredAdminUsername,
  isAdminRequestSessionValid,
  safeStringEquals,
} from "@/lib/adminSession";

function getSubmittedAdminToken(request: Request) {
  const authorizationHeader = request.headers.get("authorization")?.trim();
  const bearerToken = authorizationHeader?.startsWith("Bearer ")
    ? authorizationHeader.slice("Bearer ".length).trim()
    : undefined;

  return request.headers.get("x-admin-token")?.trim() ?? bearerToken;
}

export function requireAdminRequest(request: Request) {
  if (isAdminRequestSessionValid(request)) {
    return null;
  }

  const configuredToken = process.env.ADMIN_API_TOKEN?.trim();

  if (!configuredToken) {
    return NextResponse.json(
      {
        success: false,
        message: "Chua cau hinh ADMIN_API_TOKEN cho thao tac quan tri.",
      },
      { status: 503 },
    );
  }

  const submittedToken = getSubmittedAdminToken(request);

  if (!submittedToken || !safeStringEquals(submittedToken, configuredToken)) {
    return NextResponse.json(
      {
        success: false,
        message: "Ban khong co quyen thuc hien thao tac nay.",
      },
      { status: 401 },
    );
  }

  return null;
}

export function getAdminRequestActor(request: Request) {
  if (isAdminRequestSessionValid(request)) {
    return getConfiguredAdminUsername();
  }

  return "admin-api-token";
}
