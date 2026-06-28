import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { RegisterForm } from "@/features/auth/components/RegisterForm";
import {
  getCurrentUser,
  getSafeUserRedirectPath,
} from "@/lib/userSession";

export const metadata: Metadata = {
  title: "Đăng ký",
  description: "Tạo tài khoản khách hàng NovaGear.",
};

type RegisterPageProps = {
  searchParams: Promise<{
    redirectTo?: string | string[];
  }>;
};

function getRedirectParam(value?: string | string[]) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function RegisterPage({
  searchParams,
}: RegisterPageProps) {
  const params = await searchParams;
  const redirectTo = getSafeUserRedirectPath(getRedirectParam(params.redirectTo));

  if (await getCurrentUser()) {
    redirect(redirectTo);
  }

  return (
    <div className="page-shell grid gap-8 py-12 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-center">
      <RegisterForm redirectTo={redirectTo} />

      <aside className="panel-soft p-6 sm:p-8">
        <p className="text-sm uppercase text-slate-500">Khách hàng mới</p>
        <h2 className="mt-3 text-2xl font-semibold text-white">
          Mua sắm nhanh hơn trong lần tiếp theo
        </h2>
        <p className="mt-4 text-sm leading-7 text-slate-300">
          Lưu thông tin tài khoản để dễ theo dõi yêu cầu đặt hàng, nhận tư vấn
          cấu hình và tiếp tục mua sắm khi quay lại NovaGear.
        </p>
        <div className="mt-6 space-y-3 text-sm text-slate-300">
          <p className="rounded-lg border border-white/10 bg-white/[0.03] px-4 py-3">
            Tư vấn cấu hình theo nhu cầu sử dụng.
          </p>
          <p className="rounded-lg border border-white/10 bg-white/[0.03] px-4 py-3">
            Theo dõi lịch sử yêu cầu đặt hàng thuận tiện hơn.
          </p>
          <p className="rounded-lg border border-white/10 bg-white/[0.03] px-4 py-3">
            Nhận hỗ trợ nhanh khi cần nâng cấp linh kiện.
          </p>
        </div>
        <Link href="/login" className="btn-secondary mt-6">
          Tôi đã có tài khoản
        </Link>
      </aside>
    </div>
  );
}
