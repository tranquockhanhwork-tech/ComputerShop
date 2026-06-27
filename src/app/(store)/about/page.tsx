import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Về chúng tôi",
  description:
    "Tìm hiểu NovaGear, cửa hàng máy tính và linh kiện hỗ trợ tư vấn cấu hình, nâng cấp và mua sắm thiết bị công nghệ.",
};

const commitments = [
  {
    title: "Tư vấn đúng nhu cầu",
    description:
      "Mỗi cấu hình được gợi ý theo mục đích sử dụng, ngân sách và khả năng nâng cấp về sau.",
  },
  {
    title: "Sản phẩm rõ thông tin",
    description:
      "Giá bán, tồn kho và thông số quan trọng được trình bày minh bạch để khách hàng dễ so sánh.",
  },
  {
    title: "Đồng hành sau mua",
    description:
      "Đội ngũ NovaGear hỗ trợ kiểm tra tương thích, nâng cấp linh kiện và xử lý bảo hành khi cần.",
  },
];

const processSteps = [
  "Lắng nghe nhu cầu sử dụng, tựa game, phần mềm hoặc công việc chính.",
  "Đề xuất cấu hình phù hợp với ngân sách và ưu tiên hiệu năng thực tế.",
  "Kiểm tra tương thích linh kiện trước khi khách hàng xác nhận đơn.",
  "Hỗ trợ nâng cấp, bảo trì và tư vấn thêm trong quá trình sử dụng.",
];

const stats = [
  {
    value: "PC",
    label: "Build theo nhu cầu",
  },
  {
    value: "GPU",
    label: "Nâng cấp hiệu năng",
  },
  {
    value: "SSD",
    label: "Tối ưu lưu trữ",
  },
];

export default function AboutPage() {
  return (
    <div className="pb-16 sm:pb-24">
      <section className="page-shell pt-10 sm:pt-14">
        <div className="relative overflow-hidden rounded-lg border border-white/10 bg-[#111418]">
          <Image
            src="/images/product-placeholder.svg"
            alt=""
            fill
            priority
            className="object-cover opacity-18"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(9,11,13,0.96)_0%,rgba(9,11,13,0.78)_55%,rgba(9,11,13,0.5)_100%)]" />

          <div className="relative grid min-h-[560px] gap-10 px-5 py-10 sm:px-8 sm:py-14 lg:grid-cols-[1.05fr_0.95fr] lg:items-center xl:px-12">
            <div className="max-w-3xl space-y-7">
              <span className="eyebrow">Về NovaGear</span>
              <div className="space-y-4">
                <h1 className="text-4xl font-semibold leading-tight text-white sm:text-5xl xl:text-6xl">
                  Cửa hàng máy tính dành cho người muốn chọn đúng ngay từ đầu.
                </h1>
                <p className="max-w-2xl text-base leading-8 text-slate-300">
                  NovaGear tập trung vào PC, laptop và linh kiện công nghệ với cách tư vấn dễ hiểu,
                  thông tin rõ ràng và quy trình mua sắm gọn gàng.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <Link href="/products" className="btn-primary px-6">
                  Xem sản phẩm
                </Link>
                <Link href="/cart" className="btn-secondary px-6">
                  Kiểm tra giỏ hàng
                </Link>
              </div>
            </div>

            <div className="panel-soft p-5 sm:p-6">
              <p className="text-sm uppercase text-slate-400">NovaGear care</p>
              <h2 className="mt-3 text-2xl font-semibold text-white">
                Từ tư vấn cấu hình đến hỗ trợ nâng cấp
              </h2>
              <p className="mt-4 text-sm leading-7 text-slate-300">
                Khách hàng không cần tự đoán linh kiện có hợp nhau hay không. NovaGear giúp rút gọn
                quá trình chọn mua bằng tư vấn rõ ràng và danh sách sản phẩm dễ theo dõi.
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                {stats.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-lg border border-white/10 bg-white/[0.05] p-4"
                  >
                    <p className="font-mono text-2xl font-semibold text-teal-200">
                      {item.value}
                    </p>
                    <p className="mt-2 text-sm text-slate-300">{item.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="page-shell mt-14 space-y-6 sm:mt-16">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-3">
            <span className="eyebrow">Cam kết</span>
            <h2 className="section-title">Mua linh kiện dễ hiểu hơn</h2>
          </div>
          <p className="section-copy">
            NovaGear ưu tiên sự rõ ràng trong từng lựa chọn, từ cấu hình chơi game,
            học tập, làm việc sáng tạo đến nâng cấp hệ thống đang dùng.
          </p>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          {commitments.map((item) => (
            <article key={item.title} className="panel-soft p-6">
              <h3 className="text-xl font-semibold text-white">{item.title}</h3>
              <p className="mt-3 text-sm leading-7 text-slate-300">
                {item.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="page-shell mt-14 sm:mt-16">
        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          <div className="space-y-4">
            <span className="eyebrow">Quy trình</span>
            <h2 className="section-title">Tư vấn theo cách dễ quyết định</h2>
            <p className="section-copy">
              Mỗi đề xuất đều bắt đầu từ nhu cầu thật của khách hàng, sau đó mới đến linh kiện,
              mức giá và phương án nâng cấp.
            </p>
          </div>

          <div className="space-y-3">
            {processSteps.map((step, index) => (
              <div
                key={step}
                className="flex gap-4 rounded-lg border border-white/10 bg-white/[0.035] p-4"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-300 font-mono text-sm font-semibold text-zinc-950">
                  {index + 1}
                </span>
                <p className="text-sm leading-7 text-slate-300">{step}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="page-shell mt-14 sm:mt-16">
        <div className="panel flex flex-col gap-5 p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm uppercase text-slate-500">Liên hệ NovaGear</p>
            <h2 className="mt-3 text-2xl font-semibold text-white">
              Cần chọn cấu hình phù hợp?
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-300">
              Gửi nhu cầu sử dụng, ngân sách dự kiến và linh kiện đang có để NovaGear tư vấn
              phương án phù hợp hơn.
            </p>
          </div>
          <Link href="/products" className="btn-primary shrink-0 px-6">
            Bắt đầu chọn sản phẩm
          </Link>
        </div>
      </section>
    </div>
  );
}
