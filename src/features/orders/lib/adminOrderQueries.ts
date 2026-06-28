import { unstable_noStore as noStore } from "next/cache";
import mongoose from "mongoose";

import {
  serializeAdminOrder,
  type OrderRecord,
} from "@/features/orders/lib/orderSerialization";
import { normalizeOrderStatus } from "@/features/orders/lib/orderStatus";
import { connectToDatabase } from "@/lib/mongodb";
import Order from "@/models/Order";
import type {
  AdminOrder,
  OrderStatus,
} from "@/shared/types/order";

export type AdminOrdersListOptions = {
  status?: string | null;
  search?: string | null;
  page?: number;
  limit?: number;
};

export type AdminOrdersListResult = {
  orders: AdminOrder[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  status?: OrderStatus;
  searchTerm: string;
};

const defaultLimit = 20;
const maxLimit = 50;

function normalizePositiveInteger(value: number | undefined, fallback: number) {
  if (!value || !Number.isFinite(value)) {
    return fallback;
  }

  return Math.max(1, Math.floor(value));
}

export function normalizeAdminOrdersPage(value?: string | null) {
  return normalizePositiveInteger(Number(value), 1);
}

export function normalizeAdminOrdersLimit(value?: string | null) {
  return Math.min(
    normalizePositiveInteger(Number(value), defaultLimit),
    maxLimit,
  );
}

export function normalizeAdminOrdersSearch(value?: string | null) {
  return value?.trim().slice(0, 80) ?? "";
}

export function normalizeAdminOrderNote(value?: unknown) {
  return typeof value === "string" ? value.trim().slice(0, 500) : undefined;
}

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function getAdminOrders({
  status,
  search,
  page = 1,
  limit = defaultLimit,
}: AdminOrdersListOptions = {}): Promise<AdminOrdersListResult> {
  noStore();

  const normalizedStatus = normalizeOrderStatus(status);
  const searchTerm = normalizeAdminOrdersSearch(search);
  const safePage = normalizePositiveInteger(page, 1);
  const safeLimit = Math.min(normalizePositiveInteger(limit, defaultLimit), maxLimit);
  const query: Record<string, unknown> = {};

  if (normalizedStatus) {
    query.status = normalizedStatus;
  }

  if (searchTerm) {
    const searchRegex = new RegExp(escapeRegex(searchTerm), "i");
    const searchConditions: Record<string, unknown>[] = [
      { customerName: searchRegex },
      { customerEmail: searchRegex },
    ];

    if (mongoose.Types.ObjectId.isValid(searchTerm)) {
      searchConditions.push({ _id: new mongoose.Types.ObjectId(searchTerm) });
    }

    query.$or = searchConditions;
  }

  await connectToDatabase();

  const [orders, total] = await Promise.all([
    Order.find(query)
      .sort({ createdAt: -1 })
      .skip((safePage - 1) * safeLimit)
      .limit(safeLimit)
      .lean<OrderRecord[]>(),
    Order.countDocuments(query),
  ]);

  return {
    orders: orders.map(serializeAdminOrder),
    total,
    page: safePage,
    limit: safeLimit,
    totalPages: Math.max(1, Math.ceil(total / safeLimit)),
    status: normalizedStatus,
    searchTerm,
  };
}

export async function getAdminOrderById(orderId: string) {
  noStore();

  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    return null;
  }

  await connectToDatabase();

  const order = await Order.findById(orderId).lean<OrderRecord | null>();

  return order ? serializeAdminOrder(order) : null;
}

export async function updateAdminOrderStatus(
  orderId: string,
  status: OrderStatus,
  options: {
    adminNote?: string;
    handledBy?: string;
  } = {},
) {
  noStore();

  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    return null;
  }

  await connectToDatabase();

  const now = new Date();
  const update: {
    $set: Record<string, unknown>;
    $unset?: Record<string, 1>;
  } = {
    $set: {
      status,
    },
  };
  const adminNote = normalizeAdminOrderNote(options.adminNote);

  if (adminNote !== undefined) {
    if (adminNote) {
      update.$set.adminNote = adminNote;
    } else {
      update.$unset = {
        ...update.$unset,
        adminNote: 1,
      };
    }
  }

  if (options.handledBy?.trim()) {
    update.$set.handledBy = options.handledBy.trim().slice(0, 120);
  }

  if (status === "confirmed") {
    update.$set.confirmedAt = now;
    update.$unset = {
      ...update.$unset,
      cancelledAt: 1,
    };
  } else if (status === "cancelled") {
    update.$set.cancelledAt = now;
    update.$unset = {
      ...update.$unset,
      confirmedAt: 1,
    };
  } else {
    update.$unset = {
      ...update.$unset,
      confirmedAt: 1,
      cancelledAt: 1,
    };
  }

  const updatedOrder = await Order.findByIdAndUpdate(
    orderId,
    update,
    {
      new: true,
      runValidators: true,
    },
  ).lean<OrderRecord | null>();

  return updatedOrder ? serializeAdminOrder(updatedOrder) : null;
}
