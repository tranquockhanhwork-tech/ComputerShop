import { NextResponse } from "next/server";
import mongoose from "mongoose";

import { connectToDatabase } from "@/lib/mongodb";
import {
  serializeProduct,
  type ProductRecord,
} from "@/features/products/lib/productSerialization";
import { getCanonicalCategoryName } from "@/features/products/data/categories";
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
    return "Gia tri gui len khong dung kieu du lieu.";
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

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category")?.trim();
    const canonicalCategory = category
      ? getCanonicalCategoryName(category)
      : undefined;
    const query = canonicalCategory ? { category: canonicalCategory } : {};

    await connectToDatabase();

    const products = await Product.find(query)
      .sort({ createdAt: -1 })
      .lean<ProductRecord[]>();
    const serializedProducts = products.map(serializeProduct);

    return NextResponse.json(
      {
        success: true,
        count: serializedProducts.length,
        data: serializedProducts,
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

export async function POST(request: Request) {
  try {
    const adminErrorResponse = requireAdminRequest(request);

    if (adminErrorResponse) {
      return adminErrorResponse;
    }

    const body = (await request.json()) as ProductRequestBody;

    await connectToDatabase();

    const newProduct = await Product.create(createProductData(body));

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
        message: getErrorMessage(error),
      },
      { status: 400 },
    );
  }
}
