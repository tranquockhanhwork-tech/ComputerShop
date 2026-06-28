type OrderRequestItem = {
  slug?: unknown;
  quantity?: unknown;
};

export type SubmittedOrderItem = {
  slug: string;
  quantity: number;
};

export type OrderRequestBody = {
  items?: unknown;
};

export function normalizeOrderItems(value: unknown): SubmittedOrderItem[] {
  if (!Array.isArray(value)) {
    return [];
  }

  const itemMap = new Map<string, number>();

  for (const item of value as OrderRequestItem[]) {
    if (
      typeof item !== "object" ||
      item === null ||
      typeof item.slug !== "string" ||
      typeof item.quantity !== "number"
    ) {
      continue;
    }

    const slug = item.slug.trim().toLowerCase();
    const quantity = Math.floor(item.quantity);

    if (!slug || quantity < 1) {
      continue;
    }

    itemMap.set(slug, Math.min((itemMap.get(slug) ?? 0) + quantity, 99));
  }

  return Array.from(itemMap, ([slug, quantity]) => ({
    slug,
    quantity,
  }));
}
