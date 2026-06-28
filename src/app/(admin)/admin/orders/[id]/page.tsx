import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AdminOrderEditor } from "@/features/admin/components/AdminOrderEditor";
import { getAdminOrderById } from "@/features/orders/lib/adminOrderQueries";
import { getOrderStatusLabel } from "@/features/orders/lib/orderStatus";

type AdminOrderDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export async function generateMetadata({
  params,
}: AdminOrderDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const order = await getAdminOrderById(id);

  return {
    title: order ? `Admin yêu cầu: ${order._id}` : "Admin yêu cầu đặt hàng",
    description: order
      ? `Quản lý yêu cầu đặt hàng của ${order.customerName}.`
      : "Quản lý chi tiết yêu cầu đặt hàng.",
  };
}

export default async function AdminOrderDetailPage({
  params,
}: AdminOrderDetailPageProps) {
  const { id } = await params;
  const order = await getAdminOrderById(id);

  if (!order) {
    notFound();
  }

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-4">
          <span className="eyebrow">Admin yêu cầu</span>
          <h2 className="break-all text-4xl font-semibold text-white sm:text-5xl">
            {order._id}
          </h2>
          <p className="max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
            {order.customerName} - {getOrderStatusLabel(order.status)}
          </p>
        </div>
        <Link href="/admin/orders" className="btn-secondary">
          Quay lại danh sách
        </Link>
      </section>

      <AdminOrderEditor order={order} />
    </div>
  );
}
