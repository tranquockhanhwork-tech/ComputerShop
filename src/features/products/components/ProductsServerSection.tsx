import { ProductsClientCatalog } from "@/features/products/components/ProductsClientCatalog";
import {
  buildCategoriesFromProducts,
  getCategoryDisplayName,
} from "@/features/products/data/categories";
import type { DatabaseProduct } from "@/shared/types/product";

type ProductsServerSectionProps = {
  allProducts: DatabaseProduct[];
  products: DatabaseProduct[];
  selectedCategory?: string;
  selectedPage?: number;
};

export function ProductsServerSection({
  allProducts,
  products,
  selectedCategory,
  selectedPage = 1,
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
                Hiện chưa có sản phẩm nào để hiển thị. Khi dữ liệu được nạp,
                khách hàng sẽ thấy đầy đủ giá bán, tồn kho và thông số nổi bật.
              </p>
            </div>

            <div className="rounded-lg border border-white/10 bg-white/[0.04] p-5">
              <p className="text-sm text-slate-400">Gợi ý vận hành</p>
              <p className="mt-2 text-base leading-7 text-white">
                Nạp danh sách sản phẩm mẫu hoặc thêm sản phẩm mới qua API để
                storefront sẵn sàng nhận đơn.
              </p>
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
    />
  );
}
