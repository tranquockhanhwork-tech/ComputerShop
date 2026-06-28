import Image from "next/image";
import Link from "next/link";

import { AddToCartButton } from "@/features/cart/components/AddToCartButton";
import {
  getCategoryTheme,
  getProductCategoryLabel,
} from "@/features/products/lib/productPresentation";
import { formatCurrency } from "@/shared/lib/format";
import type { DatabaseProduct } from "@/shared/types/product";

type ProductDetailServerSectionProps = {
  product: DatabaseProduct;
};

export function ProductDetailServerSection({
  product,
}: ProductDetailServerSectionProps) {
  const theme = getCategoryTheme(product.category);
  const categoryLabel = getProductCategoryLabel(product.category);
  const imageSrc = product.image || "/images/product-placeholder.svg";

  return (
    <div className="page-shell space-y-12 py-12 sm:space-y-16 sm:py-16">
      <section className="space-y-5">
        <div className="flex flex-wrap items-center gap-2 text-sm text-slate-400">
          <Link href="/" className="transition hover:text-white">
            Trang chủ
          </Link>
          <span>/</span>
          <Link href="/products" className="transition hover:text-white">
            Sản phẩm
          </Link>
          <span>/</span>
          <span className="text-white">{product.name}</span>
        </div>

        <div className="grid gap-8 xl:grid-cols-[1.05fr_0.95fr]">
          <div
            className={`panel relative overflow-hidden bg-gradient-to-br ${theme.from} ${theme.to} p-8 sm:p-10`}
          >
            <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.12),transparent_54%)]" />
            <div className="relative space-y-6">
              <div className="flex items-center justify-between">
                <span className="rounded-lg border border-white/20 bg-white/10 px-4 py-1 text-xs uppercase text-white/80">
                  {categoryLabel}
                </span>
                <span className="rounded-lg border border-white/20 bg-black/20 px-4 py-1 font-mono text-xs text-white/80">
                  {theme.badge}
                </span>
              </div>

              <div className="rounded-lg border border-white/10 bg-black/20 p-4">
                <Image
                  src={imageSrc}
                  alt={product.name}
                  width={1200}
                  height={900}
                  className="h-[260px] w-full rounded-lg object-cover sm:h-[320px]"
                />
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="panel-soft p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-lg border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-semibold uppercase text-emerald-200">
                  {product.featured ? "Nổi bật" : "Sản phẩm"}
                </span>
                <span className="status-pill">{product.stock} sản phẩm trong kho</span>
              </div>

              <div className="mt-6 space-y-3">
                <p className="text-sm uppercase text-slate-500">
                  {product.brand}
                </p>
                <h1 className="text-3xl font-semibold text-white sm:text-4xl">{product.name}</h1>
              </div>

              <p className="mt-6 text-4xl font-semibold text-white">
                {formatCurrency(product.price)}
              </p>
              <p className="mt-5 text-sm leading-7 text-slate-300">
                {product.description}
              </p>

              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                <AddToCartButton
                  productSlug={product.slug}
                  stock={product.stock}
                  className="btn-primary"
                />
                <Link
                  href="/products"
                  className="btn-secondary"
                >
                  Xem sản phẩm khác
                </Link>
              </div>
            </div>

            <div className="panel-soft p-6 sm:p-8">
              <h2 className="text-xl font-semibold text-white">Thông số nổi bật</h2>
              {product.specs.length > 0 ? (
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  {product.specs.map((spec) => (
                    <div
                      key={`${spec.label}-${spec.value}`}
                      className="rounded-lg border border-white/10 bg-white/[0.03] p-4"
                    >
                      <p className="text-xs uppercase text-slate-500">
                        {spec.label}
                      </p>
                      <p className="mt-2 text-sm font-medium text-white">{spec.value}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-5 rounded-lg border border-white/10 bg-white/[0.03] p-4">
                  <p className="text-sm leading-7 text-slate-300">
                    Thông số chi tiết đang được cập nhật. Bạn vẫn có thể gửi yêu
                    cầu đặt hàng để NovaGear tư vấn thêm trước khi xác nhận.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
