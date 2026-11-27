import type { Metadata } from "next";
import Link from "next/link";
import AdminSidebar from "@/components/AdminSidebar";
import { ensureAdminSessionOrRedirect } from "@/lib/adminPageAuth";
import { fetchAEyeSessionsFromGoogleSheets } from "@/lib/webhook";

export const metadata: Metadata = {
  title: "Admin - A-Eye Sessions",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

type Props = {
  searchParams?: {
    hospitalId?: string;
    patientId?: string;
    sessionId?: string;
    q?: string;
  };
};

function toDisplayTime(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("vi-VN", { dateStyle: "short", timeStyle: "short" }).format(date);
}

function maskPhone(raw: unknown) {
  const digits = String(raw || "").replace(/[^\d]/g, "");
  if (!digits) return "-";
  if (digits.length <= 3) return `***${digits}`;
  return `${"*".repeat(Math.max(3, digits.length - 3))}${digits.slice(-3)}`;
}

export default async function AdminAEyeSessionsPage({ searchParams }: Props) {
  ensureAdminSessionOrRedirect();

  const hospitalId = String(searchParams?.hospitalId || "").trim();
  const patientId = String(searchParams?.patientId || "").trim();
  const sessionId = String(searchParams?.sessionId || "").trim();
  const q = String(searchParams?.q || "").trim().toLowerCase();

  const { sessions, error: fetchError } = await fetchAEyeSessionsFromGoogleSheets({
    hospitalId: hospitalId || undefined,
    patientId: patientId || undefined,
    sessionId: sessionId || undefined,
    limit: 300,
  });
  const filtered = q
    ? sessions.filter((s: any) => {
        const haystack = [
          s?.patientname,
          s?.patientid,
          s?.sessionid,
          s?.hospitalid,
          s?.status,
          s?.phone,
        ]
          .map((x) => String(x || "").toLowerCase())
          .join(" ");
        return haystack.includes(q);
      })
    : sessions;

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="grid min-h-screen grid-cols-1 lg:grid-cols-[280px_1fr]">
        <AdminSidebar active="a-eye-sessions" />

        <main className="px-4 py-6 lg:px-8 lg:py-8">
          <div className="mb-4 rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xl font-bold text-slate-900">A‑Eye Sessions</p>
            <p className="mt-1 text-sm text-slate-600">
              Danh sách phiên tầm soát lưu từ A‑Eye (Google Sheet).
            </p>
            <form className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <input
                name="hospitalId"
                defaultValue={hospitalId}
                placeholder="Lọc BV"
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800"
              />
              <input
                name="patientId"
                defaultValue={patientId}
                placeholder="Lọc mã BN"
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800"
              />
              <input
                name="sessionId"
                defaultValue={sessionId}
                placeholder="Lọc session"
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800"
              />
              <input
                name="q"
                defaultValue={q}
                placeholder="Tìm nhanh tên/SĐT/trạng thái..."
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Lọc
                </button>
                <Link
                  href="/admin/a-eye-sessions"
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Reset
                </Link>
              </div>
            </form>
          </div>

          {fetchError && (
            <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              <p className="font-semibold">Không đọc được danh sách từ Web App</p>
              <p className="mt-1 text-amber-800/90">{fetchError}</p>
              <p className="mt-2 text-xs text-amber-800/80">
                Kiểm tra Google Apps Script: nhánh <code className="rounded bg-amber-100/80 px-1">doGet</code> có{" "}
                <code className="rounded bg-amber-100/80 px-1">action=getSessions</code>, và trong{" "}
                <code className="rounded bg-amber-100/80 px-1">.env</code> đặt{" "}
                <code className="rounded bg-amber-100/80 px-1">GOOGLE_SHEETS_WEBHOOK_URL</code> trùng URL triển khai
                đang ghi vào Sheet đó.
              </p>
            </div>
          )}

          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                      Thời gian
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                      BV
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                      BN
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                      SĐT
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                      Session
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                      Trạng thái
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                      Tóm tắt
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-10 text-center text-sm text-slate-500">
                        Chưa có session nào.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((s: any, idx: number) => (
                      <tr key={`${s.sessionid || "session"}-${idx}`}>
                        <td className="px-4 py-3 text-sm text-slate-700">
                          {toDisplayTime(String(s.timestamp || s.date || ""))}
                        </td>
                        <td className="px-4 py-3 text-sm font-semibold text-slate-800">
                          {s.hospitalid || "-"}
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-700">
                          <div className="font-semibold text-slate-800">
                            {s.patientname || "-"}
                          </div>
                          <div className="text-xs text-slate-500">{s.patientid || ""}</div>
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-700">{maskPhone(s.phone)}</td>
                        <td className="px-4 py-3 text-sm font-mono text-slate-700">
                          {s.sessionid ? (
                            <Link
                              href={`/admin/a-eye-sessions/${encodeURIComponent(String(s.sessionid))}`}
                              className="font-semibold text-blue-700 hover:text-blue-900"
                            >
                              {String(s.sessionid)}
                            </Link>
                          ) : (
                            "-"
                          )}
                        </td>
                        <td className="px-4 py-3 text-sm font-semibold text-blue-700">
                          {s.status || "-"}
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-700">
                          {String(s.summary || "").slice(0, 120) || "-"}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}

