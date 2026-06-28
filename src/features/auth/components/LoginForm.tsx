"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  type FormEvent,
  useState,
} from "react";

type LoginFormProps = {
  redirectTo: string;
};

type AuthResponse = {
  success: boolean;
  message?: string;
  redirectTo?: string;
};

export function LoginForm({ redirectTo }: LoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string>();
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setMessage(undefined);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
          redirectTo,
        }),
      });
      const result = (await response.json()) as AuthResponse;

      if (!response.ok || !result.success) {
        throw new Error(result.message ?? "Không thể đăng nhập.");
      }

      router.replace(result.redirectTo ?? "/account");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Không thể đăng nhập.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="panel w-full max-w-xl p-6 sm:p-8">
      <div className="flex items-center gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-teal-300 text-sm font-bold text-zinc-950">
          NG
        </span>
        <div>
          <p className="text-lg font-semibold text-white">NovaGear</p>
          <p className="text-xs uppercase text-slate-500">Tài khoản khách hàng</p>
        </div>
      </div>

      <div className="mt-8 space-y-3">
        <span className="eyebrow">Đăng nhập</span>
        <h1 className="text-4xl font-semibold leading-tight text-white">
          Mừng bạn quay lại
        </h1>
        <p className="text-sm leading-7 text-slate-300">
          Đăng nhập để xem lịch sử yêu cầu đặt hàng, quay lại giỏ hàng và theo
          dõi thông tin tài khoản của bạn.
        </p>
      </div>

      <div className="mt-8 space-y-5">
        <label className="block">
          <span className="text-sm font-medium text-slate-200">Email</span>
          <input
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            className="mt-2 h-12 w-full rounded-lg border border-white/10 bg-[#090b0d]/70 px-4 text-white outline-none transition placeholder:text-slate-500 focus:border-teal-300/50 focus:bg-white/[0.04]"
            placeholder="you@example.com"
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium text-slate-200">Mật khẩu</span>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            className="mt-2 h-12 w-full rounded-lg border border-white/10 bg-[#090b0d]/70 px-4 text-white outline-none transition placeholder:text-slate-500 focus:border-teal-300/50 focus:bg-white/[0.04]"
            placeholder="Nhập mật khẩu"
          />
        </label>
      </div>

      {message ? (
        <p className="mt-5 rounded-lg border border-rose-300/20 bg-rose-300/10 px-4 py-3 text-sm leading-6 text-rose-100">
          {message}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={isSubmitting}
        className="btn-primary mt-8 h-12 w-full disabled:cursor-wait disabled:opacity-70"
      >
        {isSubmitting ? "Đang đăng nhập..." : "Đăng nhập"}
      </button>

      <div className="mt-5 flex flex-col gap-3 text-sm text-slate-300 sm:flex-row sm:items-center sm:justify-between">
        <span>Chưa có tài khoản?</span>
        <Link
          href="/register"
          className="inline-flex justify-center rounded-lg border border-white/10 px-4 py-2 font-semibold text-teal-200 transition hover:bg-white/[0.06] hover:text-teal-100"
        >
          Tạo tài khoản
        </Link>
      </div>
    </form>
  );
}
