import type { Metadata } from "next";

import { ProductsServerSection } from "@/features/products/components/ProductsServerSection";
import { normalizeCategoryValue } from "@/features/products/lib/categoryUtils";
import {
  filterAndSortProducts,
  normalizeProductSearch,
  normalizeProductSortOption,
} from "@/features/products/lib/productFilters";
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
    search?: string;
    sort?: string;
  }>;
};

export default async function ProductsPage({
  searchParams,
}: ProductsPageProps) {
  const { category, page, search, sort } = await searchParams;
  const allProducts = await getAllProductsFromDatabase();
  const selectedCategory = category?.trim();
  const selectedPage = Math.max(1, Number(page) || 1);
  const searchTerm = normalizeProductSearch(search);
  const sortOption = normalizeProductSortOption(sort);
  const categoryProducts = selectedCategory
    ? allProducts.filter(
        (product) =>
          normalizeCategoryValue(product.category) ===
          normalizeCategoryValue(selectedCategory),
      )
    : allProducts;
  const products = filterAndSortProducts(
    categoryProducts,
    searchTerm,
    sortOption,
  );

  return (
    <ProductsServerSection
      allProducts={allProducts}
      products={products}
      selectedCategory={selectedCategory}
      selectedPage={selectedPage}
      initialSearchTerm={searchTerm}
      initialSortOption={sortOption}
    />
  );
}
