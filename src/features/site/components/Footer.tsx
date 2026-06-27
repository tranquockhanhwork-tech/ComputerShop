import Link from "next/link";

import {
  contactItems,
  footerLinks,
  supportItems,
} from "@/features/site/data/siteContent";

export function Footer() {
  return (
    <footer className="relative z-10 mt-16 border-t border-white/10 bg-[#070809]/92">
      <div className="page-shell grid gap-10 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <p className="text-lg font-semibold text-white">NovaGear</p>
          <p className="text-sm leading-7 text-slate-400">
            Cửa hàng máy tính và linh kiện dành cho người cần cấu hình rõ ràng,
            tư vấn dễ hiểu và quy trình mua sắm gọn gàng.
          </p>
        </div>

        <div className="space-y-4">
          <p className="text-sm font-semibold uppercase text-slate-500">
            Điều hướng
          </p>
          <div className="flex flex-col gap-3 text-sm text-slate-300">
            {footerLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="transition hover:text-white"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <p className="text-sm font-semibold uppercase text-slate-500">
            Hỗ trợ
          </p>
          <div className="space-y-3 text-sm text-slate-300">
            {supportItems.map((item) => (
              <p key={item}>{item}</p>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <p className="text-sm font-semibold uppercase text-slate-500">
            Liên hệ
          </p>
          <div className="space-y-3 text-sm text-slate-300">
            {contactItems.map((item) => (
              <p key={item}>{item}</p>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
