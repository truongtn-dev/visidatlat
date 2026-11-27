import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { SITE } from "../../../lib/site";
import { getTopVisiQuestionStats } from "../../../lib/visiChatStats";
import {
  ADMIN_COOKIE_NAME,
  getConfiguredAdminKeys,
  verifyAdminSessionToken,
} from "../../../lib/chatStatsAuth";
import ChatStatsAccessPanel from "../../../components/ChatStatsAccessPanel";

export const metadata: Metadata = {
  title: "Chat Stats Nội Bộ",
  description: "Theo dõi top câu hỏi chatbot VISI để tối ưu tri thức local.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
      "max-snippet": 0,
      "max-image-preview": "none",
      "max-video-preview": 0,
    },
  },
  alternates: {
    canonical: "/utility-pages/chat-stats",
  },
  openGraph: {
    title: "Chat Stats Nội Bộ | OrcaX",
    description: "Trang nội bộ theo dõi các câu hỏi chatbot VISI phổ biến.",
    url: `${SITE.url}/utility-pages/chat-stats`,
    siteName: SITE.name,
    type: "website",
    locale: "vi_VN",
    images: [
      {
        url: SITE.ogImage,
        width: 1200,
        height: 630,
        alt: "Chat stats nội bộ",
      },
    ],
  },
};

export const dynamic = "force-dynamic";

type ChatStatsPageProps = {
  searchParams?: {
    limit?: string;
  };
};

function toDisplayTime(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(date);
}

export default function ChatStatsPage({ searchParams }: ChatStatsPageProps) {
  const configuredAdminKeys = getConfiguredAdminKeys();
  const sessionToken = cookies().get(ADMIN_COOKIE_NAME)?.value || "";
  const isAuthorized =
    configuredAdminKeys.length > 0 && verifyAdminSessionToken(sessionToken);

  const limitParam = Number(searchParams?.limit || "20");
  const limit = Number.isFinite(limitParam)
    ? Math.max(5, Math.min(100, Math.floor(limitParam)))
    : 20;

  const items = isAuthorized ? getTopVisiQuestionStats(limit) : [];

  return (
    <div className="pt-16 lg:pt-20">
      <section className="py-10 lg:py-14">
        <div className="container mx-auto max-w-6xl px-4 lg:px-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-3xl font-bold text-orcax-dark">
                Chat Stats Nội Bộ
              </h1>
              <p className="mt-2 text-sm text-slate-600">
                Theo dõi câu hỏi phổ biến để cập nhật tri thức tại
                <code className="ml-1 rounded bg-slate-100 px-1 py-0.5 text-xs text-slate-700">
                  data/visi-chat-knowledge.json
                </code>
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href="/admin/chat-stats"
                className="inline-flex h-9 items-center rounded-md border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Mở Admin CMS
              </Link>

              <form className="flex items-center gap-2" method="GET">
                <label htmlFor="limit" className="text-sm text-slate-600">
                  Top
                </label>
                <select
                  id="limit"
                  name="limit"
                  defaultValue={String(limit)}
                  className="h-9 rounded-md border border-slate-300 bg-white px-2 text-sm text-slate-700"
                >
                  <option value="10">10</option>
                  <option value="20">20</option>
                  <option value="50">50</option>
                  <option value="100">100</option>
                </select>
                <button
                  type="submit"
                  className="h-9 rounded-md border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Áp dụng
                </button>
              </form>

              <Link
                href={`/utility-pages/chat-stats?limit=${limit}`}
                className="inline-flex h-9 items-center rounded-md bg-blue-600 px-3 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Refresh
              </Link>
            </div>
          </div>

          <div className="mb-4">
            <ChatStatsAccessPanel isAuthorized={isAuthorized} />
          </div>

          <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
            Lưu ý: Thống kê hiện lưu trong bộ nhớ runtime của server. Khi
            restart server hoặc redeploy, dữ liệu sẽ được làm mới.
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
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
                      Chủ đề match
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                      Lần cuối
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {items.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-4 py-10 text-center text-sm text-slate-500"
                      >
                        Chưa có dữ liệu. Hãy chat thử với bot để phát sinh thống
                        kê.
                      </td>
                    </tr>
                  ) : (
                    items.map((item, index) => {
                      const sourceText = Object.entries(item.sources)
                        .map(([name, count]) => `${name} (${count})`)
                        .join(", ");

                      const matchedText = Object.entries(item.matchedCardIds)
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
                            {matchedText || "-"}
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
          </div>
        </div>
      </section>
    </div>
  );
}
