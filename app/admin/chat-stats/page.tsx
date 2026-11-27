import type { Metadata } from "next";
import AdminSidebar from "@/components/AdminSidebar";
import { getTopVisiQuestionStats } from "@/lib/visiChatStats";
import { ensureAdminSessionOrRedirect } from "@/lib/adminPageAuth";

export const metadata: Metadata = {
  title: "Admin - Chat Stats",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

function toDisplayTime(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(date);
}

export default function AdminChatStatsPage() {
  ensureAdminSessionOrRedirect();
  const stats = getTopVisiQuestionStats(100);

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="grid min-h-screen grid-cols-1 lg:grid-cols-[280px_1fr]">
        <AdminSidebar active="chat-stats" />

        <main className="px-4 py-6 lg:px-8 lg:py-8">
          <div className="mb-4 rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xl font-bold text-slate-900">
              Chat Stats Nội Bộ
            </p>
            <p className="mt-1 text-sm text-slate-600">
              Theo dõi câu hỏi phổ biến để tối ưu knowledge base chatbot.
            </p>
          </div>

          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                      #
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                      Câu hỏi chuẩn hóa
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                      Lượt hỏi
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                      Nguồn trả lời
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                      Lần cuối
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {stats.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-4 py-10 text-center text-sm text-slate-500"
                      >
                        Chưa có dữ liệu chat stats.
                      </td>
                    </tr>
                  ) : (
                    stats.map((item, index) => {
                      const sourceText = Object.entries(item.sources)
                        .map(([name, count]) => `${name} (${count})`)
                        .join(", ");

                      return (
                        <tr key={item.normalizedQuestion}>
                          <td className="px-4 py-3 text-sm text-slate-500">
                            {index + 1}
                          </td>
                          <td className="px-4 py-3 text-sm font-medium text-slate-800">
                            {item.normalizedQuestion}
                          </td>
                          <td className="px-4 py-3 text-sm font-semibold text-blue-700">
                            {item.count}
                          </td>
                          <td className="px-4 py-3 text-sm text-slate-700">
                            {sourceText || "-"}
                          </td>
                          <td className="px-4 py-3 text-sm text-slate-700">
                            {toDisplayTime(item.lastAskedAt)}
                          </td>
                        </tr>
                      );
                    })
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
