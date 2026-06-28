import { NextResponse } from "next/server";

import {
  getAdminOrders,
  normalizeAdminOrdersLimit,
  normalizeAdminOrdersPage,
  normalizeAdminOrdersSearch,
} from "@/features/orders/lib/adminOrderQueries";
import { requireAdminRequest } from "@/lib/adminAuth";

export async function GET(request: Request) {
  try {
    const adminErrorResponse = requireAdminRequest(request);

    if (adminErrorResponse) {
      return adminErrorResponse;
    }

    const { searchParams } = new URL(request.url);
    const result = await getAdminOrders({
      status: searchParams.get("status"),
      search: normalizeAdminOrdersSearch(searchParams.get("search")),
      page: normalizeAdminOrdersPage(searchParams.get("page")),
      limit: normalizeAdminOrdersLimit(searchParams.get("limit")),
    });

    return NextResponse.json(
      {
        success: true,
        count: result.orders.length,
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: result.totalPages,
        status: result.status,
        search: result.searchTerm,
        data: result.orders,
      },
      { status: 200 },
    );
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "Không thể tải danh sách yêu cầu đặt hàng.",
      },
      { status: 500 },
    );
  }
}
