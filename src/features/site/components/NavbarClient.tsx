"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { UserLogoutButton } from "@/features/auth/components/UserLogoutButton";
import { getStoredCartItemCount } from "@/features/cart/lib/cartStorage";
import { categoryDefinitions } from "@/features/products/data/categories";
import { navigationLinks } from "@/features/site/data/siteContent";
import type { CurrentUser } from "@/lib/userSession";

type NavbarClientProps = {
  currentUser: CurrentUser | null;
};

const navLinkClass =
  "inline-flex h-12 min-w-32 items-center justify-center rounded-lg px-5 text-sm font-semibold uppercase tracking-normal transition";
const navLinkActiveClass =
  "bg-teal-300 text-zinc-950 shadow-[0_18px_42px_-28px_rgba(45,212,191,0.9)]";
const navLinkInactiveClass =
  "text-slate-300 hover:bg-white/[0.06] hover:text-white";

function getUserInitial(name: string) {
  return name.trim().charAt(0).toUpperCase() || "U";
}

function getShortName(name: string) {
  const trimmedName = name.trim();

  if (trimmedName.length <= 18) {
    return trimmedName;
  }

  return `${trimmedName.slice(0, 18)}...`;
}

function isActivePath(pathname: string, href: string) {
  if (href === "/") {
    return pathname === "/";
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

function getNavLinkClass(isActive: boolean) {
  return `${navLinkClass} ${isActive ? navLinkActiveClass : navLinkInactiveClass}`;
}

export function NavbarClient({ currentUser }: NavbarClientProps) {
  const pathname = usePathname();
  const [cartItemCount, setCartItemCount] = useState(0);
  const isLoginActive = isActivePath(pathname, "/login");
  const isCartActive = isActivePath(pathname, "/cart");
  const isAccountActive = isActivePath(pathname, "/account");

  useEffect(() => {
    function syncCartItemCount() {
      setCartItemCount(getStoredCartItemCount());
    }

    syncCartItemCount();
    window.addEventListener("storage", syncCartItemCount);
    window.addEventListener("novagear-cart-change", syncCartItemCount);

    return () => {
      window.removeEventListener("storage", syncCartItemCount);
      window.removeEventListener("novagear-cart-change", syncCartItemCount);
    };
  }, []);

  return (
    <header className="sticky top-0 z-30 bg-[#090b0d]/70 pt-5 backdrop-blur-xl">
      <div className="page-shell pb-3">
        <div className="relative mx-auto max-w-6xl rounded-lg border border-white/15 bg-[#090b0d]/95 px-3 pb-3 pt-9 shadow-[0_24px_70px_-42px_rgba(45,212,191,0.65)]">
          <Link
            href="/"
            className="absolute left-1/2 top-0 flex h-11 min-w-56 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-lg border border-white/15 bg-[#090b0d] px-6 shadow-[0_16px_45px_-28px_rgba(45,212,191,0.9)]"
            aria-label="NovaGear trang chủ"
          >
            <span className="text-2xl font-black italic tracking-normal text-white">
              NovaGear
            </span>
          </Link>

          <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <nav
              className="flex flex-wrap items-center justify-center gap-2 xl:flex-1"
              aria-label="Điều hướng chính"
            >
              {navigationLinks.map((item) => {
                const isActive = isActivePath(pathname, item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={getNavLinkClass(isActive)}
                  >
                    {item.label}
                  </Link>
                );
              })}

              <div className="group/category relative">
                <button
                  type="button"
                  className={`${navLinkClass} gap-2 ${navLinkInactiveClass}`}
                  aria-haspopup="true"
                >
                  <span>Danh mục</span>
                  <span className="text-xs text-teal-200 transition group-hover/category:rotate-180 group-focus-within/category:rotate-180">
                    v
                  </span>
                </button>

                <div className="absolute left-1/2 top-full z-50 hidden w-[min(92vw,760px)] -translate-x-1/2 pt-3 group-hover/category:block group-focus-within/category:block">
                  <div className="rounded-lg border border-white/10 bg-[#14181d]/95 p-3 shadow-[0_20px_60px_-35px_rgba(45,212,191,0.45)] backdrop-blur">
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {categoryDefinitions.map((category) => (
                        <Link
                          key={category.id}
                          href={`/products?category=${encodeURIComponent(category.name)}`}
                          className="flex min-h-16 items-center justify-between gap-3 rounded-lg border border-white/10 bg-white/[0.03] px-4 py-3 transition hover:border-teal-300/30 hover:bg-white/[0.06]"
                        >
                          <span className="min-w-0 text-sm font-semibold text-white">
                            {category.name}
                          </span>
                          <span className="shrink-0 rounded-lg border border-white/10 bg-white/5 px-3 py-2 font-mono text-xs text-teal-200">
                            {category.code}
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <Link
                href="/cart"
                aria-current={isCartActive ? "page" : undefined}
                className={`${getNavLinkClass(isCartActive)} gap-2`}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                >
                  <path d="M6 6h15l-1.5 8.5a2 2 0 0 1-2 1.5H9a2 2 0 0 1-2-1.6L5 3H2" />
                  <path d="M9 20h.01" />
                  <path d="M18 20h.01" />
                </svg>
                Giỏ hàng
                {cartItemCount > 0 ? (
                  <span
                    aria-label={`${cartItemCount} sản phẩm trong giỏ`}
                    className="ml-1 inline-flex h-6 min-w-6 items-center justify-center rounded-lg bg-teal-300 px-2 text-xs font-bold text-zinc-950"
                  >
                    {cartItemCount > 99 ? "99+" : cartItemCount}
                  </span>
                ) : null}
              </Link>

              {!currentUser ? (
                <Link
                  href="/login"
                  aria-current={isLoginActive ? "page" : undefined}
                  className={getNavLinkClass(isLoginActive)}
                >
                  Đăng nhập
                </Link>
              ) : null}
            </nav>

            {currentUser ? (
              <div className="flex flex-wrap items-center justify-center gap-2 xl:justify-end">
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <Link
                    href="/account"
                    aria-current={isAccountActive ? "page" : undefined}
                    className={`inline-flex h-11 items-center gap-2 rounded-lg border px-3 text-sm font-semibold transition ${
                      isAccountActive
                        ? "border-teal-300/25 bg-teal-300/10 text-white hover:bg-teal-300/15"
                        : "border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.06] hover:text-white"
                    }`}
                  >
                    <span
                      className={`flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold ${
                        isAccountActive
                          ? "bg-teal-300 text-zinc-950"
                          : "bg-white/10 text-teal-200"
                      }`}
                    >
                      {getUserInitial(currentUser.name)}
                    </span>
                    <span className="max-w-36 truncate">
                      {getShortName(currentUser.name)}
                    </span>
                  </Link>
                  <UserLogoutButton className="inline-flex h-11 items-center justify-center rounded-lg border border-white/10 px-3 text-sm font-semibold text-slate-300 transition hover:bg-white/[0.06] hover:text-white" />
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </header>
  );
}
