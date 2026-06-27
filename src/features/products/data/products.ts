import type { Product } from "@/shared/types/product";

export const products: Product[] = [
  {
    id: 1,
    slug: "nebula-x-gaming-pc",
    name: "Nebula X Gaming PC",
    category: "Gaming PC",
    brand: "NovaGear Build",
    price: 32990000,
    oldPrice: 34990000,
    stock: 7,
    tag: "Best seller",
    shortDescription: "Bộ PC lắp sẵn cho game AAA, FPS và livestream với hiệu năng ổn định.",
    description:
      "Nebula X là cấu hình lắp sẵn theo phong cách gaming hiện đại, ưu tiên hiệu năng, khả năng tản nhiệt và nâng cấp về sau.",
    specs: [
      { label: "CPU", value: "AMD Ryzen 7 7800X3D" },
      { label: "GPU", value: "RTX 4070 Super 12GB" },
      { label: "RAM", value: "32GB DDR5 6000MHz" },
      { label: "Lưu trữ", value: "SSD NVMe 1TB Gen4" },
    ],
    theme: {
      from: "from-teal-500/30",
      to: "to-zinc-950",
      badge: "RTX",
    },
    isFeatured: true,
  },
  {
    id: 2,
    slug: "asus-rog-strix-g16",
    name: "ASUS ROG Strix G16",
    category: "Laptop",
    brand: "ASUS",
    price: 38990000,
    oldPrice: 40990000,
    stock: 12,
    tag: "New",
    shortDescription: "Laptop gaming màn hình 165Hz dành cho lập trình, thiết kế và chiến game.",
    description:
      "ROG Strix G16 phù hợp cho người cần một chiếc laptop mạnh, tản nhiệt tốt và có màn hình tốc độ cao để làm việc lẫn giải trí.",
    specs: [
      { label: "CPU", value: "Intel Core i7-14650HX" },
      { label: "GPU", value: "RTX 4060 8GB" },
      { label: "RAM", value: "16GB DDR5" },
      { label: "Màn hình", value: "16 inch 2.5K 165Hz" },
    ],
    theme: {
      from: "from-cyan-500/25",
      to: "to-zinc-950",
      badge: "165Hz",
    },
    isFeatured: true,
  },
  {
    id: 3,
    slug: "msi-rtx-4070-super-gaming-x-slim",
    name: "MSI RTX 4070 Super Gaming X Slim",
    category: "GPU",
    brand: "MSI",
    price: 18990000,
    oldPrice: 19990000,
    stock: 9,
    tag: "Hot",
    shortDescription: "Card đồ họa mạnh cho gaming 2K, dựng video và làm việc AI cơ bản.",
    description:
      "Mẫu VGA này cân bằng giữa nhiệt độ, hiệu năng và độ ồn, phù hợp với các dàn PC thiên về gaming hoặc sáng tạo nội dung.",
    specs: [
      { label: "VRAM", value: "12GB GDDR6X" },
      { label: "Bus", value: "192-bit" },
      { label: "Nguồn đề nghị", value: "750W" },
      { label: "Chuẩn giao tiếp", value: "PCIe 4.0" },
    ],
    theme: {
      from: "from-emerald-500/30",
      to: "to-zinc-950",
      badge: "12GB",
    },
    isFeatured: true,
  },
  {
    id: 4,
    slug: "amd-ryzen-7-7800x3d",
    name: "AMD Ryzen 7 7800X3D",
    category: "CPU",
    brand: "AMD",
    price: 9890000,
    oldPrice: 10590000,
    stock: 20,
    tag: "Gaming",
    shortDescription: "Một trong những CPU chơi game được lựa chọn nhiều nhất cho nền tảng AM5.",
    description:
      "Ryzen 7 7800X3D nổi bật nhờ 3D V-Cache, mang lại hiệu năng gaming rất tốt và phù hợp cho dàn PC cao cấp.",
    specs: [
      { label: "Nhân / luồng", value: "8 nhân / 16 luồng" },
      { label: "Xung boost", value: "Tối đa 5.0GHz" },
      { label: "Socket", value: "AM5" },
      { label: "TDP", value: "120W" },
    ],
    theme: {
      from: "from-amber-500/30",
      to: "to-zinc-950",
      badge: "AM5",
    },
    isFeatured: false,
  },
  {
    id: 5,
    slug: "gigabyte-b650-aorus-elite-ax",
    name: "Gigabyte B650 Aorus Elite AX",
    category: "Mainboard",
    brand: "Gigabyte",
    price: 5790000,
    oldPrice: 6290000,
    stock: 14,
    tag: "Stable",
    shortDescription: "Bo mạch chủ AM5 có Wi-Fi tích hợp, dễ build cho gaming PC đời mới.",
    description:
      "B650 Aorus Elite AX là lựa chọn hợp lý cho người muốn build nền tảng AM5 bền, đẹp và có khả năng nâng cấp tốt.",
    specs: [
      { label: "Socket", value: "AM5" },
      { label: "RAM hỗ trợ", value: "DDR5" },
      { label: "Kết nối", value: "Wi-Fi 6E, 2.5GbE LAN" },
      { label: "M.2", value: "3 khe SSD NVMe" },
    ],
    theme: {
      from: "from-lime-500/25",
      to: "to-zinc-950",
      badge: "B650",
    },
    isFeatured: false,
  },
  {
    id: 6,
    slug: "samsung-990-pro-2tb",
    name: "Samsung 990 Pro 2TB",
    category: "SSD",
    brand: "Samsung",
    price: 4290000,
    oldPrice: 4590000,
    stock: 25,
    tag: "Fast",
    shortDescription: "SSD NVMe tốc độ cao cho game nặng, dự án code lớn và dựng video.",
    description:
      "Samsung 990 Pro 2TB mang lại tốc độ đọc ghi cao, độ ổn định tốt và phù hợp cho người cần thời gian tải ngắn.",
    specs: [
      { label: "Chuẩn", value: "PCIe Gen4 x4" },
      { label: "Tốc độ đọc", value: "7,450 MB/s" },
      { label: "Tốc độ ghi", value: "6,900 MB/s" },
      { label: "Dung lượng", value: "2TB" },
    ],
    theme: {
      from: "from-zinc-400/25",
      to: "to-zinc-950",
      badge: "2TB",
    },
    isFeatured: false,
  },
  {
    id: 7,
    slug: "corsair-rm850e",
    name: "Corsair RM850e",
    category: "Nguồn",
    brand: "Corsair",
    price: 3190000,
    oldPrice: 3490000,
    stock: 11,
    tag: "Quiet",
    shortDescription: "Nguồn 850W chuẩn Gold, phù hợp cho cấu hình RTX 4070 Super trở lên.",
    description:
      "Corsair RM850e cho hiệu suất tốt, dây cáp gọn và hoạt động ổn định khi build dàn máy gaming cao cấp.",
    specs: [
      { label: "Công suất", value: "850W" },
      { label: "Chuẩn hiệu suất", value: "80 Plus Gold" },
      { label: "Thiết kế", value: "Full modular" },
      { label: "Chuẩn mới", value: "ATX 3.0" },
    ],
    theme: {
      from: "from-yellow-500/30",
      to: "to-zinc-950",
      badge: "850W",
    },
    isFeatured: false,
  },
  {
    id: 8,
    slug: "lg-ultragear-27gr75q",
    name: "LG UltraGear 27GR75Q",
    category: "Màn hình",
    brand: "LG",
    price: 6890000,
    oldPrice: 7290000,
    stock: 8,
    tag: "2K 165Hz",
    shortDescription: "Màn hình gaming 27 inch phù hợp cho FPS, MOBA và cả setup coder.",
    description:
      "UltraGear 27GR75Q mang lại tấm nền đẹp, tần số quét cao và độ phân giải 2K cân bằng giữa chất lượng và hiệu năng.",
    specs: [
      { label: "Kích thước", value: "27 inch" },
      { label: "Độ phân giải", value: "2560 x 1440" },
      { label: "Tần số quét", value: "165Hz" },
      { label: "Tấm nền", value: "IPS" },
    ],
    theme: {
      from: "from-rose-500/25",
      to: "to-zinc-950",
      badge: "2K",
    },
    isFeatured: true,
  },
];

export function getProductBySlug(slug: string) {
  return products.find((product) => product.slug === slug);
}

export function getFeaturedProducts(limit = products.length) {
  return products.filter((product) => product.isFeatured).slice(0, limit);
}

export function getHighestProductPrice() {
  return Math.max(...products.map((product) => product.price));
}

export function getRelatedProducts(product: Product, limit = 3) {
  return products
    .filter(
      (item) => item.slug !== product.slug && (item.category === product.category || item.isFeatured),
    )
    .slice(0, limit);
}
