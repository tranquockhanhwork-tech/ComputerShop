import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { AdminLoginForm } from "@/features/admin/components/AdminLoginForm";
import {
  getSafeAdminRedirectPath,
  isAdminSessionValid,
} from "@/lib/adminSession";

export const metadata: Metadata = {
  title: "Đăng nhập admin",
  description: "Đăng nhập khu quản trị NovaGear.",
};

type AdminLoginPageProps = {
  searchParams: Promise<{
    redirectTo?: string | string[];
  }>;
};

function getRedirectParam(value?: string | string[]) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function AdminLoginPage({
  searchParams,
}: AdminLoginPageProps) {
  const params = await searchParams;
  const redirectTo = getSafeAdminRedirectPath(getRedirectParam(params.redirectTo));

  if (await isAdminSessionValid()) {
    redirect(redirectTo);
  }

  return (
    <div className="page-shell grid min-h-[calc(100vh-120px)] gap-8 py-12 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-center">
      <AdminLoginForm redirectTo={redirectTo} />

      <aside className="panel-soft p-6 sm:p-8">
        <p className="text-sm uppercase text-slate-500">NovaGear CMS</p>
        <h2 className="mt-3 text-2xl font-semibold text-white">
          Khu vực dành cho quản trị viên
        </h2>
        <p className="mt-4 text-sm leading-7 text-slate-300">
          Session đăng nhập được lưu bằng cookie HttpOnly. Mật khẩu lấy từ
          ADMIN_PASSWORD, hoặc dùng ADMIN_API_TOKEN nếu chưa cấu hình mật khẩu riêng.
        </p>
        <Link href="/" className="btn-secondary mt-6">
          Quay lại cửa hàng
        </Link>
      </aside>
    </div>
  );
}
