"use client";

import { useState } from "react";
import { SITE } from "@/lib/site";

export default function Form401() {
  const [error, setError] = useState(false);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(true);
    // Thực tế: gửi tới API xác thực (/.wf_auth hoặc API của bạn)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <p className="text-sm text-gray-600">{SITE.error401.subtitle}</p>
      <label className="block">
        <span className="sr-only">Mật khẩu</span>
        <input
          type="password"
          name="pass"
          placeholder={SITE.error401.passwordPlaceholder}
          className="w-full min-w-0 px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-orcax-blue focus:border-transparent text-base"
          autoFocus
        />
      </label>
      {error && (
        <p className="text-sm text-red-600">{SITE.error401.wrongPassword}</p>
      )}
      <button
        type="submit"
        className="w-full min-w-0 px-4 py-3 bg-orcax-blue text-white rounded-lg font-medium hover:bg-blue-600 transition text-base touch-manipulation"
      >
        {SITE.error401.submit}
      </button>
    </form>
  );
}
