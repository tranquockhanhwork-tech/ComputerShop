import { NextResponse } from "next/server";

import {
  normalizeAdminOrderNote,
  updateAdminOrderStatus,
} from "@/features/orders/lib/adminOrderQueries";
import { isOrderStatus } from "@/features/orders/lib/orderStatus";
import { getAdminRequestActor, requireAdminRequest } from "@/lib/adminAuth";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

type UpdateOrderStatusBody = {
  status?: unknown;
  adminNote?: unknown;
};

export async function PATCH(request: Request, { params }: RouteContext) {
  try {
    const adminErrorResponse = requireAdminRequest(request);

    if (adminErrorResponse) {
      return adminErrorResponse;
    }

    const { id } = await params;
    const body = (await request.json()) as UpdateOrderStatusBody;

    if (!isOrderStatus(body.status)) {
      return NextResponse.json(
        {
          success: false,
          message: "Trạng thái yêu cầu không hợp lệ.",
        },
        { status: 400 },
      );
    }

    const order = await updateAdminOrderStatus(id, body.status, {
      adminNote: normalizeAdminOrderNote(body.adminNote),
      handledBy: getAdminRequestActor(request),
    });

    if (!order) {
      return NextResponse.json(
        {
          success: false,
          message: "Không tìm thấy yêu cầu đặt hàng.",
        },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Đã cập nhật trạng thái yêu cầu.",
        order,
      },
      { status: 200 },
    );
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "Không thể cập nhật trạng thái yêu cầu.",
      },
      { status: 500 },
    );
  }
}
