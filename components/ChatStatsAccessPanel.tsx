"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type ChatStatsAccessPanelProps = {
  isAuthorized: boolean;
};

export default function ChatStatsAccessPanel({
  isAuthorized,
}: ChatStatsAccessPanelProps) {
  const router = useRouter();
  const [adminKey, setAdminKey] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const login = async () => {
    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin-auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ key: adminKey }),
      });

      if (!response.ok) {
        const data = (await response.json()) as { error?: string };
        setError(data.error || "Đăng nhập thất bại.");
        setIsLoading(false);
        return;
      }

      router.refresh();
    } catch {
      setError("Không thể kết nối hệ thống.");
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    setError("");

    try {
      await fetch("/api/admin-auth/logout", {
        method: "POST",
      });
      router.refresh();
    } catch {
      setError("Không thể đăng xuất phiên admin.");
      setIsLoading(false);
    }
  };

  if (isAuthorized) {
    return (
      <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span>Đã xác thực admin bằng phiên bảo mật (HttpOnly).</span>
          <button
            type="button"
            onClick={logout}
            disabled={isLoading}
            className="rounded-md border border-emerald-300 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 disabled:opacity-50"
          >
            Đăng xuất
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-red-200 bg-red-50 p-4">
      <div className="text-sm font-semibold text-red-900">
        Khu vực nội bộ - yêu cầu xác thực admin
      </div>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <input
          type="password"
          value={adminKey}
          onChange={(event) => setAdminKey(event.target.value)}
          placeholder="Nhập CHAT_STATS_ADMIN_KEY"
          className="h-10 flex-1 rounded-md border border-red-200 bg-white px-3 text-sm text-slate-700"
        />
        <button
          type="button"
          onClick={login}
          disabled={isLoading || adminKey.trim().length === 0}
          className="h-10 rounded-md bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
        >
          Đăng nhập
        </button>
      </div>
      {error ? <div className="mt-2 text-xs text-red-700">{error}</div> : null}
    </div>
  );
}
