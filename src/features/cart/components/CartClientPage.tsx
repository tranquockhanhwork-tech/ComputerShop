"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { submitCartCheckout } from "@/features/cart/lib/cartCheckout";
import {
  buildCartDetails,
  getCartTotals,
  getMissingCartItems,
  getMissingCartItemCount,
  getSafeCartQuantity,
} from "@/features/cart/lib/cartDetails";
import { fetchCartProducts } from "@/features/cart/lib/cartProducts";
import {
  clearStoredCart,
  readStoredCart,
  removeStoredCartItem,
  type StoredCartItem,
  updateStoredCartItem,
} from "@/features/cart/lib/cartStorage";
import { getCategoryTheme } from "@/features/products/lib/productPresentation";
import { formatCurrency } from "@/shared/lib/format";
import type { DatabaseProduct } from "@/shared/types/product";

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
  const [isCheckoutConfirmationOpen, setIsCheckoutConfirmationOpen] =
    useState(false);
  const [isClearCartConfirmationOpen, setIsClearCartConfirmationOpen] =
    useState(false);

  useEffect(() => {
    const storedCart = loadCartFromStorage();

    setCartItems(storedCart);

    async function loadProducts() {
      if (storedCart.length === 0) {
        setIsLoading(false);
        return;
      }

      try {
        setProducts(await fetchCartProducts());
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

  const cartDetails = useMemo(
    () => buildCartDetails(cartItems, products),
    [cartItems, products],
  );
  const missingCartItemCount = getMissingCartItemCount(cartItems, cartDetails);
  const missingCartItems = getMissingCartItems(cartItems, cartDetails);
  const stockIssueItems = cartDetails.filter(
    (item) => item.quantity > item.product.stock,
  );
  const canSubmitCheckout =
    cartDetails.length > 0 &&
    missingCartItemCount === 0 &&
    stockIssueItems.length === 0 &&
    !isCheckingOut;
  const { subtotal, shippingFee, grandTotal } = getCartTotals(cartDetails);

  function resetCartActionState() {
    setCheckoutMessage(undefined);
    setCreatedOrderId(undefined);
    setIsCheckoutConfirmationOpen(false);
    setIsClearCartConfirmationOpen(false);
  }

  function handleQuantityChange(slug: string, quantity: number) {
    const product = products.find((currentProduct) => currentProduct.slug === slug);
    const maxQuantity = product?.stock ?? quantity;
    const safeQuantity = getSafeCartQuantity(quantity, maxQuantity);

    setCartItems(updateStoredCartItem(slug, safeQuantity));
    resetCartActionState();
  }

  function handleRemoveItem(slug: string) {
    setCartItems(removeStoredCartItem(slug));
    resetCartActionState();
  }

  function handleClearCart() {
    setCartItems(clearStoredCart());
    resetCartActionState();
  }

  function handleOpenCheckoutConfirmation() {
    setCheckoutMessage(undefined);
    setCreatedOrderId(undefined);

    if (missingCartItemCount > 0) {
      setCheckoutMessage(
        "Vui lòng xóa hoặc làm mới các sản phẩm không còn khả dụng trước khi gửi yêu cầu.",
      );
      return;
    }

    if (stockIssueItems.length > 0) {
      setCheckoutMessage(
        "Vui lòng giảm số lượng sản phẩm vượt tồn kho trước khi gửi yêu cầu.",
      );
      return;
    }

    setIsCheckoutConfirmationOpen(true);
  }

  async function handleCheckout() {
    if (!canSubmitCheckout) {
      return;
    }

    setIsCheckingOut(true);
    setCheckoutMessage(undefined);
    setCreatedOrderId(undefined);

    try {
      const { response, result } = await submitCartCheckout(cartDetails);

      if (response.status === 401) {
        router.push("/login?redirectTo=/cart");
        return;
      }

      if (!response.ok || !result.success || !result.order) {
        throw new Error(result.message ?? "Không thể gửi yêu cầu đặt hàng.");
      }

      setCreatedOrderId(result.order._id);
      setCheckoutMessage(result.message ?? "Đã gửi yêu cầu đặt hàng.");
      setIsCheckoutConfirmationOpen(false);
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
          {cartItems.length > 0 ? (
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setIsClearCartConfirmationOpen(true)}
                className="btn-secondary px-4 py-2"
              >
                Xóa toàn bộ giỏ
              </button>
            </div>
          ) : null}
        </div>

        {isClearCartConfirmationOpen ? (
          <div className="rounded-lg border border-rose-300/20 bg-rose-300/10 p-5">
            <p className="text-lg font-semibold text-white">
              Xóa toàn bộ sản phẩm trong giỏ?
            </p>
            <p className="mt-2 text-sm leading-7 text-rose-100">
              Hành động này sẽ xóa cả sản phẩm hợp lệ và sản phẩm không còn khả
              dụng khỏi giỏ hàng trên trình duyệt hiện tại.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleClearCart}
                className="btn-primary px-4 py-2"
              >
                Xác nhận xóa
              </button>
              <button
                type="button"
                onClick={() => setIsClearCartConfirmationOpen(false)}
                className="btn-secondary px-4 py-2"
              >
                Giữ lại
              </button>
            </div>
          </div>
        ) : null}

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
            {missingCartItemCount > 0 ? (
              <div className="rounded-lg border border-amber-300/20 bg-amber-300/10 p-5">
                <p className="text-lg font-semibold text-white">
                  {missingCartItemCount} sản phẩm không còn khả dụng
                </p>
                <p className="mt-2 text-sm leading-7 text-amber-100">
                  Các sản phẩm này đã bị xóa hoặc ngừng bán nên sẽ không được
                  gửi trong yêu cầu đặt hàng.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {missingCartItems.map((item) => (
                    <span
                      key={item.slug}
                      className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 font-mono text-xs text-amber-100"
                    >
                      {item.slug} x {item.quantity}
                    </span>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setIsClearCartConfirmationOpen(true)}
                  className="btn-secondary mt-4 px-4 py-2"
                >
                  Làm mới toàn bộ giỏ
                </button>
              </div>
            ) : null}

            {cartDetails.map((item) => {
              const theme = getCategoryTheme(item.product.category);
              const hasStockIssue = item.quantity > item.product.stock;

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
                      {hasStockIssue ? (
                        <p className="text-sm font-medium text-amber-100">
                          Chỉ còn {item.product.stock} sản phẩm trong kho. Vui
                          lòng giảm số lượng trước khi gửi yêu cầu.
                        </p>
                      ) : null}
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
            {isCheckoutConfirmationOpen ? (
              <div className="rounded-lg border border-teal-300/20 bg-teal-300/10 px-4 py-4 text-sm leading-6 text-teal-50">
                <p className="text-base font-semibold text-white">
                  Xác nhận gửi yêu cầu đặt hàng
                </p>
                <p className="mt-2">
                  NovaGear sẽ nhận yêu cầu gồm {cartDetails.length} dòng sản phẩm
                  với tổng dự kiến {formatCurrency(grandTotal)}. Cửa hàng sẽ liên
                  hệ lại để xác nhận tồn kho và thông tin giao hàng trước khi xử lý.
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleCheckout}
                    disabled={!canSubmitCheckout}
                    className="btn-primary px-4 py-2 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isCheckingOut ? "Đang gửi..." : "Xác nhận gửi"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsCheckoutConfirmationOpen(false)}
                    disabled={isCheckingOut}
                    className="btn-secondary px-4 py-2 disabled:cursor-wait disabled:opacity-70"
                  >
                    Xem lại giỏ
                  </button>
                </div>
              </div>
            ) : null}
            <button
              type="button"
              onClick={handleOpenCheckoutConfirmation}
              disabled={cartDetails.length === 0 || isCheckingOut}
              className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isCheckingOut ? "Đang gửi yêu cầu..." : "Kiểm tra và gửi yêu cầu"}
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
