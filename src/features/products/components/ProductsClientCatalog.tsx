"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { ProductCard } from "@/features/products/components/ProductCard";
import { ProductsFilterSidebar } from "@/features/products/components/ProductsFilterSidebar";
import { normalizeCategoryValue } from "@/features/products/lib/categoryUtils";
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
};

type LoadProductsOptions = {
  page?: number;
  syncUrl?: boolean;
};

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

function buildProductsApiUrl(category?: string) {
  if (!category) {
    return "/api/products";
  }

  const params = new URLSearchParams({
    category,
  });

  return `/api/products?${params.toString()}`;
}

function buildProductsUrl(category?: string, page = 1) {
  const params = new URLSearchParams();

  if (category) {
    params.set("category", category);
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

function getErrorMessage(error: unknown) {
  if (error instanceof Error) {
    return error.message;
  }

  return "Không thể tải danh sách sản phẩm.";
}

export function ProductsClientCatalog({
  categories,
  initialProducts,
  initialSelectedCategory,
  initialPage = 1,
}: ProductsClientCatalogProps) {
  const [products, setProducts] = useState(initialProducts);
  const [selectedCategory, setSelectedCategory] = useState(
    initialSelectedCategory,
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

      abortControllerRef.current?.abort();

      const requestId = requestIdRef.current + 1;
      const abortController = new AbortController();

      requestIdRef.current = requestId;
      abortControllerRef.current = abortController;
      setIsLoading(true);
      setErrorMessage(undefined);
      setSelectedCategory(category);
      setCurrentPage(nextPage);

      if (shouldSyncUrl) {
        window.history.pushState(null, "", buildProductsUrl(category, nextPage));
      }

      try {
        const response = await fetch(buildProductsApiUrl(category), {
          signal: abortController.signal,
          headers: {
            Accept: "application/json",
          },
        });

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
    [],
  );

  useEffect(() => {
    abortControllerRef.current?.abort();
    requestIdRef.current += 1;
    setProducts(initialProducts);
    setSelectedCategory(initialSelectedCategory);
    setCurrentPage(initialPage);
    setErrorMessage(undefined);
    setIsLoading(false);
  }, [initialPage, initialProducts, initialSelectedCategory]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  useEffect(() => {
    function handlePopState() {
      void loadProducts(getCategoryFromUrl(), {
        page: getPageFromUrl(),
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
    window.history.pushState(null, "", buildProductsUrl(selectedCategory, nextPage));
    document.getElementById("products-result")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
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
              <span className="status-pill">
                Danh mục: {selectedCategoryLabel}
              </span>
            ) : (
              <span className="status-pill">Đang xem toàn bộ cửa hàng</span>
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
                onClick={() => void loadProducts(selectedCategory)}
                className="btn-primary mt-6"
              >
                Thử lại
              </button>
            </div>
          ) : products.length === 0 ? (
            <div className="panel-soft p-8 text-center">
              <p className="text-lg font-semibold text-white">
                Chưa có sản phẩm phù hợp với bộ lọc này
              </p>
              <p className="mt-3 text-sm leading-7 text-slate-300">
                Bạn có thể chọn danh mục khác ở thanh bên hoặc quay về toàn bộ
                sản phẩm.
              </p>
              <button
                type="button"
                onClick={() => void loadProducts()}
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
