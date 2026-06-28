import type { Metadata } from "next";
import Link from "next/link";

import { getAdminOrders } from "@/features/orders/lib/adminOrderQueries";
import { buildCategoriesFromProducts } from "@/features/products/data/categories";
import { getAllProductsFromDatabase } from "@/features/products/lib/productQueries";
import { formatCurrency } from "@/shared/lib/format";

export const metadata: Metadata = {
  title: "Admin tổng quan",
  description: "Trang tổng quan khu quản trị cho website NovaGear.",
};

const quickLinks = [
  {
    title: "Quản lý sản phẩm",
    description: "Xem danh sách chi tiết, tồn kho và trạng thái từng sản phẩm.",
    href: "/admin/products",
  },
  {
    title: "Yêu cầu đặt hàng",
    description: "Xem yêu cầu mới và cập nhật trạng thái xử lý.",
    href: "/admin/orders",
  },
  {
    title: "Mở trang cửa hàng",
    description: "Kiểm tra nhanh giao diện khách hàng sau khi chỉnh nội dung.",
    href: "/",
  },
];

export default async function AdminDashboardPage() {
  const products = await getAllProductsFromDatabase();
  const pendingOrders = await getAdminOrders({
    status: "pending",
    limit: 1,
  });
  const categories = buildCategoriesFromProducts(products);
  const featuredProducts = products.filter((product) => product.featured);
  const lowStockProducts = products.filter((product) => product.stock <= 10);
  const inventoryValue = products.reduce(
    (sum, product) => sum + product.price * product.stock,
    0,
  );

  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <DashboardCard label="Tổng sản phẩm" value={String(products.length)} />
        <DashboardCard label="Danh mục" value={String(categories.length)} />
        <DashboardCard label="Sản phẩm nổi bật" value={String(featuredProducts.length)} />
        <DashboardCard label="Sắp hết hàng" value={String(lowStockProducts.length)} />
        <DashboardCard label="Yêu cầu chờ xác nhận" value={String(pendingOrders.total)} />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <div className="panel-soft p-6 sm:p-8">
          <p className="text-sm uppercase text-slate-500">Tổng quan nhanh</p>
          <h2 className="mt-3 text-2xl font-semibold text-white">Giá trị tồn kho hiện tại</h2>
          <p className="mt-4 text-4xl font-semibold text-white">{formatCurrency(inventoryValue)}</p>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300">
            Khu quản trị tập trung vào số liệu bán hàng, danh mục và tồn kho để
            dễ mở rộng thêm biểu đồ, form sản phẩm hoặc phân quyền.
          </p>
        </div>

        <div className="panel-soft p-6">
          <p className="text-sm uppercase text-slate-500">Đi nhanh</p>
          <div className="mt-4 space-y-3">
            {quickLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="block rounded-lg border border-white/10 bg-white/[0.03] p-4 transition hover:bg-white/[0.06]"
              >
                <p className="font-semibold text-white">{item.title}</p>
                <p className="mt-2 text-sm leading-6 text-slate-400">{item.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

type DashboardCardProps = {
  label: string;
  value: string;
};

function DashboardCard({ label, value }: DashboardCardProps) {
  return (
    <div className="panel-soft p-6">
      <p className="text-sm text-slate-400">{label}</p>
      <p className="mt-2 text-3xl font-semibold text-white">{value}</p>
    </div>
  );
}
