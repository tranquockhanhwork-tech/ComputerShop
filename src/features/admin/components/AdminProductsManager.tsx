"use client";

import { useMemo, useState, type FormEvent } from "react";

import {
  AdminProductFilters,
  type AdminStockFilter,
} from "@/features/admin/components/AdminProductFilters";
import {
  AdminProductForm,
  buildFormFromProduct,
  buildProductPayload,
  emptyProductForm,
  type ProductFormState,
} from "@/features/admin/components/AdminProductForm";
import {
  AdminProductsTable,
  DeleteProductConfirmation,
  EmptyProductsState,
} from "@/features/admin/components/AdminProductsTable";
import {
  filterAndSortProducts,
  type ProductSortOption,
} from "@/features/products/lib/productFilters";
import type { DatabaseProduct } from "@/shared/types/product";

type AdminProductsManagerProps = {
  initialProducts: DatabaseProduct[];
};

type ProductMutationResponse = {
  success: boolean;
  data?: DatabaseProduct;
  message?: string;
};

export function AdminProductsManager({
  initialProducts,
}: AdminProductsManagerProps) {
  const [products, setProducts] = useState(initialProducts);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [stockFilter, setStockFilter] = useState<AdminStockFilter>("all");
  const [sortOption, setSortOption] = useState<ProductSortOption>("newest");
  const [form, setForm] = useState<ProductFormState>(emptyProductForm);
  const [editingProductId, setEditingProductId] = useState<string>();
  const [deletingProduct, setDeletingProduct] = useState<DatabaseProduct>();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<string>();

  const visibleProducts = useMemo(
    () =>
      filterAndSortProducts(products, searchTerm, sortOption).filter(
        (product) => {
          const matchesCategory =
            categoryFilter === "all" || product.category === categoryFilter;
          const matchesStock =
            stockFilter === "all" ||
            (stockFilter === "low-stock" &&
              product.stock > 0 &&
              product.stock <= 10) ||
            (stockFilter === "in-stock" && product.stock > 10) ||
            (stockFilter === "out-of-stock" && product.stock < 1);

          return matchesCategory && matchesStock;
        },
      ),
    [categoryFilter, products, searchTerm, sortOption, stockFilter],
  );

  const editingProduct = editingProductId
    ? products.find((product) => product._id === editingProductId)
    : undefined;

  function updateFormField<K extends keyof ProductFormState>(
    field: K,
    value: ProductFormState[K],
  ) {
    setForm((currentForm) => ({
      ...currentForm,
      [field]: value,
    }));
  }

  function openCreateForm() {
    setEditingProductId(undefined);
    setForm(emptyProductForm);
    setMessage(undefined);
    setIsFormOpen(true);
  }

  function openEditForm(product: DatabaseProduct) {
    setEditingProductId(product._id);
    setForm(buildFormFromProduct(product));
    setMessage(undefined);
    setIsFormOpen(true);
  }

  function closeForm() {
    setIsFormOpen(false);
    setEditingProductId(undefined);
    setForm(emptyProductForm);
  }

  function resetFilters() {
    setSearchTerm("");
    setCategoryFilter("all");
    setStockFilter("all");
    setSortOption("newest");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setMessage(undefined);

    try {
      const payload = buildProductPayload(form);
      const endpoint = editingProductId
        ? `/api/products/${editingProductId}`
        : "/api/products";
      const response = await fetch(endpoint, {
        method: editingProductId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });
      const result = (await response.json()) as ProductMutationResponse;

      if (!response.ok || !result.success || !result.data) {
        throw new Error(result.message ?? "Không thể lưu sản phẩm.");
      }

      const savedProduct = result.data;

      setProducts((currentProducts) => {
        if (editingProductId) {
          return currentProducts.map((product) =>
            product._id === savedProduct._id ? savedProduct : product,
          );
        }

        return [savedProduct, ...currentProducts];
      });
      setMessage(
        editingProductId
          ? "Đã cập nhật sản phẩm."
          : "Đã thêm sản phẩm mới.",
      );
      closeForm();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Không thể lưu sản phẩm.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeleteProduct() {
    if (!deletingProduct) {
      return;
    }

    setIsSaving(true);
    setMessage(undefined);

    try {
      const response = await fetch(`/api/products/${deletingProduct._id}`, {
        method: "DELETE",
        headers: {
          Accept: "application/json",
        },
      });
      const result = (await response.json()) as ProductMutationResponse;

      if (!response.ok || !result.success) {
        throw new Error(result.message ?? "Không thể xóa sản phẩm.");
      }

      setProducts((currentProducts) =>
        currentProducts.filter((product) => product._id !== deletingProduct._id),
      );
      setMessage("Đã xóa sản phẩm.");
      setDeletingProduct(undefined);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Không thể xóa sản phẩm.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  function exportProductsCsv() {
    const headers = ["Ten", "Slug", "Danh muc", "Hang", "Gia", "Ton kho"];
    const rows = visibleProducts.map((product) => [
      product.name,
      product.slug,
      product.category,
      product.brand,
      String(product.price),
      String(product.stock),
    ]);
    const csv = [headers, ...rows]
      .map((row) =>
        row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(","),
      )
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "novagear-products.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="panel overflow-hidden">
      <div className="flex flex-col gap-4 border-b border-white/10 px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div>
          <h3 className="text-xl font-semibold text-white">
            Danh sách sản phẩm
          </h3>
          <p className="mt-2 text-sm text-slate-400">
            Dữ liệu đang lấy trực tiếp từ MongoDB.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button type="button" className="btn-primary" onClick={openCreateForm}>
            Thêm sản phẩm
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={exportProductsCsv}
          >
            Xuất danh sách
          </button>
        </div>
      </div>

      {message ? (
        <div className="border-b border-white/10 bg-white/[0.03] px-6 py-3 text-sm text-slate-200 sm:px-8">
          {message}
        </div>
      ) : null}

      {isFormOpen ? (
        <AdminProductForm
          form={form}
          editingProduct={editingProduct}
          isSaving={isSaving}
          onSubmit={handleSubmit}
          onCancel={closeForm}
          onChange={updateFormField}
        />
      ) : null}

      <AdminProductFilters
        searchTerm={searchTerm}
        categoryFilter={categoryFilter}
        stockFilter={stockFilter}
        sortOption={sortOption}
        visibleCount={visibleProducts.length}
        totalCount={products.length}
        onSearchChange={setSearchTerm}
        onCategoryChange={setCategoryFilter}
        onStockChange={(value) => setStockFilter(value as AdminStockFilter)}
        onSortChange={(value) => setSortOption(value as ProductSortOption)}
        onReset={resetFilters}
      />

      {deletingProduct ? (
        <DeleteProductConfirmation
          product={deletingProduct}
          isSaving={isSaving}
          onCancel={() => setDeletingProduct(undefined)}
          onConfirm={() => void handleDeleteProduct()}
        />
      ) : null}

      <AdminProductsTable
        products={visibleProducts}
        onEdit={openEditForm}
        onDelete={setDeletingProduct}
      />

      {visibleProducts.length === 0 ? <EmptyProductsState /> : null}
    </section>
  );
}
