import type {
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
  createdAt?: Date | string;
  updatedAt?: Date | string;
};

function serializeDate(value?: Date | string) {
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
