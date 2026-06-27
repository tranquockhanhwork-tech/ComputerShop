"use client";

import { useEffect, useState } from "react";

import { addProductToStoredCart } from "@/features/cart/lib/cartStorage";

type AddToCartButtonProps = {
  productSlug: string;
  stock: number;
  className?: string;
};

export function AddToCartButton({
  productSlug,
  stock,
  className = "btn-secondary",
}: AddToCartButtonProps) {
  const [wasAdded, setWasAdded] = useState(false);
  const isOutOfStock = stock <= 0;

  useEffect(() => {
    if (!wasAdded) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setWasAdded(false);
    }, 1400);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [wasAdded]);

  function handleAddToCart() {
    addProductToStoredCart(productSlug, stock);
    setWasAdded(true);
  }

  return (
    <button
      type="button"
      onClick={handleAddToCart}
      disabled={isOutOfStock}
      className={`${className} disabled:cursor-not-allowed disabled:opacity-50`}
    >
      {isOutOfStock ? "Hết hàng" : wasAdded ? "Đã thêm" : "Thêm vào giỏ"}
    </button>
  );
}
