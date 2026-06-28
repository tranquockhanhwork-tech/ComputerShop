import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { getOrdersByUserId } from "@/features/orders/lib/orderQueries";
import {
  getOrderStatusClassName,
  getOrderStatusLabel,
} from "@/features/orders/lib/orderStatus";
import { UserLogoutButton } from "@/features/auth/components/UserLogoutButton";
import { getCurrentUser } from "@/lib/userSession";
import { formatCurrency } from "@/shared/lib/format";
import type {
  CustomerOrder,
  OrderStatus,
} from "@/shared/types/order";

export const metadata: Metadata = {
  title: "Tài khoản",
  description: "Thông tin tài khoản khách hàng NovaGear.",
};

export default async function AccountPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login?redirectTo=/account");
  }

  const orders = await getOrdersByUserId(user.id);

  return (
    <div className="page-shell space-y-8 py-12 sm:py-16">
      <section className="panel p-6 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-3">
            <span className="eyebrow">Tài khoản khách hàng</span>
            <h1 className="text-4xl font-semibold text-white sm:text-5xl">
              Xin chào, {user.name}
            </h1>
            <p className="max-w-2xl text-sm leading-7 text-slate-300">
              Theo dõi thông tin đăng nhập và các yêu cầu đặt hàng đã gửi cho
              NovaGear. Khi cửa hàng xác nhận, trạng thái đơn sẽ được cập nhật
              tại đây.
            </p>
          </div>

          <UserLogoutButton />
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="panel-soft p-6 sm:p-8">
          <h2 className="text-2xl font-semibold text-white">Thông tin đăng nhập</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <AccountField label="Họ tên" value={user.name} />
            <AccountField label="Email" value={user.email} />
            <AccountField
              label="Ngày tạo"
              value={user.createdAt ? new Date(user.createdAt).toLocaleDateString("vi-VN") : "Chưa có dữ liệu"}
            />
            <AccountField label="Loại tài khoản" value="Khách hàng" />
          </div>
        </div>

        <aside className="panel-soft p-6">
          <h2 className="text-xl font-semibold text-white">Mua sắm tiếp</h2>
          <p className="mt-3 text-sm leading-7 text-slate-300">
            Tài khoản đã đăng nhập. Bạn có thể quay lại sản phẩm hoặc xem giỏ hàng hiện tại.
          </p>
          <div className="mt-6 flex flex-col gap-3">
            <Link href="/products" className="btn-primary">
              Xem sản phẩm
            </Link>
            <Link href="/cart" className="btn-secondary">
              Xem giỏ hàng
            </Link>
          </div>
        </aside>
      </section>

      <section className="panel-soft p-6 sm:p-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="eyebrow">Lịch sử yêu cầu</span>
            <h2 className="mt-4 text-2xl font-semibold text-white">
              Đơn hàng của bạn
            </h2>
          </div>
          <p className="text-sm text-slate-400">
            {orders.length} yêu cầu đã gửi
          </p>
        </div>

        {orders.length === 0 ? (
          <EmptyOrdersState />
        ) : (
          <div className="mt-6 space-y-4">
            {orders.map((order) => (
              <OrderSummary key={order._id} order={order} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

type AccountFieldProps = {
  label: string;
  value: string;
};

function AccountField({ label, value }: AccountFieldProps) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
      <p className="text-sm text-slate-400">{label}</p>
      <p className="mt-2 break-words text-lg font-semibold text-white">{value}</p>
    </div>
  );
}

function getOrderStatusDescription(status: OrderStatus) {
  switch (status) {
    case "confirmed":
      return "NovaGear đã xác nhận yêu cầu và sẽ tiếp tục xử lý theo thỏa thuận với bạn.";
    case "cancelled":
      return "Yêu cầu này đã được hủy. Bạn có thể tạo yêu cầu mới từ giỏ hàng khi cần.";
    case "pending":
    default:
      return "NovaGear đã nhận yêu cầu và sẽ liên hệ để xác nhận tồn kho, thông tin giao hàng.";
  }
}

function EmptyOrdersState() {
  return (
    <div className="mt-6 rounded-lg border border-white/10 bg-white/[0.03] p-6 sm:p-8">
      <div className="grid gap-6 lg:grid-cols-[1fr_280px] lg:items-center">
        <div>
          <p className="text-xl font-semibold text-white">
            Chưa có yêu cầu đặt hàng
          </p>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-300">
            Khi bạn gửi yêu cầu từ giỏ hàng, NovaGear sẽ lưu lại lịch sử tại
            đây để bạn theo dõi trạng thái xác nhận và chi phí dự kiến.
          </p>
        </div>
        <div className="flex flex-col gap-3">
          <Link href="/products" className="btn-primary">
            Chọn sản phẩm
          </Link>
          <Link href="/cart" className="btn-secondary">
            Xem giỏ hàng
          </Link>
        </div>
      </div>
    </div>
  );
}

function OrderAmountRow({
  label,
  value,
  isTotal = false,
}: {
  label: string;
  value: number;
  isTotal?: boolean;
}) {
  return (
    <div
      className={`flex items-center justify-between gap-4 ${
        isTotal
          ? "border-t border-white/10 pt-3 text-base font-semibold text-white"
          : "text-sm text-slate-300"
      }`}
    >
      <span>{label}</span>
      <span>{formatCurrency(value)}</span>
    </div>
  );
}

function OrderSummary({ order }: { order: CustomerOrder }) {
  const createdDate = order.createdAt
    ? new Date(order.createdAt).toLocaleString("vi-VN")
    : "Chưa có thời gian";
  const updatedDate = order.updatedAt
    ? new Date(order.updatedAt).toLocaleString("vi-VN")
    : undefined;
  const statusClassName = getOrderStatusClassName(order.status);

  return (
    <article className="rounded-lg border border-white/10 bg-white/[0.03] p-5 sm:p-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-sm text-slate-400">Mã yêu cầu</p>
          <h3 className="mt-1 font-mono text-sm font-semibold text-white">
            {order._id}
          </h3>
          <div className="mt-3 grid gap-2 text-sm text-slate-400 sm:grid-cols-2">
            <p>Ngày gửi: {createdDate}</p>
            {updatedDate ? <p>Cập nhật: {updatedDate}</p> : null}
          </div>
        </div>
        <div className="flex flex-col gap-3 lg:min-w-72 lg:items-end">
          <span
            className={`inline-flex w-fit items-center rounded-lg border px-3 py-2 text-sm font-semibold ${statusClassName}`}
          >
            {getOrderStatusLabel(order.status)}
          </span>
          <span className="text-2xl font-semibold text-white">
            {formatCurrency(order.grandTotal)}
          </span>
        </div>
      </div>

      <div className={`mt-5 rounded-lg border px-4 py-3 text-sm leading-6 ${statusClassName}`}>
        {getOrderStatusDescription(order.status)}
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_300px]">
        <div className="divide-y divide-white/10 rounded-lg border border-white/10 bg-white/[0.02] px-4">
          {order.items.map((item) => (
            <div
              key={`${order._id}-${item.slug}`}
              className="flex flex-col gap-3 py-4 first:pt-4 last:pb-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="font-semibold text-white">{item.name}</p>
                <p className="mt-1 text-sm text-slate-400">
                  {item.brand} - {item.category}
                </p>
                <p className="mt-1 text-sm text-slate-400">
                  {formatCurrency(item.price)} x {item.quantity}
                </p>
              </div>
              <p className="font-semibold text-white">
                {formatCurrency(item.lineTotal)}
              </p>
            </div>
          ))}
        </div>

        <div className="h-fit rounded-lg border border-white/10 bg-white/[0.02] p-4">
          <p className="text-sm font-semibold uppercase text-slate-400">
            Chi phí dự kiến
          </p>
          <div className="mt-4 space-y-3">
            <OrderAmountRow label="Tạm tính" value={order.subtotal} />
            <OrderAmountRow label="Phí giao hàng" value={order.shippingFee} />
            <OrderAmountRow
              label="Tổng cộng"
              value={order.grandTotal}
              isTotal
            />
          </div>
        </div>
      </div>
    </article>
  );
}
