"use client";

import { useRouter } from "next/navigation";
import {
  type FormEvent,
  useState,
} from "react";

type AdminLoginFormProps = {
  redirectTo: string;
};

type LoginResponse = {
  success: boolean;
  message?: string;
  redirectTo?: string;
};

export function AdminLoginForm({ redirectTo }: AdminLoginFormProps) {
  const router = useRouter();
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<string>();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setMessage(undefined);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username,
          password,
          redirectTo,
        }),
      });
      const result = (await response.json()) as LoginResponse;

      if (!response.ok || !result.success) {
        throw new Error(result.message ?? "Không thể đăng nhập.");
      }

      router.replace(result.redirectTo ?? "/admin");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Không thể đăng nhập.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="panel w-full max-w-xl p-6 sm:p-8">
      <div className="space-y-3">
        <span className="eyebrow">Admin login</span>
        <h1 className="text-4xl font-semibold text-white">Đăng nhập quản trị</h1>
        <p className="text-sm leading-7 text-slate-300">
          Nhập tài khoản quản trị để truy cập dashboard sản phẩm và các thao tác vận hành.
        </p>
      </div>

      <div className="mt-8 space-y-5">
        <label className="block">
          <span className="text-sm font-medium text-slate-200">Tên đăng nhập</span>
          <input
            type="text"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            autoComplete="username"
            className="mt-2 w-full rounded-lg border border-white/10 bg-white/[0.04] px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-teal-300/50"
            placeholder="admin"
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium text-slate-200">Mật khẩu</span>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            className="mt-2 w-full rounded-lg border border-white/10 bg-white/[0.04] px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-teal-300/50"
            placeholder="Nhập mật khẩu admin"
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
        className="btn-primary mt-8 w-full disabled:cursor-wait disabled:opacity-70"
      >
        {isSubmitting ? "Đang đăng nhập..." : "Đăng nhập"}
      </button>
    </form>
  );
}
