import { unstable_noStore as noStore } from "next/cache";

import { connectToDatabase } from "@/lib/mongodb";
import {
  serializeProduct,
  type ProductRecord,
} from "@/features/products/lib/productSerialization";
import Product from "@/models/Product";

export async function getAllProductsFromDatabase() {
  noStore();

  await connectToDatabase();

  const products = await Product.find()
    .sort({ createdAt: -1 })
    .lean<ProductRecord[]>();

  return products.map(serializeProduct);
}

export async function getProductBySlugFromDatabase(slug: string) {
  noStore();

  await connectToDatabase();

  const product = await Product.findOne({
    slug: slug.toLowerCase(),
  }).lean<ProductRecord | null>();

  if (!product) {
    return null;
  }

  return serializeProduct(product);
}
