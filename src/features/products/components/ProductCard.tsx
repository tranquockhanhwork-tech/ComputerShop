import Image from "next/image";
import Link from "next/link";

import { AddToCartButton } from "@/features/cart/components/AddToCartButton";
import {
  getProductCategoryLabel,
  getProductSummary,
  getProductTag,
  getProductTheme,
} from "@/features/products/lib/productPresentation";
import { formatCurrency } from "@/shared/lib/format";
import type {
  DatabaseProduct,
  Product,
} from "@/shared/types/product";

type ProductCardProps = {
  product: Product | DatabaseProduct;
};

export function ProductCard({ product }: ProductCardProps) {
  const theme = getProductTheme(product);
  const tag = getProductTag(product);
  const summary = getProductSummary(product);
  const categoryLabel = getProductCategoryLabel(product.category);
  const oldPrice = "oldPrice" in product ? product.oldPrice : undefined;
  const imageSrc = "image" in product ? product.image : undefined;

  return (
    <article className="panel-soft group flex h-full flex-col overflow-hidden">
      <div
        className={`relative overflow-hidden bg-gradient-to-br ${theme.from} ${theme.to} p-4`}
      >
        <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.1),transparent_52%)]" />
        {imageSrc ? (
          <Image
            src={imageSrc}
            alt=""
            fill
            className="object-cover opacity-35 transition duration-500 group-hover:scale-105"
            sizes="(min-width: 1280px) 25vw, (min-width: 768px) 50vw, 100vw"
          />
        ) : null}
        <div className="relative flex min-h-[170px] flex-col justify-between">
          <div className="flex items-center justify-between gap-3">
            <span className="rounded-lg border border-white/15 bg-black/25 px-3 py-1 text-xs uppercase text-white/85">
              {categoryLabel}
            </span>
            <span className="rounded-lg border border-white/15 bg-white/10 px-3 py-1 font-mono text-xs text-white/85">
              {theme.badge}
            </span>
          </div>

          <div className="space-y-2">
            <div className="inline-flex rounded-lg border border-white/15 bg-black/25 px-3 py-1.5 text-xs font-semibold uppercase text-slate-100">
              {product.brand}
            </div>
            <p className="max-w-xs text-xl font-semibold text-white">
              {product.name}
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col space-y-4 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-lg border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-semibold uppercase text-emerald-200">
            {tag}
          </span>
          <span className="status-pill">Kho: {product.stock}</span>
        </div>

        <p className="line-clamp-2 text-sm leading-6 text-slate-300">{summary}</p>

        <div className="mt-auto flex items-end gap-3">
          <p className="text-xl font-semibold text-white">
            {formatCurrency(product.price)}
          </p>
          {oldPrice ? (
            <p className="text-sm text-slate-500 line-through">
              {formatCurrency(oldPrice)}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Link
            href={`/products/${product.slug}`}
            className="btn-primary flex-1 px-4 py-2.5"
          >
            Xem chi tiết
          </Link>
          <AddToCartButton
            productSlug={product.slug}
            stock={product.stock}
            className="btn-secondary flex-1 px-4 py-2.5"
          />
        </div>
      </div>
    </article>
  );
}
