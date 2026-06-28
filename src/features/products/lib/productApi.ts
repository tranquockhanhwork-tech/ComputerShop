import mongoose from "mongoose";

import { getCanonicalCategoryName } from "@/features/products/data/categories";
import {
  escapeRegex,
  getProductSortQuery,
  normalizeProductSearch,
  normalizeProductSortOption,
} from "@/features/products/lib/productFilters";
import {
  serializeProduct,
  type ProductRecord,
} from "@/features/products/lib/productSerialization";
import { connectToDatabase } from "@/lib/mongodb";
import Product from "@/models/Product";
import type { ProductSpec } from "@/shared/types/product";

export type ProductRequestBody = {
  name: string;
  slug: string;
  category: string;
  brand: string;
  price: number;
  stock: number;
  description: string;
  image: string;
  specs?: ProductSpec[];
  featured?: boolean;
};

class ProductPayloadValidationError extends Error {}

export function getProductApiErrorMessage(error: unknown) {
  if (error instanceof ProductPayloadValidationError) {
    return error.message;
  }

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

export function isValidProductObjectId(id: string) {
  return mongoose.Types.ObjectId.isValid(id);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizeRequiredString(
  value: unknown,
  fieldLabel: string,
  maxLength: number,
) {
  if (typeof value !== "string") {
    throw new ProductPayloadValidationError(`${fieldLabel} khong hop le.`);
  }

  const normalizedValue = value.trim();

  if (!normalizedValue) {
    throw new ProductPayloadValidationError(`${fieldLabel} la bat buoc.`);
  }

  if (normalizedValue.length > maxLength) {
    throw new ProductPayloadValidationError(
      `${fieldLabel} khong duoc vuot qua ${maxLength} ky tu.`,
    );
  }

  return normalizedValue;
}

function normalizeSlug(value: unknown) {
  const slug = normalizeRequiredString(value, "Slug", 120).toLowerCase();

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new ProductPayloadValidationError(
      "Slug chi duoc gom chu thuong, so va dau gach ngang.",
    );
  }

  return slug;
}

function normalizeNonNegativeNumber(value: unknown, fieldLabel: string) {
  const numericValue =
    typeof value === "number"
      ? value
      : typeof value === "string"
        ? Number(value)
        : Number.NaN;

  if (!Number.isFinite(numericValue) || numericValue < 0) {
    throw new ProductPayloadValidationError(`${fieldLabel} khong hop le.`);
  }

  return numericValue;
}

function normalizeStock(value: unknown) {
  const stock = normalizeNonNegativeNumber(value, "Ton kho");

  if (!Number.isInteger(stock)) {
    throw new ProductPayloadValidationError("Ton kho phai la so nguyen.");
  }

  return stock;
}

function normalizeSpecs(value: unknown) {
  if (value === undefined) {
    return [];
  }

  if (!Array.isArray(value)) {
    throw new ProductPayloadValidationError("Thong so san pham khong hop le.");
  }

  return value.map((item) => {
    if (!isRecord(item)) {
      throw new ProductPayloadValidationError("Thong so san pham khong hop le.");
    }

    return {
      label: normalizeRequiredString(item.label, "Ten thong so", 80),
      value: normalizeRequiredString(item.value, "Gia tri thong so", 160),
    };
  });
}

function normalizeProductPayload(body: unknown): ProductRequestBody {
  if (!isRecord(body)) {
    throw new ProductPayloadValidationError("Du lieu san pham khong hop le.");
  }

  const featured = body.featured;

  if (featured !== undefined && typeof featured !== "boolean") {
    throw new ProductPayloadValidationError("Trang thai noi bat khong hop le.");
  }

  return {
    name: normalizeRequiredString(body.name, "Ten san pham", 180),
    slug: normalizeSlug(body.slug),
    category: getCanonicalCategoryName(
      normalizeRequiredString(body.category, "Danh muc", 80),
    ),
    brand: normalizeRequiredString(body.brand, "Brand", 80),
    price: normalizeNonNegativeNumber(body.price, "Gia ban"),
    stock: normalizeStock(body.stock),
    description: normalizeRequiredString(body.description, "Mo ta", 2000),
    image: normalizeRequiredString(body.image, "Anh san pham", 500),
    specs: normalizeSpecs(body.specs),
    featured: featured ?? false,
  };
}

function createProductData(body: unknown) {
  const product = normalizeProductPayload(body);

  return {
    name: product.name,
    slug: product.slug,
    category: product.category,
    brand: product.brand,
    price: product.price,
    stock: product.stock,
    description: product.description,
    image: product.image,
    specs: product.specs ?? [],
    featured: product.featured ?? false,
  };
}

export async function getProductsForApi(searchParams: URLSearchParams) {
  const category = searchParams.get("category")?.trim();
  const searchTerm = normalizeProductSearch(searchParams.get("search"));
  const sortOption = normalizeProductSortOption(searchParams.get("sort"));
  const canonicalCategory = category
    ? getCanonicalCategoryName(category)
    : undefined;
  const query: Record<string, unknown> = canonicalCategory
    ? { category: canonicalCategory }
    : {};

  if (searchTerm) {
    const searchRegex = new RegExp(escapeRegex(searchTerm), "i");

    query.$or = [{ name: searchRegex }, { brand: searchRegex }];
  }

  await connectToDatabase();

  const products = await Product.find(query)
    .sort(getProductSortQuery(sortOption))
    .lean<ProductRecord[]>();

  return products.map(serializeProduct);
}

export async function getProductForApi(id: string) {
  await connectToDatabase();

  let product: ProductRecord | null = null;

  if (isValidProductObjectId(id)) {
    product = await Product.findById(id).lean<ProductRecord | null>();
  }

  if (!product) {
    product = await Product.findOne({
      slug: id.toLowerCase(),
    }).lean<ProductRecord | null>();
  }

  return product ? serializeProduct(product) : null;
}

export async function createProductForApi(body: unknown) {
  await connectToDatabase();

  const newProduct = await Product.create(createProductData(body));

  return serializeProduct(newProduct.toObject());
}

export async function updateProductForApi(id: string, body: unknown) {
  if (!isValidProductObjectId(id)) {
    return null;
  }

  await connectToDatabase();

  const updatedProduct = await Product.findByIdAndUpdate(
    id,
    createProductData(body),
    {
      new: true,
      runValidators: true,
    },
  ).lean<ProductRecord | null>();

  return updatedProduct ? serializeProduct(updatedProduct) : null;
}

export async function deleteProductForApi(id: string) {
  if (!isValidProductObjectId(id)) {
    return null;
  }

  await connectToDatabase();

  const deletedProduct = await Product.findByIdAndDelete(id).lean<ProductRecord | null>();

  return deletedProduct ? serializeProduct(deletedProduct) : null;
}
