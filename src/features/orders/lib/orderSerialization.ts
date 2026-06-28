import type {
  AdminOrder,
  CustomerOrder,
  OrderItem,
  OrderStatus,
} from "@/shared/types/order";

export type OrderRecord = {
  _id: {
    toString(): string;
  };
  customerName: string;
  customerEmail: string;
  items: Array<{
    productId: {
      toString(): string;
    };
    slug: string;
    name: string;
    brand: string;
    category: string;
    price: number;
    quantity: number;
    lineTotal: number;
  }>;
  subtotal: number;
  shippingFee: number;
  grandTotal: number;
  status: OrderStatus;
  adminNote?: string | null;
  handledBy?: string | null;
  confirmedAt?: Date | string | null;
  cancelledAt?: Date | string | null;
  createdAt?: Date | string;
  updatedAt?: Date | string;
};

function serializeDate(value?: Date | string | null) {
  if (!value) {
    return undefined;
  }

  return value instanceof Date ? value.toISOString() : value;
}

function serializeOrderItem(item: OrderRecord["items"][number]): OrderItem {
  return {
    productId: item.productId.toString(),
    slug: item.slug,
    name: item.name,
    brand: item.brand,
    category: item.category,
    price: item.price,
    quantity: item.quantity,
    lineTotal: item.lineTotal,
  };
}

export function serializeOrder(order: OrderRecord): CustomerOrder {
  return {
    _id: order._id.toString(),
    customerName: order.customerName,
    customerEmail: order.customerEmail,
    items: order.items.map(serializeOrderItem),
    subtotal: order.subtotal,
    shippingFee: order.shippingFee,
    grandTotal: order.grandTotal,
    status: order.status,
    createdAt: serializeDate(order.createdAt),
    updatedAt: serializeDate(order.updatedAt),
  };
}

export function serializeAdminOrder(order: OrderRecord): AdminOrder {
  return {
    ...serializeOrder(order),
    adminNote: order.adminNote ?? undefined,
    handledBy: order.handledBy ?? undefined,
    confirmedAt: serializeDate(order.confirmedAt),
    cancelledAt: serializeDate(order.cancelledAt),
  };
}
