import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AdminProductEditor } from "@/features/admin/components/AdminProductEditor";
import { getProductForApi } from "@/features/products/lib/productApi";

type AdminProductDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export async function generateMetadata({
  params,
}: AdminProductDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const product = await getProductForApi(id);

  return {
    title: product ? `Admin sản phẩm: ${product.name}` : "Admin sản phẩm",
    description: product
      ? `Quản lý chi tiết sản phẩm ${product.name}.`
      : "Quản lý chi tiết sản phẩm.",
  };
}

export default async function AdminProductDetailPage({
  params,
}: AdminProductDetailPageProps) {
  const { id } = await params;
  const product = await getProductForApi(id);

  if (!product) {
    notFound();
  }

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-4">
          <span className="eyebrow">Admin sản phẩm</span>
          <h2 className="text-4xl font-semibold text-white sm:text-5xl">
            {product.name}
          </h2>
          <p className="max-w-2xl break-all text-sm leading-7 text-slate-300 sm:text-base">
            Slug: {product.slug}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/admin/products" className="btn-secondary">
            Quay lại danh sách
          </Link>
          <Link href={`/products/${product.slug}`} className="btn-primary">
            Xem ngoài store
          </Link>
        </div>
      </section>

      <AdminProductEditor product={product} />
    </div>
  );
}
