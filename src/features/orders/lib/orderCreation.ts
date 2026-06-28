import { serializeOrder } from "@/features/orders/lib/orderSerialization";
import type { SubmittedOrderItem } from "@/features/orders/lib/orderRequest";
import { connectToDatabase } from "@/lib/mongodb";
import type { CurrentUser } from "@/lib/userSession";
import Order from "@/models/Order";
import Product from "@/models/Product";

const shippingFee = 25000;

type OrderProductRecord = {
  _id: {
    toString(): string;
  };
  slug: string;
  name: string;
  brand: string;
  category: string;
  price: number;
  stock: number;
};

export async function createCustomerOrderFromCart(
  user: CurrentUser,
  submittedItems: SubmittedOrderItem[],
) {
  await connectToDatabase();

  const products = await Product.find({
    slug: {
      $in: submittedItems.map((item) => item.slug),
    },
  }).lean<OrderProductRecord[]>();
  const productsBySlug = new Map(
    products.map((product) => [product.slug, product]),
  );
  const orderItems = submittedItems.map((item) => {
    const product = productsBySlug.get(item.slug);

    if (!product) {
      throw new Error(`Sản phẩm ${item.slug} không còn tồn tại.`);
    }

    if (product.stock < 1) {
      throw new Error(`${product.name} hiện đã hết hàng.`);
    }

    if (item.quantity > product.stock) {
      throw new Error(`${product.name} chỉ còn ${product.stock} sản phẩm trong kho.`);
    }

    return {
      productId: product._id,
      slug: product.slug,
      name: product.name,
      brand: product.brand,
      category: product.category,
      price: product.price,
      quantity: item.quantity,
      lineTotal: product.price * item.quantity,
    };
  });
  const subtotal = orderItems.reduce((sum, item) => sum + item.lineTotal, 0);
  const newOrder = await Order.create({
    userId: user.id,
    customerName: user.name,
    customerEmail: user.email,
    items: orderItems,
    subtotal,
    shippingFee,
    grandTotal: subtotal + shippingFee,
    status: "pending",
  });

  return serializeOrder(newOrder.toObject());
}
