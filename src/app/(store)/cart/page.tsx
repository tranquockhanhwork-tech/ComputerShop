import type { Metadata } from "next";

import { CartClientPage } from "@/features/cart/components/CartClientPage";

export const metadata: Metadata = {
  title: "Giỏ hàng",
  description:
    "Kiểm tra sản phẩm, số lượng và tổng chi phí trước khi thanh toán.",
};

export default function CartPage() {
  return <CartClientPage />;
}
