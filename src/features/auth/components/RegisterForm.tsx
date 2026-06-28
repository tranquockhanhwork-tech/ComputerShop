"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  type FormEvent,
  useState,
} from "react";

type RegisterFormProps = {
  redirectTo: string;
};

type AuthResponse = {
  success: boolean;
  message?: string;
  redirectTo?: string;
};

export function RegisterForm({ redirectTo }: RegisterFormProps) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState<string>();
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setMessage(undefined);

    if (password !== confirmPassword) {
      setMessage("Mật khẩu nhập lại không khớp.");
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          password,
          redirectTo,
        }),
      });
      const result = (await response.json()) as AuthResponse;

      if (!response.ok || !result.success) {
        throw new Error(result.message ?? "Không thể tạo tài khoản.");
      }

      router.replace(result.redirectTo ?? "/account");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Không thể tạo tài khoản.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="panel w-full max-w-xl p-6 sm:p-8">
      <div className="space-y-3">
        <span className="eyebrow">Khách hàng mới</span>
        <h1 className="text-4xl font-semibold text-white">Đăng ký</h1>
        <p className="text-sm leading-7 text-slate-300">
          Tạo tài khoản để gửi yêu cầu đặt hàng, nhận tư vấn cấu hình và theo
          dõi lịch sử mua sắm thuận tiện hơn.
        </p>
      </div>

      <div className="mt-8 space-y-5">
        <label className="block">
          <span className="text-sm font-medium text-slate-200">Họ tên</span>
          <input
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            autoComplete="name"
            className="mt-2 w-full rounded-lg border border-white/10 bg-white/[0.04] px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-teal-300/50"
            placeholder="Nguyễn Văn A"
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium text-slate-200">Email</span>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            className="mt-2 w-full rounded-lg border border-white/10 bg-white/[0.04] px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-teal-300/50"
            placeholder="you@example.com"
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium text-slate-200">Mật khẩu</span>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="new-password"
            className="mt-2 w-full rounded-lg border border-white/10 bg-white/[0.04] px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-teal-300/50"
            placeholder="Ít nhất 6 ký tự"
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium text-slate-200">Nhập lại mật khẩu</span>
          <input
            type="password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            autoComplete="new-password"
            className="mt-2 w-full rounded-lg border border-white/10 bg-white/[0.04] px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-teal-300/50"
            placeholder="Nhập lại mật khẩu"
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
        {isSubmitting ? "Đang tạo tài khoản..." : "Tạo tài khoản"}
      </button>

      <p className="mt-5 text-center text-sm text-slate-300">
        Đã có tài khoản?{" "}
        <Link href="/login" className="font-semibold text-teal-200 hover:text-teal-100">
          Đăng nhập
        </Link>
      </p>
    </form>
  );
}
