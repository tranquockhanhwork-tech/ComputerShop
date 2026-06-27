import type { Metadata } from "next";

import { ProductsServerSection } from "@/features/products/components/ProductsServerSection";
import { normalizeCategoryValue } from "@/features/products/lib/categoryUtils";
import { getAllProductsFromDatabase } from "@/features/products/lib/productQueries";

export const metadata: Metadata = {
  title: "Danh sách sản phẩm",
  description:
    "Danh sách máy tính, laptop và linh kiện đang có tại NovaGear.",
};

type ProductsPageProps = {
  searchParams: Promise<{
    category?: string;
    page?: string;
  }>;
};

export default async function ProductsPage({
  searchParams,
}: ProductsPageProps) {
  const { category, page } = await searchParams;
  const allProducts = await getAllProductsFromDatabase();
  const selectedCategory = category?.trim();
  const selectedPage = Math.max(1, Number(page) || 1);
  const products = selectedCategory
    ? allProducts.filter(
        (product) =>
          normalizeCategoryValue(product.category) ===
          normalizeCategoryValue(selectedCategory),
      )
    : allProducts;

  return (
    <ProductsServerSection
      allProducts={allProducts}
      products={products}
      selectedCategory={selectedCategory}
      selectedPage={selectedPage}
    />
  );
}
