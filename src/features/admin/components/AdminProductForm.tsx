import type { FormEvent } from "react";

import { categoryDefinitions } from "@/features/products/data/categories";
import type { DatabaseProduct, ProductSpec } from "@/shared/types/product";

export type ProductFormState = {
  name: string;
  slug: string;
  category: string;
  brand: string;
  price: string;
  stock: string;
  description: string;
  image: string;
  specsText: string;
  featured: boolean;
};

export const emptyProductForm: ProductFormState = {
  name: "",
  slug: "",
  category: categoryDefinitions[0]?.name ?? "",
  brand: "",
  price: "",
  stock: "",
  description: "",
  image: "",
  specsText: "",
  featured: false,
};

type AdminProductFormProps = {
  form: ProductFormState;
  editingProduct?: DatabaseProduct;
  isSaving: boolean;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onCancel: () => void;
  onChange: <K extends keyof ProductFormState>(
    field: K,
    value: ProductFormState[K],
  ) => void;
};

export function createSlug(value: string) {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function formatSpecsText(specs: ProductSpec[]) {
  return specs.map((spec) => `${spec.label}: ${spec.value}`).join("\n");
}

function parseSpecsText(value: string) {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const separatorIndex = line.indexOf(":");

      if (separatorIndex === -1) {
        return {
          label: line,
          value: "",
        };
      }

      return {
        label: line.slice(0, separatorIndex).trim(),
        value: line.slice(separatorIndex + 1).trim(),
      };
    })
    .filter((spec) => spec.label && spec.value);
}

export function buildFormFromProduct(
  product: DatabaseProduct,
): ProductFormState {
  return {
    name: product.name,
    slug: product.slug,
    category: product.category,
    brand: product.brand,
    price: String(product.price),
    stock: String(product.stock),
    description: product.description,
    image: product.image,
    specsText: formatSpecsText(product.specs),
    featured: product.featured,
  };
}

export function buildProductPayload(form: ProductFormState) {
  return {
    name: form.name.trim(),
    slug: form.slug.trim().toLowerCase(),
    category: form.category.trim(),
    brand: form.brand.trim(),
    price: Number(form.price),
    stock: Number(form.stock),
    description: form.description.trim(),
    image: form.image.trim(),
    specs: parseSpecsText(form.specsText),
    featured: form.featured,
  };
}

export function AdminProductForm({
  form,
  editingProduct,
  isSaving,
  onSubmit,
  onCancel,
  onChange,
}: AdminProductFormProps) {
  return (
    <form
      onSubmit={onSubmit}
      className="grid gap-4 border-b border-white/10 bg-white/[0.02] p-6 sm:grid-cols-2 sm:p-8"
    >
      <div className="sm:col-span-2">
        <p className="text-lg font-semibold text-white">
          {editingProduct ? "Sửa sản phẩm" : "Thêm sản phẩm mới"}
        </p>
      </div>

      <TextField
        label="Tên sản phẩm"
        value={form.name}
        onChange={(value) => {
          onChange("name", value);

          if (!editingProduct && !form.slug) {
            onChange("slug", createSlug(value));
          }
        }}
        required
      />
      <TextField
        label="Slug"
        value={form.slug}
        onChange={(value) => onChange("slug", createSlug(value))}
        required
      />
      <label className="space-y-2">
        <span className="text-xs font-semibold uppercase text-slate-500">
          Danh mục
        </span>
        <select
          value={form.category}
          onChange={(event) => onChange("category", event.target.value)}
          className="h-11 w-full rounded-lg border border-white/10 bg-[#11151a] px-3 text-sm text-white outline-none focus:border-teal-300/40"
        >
          {categoryDefinitions.map((category) => (
            <option key={category.id} value={category.name}>
              {category.name}
            </option>
          ))}
        </select>
      </label>
      <TextField
        label="Brand"
        value={form.brand}
        onChange={(value) => onChange("brand", value)}
        required
      />
      <TextField
        label="Giá bán"
        value={form.price}
        onChange={(value) => onChange("price", value)}
        type="number"
        min="0"
        required
      />
      <TextField
        label="Tồn kho"
        value={form.stock}
        onChange={(value) => onChange("stock", value)}
        type="number"
        min="0"
        required
      />
      <TextField
        label="Ảnh"
        value={form.image}
        onChange={(value) => onChange("image", value)}
        required
      />
      <label className="flex items-center gap-3 self-end rounded-lg border border-white/10 bg-white/[0.02] px-4 py-3 text-sm text-slate-200">
        <input
          type="checkbox"
          checked={form.featured}
          onChange={(event) => onChange("featured", event.target.checked)}
          className="size-4 accent-teal-300"
        />
        Nổi bật
      </label>
      <TextAreaField
        label="Mô tả"
        value={form.description}
        onChange={(value) => onChange("description", value)}
        required
      />
      <TextAreaField
        label="Thông số"
        value={form.specsText}
        onChange={(value) => onChange("specsText", value)}
        placeholder="CPU: Intel Core i7&#10;RAM: 32GB DDR5"
      />
      <div className="flex flex-wrap gap-3 sm:col-span-2">
        <button type="submit" className="btn-primary" disabled={isSaving}>
          {isSaving ? "Đang lưu..." : "Lưu sản phẩm"}
        </button>
        <button
          type="button"
          className="btn-secondary"
          onClick={onCancel}
          disabled={isSaving}
        >
          Hủy
        </button>
      </div>
    </form>
  );
}

function TextField({
  label,
  value,
  onChange,
  type = "text",
  required = false,
  min,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  required?: boolean;
  min?: string;
}) {
  return (
    <label className="space-y-2">
      <span className="text-xs font-semibold uppercase text-slate-500">
        {label}
      </span>
      <input
        type={type}
        min={min}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required={required}
        className="h-11 w-full rounded-lg border border-white/10 bg-[#11151a] px-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-teal-300/40"
      />
    </label>
  );
}

function TextAreaField({
  label,
  value,
  onChange,
  required = false,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  placeholder?: string;
}) {
  return (
    <label className="space-y-2">
      <span className="text-xs font-semibold uppercase text-slate-500">
        {label}
      </span>
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required={required}
        rows={5}
        placeholder={placeholder}
        className="w-full rounded-lg border border-white/10 bg-[#11151a] px-3 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-teal-300/40"
      />
    </label>
  );
}
