import { unstable_noStore as noStore } from "next/cache";

import {
  serializeOrder,
  type OrderRecord,
} from "@/features/orders/lib/orderSerialization";
import { connectToDatabase } from "@/lib/mongodb";
import Order from "@/models/Order";

export async function getOrdersByUserId(userId: string) {
  noStore();

  await connectToDatabase();

  const orders = await Order.find({ userId })
    .sort({ createdAt: -1 })
    .lean<OrderRecord[]>();

  return orders.map(serializeOrder);
}
