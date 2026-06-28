import type { ProductsApiResponse } from "@/shared/types/product";

export async function fetchCartProducts() {
  const response = await fetch("/api/products", {
    headers: {
      Accept: "application/json",
    },
  });
  const result = (await response.json()) as ProductsApiResponse;

  if (!response.ok || !result.success) {
    throw new Error(result.message ?? "Không thể tải giỏ hàng.");
  }

  return result.data;
}
