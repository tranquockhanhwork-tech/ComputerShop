import type { CartDetail } from "@/features/cart/lib/cartDetails";
import type { OrdersApiResponse } from "@/shared/types/order";

export async function submitCartCheckout(cartDetails: CartDetail[]) {
  const response = await fetch("/api/orders", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      items: cartDetails.map((item) => ({
        slug: item.slug,
        quantity: item.quantity,
      })),
    }),
  });
  const result = (await response.json()) as OrdersApiResponse;

  return {
    response,
    result,
  };
}
