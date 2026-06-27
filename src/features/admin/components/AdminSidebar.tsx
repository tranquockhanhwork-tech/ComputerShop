import Link from "next/link";

import { adminNavigation } from "@/features/admin/data/adminNavigation";

export function AdminSidebar() {
  return (
    <aside className="panel-soft h-fit p-5 lg:sticky lg:top-6">
      <div className="space-y-2">
        <p className="text-xs uppercase text-slate-500">Admin area</p>
        <p className="text-2xl font-semibold text-white">NovaGear CMS</p>
        <p className="text-sm leading-7 text-slate-300">
          Theo dõi sản phẩm, tồn kho và các tác vụ vận hành cửa hàng trong một
          dashboard riêng.
        </p>
      </div>

      <nav className="mt-6 space-y-3">
        {adminNavigation.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="block rounded-lg border border-white/10 bg-white/[0.03] p-4 transition hover:border-teal-300/20 hover:bg-white/[0.06]"
          >
            <p className="font-semibold text-white">{item.label}</p>
            <p className="mt-2 text-sm leading-6 text-slate-400">{item.description}</p>
          </Link>
        ))}
      </nav>
    </aside>
  );
}
