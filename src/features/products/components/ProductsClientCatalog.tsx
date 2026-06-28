"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";

import { ProductCard } from "@/features/products/components/ProductCard";
import { ProductsFilterSidebar } from "@/features/products/components/ProductsFilterSidebar";
import { normalizeCategoryValue } from "@/features/products/lib/categoryUtils";
import type { ProductSortOption } from "@/features/products/lib/productFilters";
import type {
  CategorySummary,
  DatabaseProduct,
  ProductsApiResponse,
} from "@/shared/types/product";

const productsPerPage = 9;

type ProductsClientCatalogProps = {
  categories: CategorySummary[];
  initialProducts: DatabaseProduct[];
  initialSelectedCategory?: string;
  initialPage?: number;
  initialSearchTerm?: string;
  initialSortOption?: ProductSortOption;
};

type LoadProductsOptions = {
  page?: number;
  syncUrl?: boolean;
  searchTerm?: string;
  sortOption?: ProductSortOption;
};

const productSortOptions: Array<{
  value: ProductSortOption;
  label: string;
}> = [
  { value: "newest", label: "Mới nhất" },
  { value: "featured", label: "Nổi bật" },
  { value: "price-asc", label: "Giá tăng dần" },
  { value: "price-desc", label: "Giá giảm dần" },
];

function getCategoryLabel(
  categories: CategorySummary[],
  selectedCategory?: string,
) {
  if (!selectedCategory) {
    return undefined;
  }

  return (
    categories.find(
      (category) =>
        normalizeCategoryValue(category.name) ===
        normalizeCategoryValue(selectedCategory),
    )?.name ?? selectedCategory
  );
}

function buildProductsApiUrl(
  category?: string,
  searchTerm = "",
  sortOption: ProductSortOption = "newest",
) {
  const params = new URLSearchParams();

  if (category) {
    params.set("category", category);
  }

  if (searchTerm) {
    params.set("search", searchTerm);
  }

  if (sortOption !== "newest") {
    params.set("sort", sortOption);
  }

  const queryString = params.toString();

  return queryString ? `/api/products?${queryString}` : "/api/products";
}

function buildProductsUrl(
  category?: string,
  page = 1,
  searchTerm = "",
  sortOption: ProductSortOption = "newest",
) {
  const params = new URLSearchParams();

  if (category) {
    params.set("category", category);
  }

  if (searchTerm) {
    params.set("search", searchTerm);
  }

  if (sortOption !== "newest") {
    params.set("sort", sortOption);
  }

  if (page > 1) {
    params.set("page", String(page));
  }

  const queryString = params.toString();

  return queryString ? `/products?${queryString}` : "/products";
}

function getCategoryFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const category = params.get("category")?.trim();

  return category || undefined;
}

function getPageFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const page = Number(params.get("page"));

  return Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
}

function getSearchFromUrl() {
  const params = new URLSearchParams(window.location.search);

  return params.get("search")?.trim() ?? "";
}

function getSortFromUrl(): ProductSortOption {
  const params = new URLSearchParams(window.location.search);
  const sort = params.get("sort");

  return productSortOptions.some((option) => option.value === sort)
    ? (sort as ProductSortOption)
    : "newest";
}

function getErrorMessage(error: unknown) {
  if (error instanceof Error) {
    return error.message;
  }

  return "Không thể tải danh sách sản phẩm.";
}

function getEmptyProductsTitle(searchTerm: string, categoryLabel?: string) {
  if (searchTerm && categoryLabel) {
    return "Không tìm thấy sản phẩm trong danh mục này";
  }

  if (searchTerm) {
    return "Không tìm thấy sản phẩm phù hợp";
  }

  if (categoryLabel) {
    return "Danh mục này chưa có sản phẩm";
  }

  return "Chưa có sản phẩm phù hợp";
}

function getEmptyProductsDescription(searchTerm: string, categoryLabel?: string) {
  if (searchTerm && categoryLabel) {
    return `Chưa có sản phẩm nào trong danh mục ${categoryLabel} khớp với từ khóa "${searchTerm}". Bạn có thể xóa tìm kiếm hoặc chọn danh mục khác.`;
  }

  if (searchTerm) {
    return `Chưa có sản phẩm nào khớp với từ khóa "${searchTerm}". Hãy thử tên sản phẩm, dòng linh kiện hoặc thương hiệu khác.`;
  }

  if (categoryLabel) {
    return `NovaGear chưa có sản phẩm khả dụng trong danh mục ${categoryLabel}. Bạn có thể xem toàn bộ cửa hàng hoặc quay lại sau.`;
  }

  return "Bạn có thể chọn danh mục khác ở thanh bên hoặc quay về toàn bộ sản phẩm.";
}

export function ProductsClientCatalog({
  categories,
  initialProducts,
  initialSelectedCategory,
  initialPage = 1,
  initialSearchTerm = "",
  initialSortOption = "newest",
}: ProductsClientCatalogProps) {
  const [products, setProducts] = useState(initialProducts);
  const [selectedCategory, setSelectedCategory] = useState(
    initialSelectedCategory,
  );
  const [searchTerm, setSearchTerm] = useState(initialSearchTerm);
  const [pendingSearchTerm, setPendingSearchTerm] = useState(initialSearchTerm);
  const [sortOption, setSortOption] = useState<ProductSortOption>(
    initialSortOption,
  );
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>();
  const abortControllerRef = useRef<AbortController | null>(null);
  const requestIdRef = useRef(0);

  const selectedCategoryLabel = getCategoryLabel(categories, selectedCategory);
  const selectedCategoryDescription = selectedCategoryLabel
    ? categories.find((category) => category.name === selectedCategoryLabel)
        ?.description
    : undefined;
  const totalPages = Math.max(1, Math.ceil(products.length / productsPerPage));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const pageStartIndex = (safeCurrentPage - 1) * productsPerPage;
  const paginatedProducts = products.slice(
    pageStartIndex,
    pageStartIndex + productsPerPage,
  );
  const visibleStart = products.length === 0 ? 0 : pageStartIndex + 1;
  const visibleEnd = Math.min(pageStartIndex + paginatedProducts.length, products.length);

  const loadProducts = useCallback(
    async (category?: string, options: LoadProductsOptions = {}) => {
      const shouldSyncUrl = options.syncUrl ?? true;
      const nextPage = options.page ?? 1;
      const nextSearchTerm = options.searchTerm ?? searchTerm;
      const nextSortOption = options.sortOption ?? sortOption;

      abortControllerRef.current?.abort();

      const requestId = requestIdRef.current + 1;
      const abortController = new AbortController();

      requestIdRef.current = requestId;
      abortControllerRef.current = abortController;
      setIsLoading(true);
      setErrorMessage(undefined);
      setSelectedCategory(category);
      setSearchTerm(nextSearchTerm);
      setPendingSearchTerm(nextSearchTerm);
      setSortOption(nextSortOption);
      setCurrentPage(nextPage);

      if (shouldSyncUrl) {
        window.history.pushState(
          null,
          "",
          buildProductsUrl(category, nextPage, nextSearchTerm, nextSortOption),
        );
      }

      try {
        const response = await fetch(
          buildProductsApiUrl(category, nextSearchTerm, nextSortOption),
          {
            signal: abortController.signal,
            headers: {
              Accept: "application/json",
            },
          },
        );

        const result = (await response.json()) as ProductsApiResponse;

        if (!response.ok || !result.success) {
          throw new Error(result.message ?? "Không thể tải danh sách sản phẩm.");
        }

        if (requestIdRef.current === requestId) {
          setProducts(result.data);
        }
      } catch (error) {
        if (abortController.signal.aborted) {
          return;
        }

        if (requestIdRef.current === requestId) {
          setErrorMessage(getErrorMessage(error));
          setProducts([]);
        }
      } finally {
        if (requestIdRef.current === requestId) {
          setIsLoading(false);
        }
      }
    },
    [searchTerm, sortOption],
  );

  useEffect(() => {
    abortControllerRef.current?.abort();
    requestIdRef.current += 1;
    setProducts(initialProducts);
    setSelectedCategory(initialSelectedCategory);
    setSearchTerm(initialSearchTerm);
    setPendingSearchTerm(initialSearchTerm);
    setSortOption(initialSortOption);
    setCurrentPage(initialPage);
    setErrorMessage(undefined);
    setIsLoading(false);
  }, [
    initialPage,
    initialProducts,
    initialSearchTerm,
    initialSelectedCategory,
    initialSortOption,
  ]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  useEffect(() => {
    function handlePopState() {
      void loadProducts(getCategoryFromUrl(), {
        page: getPageFromUrl(),
        searchTerm: getSearchFromUrl(),
        sortOption: getSortFromUrl(),
        syncUrl: false,
      });
    }

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
      abortControllerRef.current?.abort();
    };
  }, [loadProducts]);

  function handlePageChange(page: number) {
    const nextPage = Math.min(Math.max(1, page), totalPages);

    setCurrentPage(nextPage);
    window.history.pushState(
      null,
      "",
      buildProductsUrl(selectedCategory, nextPage, searchTerm, sortOption),
    );
    document.getElementById("products-result")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    void loadProducts(selectedCategory, {
      searchTerm: pendingSearchTerm.trim(),
      sortOption,
    });
  }

  function handleSortChange(nextSortOption: ProductSortOption) {
    void loadProducts(selectedCategory, {
      searchTerm,
      sortOption: nextSortOption,
    });
  }

  return (
    <div className="page-shell space-y-10 py-12 sm:space-y-12 sm:py-16">
      <section className="panel overflow-hidden p-6 sm:p-8">
        <div className="mx-auto max-w-3xl space-y-5 text-center">
          <span className="eyebrow">Kho sản phẩm</span>
          <h1 className="text-4xl font-semibold text-white sm:text-5xl">
            {selectedCategoryLabel
              ? `Danh mục ${selectedCategoryLabel}`
              : "Máy tính và linh kiện đang có sẵn"}
          </h1>
          <p className="mx-auto max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
            {selectedCategoryDescription ??
              "Danh sách sản phẩm được trình bày để khách hàng lọc nhanh, xem giá rõ ràng và đi tới trang chi tiết khi cần."}
          </p>

          {selectedCategoryLabel ? (
            <div className="flex flex-wrap justify-center gap-3">
              <span className="status-pill">
                Đang lọc: {selectedCategoryLabel}
              </span>
              <button
                type="button"
                onClick={() => void loadProducts()}
                disabled={isLoading}
                className="btn-secondary px-4 py-2 disabled:cursor-wait disabled:opacity-70"
              >
                Bỏ lọc
              </button>
            </div>
          ) : null}
        </div>
      </section>

      <section className="grid gap-8 lg:grid-cols-[300px_minmax(0,1fr)]">
        <ProductsFilterSidebar
          categories={categories}
          selectedCategory={selectedCategoryLabel}
          isLoading={isLoading}
          onCategoryChange={(category) => void loadProducts(category)}
        />

        <div className="space-y-6">
          <form
            onSubmit={handleSearchSubmit}
            className="grid gap-4 rounded-lg border border-white/10 bg-white/[0.03] p-5 lg:grid-cols-[minmax(0,1fr)_220px_auto]"
          >
            <label className="space-y-2">
              <span className="text-sm font-semibold text-slate-300">
                Tìm theo tên hoặc thương hiệu
              </span>
              <input
                type="search"
                value={pendingSearchTerm}
                onChange={(event) => setPendingSearchTerm(event.target.value)}
                placeholder="Ví dụ: Asus, RTX, Ryzen..."
                className="h-12 w-full rounded-lg border border-white/10 bg-white/[0.04] px-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-teal-300/40"
              />
            </label>

            <label className="space-y-2">
              <span className="text-sm font-semibold text-slate-300">
                Sắp xếp
              </span>
              <select
                value={sortOption}
                onChange={(event) =>
                  handleSortChange(event.target.value as ProductSortOption)
                }
                disabled={isLoading}
                className="h-12 w-full rounded-lg border border-white/10 bg-[#11151a] px-4 text-sm text-white outline-none transition focus:border-teal-300/40 disabled:cursor-wait disabled:opacity-70"
              >
                {productSortOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <div className="flex items-end gap-3">
              <button
                type="submit"
                disabled={isLoading}
                className="btn-primary h-12 px-5 disabled:cursor-wait disabled:opacity-70"
              >
                Tìm kiếm
              </button>
              {searchTerm ? (
                <button
                  type="button"
                  onClick={() =>
                    void loadProducts(selectedCategory, {
                      searchTerm: "",
                      sortOption,
                    })
                  }
                  disabled={isLoading}
                  className="btn-secondary h-12 px-5 disabled:cursor-wait disabled:opacity-70"
                >
                  Xóa
                </button>
              ) : null}
            </div>
          </form>

          <div className="flex flex-col gap-3 rounded-lg border border-white/10 bg-white/[0.03] p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase text-slate-400">
                Kết quả
              </p>
              <p className="mt-2 text-lg font-semibold text-white">
                {isLoading
                  ? "Đang tải sản phẩm..."
                  : `${products.length} sản phẩm phù hợp`}
              </p>
              {!isLoading && products.length > 0 ? (
                <p className="mt-1 text-sm text-slate-400">
                  Hiển thị {visibleStart}-{visibleEnd} trên {products.length} sản phẩm
                </p>
              ) : null}
            </div>

            {selectedCategoryLabel ? (
              <div className="flex flex-wrap gap-2 sm:justify-end">
                <span className="status-pill">
                  Danh mục: {selectedCategoryLabel}
                </span>
                {searchTerm ? (
                  <span className="status-pill">Tìm: {searchTerm}</span>
                ) : null}
              </div>
            ) : (
              <div className="flex flex-wrap gap-2 sm:justify-end">
                <span className="status-pill">Đang xem toàn bộ cửa hàng</span>
                {searchTerm ? (
                  <span className="status-pill">Tìm: {searchTerm}</span>
                ) : null}
              </div>
            )}
          </div>

          {errorMessage ? (
            <div className="panel-soft p-8 text-center">
              <p className="text-lg font-semibold text-white">
                Không tải được sản phẩm
              </p>
              <p className="mt-3 text-sm leading-7 text-slate-300">
                {errorMessage}
              </p>
              <button
                type="button"
                onClick={() =>
                  void loadProducts(selectedCategory, {
                    searchTerm,
                    sortOption,
                  })
                }
                className="btn-primary mt-6"
              >
                Thử lại
              </button>
            </div>
          ) : products.length === 0 ? (
            <div className="panel-soft p-8 text-center">
              <p className="text-lg font-semibold text-white">
                {getEmptyProductsTitle(searchTerm, selectedCategoryLabel)}
              </p>
              <p className="mt-3 text-sm leading-7 text-slate-300">
                {getEmptyProductsDescription(searchTerm, selectedCategoryLabel)}
              </p>
              <button
                type="button"
                onClick={() =>
                  void loadProducts(undefined, {
                    searchTerm: "",
                    sortOption: "newest",
                  })
                }
                className="btn-primary mt-6"
              >
                Xem tất cả sản phẩm
              </button>
            </div>
          ) : (
            <>
              <div
                id="products-result"
                aria-busy={isLoading}
                className={`grid gap-6 scroll-mt-32 transition md:grid-cols-2 xl:grid-cols-3 ${
                  isLoading ? "opacity-60" : "opacity-100"
                }`}
              >
                {paginatedProducts.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>

              {totalPages > 1 ? (
                <nav
                  className="flex flex-col gap-4 rounded-lg border border-white/10 bg-white/[0.03] p-4 sm:flex-row sm:items-center sm:justify-between"
                  aria-label="Phân trang sản phẩm"
                >
                  <p className="text-sm text-slate-300">
                    Trang {safeCurrentPage} / {totalPages}
                  </p>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handlePageChange(safeCurrentPage - 1)}
                      disabled={safeCurrentPage === 1}
                      className="btn-secondary px-4 py-2 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Trước
                    </button>

                    {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                      (page) => (
                        <button
                          key={page}
                          type="button"
                          onClick={() => handlePageChange(page)}
                          aria-current={page === safeCurrentPage ? "page" : undefined}
                          className={`inline-flex h-10 min-w-10 items-center justify-center rounded-lg border px-3 text-sm font-semibold transition ${
                            page === safeCurrentPage
                              ? "border-teal-300/40 bg-teal-300 text-zinc-950"
                              : "border-white/10 text-slate-300 hover:bg-white/[0.06] hover:text-white"
                          }`}
                        >
                          {page}
                        </button>
                      ),
                    )}

                    <button
                      type="button"
                      onClick={() => handlePageChange(safeCurrentPage + 1)}
                      disabled={safeCurrentPage === totalPages}
                      className="btn-secondary px-4 py-2 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Sau
                    </button>
                  </div>
                </nav>
              ) : null}
            </>
          )}
        </div>
      </section>
    </div>
  );
}
