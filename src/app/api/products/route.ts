import { NextResponse } from "next/server";

import {
  createProductForApi,
  getProductApiErrorMessage,
  getProductsForApi,
} from "@/features/products/lib/productApi";
import { requireAdminRequest } from "@/lib/adminAuth";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const products = await getProductsForApi(searchParams);

    return NextResponse.json(
      {
        success: true,
        count: products.length,
        data: products,
      },
      { status: 200 },
    );
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: getProductApiErrorMessage(error),
      },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const adminErrorResponse = requireAdminRequest(request);

    if (adminErrorResponse) {
      return adminErrorResponse;
    }

    const body = await request.json();
    const newProduct = await createProductForApi(body);

    return NextResponse.json(
      {
        success: true,
        message: "Tao san pham thanh cong.",
        data: newProduct,
      },
      { status: 201 },
    );
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: getProductApiErrorMessage(error),
      },
      { status: 400 },
    );
  }
}
