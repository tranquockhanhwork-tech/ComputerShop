import type {
  DatabaseProduct,
  ProductSpec,
} from "@/shared/types/product";

export type ProductRecord = {
  _id: {
    toString(): string;
  };
  name: string;
  slug: string;
  category: string;
  brand: string;
  price: number;
  stock: number;
  description: string;
  image: string;
  specs?: ProductSpec[];
  featured: boolean;
  createdAt?: Date | string;
  updatedAt?: Date | string;
};

function serializeDate(value?: Date | string) {
  if (!value) {
    return undefined;
  }

  return value instanceof Date ? value.toISOString() : value;
}

export function serializeProduct(product: ProductRecord): DatabaseProduct {
  return {
    _id: product._id.toString(),
    name: product.name,
    slug: product.slug,
    category: product.category,
    brand: product.brand,
    price: product.price,
    stock: product.stock,
    description: product.description,
    image: product.image,
    specs: product.specs ?? [],
    featured: product.featured,
    createdAt: serializeDate(product.createdAt),
    updatedAt: serializeDate(product.updatedAt),
  };
}
