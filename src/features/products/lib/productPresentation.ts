import { getCategoryDisplayName } from "@/features/products/data/categories";
import { normalizeCategoryValue } from "@/features/products/lib/categoryUtils";
import type {
  DatabaseProduct,
  Product,
  ProductTheme,
} from "@/shared/types/product";

type ProductCardData = Product | DatabaseProduct;

const defaultTheme: ProductTheme = {
  from: "from-zinc-500/20",
  to: "to-zinc-950",
  badge: "Tech",
};

const categoryThemes: Record<string, ProductTheme> = {
  [normalizeCategoryValue("Gaming PC")]: {
    from: "from-teal-500/30",
    to: "to-zinc-950",
    badge: "PC",
  },
  [normalizeCategoryValue("Laptop")]: {
    from: "from-cyan-500/25",
    to: "to-zinc-950",
    badge: "LT",
  },
  [normalizeCategoryValue("GPU")]: {
    from: "from-emerald-500/30",
    to: "to-zinc-950",
    badge: "GPU",
  },
  [normalizeCategoryValue("CPU")]: {
    from: "from-amber-500/30",
    to: "to-zinc-950",
    badge: "CPU",
  },
  [normalizeCategoryValue("Mainboard")]: {
    from: "from-lime-500/25",
    to: "to-zinc-950",
    badge: "MB",
  },
  [normalizeCategoryValue("RAM")]: {
    from: "from-sky-500/25",
    to: "to-zinc-950",
    badge: "RAM",
  },
  [normalizeCategoryValue("SSD")]: {
    from: "from-zinc-400/25",
    to: "to-zinc-950",
    badge: "SSD",
  },
  [normalizeCategoryValue("Cooler")]: {
    from: "from-red-500/25",
    to: "to-zinc-950",
    badge: "CLR",
  },
  [normalizeCategoryValue("Case")]: {
    from: "from-neutral-300/20",
    to: "to-zinc-950",
    badge: "CASE",
  },
  [normalizeCategoryValue("Nguồn")]: {
    from: "from-yellow-500/30",
    to: "to-zinc-950",
    badge: "PSU",
  },
  [normalizeCategoryValue("Màn hình")]: {
    from: "from-rose-500/25",
    to: "to-zinc-950",
    badge: "MON",
  },
};

export function getCategoryTheme(category: string) {
  return categoryThemes[normalizeCategoryValue(category)] ?? defaultTheme;
}

export function getProductSummary(product: ProductCardData) {
  if ("shortDescription" in product) {
    return product.shortDescription;
  }

  return product.description;
}

export function getProductTag(product: ProductCardData) {
  if ("tag" in product) {
    return product.tag;
  }

  return product.featured ? "Nổi bật" : "Sản phẩm";
}

export function getProductTheme(product: ProductCardData) {
  if ("theme" in product) {
    return product.theme;
  }

  return getCategoryTheme(product.category);
}

export function getProductCategoryLabel(category: string) {
  return getCategoryDisplayName(category);
}
