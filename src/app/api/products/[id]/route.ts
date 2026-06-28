import { NextResponse } from "next/server";

import {
  deleteProductForApi,
  getProductApiErrorMessage,
  getProductForApi,
  isValidProductObjectId,
  updateProductForApi,
} from "@/features/products/lib/productApi";
import { requireAdminRequest } from "@/lib/adminAuth";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(_request: Request, { params }: RouteContext) {
  try {
    const { id } = await params;
    const product = await getProductForApi(id);

    if (!product) {
      return NextResponse.json(
        {
          success: false,
          message: "Khong tim thay san pham.",
        },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        data: product,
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

export async function PUT(request: Request, { params }: RouteContext) {
  try {
    const adminErrorResponse = requireAdminRequest(request);

    if (adminErrorResponse) {
      return adminErrorResponse;
    }

    const { id } = await params;

    if (!isValidProductObjectId(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "ID san pham khong hop le.",
        },
        { status: 400 },
      );
    }

    const body = await request.json();
    const updatedProduct = await updateProductForApi(id, body);

    if (!updatedProduct) {
      return NextResponse.json(
        {
          success: false,
          message: "Khong tim thay san pham de cap nhat.",
        },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Cap nhat san pham thanh cong.",
        data: updatedProduct,
      },
      { status: 200 },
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

export async function DELETE(request: Request, { params }: RouteContext) {
  try {
    const adminErrorResponse = requireAdminRequest(request);

    if (adminErrorResponse) {
      return adminErrorResponse;
    }

    const { id } = await params;

    if (!isValidProductObjectId(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "ID san pham khong hop le.",
        },
        { status: 400 },
      );
    }

    const deletedProduct = await deleteProductForApi(id);

    if (!deletedProduct) {
      return NextResponse.json(
        {
          success: false,
          message: "Khong tim thay san pham de xoa.",
        },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Xoa san pham thanh cong.",
        data: deletedProduct,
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
