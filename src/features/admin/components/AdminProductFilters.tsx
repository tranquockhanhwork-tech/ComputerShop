import { categoryDefinitions } from "@/features/products/data/categories";
import type { ProductSortOption } from "@/features/products/lib/productFilters";

export type AdminStockFilter =
  | "all"
  | "low-stock"
  | "in-stock"
  | "out-of-stock";

type AdminProductFiltersProps = {
  searchTerm: string;
  categoryFilter: string;
  stockFilter: AdminStockFilter;
  sortOption: ProductSortOption;
  visibleCount: number;
  totalCount: number;
  onSearchChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onStockChange: (value: string) => void;
  onSortChange: (value: string) => void;
  onReset: () => void;
};

export function AdminProductFilters({
  searchTerm,
  categoryFilter,
  stockFilter,
  sortOption,
  visibleCount,
  totalCount,
  onSearchChange,
  onCategoryChange,
  onStockChange,
  onSortChange,
  onReset,
}: AdminProductFiltersProps) {
  return (
    <div className="grid gap-3 border-b border-white/10 bg-white/[0.02] p-6 sm:grid-cols-2 sm:p-8 lg:grid-cols-[1fr_180px_170px_170px_auto] lg:items-end">
      <label className="space-y-2">
        <span className="text-xs font-semibold uppercase text-slate-500">
          Tìm kiếm
        </span>
        <input
          type="search"
          value={searchTerm}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Tên sản phẩm hoặc brand"
          className="h-11 w-full rounded-lg border border-white/10 bg-[#11151a] px-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-teal-300/40"
        />
      </label>
      <SelectField
        label="Danh mục"
        value={categoryFilter}
        onChange={onCategoryChange}
        options={[
          { label: "Tất cả", value: "all" },
          ...categoryDefinitions.map((category) => ({
            label: category.name,
            value: category.name,
          })),
        ]}
      />
      <SelectField
        label="Tồn kho"
        value={stockFilter}
        onChange={onStockChange}
        options={[
          { label: "Tất cả", value: "all" },
          { label: "Đang bán", value: "in-stock" },
          { label: "Sắp hết", value: "low-stock" },
          { label: "Hết hàng", value: "out-of-stock" },
        ]}
      />
      <SelectField
        label="Sắp xếp"
        value={sortOption}
        onChange={onSortChange}
        options={[
          { label: "Mới nhất", value: "newest" },
          { label: "Nổi bật", value: "featured" },
          { label: "Giá tăng", value: "price-asc" },
          { label: "Giá giảm", value: "price-desc" },
        ]}
      />
      <button type="button" className="btn-secondary h-11 px-5" onClick={onReset}>
        Xóa lọc
      </button>
      <p className="text-sm text-slate-400 sm:col-span-2 lg:col-span-5">
        Đang hiển thị {visibleCount} / {totalCount} sản phẩm.
      </p>
    </div>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Array<{
    label: string;
    value: string;
  }>;
}) {
  return (
    <label className="space-y-2">
      <span className="text-xs font-semibold uppercase text-slate-500">
        {label}
      </span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 w-full rounded-lg border border-white/10 bg-[#11151a] px-3 text-sm text-white outline-none focus:border-teal-300/40"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
