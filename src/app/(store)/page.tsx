import { Banner } from "@/features/home/components/Banner";
import { FeaturedProductsCarousel } from "@/features/home/components/FeaturedProductsCarousel";
import { homeHighlights } from "@/features/home/data/homeContent";
import { CategoryList } from "@/features/products/components/CategoryList";
import { buildCategoriesFromProducts } from "@/features/products/data/categories";
import { getAllProductsFromDatabase } from "@/features/products/lib/productQueries";

export default async function HomePage() {
  const products = await getAllProductsFromDatabase();
  const categories = buildCategoriesFromProducts(products);
  const featuredProducts = products
    .filter((product) => product.featured)
    .slice(0, 4);

  return (
    <div className="pb-16 sm:pb-24">
      <Banner />

      <section className="page-shell mt-14 space-y-6 sm:mt-16">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-3">
            <span className="eyebrow">Danh mục mua nhanh</span>
            <h2 className="section-title">Tìm đúng nhóm linh kiện bạn cần</h2>
          </div>
          <p className="section-copy">
            Từ PC lắp sẵn đến GPU, CPU, SSD và màn hình, mỗi danh mục được mô tả
            rõ để bạn chọn nhanh hơn trên điện thoại lẫn máy tính.
          </p>
        </div>

        <CategoryList categories={categories} compact />
      </section>

      <section className="page-shell mt-14 space-y-6 sm:mt-16">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-3">
            <span className="eyebrow">Đáng chú ý</span>
            <h2 className="section-title">Sản phẩm nổi bật trong tuần</h2>
          </div>
          <p className="section-copy">
            Các lựa chọn đang được quan tâm cho gaming, học tập, làm việc sáng tạo
            và nâng cấp hệ thống tại NovaGear.
          </p>
        </div>

        <FeaturedProductsCarousel products={featuredProducts} />
      </section>

      <section className="page-shell mt-14 sm:mt-16">
        <div className="grid gap-5 lg:grid-cols-3">
          {homeHighlights.map((item) => (
            <div
              key={item.title}
              className="panel-soft p-6"
            >
              <p className="text-lg font-semibold text-white">{item.title}</p>
              <p className="mt-3 text-sm leading-7 text-slate-300">{item.description}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
