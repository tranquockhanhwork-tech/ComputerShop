"use client";

import Link from "next/link";
import { useState } from "react";

import {
  getOrderStatusClassName,
  getOrderStatusLabel,
  orderStatuses,
} from "@/features/orders/lib/orderStatus";
import { formatCurrency } from "@/shared/lib/format";
import type {
  AdminOrder,
  OrderStatus,
} from "@/shared/types/order";

type AdminOrdersTableProps = {
  initialOrders: AdminOrder[];
};

type AdminOrderUpdateResponse = {
  success: boolean;
  order?: AdminOrder;
  message?: string;
};

type PendingStatusChange = {
  orderId: string;
  status: OrderStatus;
};

export function AdminOrdersTable({ initialOrders }: AdminOrdersTableProps) {
  const [orders, setOrders] = useState(initialOrders);
  const [updatingOrderId, setUpdatingOrderId] = useState<string>();
  const [message, setMessage] = useState<string>();
  const [pendingStatusChange, setPendingStatusChange] =
    useState<PendingStatusChange>();
  const [adminNote, setAdminNote] = useState("");

  const pendingOrder = pendingStatusChange
    ? orders.find((order) => order._id === pendingStatusChange.orderId)
    : undefined;

  function handleStatusSelect(
    orderId: string,
    currentStatus: OrderStatus,
    nextStatus: OrderStatus,
  ) {
    if (currentStatus === nextStatus) {
      return;
    }

    setMessage(undefined);
    setAdminNote(
      orders.find((order) => order._id === orderId)?.adminNote ?? "",
    );
    setPendingStatusChange({ orderId, status: nextStatus });
  }

  async function handleStatusChange(orderId: string, status: OrderStatus) {
    setUpdatingOrderId(orderId);
    setMessage(undefined);

    try {
      const response = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ status, adminNote }),
      });
      const result = (await response.json()) as AdminOrderUpdateResponse;

      if (!response.ok || !result.success || !result.order) {
        throw new Error(result.message ?? "Không thể cập nhật trạng thái.");
      }

      setOrders((currentOrders) =>
        currentOrders.map((order) =>
          order._id === result.order?._id ? result.order : order,
        ),
      );
      setPendingStatusChange(undefined);
      setAdminNote("");
      setMessage("Đã cập nhật trạng thái yêu cầu.");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Không thể cập nhật trạng thái.",
      );
    } finally {
      setUpdatingOrderId(undefined);
    }
  }

  if (orders.length === 0) {
    return (
      <div className="panel-soft p-8 text-center">
        <p className="text-xl font-semibold text-white">
          Chưa có yêu cầu đặt hàng
        </p>
        <p className="mt-3 text-sm leading-7 text-slate-300">
          Khi khách gửi yêu cầu từ giỏ hàng, danh sách sẽ xuất hiện tại đây để
          admin xác nhận hoặc hủy.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {message ? (
        <div className="rounded-lg border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-slate-200">
          {message}
        </div>
      ) : null}

      {pendingStatusChange && pendingOrder ? (
        <div className="rounded-lg border border-amber-300/25 bg-amber-300/10 p-4 text-sm text-amber-50">
          <p className="font-semibold">
            Xác nhận đổi trạng thái yêu cầu {pendingOrder._id}
          </p>
          <p className="mt-2 leading-6 text-amber-100/85">
            Trạng thái sẽ chuyển từ {getOrderStatusLabel(pendingOrder.status)} sang{" "}
            {getOrderStatusLabel(pendingStatusChange.status)}.
            {pendingStatusChange.status === "cancelled"
              ? " Hãy kiểm tra kỹ vì khách sẽ thấy yêu cầu này đã bị hủy."
              : ""}
          </p>
          <label className="mt-4 block space-y-2">
            <span className="text-xs font-semibold uppercase text-amber-100/80">
              Ghi chú nội bộ
            </span>
            <textarea
              value={adminNote}
              onChange={(event) => setAdminNote(event.target.value)}
              rows={3}
              maxLength={500}
              placeholder="Ví dụ: đã gọi xác nhận, khách hẹn giao trong tuần..."
              className="w-full rounded-lg border border-amber-100/20 bg-black/20 px-3 py-2 text-sm text-white outline-none placeholder:text-amber-100/45 focus:border-amber-100/50"
            />
          </label>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              className="btn-primary px-4 py-2"
              disabled={updatingOrderId === pendingStatusChange.orderId}
              onClick={() =>
                void handleStatusChange(
                  pendingStatusChange.orderId,
                  pendingStatusChange.status,
                )
              }
            >
              Xác nhận cập nhật
            </button>
            <button
              type="button"
              className="btn-secondary px-4 py-2"
              disabled={updatingOrderId === pendingStatusChange.orderId}
              onClick={() => {
                setPendingStatusChange(undefined);
                setAdminNote("");
              }}
            >
              Hủy
            </button>
          </div>
        </div>
      ) : null}

      {orders.map((order) => {
        const statusClassName = getOrderStatusClassName(order.status);
        const isUpdating = updatingOrderId === order._id;
        const handledAt = order.confirmedAt ?? order.cancelledAt;
        const handledLabel =
          order.status === "confirmed"
            ? "Xác nhận"
            : order.status === "cancelled"
              ? "Hủy"
              : undefined;

        return (
          <article
            key={order._id}
            className="rounded-lg border border-white/10 bg-white/[0.03] p-5"
          >
            <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
              <div className="min-w-0">
                <p className="text-sm text-slate-400">Mã yêu cầu</p>
                <h3 className="mt-1 break-all font-mono text-sm font-semibold text-white">
                  {order._id}
                </h3>
                <div className="mt-3 grid gap-2 text-sm text-slate-300 sm:grid-cols-2">
                  <p>{order.customerName}</p>
                  <p>{order.customerEmail}</p>
                  <p>
                    Ngày gửi:{" "}
                    {order.createdAt
                      ? new Date(order.createdAt).toLocaleString("vi-VN")
                      : "Chưa có dữ liệu"}
                  </p>
                  <p>{order.items.length} dòng sản phẩm</p>
                </div>
                {order.adminNote || handledAt || order.handledBy ? (
                  <div className="mt-4 rounded-lg border border-white/10 bg-white/[0.02] p-3 text-sm text-slate-300">
                    {handledAt ? (
                      <p>
                        {handledLabel}:{" "}
                        {new Date(handledAt).toLocaleString("vi-VN")}
                      </p>
                    ) : null}
                    {order.handledBy ? <p>Người xử lý: {order.handledBy}</p> : null}
                    {order.adminNote ? (
                      <p className="mt-2 leading-6 text-slate-200">
                        {order.adminNote}
                      </p>
                    ) : null}
                  </div>
                ) : null}
              </div>

              <div className="flex flex-col gap-3 xl:min-w-64 xl:items-end">
                <span
                  className={`inline-flex w-fit rounded-lg border px-3 py-2 text-sm font-semibold ${statusClassName}`}
                >
                  {getOrderStatusLabel(order.status)}
                </span>
                <p className="text-2xl font-semibold text-white">
                  {formatCurrency(order.grandTotal)}
                </p>
                <Link
                  href={`/admin/orders/${order._id}`}
                  className="btn-secondary w-full max-w-64 px-4 py-2 text-center"
                >
                  Chi tiết
                </Link>
                <label className="w-full max-w-64 space-y-2">
                  <span className="text-xs font-semibold uppercase text-slate-500">
                    Đổi trạng thái
                  </span>
                  <select
                    value={order.status}
                    disabled={isUpdating}
                    onChange={(event) =>
                      handleStatusSelect(
                        order._id,
                        order.status,
                        event.target.value as OrderStatus,
                      )
                    }
                    className="h-11 w-full rounded-lg border border-white/10 bg-[#11151a] px-3 text-sm text-white outline-none focus:border-teal-300/40 disabled:cursor-wait disabled:opacity-70"
                  >
                    {orderStatuses.map((status) => (
                      <option key={status} value={status}>
                        {getOrderStatusLabel(status)}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_280px]">
              <div className="divide-y divide-white/10 rounded-lg border border-white/10 bg-white/[0.02] px-4">
                {order.items.map((item) => (
                  <div
                    key={`${order._id}-${item.slug}`}
                    className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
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
                  Chi phí
                </p>
                <div className="mt-4 space-y-3 text-sm text-slate-300">
                  <AmountRow label="Tạm tính" value={order.subtotal} />
                  <AmountRow label="Phí giao hàng" value={order.shippingFee} />
                  <AmountRow
                    label="Tổng cộng"
                    value={order.grandTotal}
                    isTotal
                  />
                </div>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

function AmountRow({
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
          : ""
      }`}
    >
      <span>{label}</span>
      <span>{formatCurrency(value)}</span>
    </div>
  );
}
