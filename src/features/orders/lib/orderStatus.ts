import type { OrderStatus } from "@/shared/types/order";

export const orderStatuses: OrderStatus[] = [
  "pending",
  "confirmed",
  "cancelled",
];

export function isOrderStatus(value: unknown): value is OrderStatus {
  return (
    typeof value === "string" &&
    orderStatuses.includes(value as OrderStatus)
  );
}

export function normalizeOrderStatus(value?: string | null) {
  return isOrderStatus(value) ? value : undefined;
}

export function getOrderStatusLabel(status: OrderStatus) {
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

export function getOrderStatusClassName(status: OrderStatus) {
  switch (status) {
    case "confirmed":
      return "border-emerald-300/25 bg-emerald-300/10 text-emerald-100";
    case "cancelled":
      return "border-rose-300/25 bg-rose-300/10 text-rose-100";
    case "pending":
    default:
      return "border-amber-300/25 bg-amber-300/10 text-amber-100";
  }
}
