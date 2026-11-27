import type { Metadata } from "next";
import Link from "next/link";
import AdminSidebar from "@/components/AdminSidebar";
import { ensureAdminSessionOrRedirect } from "@/lib/adminPageAuth";
import { fetchAEyeSessionsFromGoogleSheets } from "@/lib/webhook";

export const metadata: Metadata = {
  title: "Admin - A-Eye Session Detail",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ sessionId: string }> };

function safeJsonParse(input: unknown) {
  if (typeof input !== "string") return null;
  try {
    return JSON.parse(input);
  } catch (e) {
    return null;
  }
}

export default async function AdminAEyeSessionDetailPage({ params }: Props) {
  ensureAdminSessionOrRedirect();
  const { sessionId } = await params;

  const { sessions, error: fetchError } = await fetchAEyeSessionsFromGoogleSheets({
    sessionId,
    limit: 20,
  });
  const item = sessions.length > 0 ? sessions[0] : null;

  const summaryObj = safeJsonParse(item?.summary);
  const metricsObj = safeJsonParse(item?.metrics_json || item?.metricsjson);
  const metadataObj = safeJsonParse(item?.metadata);
  const rawObj = safeJsonParse(item?.raw);

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="grid min-h-screen grid-cols-1 lg:grid-cols-[280px_1fr]">
        <AdminSidebar active="a-eye-sessions" />

        <main className="px-4 py-6 lg:px-8 lg:py-8">
          <div className="mb-4 rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                  A‑Eye Session Detail
                </p>
                <p className="mt-1 text-xl font-black text-slate-900 font-mono">
                  {sessionId}
                </p>
              </div>
              <Link
                href="/admin/a-eye-sessions"
                className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Quay lại danh sách
              </Link>
            </div>
          </div>

          {fetchError && (
            <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              {fetchError}
            </div>
          )}

          {!item ? (
            <div className="rounded-xl border border-slate-200 bg-white p-6 text-slate-600">
              Không tìm thấy session.
            </div>
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              <section className="rounded-xl border border-slate-200 bg-white p-5">
                <p className="text-sm font-bold text-slate-900">Thông tin</p>
                <dl className="mt-3 grid grid-cols-1 gap-3 text-sm">
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-slate-500">Timestamp</dt>
                    <dd className="font-semibold text-slate-800">{String(item.timestamp || "")}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-slate-500">HospitalId</dt>
                    <dd className="font-semibold text-slate-800">{String(item.hospitalid || "")}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-slate-500">Patient</dt>
                    <dd className="font-semibold text-slate-800">
                      {String(item.patientname || "")}{" "}
                      <span className="text-slate-500 font-normal">
                        {String(item.patientid || "")}
                      </span>
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-slate-500">Status</dt>
                    <dd className="font-semibold text-blue-700">{String(item.status || "")}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-slate-500">Module</dt>
                    <dd className="font-semibold text-slate-800">{String(item.module || "")}</dd>
                  </div>
                </dl>
              </section>

              <section className="rounded-xl border border-slate-200 bg-white p-5">
                <p className="text-sm font-bold text-slate-900">Summary</p>
                <pre className="mt-3 overflow-auto rounded-lg bg-slate-50 p-3 text-xs text-slate-800">
                  {JSON.stringify(summaryObj || item.summary || null, null, 2)}
                </pre>
              </section>

              <section className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-2">
                <p className="text-sm font-bold text-slate-900">Metrics</p>
                <pre className="mt-3 overflow-auto rounded-lg bg-slate-50 p-3 text-xs text-slate-800">
                  {JSON.stringify(metricsObj || item.metrics_json || null, null, 2)}
                </pre>
              </section>

              <section className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-2">
                <p className="text-sm font-bold text-slate-900">Metadata / Raw</p>
                <div className="mt-3 grid gap-4 lg:grid-cols-2">
                  <pre className="overflow-auto rounded-lg bg-slate-50 p-3 text-xs text-slate-800">
                    {JSON.stringify(metadataObj || item.metadata || null, null, 2)}
                  </pre>
                  <pre className="overflow-auto rounded-lg bg-slate-50 p-3 text-xs text-slate-800">
                    {JSON.stringify(rawObj || item.raw || null, null, 2)}
                  </pre>
                </div>
              </section>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

