import Link from "next/link";

import { formatCurrency } from "@/shared/lib/format";
import type { DatabaseProduct } from "@/shared/types/product";

type AdminProductsTableProps = {
  products: DatabaseProduct[];
  onEdit: (product: DatabaseProduct) => void;
  onDelete: (product: DatabaseProduct) => void;
};

type DeleteProductConfirmationProps = {
  product: DatabaseProduct;
  isSaving: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

export function AdminProductsTable({
  products,
  onEdit,
  onDelete,
}: AdminProductsTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-left text-sm">
        <thead className="bg-white/[0.03] text-slate-400">
          <tr>
            <th className="px-6 py-4 font-medium sm:px-8">Tên sản phẩm</th>
            <th className="px-6 py-4 font-medium">Danh mục</th>
            <th className="px-6 py-4 font-medium">Giá bán</th>
            <th className="px-6 py-4 font-medium">Tồn kho</th>
            <th className="px-6 py-4 font-medium">Trạng thái</th>
            <th className="px-6 py-4 font-medium">Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr
              key={product._id}
              className="border-t border-white/8 text-slate-200"
            >
              <td className="px-6 py-5 sm:px-8">
                <div>
                  <p className="font-semibold text-white">{product.name}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    {product.brand} / {product.slug}
                  </p>
                </div>
              </td>
              <td className="px-6 py-5">{product.category}</td>
              <td className="px-6 py-5">{formatCurrency(product.price)}</td>
              <td className="px-6 py-5">{product.stock}</td>
              <td className="px-6 py-5">
                <span
                  className={`inline-flex rounded-lg px-3 py-1 text-xs font-semibold ${
                    product.stock <= 10
                      ? "bg-amber-400/12 text-amber-200"
                      : "bg-emerald-400/12 text-emerald-200"
                  }`}
                >
                  {product.stock <= 10 ? "Sắp hết hàng" : "Đang bán"}
                </span>
              </td>
              <td className="px-6 py-5">
                <div className="flex flex-wrap gap-2">
                  <Link
                    href={`/admin/products/${product._id}`}
                    className="btn-secondary px-3 py-2"
                  >
                    Chi tiết
                  </Link>
                  <button
                    type="button"
                    className="btn-secondary px-3 py-2"
                    onClick={() => onEdit(product)}
                  >
                    Sửa
                  </button>
                  <button
                    type="button"
                    className="btn-secondary px-3 py-2 text-rose-100"
                    onClick={() => onDelete(product)}
                  >
                    Xóa
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function DeleteProductConfirmation({
  product,
  isSaving,
  onCancel,
  onConfirm,
}: DeleteProductConfirmationProps) {
  return (
    <div className="border-b border-rose-300/20 bg-rose-300/10 p-6 text-sm text-rose-50 sm:p-8">
      <p className="font-semibold">Xác nhận xóa {product.name}</p>
      <p className="mt-2 text-rose-100/85">
        Sản phẩm sẽ biến mất khỏi catalog và các API đọc sản phẩm.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          className="btn-primary"
          onClick={onConfirm}
          disabled={isSaving}
        >
          Xóa sản phẩm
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
    </div>
  );
}

export function EmptyProductsState() {
  return (
    <div className="border-t border-white/10 px-6 py-10 text-center sm:px-8">
      <p className="text-lg font-semibold text-white">
        Không có sản phẩm phù hợp
      </p>
      <p className="mt-2 text-sm text-slate-400">
        Thử đổi từ khóa, danh mục hoặc trạng thái tồn kho.
      </p>
    </div>
  );
}
