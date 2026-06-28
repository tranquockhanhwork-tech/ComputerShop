import type { StoredCartItem } from "@/features/cart/lib/cartStorage";
import type { DatabaseProduct } from "@/shared/types/product";

export type CartDetail = StoredCartItem & {
  product: DatabaseProduct;
  total: number;
};

export type CartTotals = {
  subtotal: number;
  shippingFee: number;
  grandTotal: number;
};

const shippingFee = 25000;

export function buildCartDetails(
  cartItems: StoredCartItem[],
  products: DatabaseProduct[],
): CartDetail[] {
  return cartItems
    .map((item) => {
      const product = products.find(
        (currentProduct) => currentProduct.slug === item.slug,
      );

      if (!product) {
        return null;
      }

      return {
        ...item,
        product,
        total: product.price * item.quantity,
      };
    })
    .filter((item): item is CartDetail => item !== null);
}

export function getMissingCartItemCount(
  cartItems: StoredCartItem[],
  cartDetails: CartDetail[],
) {
  return Math.max(0, cartItems.length - cartDetails.length);
}

export function getMissingCartItems(
  cartItems: StoredCartItem[],
  cartDetails: CartDetail[],
) {
  const availableSlugs = new Set(cartDetails.map((item) => item.slug));

  return cartItems.filter((item) => !availableSlugs.has(item.slug));
}

export function getCartTotals(cartDetails: CartDetail[]): CartTotals {
  const subtotal = cartDetails.reduce((sum, item) => sum + item.total, 0);
  const appliedShippingFee = subtotal > 0 ? shippingFee : 0;

  return {
    subtotal,
    shippingFee: appliedShippingFee,
    grandTotal: subtotal + appliedShippingFee,
  };
}

export function getSafeCartQuantity(quantity: number, maxQuantity: number) {
  return Math.min(Math.max(1, Math.floor(quantity) || 1), maxQuantity);
}
