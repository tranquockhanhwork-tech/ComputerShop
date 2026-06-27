import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ProductDetailServerSection } from "@/features/products/components/ProductDetailServerSection";
import { getProductBySlugFromDatabase } from "@/features/products/lib/productQueries";

type ProductDetailPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export async function generateMetadata({
  params,
}: ProductDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlugFromDatabase(slug);

  if (!product) {
    return {
      title: "Không tìm thấy sản phẩm",
      description: "Sản phẩm bạn đang tìm không tồn tại trong MongoDB.",
    };
  }

  return {
    title: `${product.name} | Chi tiết sản phẩm`,
    description: product.description,
  };
}

export default async function ProductDetailPage({
  params,
}: ProductDetailPageProps) {
  const { slug } = await params;
  const product = await getProductBySlugFromDatabase(slug);

  if (!product) {
    notFound();
  }

  return <ProductDetailServerSection product={product} />;
}
