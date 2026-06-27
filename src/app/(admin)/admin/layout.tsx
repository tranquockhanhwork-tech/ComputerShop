import Link from "next/link";
import { redirect } from "next/navigation";

import { AdminLogoutButton } from "@/features/admin/components/AdminLogoutButton";
import { AdminSidebar } from "@/features/admin/components/AdminSidebar";
import { isAdminSessionValid } from "@/lib/adminSession";

type AdminLayoutProps = Readonly<{
  children: React.ReactNode;
}>;

export default async function AdminLayout({ children }: AdminLayoutProps) {
  if (!(await isAdminSessionValid())) {
    redirect("/admin/login");
  }

  return (
    <div className="page-shell py-6 sm:py-8">
      <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
        <AdminSidebar />
        <div className="space-y-6">
          <div className="panel flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div>
              <p className="text-xs uppercase text-slate-500">Dashboard</p>
              <h1 className="mt-2 text-2xl font-semibold text-white sm:text-3xl">
                Quản trị bán hàng NovaGear
              </h1>
            </div>
            <div className="flex flex-wrap gap-3">
              <LinkToStore />
              <AdminLogoutButton />
            </div>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

function LinkToStore() {
  return (
    <Link
      href="/"
      className="btn-secondary"
    >
      Xem giao diện khách hàng
    </Link>
  );
}
