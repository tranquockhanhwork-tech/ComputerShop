"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import {
  AdminProductForm,
  buildFormFromProduct,
  buildProductPayload,
  type ProductFormState,
} from "@/features/admin/components/AdminProductForm";
import { DeleteProductConfirmation } from "@/features/admin/components/AdminProductsTable";
import { formatCurrency } from "@/shared/lib/format";
import type { DatabaseProduct } from "@/shared/types/product";

type AdminProductEditorProps = {
  product: DatabaseProduct;
};

type ProductMutationResponse = {
  success: boolean;
  data?: DatabaseProduct;
  message?: string;
};

export function AdminProductEditor({ product }: AdminProductEditorProps) {
  const router = useRouter();
  const [currentProduct, setCurrentProduct] = useState(product);
  const [form, setForm] = useState<ProductFormState>(
    buildFormFromProduct(product),
  );
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [message, setMessage] = useState<string>();

  function updateFormField<K extends keyof ProductFormState>(
    field: K,
    value: ProductFormState[K],
  ) {
    setForm((currentForm) => ({
      ...currentForm,
      [field]: value,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setMessage(undefined);

    try {
      const response = await fetch(`/api/products/${currentProduct._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(buildProductPayload(form)),
      });
      const result = (await response.json()) as ProductMutationResponse;

      if (!response.ok || !result.success || !result.data) {
        throw new Error(result.message ?? "Không thể cập nhật sản phẩm.");
      }

      setCurrentProduct(result.data);
      setForm(buildFormFromProduct(result.data));
      setMessage("Đã cập nhật sản phẩm.");
      router.refresh();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Không thể cập nhật sản phẩm.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeleteProduct() {
    setIsSaving(true);
    setMessage(undefined);

    try {
      const response = await fetch(`/api/products/${currentProduct._id}`, {
        method: "DELETE",
        headers: {
          Accept: "application/json",
        },
      });
      const result = (await response.json()) as ProductMutationResponse;

      if (!response.ok || !result.success) {
        throw new Error(result.message ?? "Không thể xóa sản phẩm.");
      }

      router.push("/admin/products");
      router.refresh();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Không thể xóa sản phẩm.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-4">
        <SummaryCard label="Danh mục" value={currentProduct.category} />
        <SummaryCard label="Brand" value={currentProduct.brand} />
        <SummaryCard
          label="Giá bán"
          value={formatCurrency(currentProduct.price)}
        />
        <SummaryCard label="Tồn kho" value={String(currentProduct.stock)} />
      </section>

      {message ? (
        <div className="rounded-lg border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-slate-200">
          {message}
        </div>
      ) : null}

      <section className="panel overflow-hidden">
        <div className="border-b border-white/10 px-6 py-5 sm:px-8">
          <h3 className="text-xl font-semibold text-white">
            Thông tin sản phẩm
          </h3>
          <p className="mt-2 text-sm text-slate-400">
            Cập nhật thông tin bán hàng, mô tả, ảnh và thông số kỹ thuật.
          </p>
        </div>
        <AdminProductForm
          form={form}
          editingProduct={currentProduct}
          isSaving={isSaving}
          onSubmit={handleSubmit}
          onCancel={() => {
            setForm(buildFormFromProduct(currentProduct));
            setMessage(undefined);
          }}
          onChange={updateFormField}
        />
      </section>

      <section className="rounded-lg border border-rose-300/20 bg-rose-300/10 p-6 sm:p-8">
        <h3 className="text-xl font-semibold text-white">Vùng nguy hiểm</h3>
        <p className="mt-2 text-sm leading-6 text-rose-100/85">
          Xóa sản phẩm sẽ khiến sản phẩm biến mất khỏi catalog và các API đọc
          sản phẩm.
        </p>
        <button
          type="button"
          className="btn-primary mt-5"
          onClick={() => setIsDeleteOpen(true)}
          disabled={isSaving}
        >
          Xóa sản phẩm
        </button>
      </section>

      {isDeleteOpen ? (
        <DeleteProductConfirmation
          product={currentProduct}
          isSaving={isSaving}
          onCancel={() => setIsDeleteOpen(false)}
          onConfirm={() => void handleDeleteProduct()}
        />
      ) : null}
    </div>
  );
}

function SummaryCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="panel-soft p-5">
      <p className="text-sm text-slate-400">{label}</p>
      <p className="mt-2 break-words text-lg font-semibold text-white">
        {value}
      </p>
    </div>
  );
}
