import type { Metadata } from "next";

import { AdminProductsManager } from "@/features/admin/components/AdminProductsManager";
import { getAllProductsFromDatabase } from "@/features/products/lib/productQueries";

export const metadata: Metadata = {
  title: "Admin sản phẩm",
  description:
    "Quản lý sản phẩm, giá bán, tồn kho và trạng thái kinh doanh.",
};

export default async function AdminProductsPage() {
  const products = await getAllProductsFromDatabase();
  const lowStockProducts = products.filter((product) => product.stock <= 10);
  const featuredProducts = products.filter((product) => product.featured);

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-4">
          <span className="eyebrow">Admin dashboard</span>
          <h2 className="text-4xl font-semibold text-white sm:text-5xl">
            Quản lý sản phẩm
          </h2>
          <p className="max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
            Theo dõi danh sách sản phẩm, giá bán, tồn kho và trạng thái kinh
            doanh để quản trị cửa hàng mạch lạc hơn.
          </p>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <div className="panel-soft p-6">
          <p className="text-sm text-slate-400">Tổng sản phẩm</p>
          <p className="mt-2 text-3xl font-semibold text-white">
            {products.length}
          </p>
        </div>
        <div className="panel-soft p-6">
          <p className="text-sm text-slate-400">Sản phẩm nổi bật</p>
          <p className="mt-2 text-3xl font-semibold text-white">
            {featuredProducts.length}
          </p>
        </div>
        <div className="panel-soft p-6">
          <p className="text-sm text-slate-400">Sắp hết hàng</p>
          <p className="mt-2 text-3xl font-semibold text-white">
            {lowStockProducts.length}
          </p>
        </div>
      </section>

      <AdminProductsManager initialProducts={products} />
    </div>
  );
}
