export type ProductSpec = {
  label: string;
  value: string;
};

export type ProductTheme = {
  from: string;
  to: string;
  badge: string;
};

export type Product = {
  id: number | string;
  slug: string;
  name: string;
  category: string;
  brand: string;
  price: number;
  oldPrice?: number;
  stock: number;
  tag: string;
  shortDescription: string;
  description: string;
  specs: ProductSpec[];
  theme: ProductTheme;
  isFeatured: boolean;
};

export type CategorySummary = {
  id: string;
  name: string;
  code: string;
  description: string;
  productCount: number;
};

export type CartItem = {
  productId: number;
  quantity: number;
};

export type DatabaseProduct = {
  _id: string;
  name: string;
  slug: string;
  category: string;
  brand: string;
  price: number;
  stock: number;
  description: string;
  image: string;
  specs: ProductSpec[];
  featured: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type ProductsApiResponse = {
  success: boolean;
  count?: number;
  data: DatabaseProduct[];
  message?: string;
};

export type ProductApiResponse = {
  success: boolean;
  data?: DatabaseProduct;
  message?: string;
};
