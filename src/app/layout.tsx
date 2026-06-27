import type { Metadata } from "next";

import { ScrollReveal } from "@/shared/components/ScrollReveal";

import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://novagear.example"),
  title: {
    default: "NovaGear | Máy tính và linh kiện công nghệ",
    template: "%s | NovaGear",
  },
  description:
    "Cửa hàng máy tính và linh kiện với PC lắp sẵn, laptop, GPU, CPU, SSD, màn hình và tư vấn cấu hình theo nhu cầu.",
};

type RootLayoutProps = Readonly<{
  children: React.ReactNode;
}>;

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="vi" className="antialiased">
      <body className="min-h-screen bg-background font-sans text-foreground">
        <div className="relative min-h-screen overflow-hidden">
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.045)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.045)_1px,transparent_1px)] bg-[size:72px_72px] opacity-25" />
          <div className="relative z-10">{children}</div>
          <ScrollReveal />
        </div>
      </body>
    </html>
  );
}
