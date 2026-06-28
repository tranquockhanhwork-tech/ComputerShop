import { NextResponse } from "next/server";

import { createCustomerOrderFromCart } from "@/features/orders/lib/orderCreation";
import { getOrdersByUserId } from "@/features/orders/lib/orderQueries";
import {
  normalizeOrderItems,
  type OrderRequestBody,
} from "@/features/orders/lib/orderRequest";
import { getCurrentUser } from "@/lib/userSession";

export async function GET() {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json(
      {
        success: false,
        data: [],
        message: "Vui lòng đăng nhập để xem lịch sử đơn hàng.",
      },
      { status: 401 },
    );
  }

  const orders = await getOrdersByUserId(user.id);

  return NextResponse.json(
    {
      success: true,
      count: orders.length,
      data: orders,
    },
    { status: 200 },
  );
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "Vui lòng đăng nhập để gửi yêu cầu đặt hàng.",
        },
        { status: 401 },
      );
    }

    const body = (await request.json()) as OrderRequestBody;
    const submittedItems = normalizeOrderItems(body.items);

    if (submittedItems.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Giỏ hàng chưa có sản phẩm hợp lệ.",
        },
        { status: 400 },
      );
    }

    const order = await createCustomerOrderFromCart(user, submittedItems);

    return NextResponse.json(
      {
        success: true,
        message: "Đã gửi yêu cầu đặt hàng. NovaGear sẽ liên hệ xác nhận sớm.",
        order,
      },
      { status: 201 },
    );
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Không thể gửi yêu cầu đặt hàng.",
      },
      { status: 400 },
    );
  }
}
