"use client";

import { normalizeCategoryValue } from "@/features/products/lib/categoryUtils";
import type { CategorySummary } from "@/shared/types/product";

type ProductsFilterSidebarProps = {
  categories: CategorySummary[];
  selectedCategory?: string;
  isLoading?: boolean;
  onCategoryChange: (category?: string) => void;
};

export function ProductsFilterSidebar({
  categories,
  selectedCategory,
  isLoading = false,
  onCategoryChange,
}: ProductsFilterSidebarProps) {
  return (
    <aside className="panel-soft h-fit p-5 lg:sticky lg:top-24">
      <div className="space-y-2">
        <p className="text-sm font-semibold uppercase text-slate-400">
          Bộ lọc
        </p>
        <h2 className="text-2xl font-semibold text-white">
          Danh mục sản phẩm
        </h2>
        <p className="text-sm leading-7 text-slate-300">
          Chọn nhóm sản phẩm để rút ngắn thời gian tìm cấu hình hoặc linh kiện
          phù hợp.
        </p>
      </div>

      <div className="mt-6 space-y-2">
        <button
          type="button"
          onClick={() => onCategoryChange()}
          disabled={isLoading}
          aria-pressed={!selectedCategory}
          className={`flex w-full items-center justify-between rounded-lg border px-4 py-3 text-left text-sm transition disabled:cursor-wait disabled:opacity-70 ${
            !selectedCategory
              ? "border-teal-300/30 bg-teal-300/10 text-white"
              : "border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/15 hover:text-white"
          }`}
        >
          <span>Tất cả sản phẩm</span>
          <span className="font-mono text-xs text-teal-200">ALL</span>
        </button>

        {categories.map((category) => {
          const isActive = selectedCategory
            ? normalizeCategoryValue(selectedCategory) ===
              normalizeCategoryValue(category.name)
            : false;

          return (
            <button
              key={category.id}
              type="button"
              onClick={() => onCategoryChange(category.name)}
              disabled={isLoading}
              aria-pressed={isActive}
              className={`flex w-full items-start justify-between gap-3 rounded-lg border px-4 py-3 text-left transition disabled:cursor-wait disabled:opacity-70 ${
                isActive
                  ? "border-teal-300/30 bg-teal-300/10"
                  : "border-white/10 bg-white/[0.03] hover:border-white/15 hover:bg-white/[0.05]"
              }`}
            >
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-white">
                  {category.name}
                </span>
              </span>
              <span className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 font-mono text-xs text-teal-200">
                {category.productCount}
              </span>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
