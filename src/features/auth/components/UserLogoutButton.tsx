"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type UserLogoutButtonProps = {
  className?: string;
};

export function UserLogoutButton({ className = "btn-secondary" }: UserLogoutButtonProps) {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogout() {
    setIsLoggingOut(true);

    try {
      await fetch("/api/auth/logout", {
        method: "POST",
      });
    } finally {
      router.replace("/login");
      router.refresh();
      setIsLoggingOut(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={isLoggingOut}
      className={`${className} disabled:cursor-wait disabled:opacity-70`}
    >
      {isLoggingOut ? "Đang đăng xuất..." : "Đăng xuất"}
    </button>
  );
}
