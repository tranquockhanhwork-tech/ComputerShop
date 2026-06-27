"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import {
  clearStoredCart,
  readStoredCart,
  removeStoredCartItem,
  type StoredCartItem,
  updateStoredCartItem,
} from "@/features/cart/lib/cartStorage";
import { getCategoryTheme } from "@/features/products/lib/productPresentation";
import { formatCurrency } from "@/shared/lib/format";
import type {
  DatabaseProduct,
  ProductsApiResponse,
} from "@/shared/types/product";
import type { OrdersApiResponse } from "@/shared/types/order";

type CartDetail = StoredCartItem & {
  product: DatabaseProduct;
  total: number;
};

function loadCartFromStorage() {
  if (typeof window === "undefined") {
    return [];
  }

  return readStoredCart();
}

export function CartClientPage() {
  const router = useRouter();
  const [cartItems, setCartItems] = useState<StoredCartItem[]>([]);
  const [products, setProducts] = useState<DatabaseProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string>();
  const [checkoutMessage, setCheckoutMessage] = useState<string>();
  const [createdOrderId, setCreatedOrderId] = useState<string>();
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  useEffect(() => {
    const storedCart = loadCartFromStorage();

    setCartItems(storedCart);

    async function loadProducts() {
      if (storedCart.length === 0) {
        setIsLoading(false);
        return;
      }

      try {
        const response = await fetch("/api/products", {
          headers: {
            Accept: "application/json",
          },
        });
        const result = (await response.json()) as ProductsApiResponse;

        if (!response.ok || !result.success) {
          throw new Error(result.message ?? "Không thể tải giỏ hàng.");
        }

        setProducts(result.data);
      } catch (error) {
        setErrorMessage(
          error instanceof Error ? error.message : "Không thể tải giỏ hàng.",
        );
      } finally {
        setIsLoading(false);
      }
    }

    void loadProducts();

    function syncCartItems() {
      setCartItems(readStoredCart());
    }

    window.addEventListener("storage", syncCartItems);
    window.addEventListener("novagear-cart-change", syncCartItems);

    return () => {
      window.removeEventListener("storage", syncCartItems);
      window.removeEventListener("novagear-cart-change", syncCartItems);
    };
  }, []);

  const cartDetails = useMemo<CartDetail[]>(() => {
    return cartItems
      .map((item) => {
        const product = products.find(
          (currentProduct) => currentProduct.slug === item.slug,
        );

        if (!product) {
          return null;
        }

        return {
          ...item,
          product,
          total: product.price * item.quantity,
        };
      })
      .filter((item): item is CartDetail => item !== null);
  }, [cartItems, products]);

  const missingCartItemCount = Math.max(0, cartItems.length - cartDetails.length);
  const subtotal = cartDetails.reduce((sum, item) => sum + item.total, 0);
  const shippingFee = subtotal > 0 ? 25000 : 0;
  const grandTotal = subtotal + shippingFee;

  function handleQuantityChange(slug: string, quantity: number) {
    const product = products.find((currentProduct) => currentProduct.slug === slug);
    const maxQuantity = product?.stock ?? quantity;
    const safeQuantity = Math.min(Math.max(1, Math.floor(quantity) || 1), maxQuantity);

    setCartItems(updateStoredCartItem(slug, safeQuantity));
    setCheckoutMessage(undefined);
    setCreatedOrderId(undefined);
  }

  function handleRemoveItem(slug: string) {
    setCartItems(removeStoredCartItem(slug));
    setCheckoutMessage(undefined);
    setCreatedOrderId(undefined);
  }

  function handleClearCart() {
    setCartItems(clearStoredCart());
    setCheckoutMessage(undefined);
    setCreatedOrderId(undefined);
  }

  async function handleCheckout() {
    setIsCheckingOut(true);
    setCheckoutMessage(undefined);
    setCreatedOrderId(undefined);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          items: cartDetails.map((item) => ({
            slug: item.slug,
            quantity: item.quantity,
          })),
        }),
      });
      const result = (await response.json()) as OrdersApiResponse;

      if (response.status === 401) {
        router.push("/login?redirectTo=/cart");
        return;
      }

      if (!response.ok || !result.success || !result.order) {
        throw new Error(result.message ?? "Không thể gửi yêu cầu đặt hàng.");
      }

      setCreatedOrderId(result.order._id);
      setCheckoutMessage(result.message ?? "Đã gửi yêu cầu đặt hàng.");
      setCartItems(clearStoredCart());
      setProducts([]);
      router.refresh();
    } catch (error) {
      setCheckoutMessage(
        error instanceof Error ? error.message : "Không thể gửi yêu cầu đặt hàng.",
      );
    } finally {
      setIsCheckingOut(false);
    }
  }

  return (
    <div className="page-shell grid gap-8 py-12 sm:py-16 xl:grid-cols-[1.15fr_0.85fr]">
      <section className="space-y-6">
        <div className="space-y-4">
          <span className="eyebrow">Giỏ hàng</span>
          <h1 className="text-4xl font-semibold text-white sm:text-5xl">
            Sản phẩm bạn đang chọn
          </h1>
          <p className="max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
            Kiểm tra lại cấu hình, số lượng và chi phí dự kiến trước khi gửi yêu
            cầu tư vấn hoặc tiến hành thanh toán.
          </p>
        </div>

        {isLoading ? (
          <div className="panel-soft p-6 text-sm leading-7 text-slate-300">
            Đang tải giỏ hàng...
          </div>
        ) : errorMessage ? (
          <div className="panel-soft p-6">
            <p className="text-lg font-semibold text-white">
              Không tải được giỏ hàng
            </p>
            <p className="mt-3 text-sm leading-7 text-slate-300">
              {errorMessage}
            </p>
          </div>
        ) : cartDetails.length === 0 ? (
          <div className="panel-soft p-8 text-center">
            <p className="text-xl font-semibold text-white">
              {missingCartItemCount > 0
                ? "Sản phẩm trong giỏ không còn khả dụng"
                : "Giỏ hàng đang trống"}
            </p>
            <p className="mt-3 text-sm leading-7 text-slate-300">
              {missingCartItemCount > 0
                ? "Một vài sản phẩm đã bị xóa hoặc ngừng bán. Bạn có thể làm mới giỏ rồi chọn lại sản phẩm đang có."
                : "Chọn vài sản phẩm phù hợp rồi quay lại đây để xem tổng chi phí."}
            </p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              {missingCartItemCount > 0 ? (
                <button
                  type="button"
                  onClick={handleClearCart}
                  className="btn-secondary"
                >
                  Làm mới giỏ hàng
                </button>
              ) : null}
              <Link href="/products" className="btn-primary">
                Xem sản phẩm
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {cartDetails.map((item) => {
              const theme = getCategoryTheme(item.product.category);

              return (
                <article
                  key={item.product.slug}
                  className="panel-soft flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`flex h-20 w-20 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${theme.from} ${theme.to} text-lg font-semibold text-white`}
                    >
                      {theme.badge}
                    </div>
                    <div className="space-y-2">
                      <p className="text-lg font-semibold text-white">
                        {item.product.name}
                      </p>
                      <p className="text-sm text-slate-400">
                        {item.product.brand} - {item.product.category}
                      </p>
                      <div className="flex flex-wrap items-center gap-3">
                        <label className="text-sm text-slate-300">
                          Số lượng
                          <input
                            type="number"
                            min={1}
                            max={item.product.stock}
                            value={item.quantity}
                            onChange={(event) =>
                              handleQuantityChange(
                                item.slug,
                                Number(event.target.value),
                              )
                            }
                            className="ml-3 w-20 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-white outline-none focus:border-teal-300/40"
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(item.slug)}
                          className="text-sm font-medium text-rose-200 transition hover:text-rose-100"
                        >
                          Xóa
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 text-left sm:text-right">
                    <p className="text-sm text-slate-400">
                      Đơn giá: {formatCurrency(item.product.price)}
                    </p>
                    <p className="text-xl font-semibold text-white">
                      {formatCurrency(item.total)}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <aside className="space-y-6">
        <div className="panel p-6 sm:p-8">
          <h2 className="text-2xl font-semibold text-white">
            Tóm tắt đơn hàng
          </h2>

          <div className="mt-6 space-y-4 text-sm text-slate-300">
            <div className="flex items-center justify-between">
              <span>Tạm tính</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Phí giao hàng</span>
              <span>{formatCurrency(shippingFee)}</span>
            </div>
            <div className="flex items-center justify-between border-t border-white/10 pt-4 text-base font-semibold text-white">
              <span>Tổng cộng</span>
              <span>{formatCurrency(grandTotal)}</span>
            </div>
          </div>

          <div className="mt-8 space-y-3">
            {checkoutMessage ? (
              <div
                className={`rounded-lg border px-4 py-3 text-sm leading-6 ${
                  createdOrderId
                    ? "border-emerald-300/20 bg-emerald-300/10 text-emerald-100"
                    : "border-rose-300/20 bg-rose-300/10 text-rose-100"
                }`}
              >
                <p>{checkoutMessage}</p>
                {createdOrderId ? (
                  <Link href="/account" className="mt-2 inline-flex font-semibold text-white">
                    Xem trong tài khoản
                  </Link>
                ) : null}
              </div>
            ) : null}
            <button
              type="button"
              onClick={handleCheckout}
              disabled={cartDetails.length === 0 || isCheckingOut}
              className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isCheckingOut ? "Đang gửi yêu cầu..." : "Gửi yêu cầu đặt hàng"}
            </button>
            <Link
              href="/products"
              className="btn-secondary w-full"
            >
              Tiếp tục mua sắm
            </Link>
          </div>
        </div>

        <div className="panel-soft p-6">
          <h3 className="text-lg font-semibold text-white">
            Hỗ trợ trước khi mua
          </h3>
          <p className="mt-3 text-sm leading-7 text-slate-300">
            Nếu chưa chắc linh kiện có tương thích hay không, đội ngũ NovaGear
            có thể rà lại cấu hình trước khi xác nhận đơn.
          </p>
        </div>
      </aside>
    </div>
  );
}
