import Image from "next/image";
import Link from "next/link";

import {
  bannerContent,
  bannerFeatureChips,
  bannerStats,
} from "@/features/home/data/homeContent";

export function Banner() {
  return (
    <section className="page-shell pt-8 sm:pt-12">
      <div className="relative overflow-hidden rounded-lg border border-white/10 bg-[#111418]">
        <Image
          src="/images/product-placeholder.svg"
          alt=""
          fill
          priority
          className="object-cover opacity-20"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(9,11,13,0.96)_0%,rgba(9,11,13,0.78)_52%,rgba(9,11,13,0.5)_100%)]" />

        <div className="relative grid min-h-[620px] gap-10 px-5 py-8 sm:px-8 sm:py-12 lg:grid-cols-[1.08fr_0.92fr] lg:items-center xl:px-12">
          <div className="max-w-3xl space-y-7">
            <span className="eyebrow">{bannerContent.eyebrow}</span>
            <div className="space-y-4">
              <h1 className="text-4xl font-semibold leading-tight text-white sm:text-5xl xl:text-6xl">
                {bannerContent.title}
              </h1>
              <p className="max-w-2xl text-base leading-8 text-slate-300">
                {bannerContent.description}
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                href={bannerContent.primaryAction.href}
                className="btn-primary px-6"
              >
                {bannerContent.primaryAction.label}
              </Link>
              <Link
                href={bannerContent.secondaryAction.href}
                className="btn-secondary px-6"
              >
                {bannerContent.secondaryAction.label}
              </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              {bannerStats.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-lg border border-white/10 bg-white/[0.06] p-4"
                >
                  <p className="font-mono text-2xl font-semibold text-teal-200">
                    {stat.value}
                  </p>
                  <p className="mt-2 text-sm text-slate-300">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="panel-soft relative overflow-hidden p-5 sm:p-6">
            <div className="relative space-y-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm uppercase text-slate-400">
                    {bannerContent.showcase.label}
                  </p>
                  <p className="mt-2 text-2xl font-semibold text-white">
                    {bannerContent.showcase.name}
                  </p>
                </div>
                <span className="rounded-lg border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-semibold uppercase text-emerald-200">
                  {bannerContent.showcase.status}
                </span>
              </div>

              <div className="rounded-lg border border-white/10 bg-[linear-gradient(135deg,rgba(45,212,191,0.22),rgba(245,158,11,0.12),rgba(9,11,13,0.72))] p-6">
                <div className="flex min-h-[220px] flex-col justify-between">
                  <div className="flex justify-between gap-4 text-xs uppercase text-white/65">
                    <span>{bannerContent.showcase.topLeft}</span>
                    <span>{bannerContent.showcase.topRight}</span>
                  </div>
                  <div className="space-y-3">
                    <div className="inline-flex rounded-lg border border-white/15 bg-black/25 px-4 py-2 font-mono text-sm text-slate-100">
                      {bannerContent.showcase.cpu}
                    </div>
                    <p className="max-w-sm text-3xl font-semibold text-white">
                      {bannerContent.showcase.description}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                {bannerFeatureChips.map((chip) => (
                  <span key={chip} className="status-pill">
                    {chip}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
