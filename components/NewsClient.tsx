"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { Calendar, Clock3, Sparkles, ChevronRight, Share2, Eye } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Post } from "@/lib/postsStore";

const PAGE_SIZE = 9;

function formatDate(dateText: string) {
  const date = new Date(dateText);
  return date.toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

// Generate a pseudo-random view count based on slug length and date
function getPseudoViews(slug: string) {
  const hash = slug.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return (hash % 500) + 120;
}

interface NewsClientProps {
  allArticles: Post[];
  categories: string[];
}

export default function NewsClient({ allArticles, categories }: NewsClientProps) {
  const searchParams = useSearchParams();
  const pageParam = searchParams.get("page") || "1";
  const categoryParam = searchParams.get("category") || "all";

  const selectedCategory = categoryParam === "all" ? "all" : categoryParam;
  const filteredArticles = selectedCategory === "all"
    ? allArticles
    : allArticles.filter((article) => article.category === selectedCategory);

  const totalPages = Math.ceil(filteredArticles.length / PAGE_SIZE);
  const currentPage = Math.min(Math.max(parseInt(pageParam), 1), totalPages || 1);
  const start = (currentPage - 1) * PAGE_SIZE;
  const pageArticles = filteredArticles.slice(start, start + PAGE_SIZE);

  const handleShare = (article: Post) => {
    if (navigator.share) {
      navigator.share({
        title: article.title,
        text: article.excerpt,
        url: window.location.origin + "/tin-tuc/" + article.slug,
      }).catch(console.error);
    } else {
      // Fallback: Copy to clipboard
      navigator.clipboard.writeText(window.location.origin + "/tin-tuc/" + article.slug);
      alert("Đã sao chép liên kết vào bộ nhớ tạm!");
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 pt-16 sm:pt-20 lg:pt-20">
      {/* Header Section */}
      <section className="relative overflow-hidden border-b border-blue-100 bg-[radial-gradient(circle_at_10%_15%,#dbeafe_0%,transparent_34%),radial-gradient(circle_at_92%_84%,#bae6fd_0%,transparent_36%),linear-gradient(130deg,#f7fbff_0%,#edf4ff_45%,#e7f0ff_100%)] py-12 sm:py-16 lg:py-20">
        <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-8 lg:grid-cols-[1.1fr_0.9fr]">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
            >
              <p className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white/80 px-4 py-1 text-[10px] font-black uppercase tracking-[0.14em] text-blue-700">
                <Sparkles className="h-3.5 w-3.5" /> Thư viện y khoa
              </p>
              <h1 className="mt-4 text-xl font-black leading-tight text-slate-900 sm:text-3xl uppercase tracking-tighter">
                Thư viện nhãn khoa: cẩm nang & <span className="text-blue-600">case cấp cứu chuẩn thực hành</span>
              </h1>
              <p className="mt-6 max-w-2xl text-sm leading-relaxed text-slate-600 font-medium">
                Nội dung được biên soạn theo hướng dẫn thực hành chuyên sâu. Nhận diện dấu hiệu nguy cơ, xử trí ban đầu an toàn và định hướng khám đúng chuyên khoa.
              </p>
            </motion.div>

            <motion.aside
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1 }}
              className="rounded-3xl border border-blue-200/80 bg-white/90 p-6 shadow-xl shadow-blue-900/5 sm:p-8"
            >
              <p className="text-[10px] font-black uppercase tracking-[0.14em] text-blue-700 mb-4">Tổng quan tin tức</p>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: "Bài viết", val: allArticles.length, color: "blue" },
                  { label: "Chuyên mục", val: categories.length, color: "cyan" },
                  { label: "Trang", val: `${currentPage}/${totalPages || 1}`, color: "indigo" }
                ].map((stat, i) => (
                  <div key={i} className={`rounded-xl border border-${stat.color}-100 bg-${stat.color}-50/50 p-4 text-center`}>
                    <p className={`text-xl font-black text-${stat.color}-700`}>{stat.val}</p>
                    <p className="text-[9px] font-bold text-slate-500 uppercase tracking-wide">{stat.label}</p>
                  </div>
                ))}
              </div>
            </motion.aside>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-3 sm:justify-start">
            <Link
              href="/tin-tuc?page=1&category=all"
              className={`rounded-full border px-6 py-2.5 text-[10px] font-black uppercase tracking-widest transition-all ${selectedCategory === "all"
                  ? "border-blue-600 bg-blue-600 text-white shadow-lg shadow-blue-200"
                  : "border-blue-100 bg-white text-blue-700 hover:bg-blue-50"
                }`}
            >
              Tất cả chuyên mục
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat}
                href={`/tin-tuc?page=1&category=${encodeURIComponent(cat)}`}
                className={`rounded-full border px-6 py-2.5 text-[10px] font-black uppercase tracking-widest transition-all ${selectedCategory === cat
                    ? "border-blue-600 bg-blue-600 text-white shadow-lg shadow-blue-200"
                    : "border-blue-100 bg-white text-blue-700 hover:bg-blue-50"
                  }`}
              >
                {cat}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Main Grid Section */}
      <section className="py-12 sm:py-16 lg:py-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {pageArticles.map((article, idx) => (
              <motion.article
                key={article.slug}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: (idx % 3) * 0.1 }}
                className="group flex flex-col h-full overflow-hidden rounded-[2.5rem] border border-blue-50 bg-white shadow-sm transition-all duration-500 hover:-translate-y-2 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-900/5"
              >
                <Link href={`/tin-tuc/${article.slug}`} className="relative aspect-[16/10] overflow-hidden">
                  <Image
                    src={article.heroImage || "/images/banner-bg.jpg"}
                    alt={article.title}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <div className="absolute left-6 top-6 rounded-xl border border-white/40 bg-white/80 backdrop-blur-md px-3 py-1.5 text-[9px] font-black uppercase tracking-widest text-blue-700">
                    {article.category}
                  </div>

                  {/* Share button floating on image for neatness */}
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      handleShare(article);
                    }}
                    className="absolute right-4 top-4 w-10 h-10 rounded-xl bg-white/90 backdrop-blur-md border border-white/50 flex items-center justify-center text-slate-600 hover:text-blue-600 hover:bg-white transition-all shadow-sm opacity-0 group-hover:opacity-100"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                </Link>

                <div className="flex flex-col flex-1 p-8">
                  <div className="flex flex-wrap items-center justify-between gap-3 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-5">
                    <div className="flex items-center gap-4">
                      <span className="flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5" /> {formatDate(article.publishedAt)}</span>
                      <span className="flex items-center gap-1.5"><Clock3 className="h-3.5 w-3.5" /> {article.readTime}</span>
                    </div>
                  </div>

                  <h2 className="text-[11px] font-bold leading-snug text-slate-900 group-hover:text-blue-600 transition-colors tracking-tight mb-3">
                    {article.title}
                  </h2>
                  <p className="text-[11px] font-medium leading-relaxed text-slate-500 mb-8 italic italic">
                    {article.excerpt}
                  </p>

                  <div className="mt-auto flex items-center justify-between pt-6 border-t border-slate-50">
                    <Link
                      href={`/tin-tuc/${article.slug}`}
                      className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-900 group-hover:text-blue-600 transition-colors"
                    >
                      Đọc chi tiết
                      <ChevronRight className="w-4 h-4" />
                    </Link>

                    <button
                      onClick={() => handleShare(article)}
                      className="md:hidden p-2 rounded-lg bg-slate-50 text-slate-400 hover:text-blue-600"
                    >
                      <Share2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-16 flex items-center justify-center gap-3">
              <Link
                href={`/tin-tuc?page=${currentPage - 1}&category=${selectedCategory}`}
                className={`flex h-12 w-20 items-center justify-center rounded-2xl border bg-white text-xs font-black uppercase tracking-widest transition-all ${currentPage === 1 ? "pointer-events-none opacity-40" : "hover:border-blue-600 hover:text-blue-600 hover:shadow-md"
                  }`}
              >
                Trước
              </Link>
              <div className="flex items-center gap-2">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <Link
                    key={p}
                    href={`/tin-tuc?page=${p}&category=${selectedCategory}`}
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl text-xs font-black transition-all ${p === currentPage
                        ? "bg-blue-600 text-white shadow-lg shadow-blue-200"
                        : "border border-blue-100 bg-white text-slate-600 hover:border-blue-600 hover:text-blue-600"
                      }`}
                  >
                    {p}
                  </Link>
                ))}
              </div>
              <Link
                href={`/tin-tuc?page=${currentPage + 1}&category=${selectedCategory}`}
                className={`flex h-12 w-20 items-center justify-center rounded-2xl border bg-white text-xs font-black uppercase tracking-widest transition-all ${currentPage === totalPages ? "pointer-events-none opacity-40" : "hover:border-blue-600 hover:text-blue-600 hover:shadow-md"
                  }`}
              >
                Sau
              </Link>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
