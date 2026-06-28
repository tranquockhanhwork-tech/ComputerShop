export const cartStorageKey = "novagear-cart";

export type StoredCartItem = {
  slug: string;
  quantity: number;
};

function normalizeCartItem(item: unknown): StoredCartItem | null {
  if (
    typeof item !== "object" ||
    item === null ||
    !("slug" in item) ||
    !("quantity" in item) ||
    typeof item.slug !== "string" ||
    typeof item.quantity !== "number"
  ) {
    return null;
  }

  const quantity = Math.max(1, Math.floor(item.quantity));

  return {
    slug: item.slug,
    quantity,
  };
}

export function readStoredCart() {
  try {
    const storedValue = window.localStorage.getItem(cartStorageKey);

    if (!storedValue) {
      return [];
    }

    const parsedValue = JSON.parse(storedValue);

    if (!Array.isArray(parsedValue)) {
      return [];
    }

    return parsedValue
      .map(normalizeCartItem)
      .filter((item): item is StoredCartItem => item !== null);
  } catch {
    return [];
  }
}

export function getStoredCartItemCount() {
  return readStoredCart().reduce((sum, item) => sum + item.quantity, 0);
}

export function writeStoredCart(items: StoredCartItem[]) {
  window.localStorage.setItem(cartStorageKey, JSON.stringify(items));
  window.dispatchEvent(new Event("novagear-cart-change"));
}

export function addProductToStoredCart(slug: string, maxQuantity?: number) {
  const cartItems = readStoredCart();
  const existingItem = cartItems.find((item) => item.slug === slug);
  const safeMaxQuantity = maxQuantity ? Math.max(1, maxQuantity) : undefined;

  if (existingItem) {
    existingItem.quantity += 1;

    if (safeMaxQuantity) {
      existingItem.quantity = Math.min(existingItem.quantity, safeMaxQuantity);
    }
  } else {
    cartItems.push({
      slug,
      quantity: 1,
    });
  }

  writeStoredCart(cartItems);

  return cartItems;
}

export function updateStoredCartItem(slug: string, quantity: number) {
  const nextItems = readStoredCart()
    .map((item) =>
      item.slug === slug
        ? {
            ...item,
            quantity: Math.max(1, Math.floor(quantity)),
          }
        : item,
    )
    .filter((item) => item.quantity > 0);

  writeStoredCart(nextItems);

  return nextItems;
}

export function removeStoredCartItem(slug: string) {
  const nextItems = readStoredCart().filter((item) => item.slug !== slug);

  writeStoredCart(nextItems);

  return nextItems;
}

export function clearStoredCart() {
  writeStoredCart([]);

  return [];
}
