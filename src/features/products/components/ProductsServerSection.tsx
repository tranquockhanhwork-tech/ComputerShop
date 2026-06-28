import Link from "next/link";

import { ProductsClientCatalog } from "@/features/products/components/ProductsClientCatalog";
import {
  buildCategoriesFromProducts,
  getCategoryDisplayName,
} from "@/features/products/data/categories";
import type { ProductSortOption } from "@/features/products/lib/productFilters";
import type { DatabaseProduct } from "@/shared/types/product";

type ProductsServerSectionProps = {
  allProducts: DatabaseProduct[];
  products: DatabaseProduct[];
  selectedCategory?: string;
  selectedPage?: number;
  initialSearchTerm?: string;
  initialSortOption?: ProductSortOption;
};

export function ProductsServerSection({
  allProducts,
  products,
  selectedCategory,
  selectedPage = 1,
  initialSearchTerm = "",
  initialSortOption = "newest",
}: ProductsServerSectionProps) {
  const categories = buildCategoriesFromProducts(allProducts);
  const selectedCategoryLabel = selectedCategory
    ? getCategoryDisplayName(selectedCategory)
    : undefined;

  if (allProducts.length === 0) {
    return (
      <div className="page-shell space-y-10 py-12 sm:space-y-12 sm:py-16">
        <section className="panel overflow-hidden p-6 sm:p-8">
          <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="space-y-5">
              <span className="eyebrow">Kho sản phẩm</span>
              <h1 className="text-4xl font-semibold text-white sm:text-5xl">
                Kho hàng đang được cập nhật
              </h1>
              <p className="max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
                Hiện chưa có sản phẩm nào để hiển thị. Khi dữ liệu được cập nhật,
                bạn sẽ thấy đầy đủ giá bán, tồn kho và thông số nổi bật tại đây.
              </p>
            </div>

            <div className="rounded-lg border border-white/10 bg-white/[0.04] p-5">
              <p className="text-sm text-slate-400">Trạng thái cửa hàng</p>
              <p className="mt-2 text-base leading-7 text-white">
                NovaGear đang chuẩn bị danh sách sản phẩm. Bạn có thể quay lại
                trang chủ hoặc kiểm tra giỏ hàng nếu đã lưu sản phẩm trước đó.
              </p>
              <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                <Link href="/" className="btn-primary">
                  Về trang chủ
                </Link>
                <Link href="/cart" className="btn-secondary">
                  Xem giỏ hàng
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <ProductsClientCatalog
      key={selectedCategoryLabel ?? "all-products"}
      categories={categories}
      initialProducts={products}
      initialSelectedCategory={selectedCategoryLabel}
      initialPage={selectedPage}
      initialSearchTerm={initialSearchTerm}
      initialSortOption={initialSortOption}
    />
  );
}
