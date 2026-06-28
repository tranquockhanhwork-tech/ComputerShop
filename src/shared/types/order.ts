export type OrderStatus = "pending" | "confirmed" | "cancelled";

export type OrderItem = {
  productId: string;
  slug: string;
  name: string;
  brand: string;
  category: string;
  price: number;
  quantity: number;
  lineTotal: number;
};

export type CustomerOrder = {
  _id: string;
  customerName: string;
  customerEmail: string;
  items: OrderItem[];
  subtotal: number;
  shippingFee: number;
  grandTotal: number;
  status: OrderStatus;
  createdAt?: string;
  updatedAt?: string;
};

export type AdminOrder = CustomerOrder & {
  adminNote?: string;
  handledBy?: string;
  confirmedAt?: string;
  cancelledAt?: string;
};

export type OrdersApiResponse = {
  success: boolean;
  count?: number;
  data?: CustomerOrder[];
  order?: CustomerOrder;
  message?: string;
};
