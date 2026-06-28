import type { DatabaseProduct } from "@/shared/types/product";

export type ProductSortOption =
  | "newest"
  | "featured"
  | "price-asc"
  | "price-desc";

const productSortOptions = new Set<ProductSortOption>([
  "newest",
  "featured",
  "price-asc",
  "price-desc",
]);

export function normalizeProductSearch(value?: string | null) {
  const searchTerm = value?.trim() ?? "";

  return searchTerm.slice(0, 80);
}

export function normalizeProductSortOption(
  value?: string | null,
): ProductSortOption {
  if (value && productSortOptions.has(value as ProductSortOption)) {
    return value as ProductSortOption;
  }

  return "newest";
}

export function productMatchesSearch(
  product: DatabaseProduct,
  searchTerm: string,
) {
  if (!searchTerm) {
    return true;
  }

  const normalizedSearchTerm = searchTerm.toLowerCase();

  return (
    product.name.toLowerCase().includes(normalizedSearchTerm) ||
    product.brand.toLowerCase().includes(normalizedSearchTerm)
  );
}

export function sortProducts(
  products: DatabaseProduct[],
  sortOption: ProductSortOption,
) {
  return [...products].sort((firstProduct, secondProduct) => {
    if (sortOption === "price-asc") {
      return firstProduct.price - secondProduct.price;
    }

    if (sortOption === "price-desc") {
      return secondProduct.price - firstProduct.price;
    }

    if (sortOption === "featured") {
      if (firstProduct.featured !== secondProduct.featured) {
        return firstProduct.featured ? -1 : 1;
      }
    }

    return (
      new Date(secondProduct.createdAt ?? 0).getTime() -
      new Date(firstProduct.createdAt ?? 0).getTime()
    );
  });
}

export function filterAndSortProducts(
  products: DatabaseProduct[],
  searchTerm: string,
  sortOption: ProductSortOption,
) {
  return sortProducts(
    products.filter((product) => productMatchesSearch(product, searchTerm)),
    sortOption,
  );
}

export function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function getProductSortQuery(
  sortOption: ProductSortOption,
): Record<string, 1 | -1> {
  if (sortOption === "price-asc") {
    return { price: 1 as const, createdAt: -1 as const };
  }

  if (sortOption === "price-desc") {
    return { price: -1 as const, createdAt: -1 as const };
  }

  if (sortOption === "featured") {
    return { featured: -1 as const, createdAt: -1 as const };
  }

  return { createdAt: -1 as const };
}
