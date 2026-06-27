import type { Metadata } from "next";

import { getAllProductsFromDatabase } from "@/features/products/lib/productQueries";
import { formatCurrency } from "@/shared/lib/format";

export const metadata: Metadata = {
  title: "Admin sản phẩm",
  description: "Quản lý sản phẩm, giá bán, tồn kho và trạng thái kinh doanh.",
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

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            className="btn-primary"
          >
            Thêm sản phẩm
          </button>
          <button
            type="button"
            className="btn-secondary"
          >
            Xuất danh sách
          </button>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <div className="panel-soft p-6">
          <p className="text-sm text-slate-400">Tổng sản phẩm</p>
          <p className="mt-2 text-3xl font-semibold text-white">{products.length}</p>
        </div>
        <div className="panel-soft p-6">
          <p className="text-sm text-slate-400">Sản phẩm nổi bật</p>
          <p className="mt-2 text-3xl font-semibold text-white">{featuredProducts.length}</p>
        </div>
        <div className="panel-soft p-6">
          <p className="text-sm text-slate-400">Sắp hết hàng</p>
          <p className="mt-2 text-3xl font-semibold text-white">{lowStockProducts.length}</p>
        </div>
      </section>

      <section className="panel overflow-hidden">
        <div className="border-b border-white/10 px-6 py-5 sm:px-8">
          <h3 className="text-xl font-semibold text-white">Danh sách sản phẩm</h3>
          <p className="mt-2 text-sm text-slate-400">
            Dữ liệu đang lấy trực tiếp từ MongoDB.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-white/[0.03] text-slate-400">
              <tr>
                <th className="px-6 py-4 font-medium sm:px-8">Tên sản phẩm</th>
                <th className="px-6 py-4 font-medium">Danh mục</th>
                <th className="px-6 py-4 font-medium">Giá bán</th>
                <th className="px-6 py-4 font-medium">Tồn kho</th>
                <th className="px-6 py-4 font-medium">Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product._id} className="border-t border-white/8 text-slate-200">
                  <td className="px-6 py-5 sm:px-8">
                    <div>
                      <p className="font-semibold text-white">{product.name}</p>
                      <p className="mt-1 text-xs text-slate-500">{product.brand}</p>
                    </div>
                  </td>
                  <td className="px-6 py-5">{product.category}</td>
                  <td className="px-6 py-5">{formatCurrency(product.price)}</td>
                  <td className="px-6 py-5">{product.stock}</td>
                  <td className="px-6 py-5">
                    <span
                      className={`inline-flex rounded-lg px-3 py-1 text-xs font-semibold ${
                        product.stock <= 10
                          ? "bg-amber-400/12 text-amber-200"
                          : "bg-emerald-400/12 text-emerald-200"
                      }`}
                    >
                      {product.stock <= 10 ? "Sắp hết hàng" : "Đang bán"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
