import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";

import { LoginForm } from "@/features/auth/components/LoginForm";
import {
  getCurrentUser,
  getSafeUserRedirectPath,
} from "@/lib/userSession";

export const metadata: Metadata = {
  title: "Đăng nhập",
  description: "Đăng nhập tài khoản khách hàng NovaGear.",
};

type LoginPageProps = {
  searchParams: Promise<{
    redirectTo?: string | string[];
  }>;
};

function getRedirectParam(value?: string | string[]) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const redirectTo = getSafeUserRedirectPath(getRedirectParam(params.redirectTo));

  if (await getCurrentUser()) {
    redirect(redirectTo);
  }

  return (
    <div className="page-shell grid min-h-[calc(100vh-180px)] gap-10 py-10 sm:py-14 lg:grid-cols-[minmax(0,0.95fr)_minmax(420px,1.05fr)] lg:items-center">
      <div className="flex justify-center lg:justify-start">
        <LoginForm redirectTo={redirectTo} />
      </div>

      <aside className="relative min-h-[520px] overflow-hidden rounded-lg border border-white/10 bg-[#111418]">
        <Image
          src="/images/product-placeholder.svg"
          alt=""
          fill
          priority
          className="object-cover opacity-20"
          sizes="(min-width: 1024px) 50vw, 100vw"
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(9,11,13,0.35)_0%,rgba(9,11,13,0.9)_100%)]" />

        <div className="relative flex min-h-[520px] flex-col justify-between p-6 sm:p-8">
          <div className="flex items-center justify-between gap-4">
            <Link href="/" className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-teal-300 text-sm font-bold text-zinc-950">
                NG
              </span>
              <span className="font-semibold text-white">NovaGear</span>
            </Link>
            <span className="status-pill">Khách hàng</span>
          </div>

          <div className="max-w-xl space-y-6">
            <div className="space-y-4">
              <p className="text-sm font-semibold uppercase text-teal-100">
                Cấu hình, giỏ hàng và tài khoản trong một nơi
              </p>
              <h2 className="text-4xl font-semibold leading-tight text-white sm:text-5xl">
                Mua sắm thiết bị công nghệ gọn hơn từ lần đăng nhập đầu tiên.
              </h2>
              <p className="max-w-lg text-sm leading-7 text-slate-300 sm:text-base">
                Tài khoản khách hàng giúp chuẩn bị cho lịch sử đơn hàng, địa chỉ giao hàng
                và các lần tư vấn cấu hình sau này.
              </p>
            </div>

            <Link href="/register" className="btn-primary w-fit">
              Tạo tài khoản mới
            </Link>
          </div>
        </div>
      </aside>
    </div>
  );
}
