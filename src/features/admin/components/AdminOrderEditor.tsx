"use client";

import { useState } from "react";

import {
  getOrderStatusClassName,
  getOrderStatusLabel,
  orderStatuses,
} from "@/features/orders/lib/orderStatus";
import { formatCurrency } from "@/shared/lib/format";
import type { AdminOrder, OrderStatus } from "@/shared/types/order";

type AdminOrderEditorProps = {
  order: AdminOrder;
};

type AdminOrderUpdateResponse = {
  success: boolean;
  order?: AdminOrder;
  message?: string;
};

export function AdminOrderEditor({ order }: AdminOrderEditorProps) {
  const [currentOrder, setCurrentOrder] = useState(order);
  const [nextStatus, setNextStatus] = useState<OrderStatus>(order.status);
  const [adminNote, setAdminNote] = useState(order.adminNote ?? "");
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<string>();

  const statusClassName = getOrderStatusClassName(currentOrder.status);
  const handledAt = currentOrder.confirmedAt ?? currentOrder.cancelledAt;
  const handledLabel =
    currentOrder.status === "confirmed"
      ? "Xác nhận"
      : currentOrder.status === "cancelled"
        ? "Hủy"
        : undefined;

  async function handleSubmit() {
    setIsSaving(true);
    setMessage(undefined);

    try {
      const response = await fetch(`/api/admin/orders/${currentOrder._id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          status: nextStatus,
          adminNote,
        }),
      });
      const result = (await response.json()) as AdminOrderUpdateResponse;

      if (!response.ok || !result.success || !result.order) {
        throw new Error(result.message ?? "Không thể cập nhật yêu cầu.");
      }

      setCurrentOrder(result.order);
      setNextStatus(result.order.status);
      setAdminNote(result.order.adminNote ?? "");
      setMessage("Đã cập nhật yêu cầu đặt hàng.");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Không thể cập nhật yêu cầu.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-4">
        <SummaryCard label="Khách hàng" value={currentOrder.customerName} />
        <SummaryCard label="Email" value={currentOrder.customerEmail} />
        <SummaryCard
          label="Số dòng sản phẩm"
          value={String(currentOrder.items.length)}
        />
        <SummaryCard
          label="Tổng cộng"
          value={formatCurrency(currentOrder.grandTotal)}
        />
      </section>

      {message ? (
        <div className="rounded-lg border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-slate-200">
          {message}
        </div>
      ) : null}

      <section className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="panel overflow-hidden">
          <div className="border-b border-white/10 px-6 py-5 sm:px-8">
            <h3 className="text-xl font-semibold text-white">
              Sản phẩm trong yêu cầu
            </h3>
            <p className="mt-2 text-sm text-slate-400">
              Dữ liệu snapshot tại thời điểm khách gửi yêu cầu.
            </p>
          </div>
          <div className="divide-y divide-white/10 px-6 sm:px-8">
            {currentOrder.items.map((item) => (
              <div
                key={`${currentOrder._id}-${item.slug}`}
                className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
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
        </div>

        <aside className="space-y-6">
          <div className="panel-soft p-6">
            <h3 className="text-xl font-semibold text-white">Trạng thái</h3>
            <span
              className={`mt-4 inline-flex rounded-lg border px-3 py-2 text-sm font-semibold ${statusClassName}`}
            >
              {getOrderStatusLabel(currentOrder.status)}
            </span>
            <div className="mt-5 space-y-2 text-sm text-slate-300">
              <p>
                Ngày gửi:{" "}
                {currentOrder.createdAt
                  ? new Date(currentOrder.createdAt).toLocaleString("vi-VN")
                  : "Chưa có dữ liệu"}
              </p>
              {handledAt ? (
                <p>
                  {handledLabel}: {new Date(handledAt).toLocaleString("vi-VN")}
                </p>
              ) : null}
              {currentOrder.handledBy ? (
                <p>Người xử lý: {currentOrder.handledBy}</p>
              ) : null}
            </div>
          </div>

          <div className="panel-soft p-6">
            <h3 className="text-xl font-semibold text-white">Xử lý yêu cầu</h3>
            <label className="mt-5 block space-y-2">
              <span className="text-xs font-semibold uppercase text-slate-500">
                Trạng thái
              </span>
              <select
                value={nextStatus}
                onChange={(event) =>
                  setNextStatus(event.target.value as OrderStatus)
                }
                className="h-11 w-full rounded-lg border border-white/10 bg-[#11151a] px-3 text-sm text-white outline-none focus:border-teal-300/40"
              >
                {orderStatuses.map((status) => (
                  <option key={status} value={status}>
                    {getOrderStatusLabel(status)}
                  </option>
                ))}
              </select>
            </label>
            <label className="mt-4 block space-y-2">
              <span className="text-xs font-semibold uppercase text-slate-500">
                Ghi chú nội bộ
              </span>
              <textarea
                value={adminNote}
                onChange={(event) => setAdminNote(event.target.value)}
                rows={5}
                maxLength={500}
                className="w-full rounded-lg border border-white/10 bg-[#11151a] px-3 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-teal-300/40"
              />
            </label>
            <button
              type="button"
              className="btn-primary mt-5"
              disabled={isSaving}
              onClick={() => void handleSubmit()}
            >
              {isSaving ? "Đang lưu..." : "Lưu cập nhật"}
            </button>
          </div>

          <div className="panel-soft p-6">
            <h3 className="text-xl font-semibold text-white">Chi phí</h3>
            <div className="mt-5 space-y-3 text-sm text-slate-300">
              <AmountRow label="Tạm tính" value={currentOrder.subtotal} />
              <AmountRow label="Phí giao hàng" value={currentOrder.shippingFee} />
              <AmountRow
                label="Tổng cộng"
                value={currentOrder.grandTotal}
                isTotal
              />
            </div>
          </div>
        </aside>
      </section>
    </div>
  );
}

function SummaryCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="panel-soft p-5">
      <p className="text-sm text-slate-400">{label}</p>
      <p className="mt-2 break-words text-lg font-semibold text-white">
        {value}
      </p>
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
