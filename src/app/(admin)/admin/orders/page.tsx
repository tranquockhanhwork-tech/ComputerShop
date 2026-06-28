import type { Metadata } from "next";
import Link from "next/link";

import { AdminOrdersTable } from "@/features/admin/components/AdminOrdersTable";
import {
  getAdminOrders,
  normalizeAdminOrdersLimit,
  normalizeAdminOrdersPage,
  normalizeAdminOrdersSearch,
} from "@/features/orders/lib/adminOrderQueries";
import {
  getOrderStatusLabel,
  normalizeOrderStatus,
  orderStatuses,
} from "@/features/orders/lib/orderStatus";
import type { OrderStatus } from "@/shared/types/order";

export const metadata: Metadata = {
  title: "Admin yêu cầu đặt hàng",
  description: "Quản lý yêu cầu đặt hàng và trạng thái xử lý tại NovaGear.",
};

type AdminOrdersPageProps = {
  searchParams: Promise<{
    status?: string;
    search?: string;
    page?: string;
  }>;
};

function buildOrdersUrl(status?: OrderStatus, page = 1, searchTerm = "") {
  const params = new URLSearchParams();

  if (status) {
    params.set("status", status);
  }

  if (searchTerm) {
    params.set("search", searchTerm);
  }

  if (page > 1) {
    params.set("page", String(page));
  }

  const queryString = params.toString();

  return queryString ? `/admin/orders?${queryString}` : "/admin/orders";
}

export default async function AdminOrdersPage({
  searchParams,
}: AdminOrdersPageProps) {
  const params = await searchParams;
  const selectedStatus = normalizeOrderStatus(params.status);
  const searchTerm = normalizeAdminOrdersSearch(params.search);
  const page = normalizeAdminOrdersPage(params.page);
  const result = await getAdminOrders({
    status: selectedStatus,
    search: searchTerm,
    page,
    limit: normalizeAdminOrdersLimit("20"),
  });

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-4">
          <span className="eyebrow">Admin dashboard</span>
          <h2 className="text-4xl font-semibold text-white sm:text-5xl">
            Yêu cầu đặt hàng
          </h2>
          <p className="max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
            Theo dõi các yêu cầu khách đã gửi từ giỏ hàng, kiểm tra chi tiết
            sản phẩm và cập nhật trạng thái xác nhận hoặc hủy.
          </p>
        </div>

        <div className="rounded-lg border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-slate-300">
          {result.total} yêu cầu
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-4">
        <OrderStatusCard
          label="Tất cả"
          href={buildOrdersUrl(undefined, 1, searchTerm)}
          isActive={!selectedStatus}
        />
        {orderStatuses.map((status) => (
          <OrderStatusCard
            key={status}
            label={getOrderStatusLabel(status)}
            href={buildOrdersUrl(status, 1, searchTerm)}
            isActive={selectedStatus === status}
          />
        ))}
      </section>

      <form
        action="/admin/orders"
        className="grid gap-3 rounded-lg border border-white/10 bg-white/[0.03] p-4 sm:grid-cols-[1fr_auto_auto] sm:items-end"
      >
        {selectedStatus ? (
          <input type="hidden" name="status" value={selectedStatus} />
        ) : null}
        <label className="space-y-2">
          <span className="text-xs font-semibold uppercase text-slate-500">
            Tìm kiếm
          </span>
          <input
            type="search"
            name="search"
            defaultValue={searchTerm}
            placeholder="Tên, email hoặc mã yêu cầu"
            className="h-11 w-full rounded-lg border border-white/10 bg-[#11151a] px-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-teal-300/40"
          />
        </label>
        <button type="submit" className="btn-primary h-11 px-5">
          Tìm
        </button>
        {searchTerm ? (
          <Link
            href={buildOrdersUrl(selectedStatus)}
            className="btn-secondary h-11 px-5"
          >
            Xóa lọc
          </Link>
        ) : null}
      </form>

      <AdminOrdersTable initialOrders={result.orders} />

      {result.totalPages > 1 ? (
        <nav
          className="flex flex-col gap-3 rounded-lg border border-white/10 bg-white/[0.03] p-4 sm:flex-row sm:items-center sm:justify-between"
          aria-label="Phân trang yêu cầu đặt hàng"
        >
          <p className="text-sm text-slate-300">
            Trang {result.page} / {result.totalPages}
          </p>
          <div className="flex flex-wrap gap-2">
            <Link
              href={buildOrdersUrl(
                selectedStatus,
                Math.max(1, result.page - 1),
                searchTerm,
              )}
              className={`btn-secondary px-4 py-2 ${
                result.page === 1 ? "pointer-events-none opacity-40" : ""
              }`}
              aria-disabled={result.page === 1}
            >
              Trước
            </Link>
            <Link
              href={buildOrdersUrl(
                selectedStatus,
                Math.min(result.totalPages, result.page + 1),
                searchTerm,
              )}
              className={`btn-secondary px-4 py-2 ${
                result.page === result.totalPages
                  ? "pointer-events-none opacity-40"
                  : ""
              }`}
              aria-disabled={result.page === result.totalPages}
            >
              Sau
            </Link>
          </div>
        </nav>
      ) : null}
    </div>
  );
}

function OrderStatusCard({
  label,
  href,
  isActive,
}: {
  label: string;
  href: string;
  isActive: boolean;
}) {
  return (
    <Link
      href={href}
      className={`rounded-lg border p-4 transition ${
        isActive
          ? "border-teal-300/35 bg-teal-300/10 text-white"
          : "border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.06] hover:text-white"
      }`}
    >
      <span className="text-sm font-semibold">{label}</span>
    </Link>
  );
}
