import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { getOrdersByUserId } from "@/features/orders/lib/orderQueries";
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
          <div className="mt-6 rounded-lg border border-white/10 bg-white/[0.03] p-6">
            <p className="text-lg font-semibold text-white">
              Chưa có yêu cầu đặt hàng
            </p>
            <p className="mt-3 text-sm leading-7 text-slate-300">
              Khi bạn gửi yêu cầu từ giỏ hàng, đơn sẽ xuất hiện tại đây để dễ
              theo dõi.
            </p>
            <Link href="/products" className="btn-primary mt-6">
              Chọn sản phẩm
            </Link>
          </div>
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

function getOrderStatusLabel(status: OrderStatus) {
  switch (status) {
    case "confirmed":
      return "Đã xác nhận";
    case "cancelled":
      return "Đã hủy";
    case "pending":
    default:
      return "Chờ xác nhận";
  }
}

function OrderSummary({ order }: { order: CustomerOrder }) {
  const createdDate = order.createdAt
    ? new Date(order.createdAt).toLocaleString("vi-VN")
    : "Chưa có thời gian";

  return (
    <article className="rounded-lg border border-white/10 bg-white/[0.03] p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm text-slate-400">Mã yêu cầu</p>
          <h3 className="mt-1 font-mono text-sm font-semibold text-white">
            {order._id}
          </h3>
          <p className="mt-2 text-sm text-slate-400">{createdDate}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="status-pill">{getOrderStatusLabel(order.status)}</span>
          <span className="text-lg font-semibold text-white">
            {formatCurrency(order.grandTotal)}
          </span>
        </div>
      </div>

      <div className="mt-5 divide-y divide-white/10">
        {order.items.map((item) => (
          <div
            key={`${order._id}-${item.slug}`}
            className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <p className="font-semibold text-white">{item.name}</p>
              <p className="mt-1 text-sm text-slate-400">
                {item.brand} - {item.category} x {item.quantity}
              </p>
            </div>
            <p className="font-semibold text-white">
              {formatCurrency(item.lineTotal)}
            </p>
          </div>
        ))}
      </div>
    </article>
  );
}
