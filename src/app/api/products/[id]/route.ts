import { NextResponse } from "next/server";
import mongoose from "mongoose";

import { connectToDatabase } from "@/lib/mongodb";
import { requireAdminRequest } from "@/lib/adminAuth";
import Product from "@/models/Product";

type ProductRequestBody = {
  name: string;
  slug: string;
  category: string;
  brand: string;
  price: number;
  stock: number;
  description: string;
  image: string;
  specs?: Array<{
    label: string;
    value: string;
  }>;
  featured?: boolean;
};

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

function createProductData(body: ProductRequestBody) {
  return {
    name: body.name,
    slug: body.slug,
    category: body.category,
    brand: body.brand,
    price: body.price,
    stock: body.stock,
    description: body.description,
    image: body.image,
    specs: body.specs ?? [],
    featured: body.featured ?? false,
  };
}

function getErrorMessage(error: unknown) {
  if (error instanceof mongoose.Error.ValidationError) {
    return "Du lieu gui len khong hop le.";
  }

  if (error instanceof mongoose.Error.CastError) {
    return "ID hoac du lieu khong hop le.";
  }

  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  ) {
    return "Slug da ton tai. Hay dung slug khac.";
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Da xay ra loi khong xac dinh.";
}

function isValidObjectId(id: string) {
  return mongoose.Types.ObjectId.isValid(id);
}

export async function GET(_request: Request, { params }: RouteContext) {
  try {
    const { id } = await params;

    await connectToDatabase();

    let product = null;

    if (isValidObjectId(id)) {
      product = await Product.findById(id).lean();
    }

    if (!product) {
      product = await Product.findOne({ slug: id }).lean();
    }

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
        message: getErrorMessage(error),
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

    if (!isValidObjectId(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "ID san pham khong hop le.",
        },
        { status: 400 },
      );
    }

    const body = (await request.json()) as ProductRequestBody;

    await connectToDatabase();

    const updatedProduct = await Product.findByIdAndUpdate(id, createProductData(body), {
      new: true,
      runValidators: true,
    });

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
        message: getErrorMessage(error),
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

    if (!isValidObjectId(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "ID san pham khong hop le.",
        },
        { status: 400 },
      );
    }

    await connectToDatabase();

    const deletedProduct = await Product.findByIdAndDelete(id);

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
        message: getErrorMessage(error),
      },
      { status: 500 },
    );
  }
}
