import Link from "next/link";

import type { CategorySummary } from "@/shared/types/product";

type CategoryListProps = {
  categories: CategorySummary[];
  compact?: boolean;
};

export function CategoryList({ categories, compact = false }: CategoryListProps) {
  return (
    <div
      className={`grid gap-4 ${
        compact ? "md:grid-cols-2 xl:grid-cols-3" : "md:grid-cols-2 xl:grid-cols-4"
      }`}
    >
      {categories.map((category) => (
        <Link
          key={category.id}
          href={`/products?category=${encodeURIComponent(category.name)}`}
          className="panel-soft group flex h-full flex-col justify-between p-5 transition hover:-translate-y-1 hover:border-teal-300/25"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <span className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 font-mono text-sm text-teal-200">
                {category.code}
              </span>
              <span className="text-xs uppercase text-slate-500">
                {category.productCount} món
              </span>
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-semibold text-white transition group-hover:text-teal-100">
                {category.name}
              </h3>
              <p className="text-sm leading-7 text-slate-300">
                {category.description}
              </p>
            </div>
          </div>

          <span className="mt-6 inline-flex items-center text-sm font-medium text-teal-200">
            Khám phá danh mục
          </span>
        </Link>
      ))}
    </div>
  );
}
