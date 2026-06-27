import { NextResponse } from "next/server";

import { serializeOrder } from "@/features/orders/lib/orderSerialization";
import { getOrdersByUserId } from "@/features/orders/lib/orderQueries";
import { connectToDatabase } from "@/lib/mongodb";
import { getCurrentUser } from "@/lib/userSession";
import Order from "@/models/Order";
import Product from "@/models/Product";

type OrderRequestItem = {
  slug?: unknown;
  quantity?: unknown;
};

type OrderRequestBody = {
  items?: unknown;
};

const shippingFee = 25000;

function normalizeOrderItems(value: unknown) {
  if (!Array.isArray(value)) {
    return [];
  }

  const itemMap = new Map<string, number>();

  for (const item of value as OrderRequestItem[]) {
    if (
      typeof item !== "object" ||
      item === null ||
      typeof item.slug !== "string" ||
      typeof item.quantity !== "number"
    ) {
      continue;
    }

    const slug = item.slug.trim().toLowerCase();
    const quantity = Math.floor(item.quantity);

    if (!slug || quantity < 1) {
      continue;
    }

    itemMap.set(slug, Math.min((itemMap.get(slug) ?? 0) + quantity, 99));
  }

  return Array.from(itemMap, ([slug, quantity]) => ({
    slug,
    quantity,
  }));
}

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

    await connectToDatabase();

    const products = await Product.find({
      slug: {
        $in: submittedItems.map((item) => item.slug),
      },
    }).lean<Array<{
      _id: {
        toString(): string;
      };
      slug: string;
      name: string;
      brand: string;
      category: string;
      price: number;
      stock: number;
    }>>();
    const productsBySlug = new Map(
      products.map((product) => [product.slug, product]),
    );
    const orderItems = submittedItems.map((item) => {
      const product = productsBySlug.get(item.slug);

      if (!product) {
        throw new Error(`Sản phẩm ${item.slug} không còn tồn tại.`);
      }

      if (product.stock < 1) {
        throw new Error(`${product.name} hiện đã hết hàng.`);
      }

      if (item.quantity > product.stock) {
        throw new Error(`${product.name} chỉ còn ${product.stock} sản phẩm trong kho.`);
      }

      return {
        productId: product._id,
        slug: product.slug,
        name: product.name,
        brand: product.brand,
        category: product.category,
        price: product.price,
        quantity: item.quantity,
        lineTotal: product.price * item.quantity,
      };
    });
    const subtotal = orderItems.reduce((sum, item) => sum + item.lineTotal, 0);
    const newOrder = await Order.create({
      userId: user.id,
      customerName: user.name,
      customerEmail: user.email,
      items: orderItems,
      subtotal,
      shippingFee,
      grandTotal: subtotal + shippingFee,
      status: "pending",
    });

    return NextResponse.json(
      {
        success: true,
        message: "Đã gửi yêu cầu đặt hàng. NovaGear sẽ liên hệ xác nhận sớm.",
        order: serializeOrder(newOrder.toObject()),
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
