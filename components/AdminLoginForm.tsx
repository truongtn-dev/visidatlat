"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginForm() {
  const router = useRouter();
  const [adminKey, setAdminKey] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  async function login() {
    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin-auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: adminKey.trim() }),
      });

      const payload = (await response.json()) as {
        ok?: boolean;
        error?: string;
      };
      if (!response.ok || !payload.ok) {
        setError(payload.error || "Đăng nhập thất bại.");
        setIsLoading(false);
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Không thể kết nối hệ thống.");
      setIsLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_18px_40px_rgba(15,23,42,0.08)]">
      <h1 className="text-2xl font-black text-slate-900">Admin Login</h1>
      <p className="mt-2 text-sm text-slate-600">
        Đăng nhập bằng admin key để truy cập dashboard quản trị nội dung.
      </p>

      <label className="mt-4 block text-sm">
        <div className="mb-1 font-semibold text-slate-700">Admin key</div>
        <input
          type="password"
          value={adminKey}
          onChange={(event) => setAdminKey(event.target.value)}
          placeholder="Nhập CHAT_STATS_ADMIN_KEY"
          className="w-full rounded-md border border-slate-300 px-3 py-2 text-slate-800"
          autoFocus
        />
      </label>

      {error ? (
        <div className="mt-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      <button
        type="button"
        onClick={login}
        disabled={isLoading || adminKey.trim().length === 0}
        className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-md bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
      >
        {isLoading ? "Đang đăng nhập..." : "Đăng nhập"}
      </button>
    </div>
  );
}
