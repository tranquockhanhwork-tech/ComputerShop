import { Footer } from "@/features/site/components/Footer";
import { Navbar } from "@/features/site/components/Navbar";

type StoreLayoutProps = Readonly<{
  children: React.ReactNode;
}>;

export default function StoreLayout({ children }: StoreLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
