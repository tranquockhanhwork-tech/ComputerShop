import type { CategorySummary } from "@/shared/types/product";

import { normalizeCategoryValue } from "@/features/products/lib/categoryUtils";

export const categoryDefinitions: Omit<CategorySummary, "productCount">[] = [
  {
    id: "gaming-pc",
    name: "Gaming PC",
    code: "PC",
    description: "Cấu hình lắp sẵn cho game, stream và làm việc hiệu năng cao.",
  },
  {
    id: "laptop",
    name: "Laptop",
    code: "LT",
    description: "Laptop gaming và đa dụng cho người thích sự linh hoạt.",
  },
  {
    id: "gpu",
    name: "GPU",
    code: "GPU",
    description: "Card đồ họa cho gaming 2K, AI và dựng nội dung sáng tạo.",
  },
  {
    id: "cpu",
    name: "CPU",
    code: "CPU",
    description: "Bộ xử lý trung tâm dành cho các cấu hình từ phổ thông đến cao cấp.",
  },
  {
    id: "mainboard",
    name: "Mainboard",
    code: "MB",
    description: "Bo mạch chủ làm nền tảng cho hệ thống ổn định và dễ nâng cấp.",
  },
  {
    id: "ram",
    name: "RAM",
    code: "RAM",
    description: "Bộ nhớ DDR4 và DDR5 cho gaming, làm việc đa nhiệm và nâng cấp hệ thống.",
  },
  {
    id: "ssd",
    name: "SSD",
    code: "SSD",
    description: "Lưu trữ tốc độ cao để tăng tốc khởi động game và hệ điều hành.",
  },
  {
    id: "cooler",
    name: "Cooler",
    code: "CLR",
    description: "Tản nhiệt khí và AIO giúp CPU giữ hiệu năng ổn định khi tải nặng.",
  },
  {
    id: "case",
    name: "Case",
    code: "CASE",
    description: "Vỏ máy tính tối ưu airflow, không gian đi dây và khả năng nâng cấp.",
  },
  {
    id: "power-supply",
    name: "Nguồn",
    code: "PSU",
    description: "Nguồn máy tính ổn định cho các cấu hình gaming và workstation.",
  },
  {
    id: "monitor",
    name: "Màn hình",
    code: "MON",
    description: "Màn hình gaming và làm việc với độ phân giải cao, tần số quét tốt.",
  },
];

export function getCategoryDisplayName(category: string) {
  const matchedCategory = getCategoryDefinition(category);

  return matchedCategory?.name ?? category;
}

export function getCategoryDefinition(category: string) {
  return categoryDefinitions.find(
    (item) =>
      normalizeCategoryValue(item.name) === normalizeCategoryValue(category),
  );
}

export function getCanonicalCategoryName(category: string) {
  return getCategoryDefinition(category)?.name ?? category.trim();
}

export function buildCategoriesFromProducts(items: Array<{ category: string }>) {
  return categoryDefinitions.map((category) => ({
    ...category,
    productCount: items.filter(
      (item) =>
        normalizeCategoryValue(item.category) ===
        normalizeCategoryValue(category.name),
    ).length,
  }));
}
