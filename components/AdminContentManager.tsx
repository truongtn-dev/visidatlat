"use client";

import { useMemo, useRef, useState } from "react";

type Post = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  tags: string[];
  publishedAt: string;
  updatedAt: string;
  readTime: string;
  author: string;
  heroImage: string;
  clinicalReviewer?: string;
  content: string;
  status: "draft" | "published";
};

type Props = {
  isAuthorized: boolean;
  initialPosts: Post[];
};

type FormState = {
  id?: string;
  title: string;
  excerpt: string;
  category: string;
  tagsCsv: string;
  publishedAt: string;
  author: string;
  clinicalReviewer: string;
  heroImage: string;
  status: "draft" | "published";
  content: string;
};

const emptyForm = (): FormState => ({
  title: "",
  excerpt: "",
  category: "Cẩm nang",
  tagsCsv: "",
  publishedAt: new Date().toISOString().slice(0, 10),
  author: "Nhóm VISI",
  clinicalReviewer: "",
  heroImage: "/images/banner-bg.jpg",
  status: "draft",
  content:
    "## Tiêu đề mục\n\nNhập nội dung bài viết tại đây.\n\n- Gạch đầu dòng 1\n- Gạch đầu dòng 2",
});

function toFormState(post: Post): FormState {
  return {
    id: post.id,
    title: post.title,
    excerpt: post.excerpt,
    category: post.category,
    tagsCsv: post.tags.join(", "),
    publishedAt: post.publishedAt,
    author: post.author,
    clinicalReviewer: post.clinicalReviewer || "",
    heroImage: post.heroImage,
    status: post.status,
    content: post.content || "",
  };
}

function slugifyPreview(input: string) {
  return input
    .replace(/[đĐ]/g, "d")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function estimateReadTimePreview(input: string) {
  const words = input
    .trim()
    .split(/\s+/)
    .map((part) => part.trim())
    .filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 220));
  return `${minutes} phút đọc`;
}

export default function AdminContentManager({
  isAuthorized,
  initialPosts,
}: Props) {
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [form, setForm] = useState<FormState>(() =>
    initialPosts[0] ? toFormState(initialPosts[0]) : emptyForm(),
  );
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [statusText, setStatusText] = useState("");
  const [errorText, setErrorText] = useState("");
  const contentRef = useRef<HTMLTextAreaElement | null>(null);

  const selectedPostId = form.id || "";

  const orderedPosts = useMemo(() => {
    return [...posts].sort((a, b) =>
      b.publishedAt.localeCompare(a.publishedAt),
    );
  }, [posts]);

  const categoryOptions = useMemo(() => {
    const pool = new Set<string>([
      "Cấp cứu nhãn khoa",
      "Cẩm nang",
      "Sức khỏe mắt",
      "Hiểu đúng về mắt",
      "Kính & phụ kiện",
    ]);

    for (const post of posts) {
      if (post.category?.trim()) pool.add(post.category.trim());
    }

    return Array.from(pool).sort((a, b) => a.localeCompare(b, "vi"));
  }, [posts]);

  const slugPreview = useMemo(() => slugifyPreview(form.title), [form.title]);
  const readTimePreview = useMemo(
    () =>
      estimateReadTimePreview(`${form.title} ${form.excerpt} ${form.content}`),
    [form.title, form.excerpt, form.content],
  );

  function resetMessages() {
    setStatusText("");
    setErrorText("");
  }

  function pickPost(post: Post) {
    resetMessages();
    setForm(toFormState(post));
  }

  function createDraft() {
    resetMessages();
    setForm(emptyForm());
  }

  function setContent(next: string) {
    setForm((prev) => ({ ...prev, content: next }));
  }

  function applyWrap(surround: string) {
    const el = contentRef.current;
    if (!el) return;

    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = form.content.slice(start, end) || "text";
    const next =
      form.content.slice(0, start) +
      `${surround}${selected}${surround}` +
      form.content.slice(end);

    setContent(next);
    requestAnimationFrame(() => {
      el.focus();
      const cursor =
        start + surround.length + selected.length + surround.length;
      el.setSelectionRange(cursor, cursor);
    });
  }

  function applyLinePrefix(prefix: string) {
    const el = contentRef.current;
    if (!el) return;

    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = form.content.slice(start, end);
    const target = selected || "Nội dung";
    const lines = target.split("\n").map((line) => `${prefix}${line}`);
    const nextBlock = lines.join("\n");
    const next =
      form.content.slice(0, start) + nextBlock + form.content.slice(end);

    setContent(next);
    requestAnimationFrame(() => {
      el.focus();
      const cursor = start + nextBlock.length;
      el.setSelectionRange(cursor, cursor);
    });
  }

  function insertLinkTemplate() {
    const el = contentRef.current;
    if (!el) return;

    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = form.content.slice(start, end) || "tiêu đề link";
    const template = `[${selected}](https://example.com)`;
    const next =
      form.content.slice(0, start) + template + form.content.slice(end);

    setContent(next);
    requestAnimationFrame(() => {
      el.focus();
      const cursor = start + template.length;
      el.setSelectionRange(cursor, cursor);
    });
  }

  function insertImageMarkdown(url: string) {
    const el = contentRef.current;
    const snippet = `\n\n![Mô tả ảnh](${url})\n`;

    if (!el) {
      setContent(`${form.content}${snippet}`);
      return;
    }

    const start = el.selectionStart;
    const end = el.selectionEnd;
    const next =
      form.content.slice(0, start) + snippet + form.content.slice(end);
    setContent(next);

    requestAnimationFrame(() => {
      el.focus();
      const cursor = start + snippet.length;
      el.setSelectionRange(cursor, cursor);
    });
  }

  async function refreshPosts() {
    const response = await fetch("/api/admin/posts", {
      credentials: "include",
    });
    const data = (await response.json()) as {
      ok: boolean;
      data?: Post[];
      error?: string;
    };
    if (!response.ok || !data.ok || !data.data) {
      throw new Error(data.error || "Không tải được danh sách bài viết.");
    }
    setPosts(data.data);
    return data.data;
  }

  async function savePost() {
    if (!isAuthorized) return;

    resetMessages();
    setIsSaving(true);

    try {
      if (!form.title.trim()) {
        throw new Error("Vui lòng nhập tiêu đề bài viết.");
      }

      const payload = {
        title: form.title.trim(),
        excerpt: form.excerpt.trim(),
        category: form.category.trim(),
        tags: form.tagsCsv
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        publishedAt: form.publishedAt,
        author: form.author.trim(),
        clinicalReviewer: form.clinicalReviewer.trim() || undefined,
        heroImage: form.heroImage.trim(),
        status: form.status,
        content: form.content,
      };

      const isEditing = Boolean(form.id);
      const url = isEditing
        ? `/api/admin/posts/${form.id}`
        : "/api/admin/posts";
      const method = isEditing ? "PATCH" : "POST";

      const response = await fetch(url, {
        method,
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await response.json()) as {
        ok: boolean;
        data?: Post;
        error?: string;
      };
      if (!response.ok || !data.ok || !data.data) {
        throw new Error(data.error || "Lưu bài thất bại.");
      }

      const latest = await refreshPosts();
      const saved = latest.find((item) => item.id === data.data?.id);
      if (saved) setForm(toFormState(saved));
      setStatusText(
        isEditing ? "Đã cập nhật bài viết." : "Đã tạo bài viết mới.",
      );
    } catch (error) {
      setErrorText(error instanceof Error ? error.message : "Có lỗi xảy ra.");
    } finally {
      setIsSaving(false);
    }
  }

  async function removePost() {
    if (!isAuthorized || !form.id) return;
    resetMessages();
    setIsSaving(true);

    try {
      const response = await fetch(`/api/admin/posts/${form.id}`, {
        method: "DELETE",
        credentials: "include",
      });
      const data = (await response.json()) as { ok: boolean; error?: string };
      if (!response.ok || !data.ok) {
        throw new Error(data.error || "Xóa bài thất bại.");
      }

      const latest = await refreshPosts();
      setForm(latest[0] ? toFormState(latest[0]) : emptyForm());
      setStatusText("Đã xóa bài viết.");
    } catch (error) {
      setErrorText(error instanceof Error ? error.message : "Có lỗi xảy ra.");
    } finally {
      setIsSaving(false);
    }
  }

  async function uploadImage() {
    if (!isAuthorized || !selectedFile) return;
    resetMessages();
    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      const response = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
        credentials: "include",
      });

      const data = (await response.json()) as {
        ok: boolean;
        error?: string;
        url?: string;
      };

      if (!response.ok || !data.ok || !data.url) {
        throw new Error(data.error || "Upload ảnh thất bại.");
      }

      setForm((prev) => ({ ...prev, heroImage: data.url || prev.heroImage }));
      if (data.url) {
        insertImageMarkdown(data.url);
      }
      setSelectedFile(null);
      setStatusText("Upload ảnh thành công và đã chèn vào nội dung bài viết.");
    } catch (error) {
      setErrorText(error instanceof Error ? error.message : "Có lỗi xảy ra.");
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[320px_1fr]">
      <aside className="rounded-xl border border-slate-200 bg-white p-3">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wide text-slate-700">
            Bài viết
          </h2>
          <button
            type="button"
            onClick={createDraft}
            className="rounded-md border border-blue-200 bg-blue-50 px-2 py-1 text-xs font-semibold text-blue-700"
            disabled={!isAuthorized}
          >
            + Mới
          </button>
        </div>

        <div className="max-h-[640px] space-y-2 overflow-y-auto pr-1">
          {orderedPosts.map((post) => (
            <button
              key={post.id}
              type="button"
              onClick={() => pickPost(post)}
              className={`w-full rounded-lg border p-2 text-left transition ${selectedPostId === post.id ? "border-blue-500 bg-blue-50" : "border-slate-200 bg-white hover:border-blue-200"}`}
            >
              <div className="line-clamp-2 text-sm font-semibold text-slate-800">
                {post.title}
              </div>
              <div className="mt-1 text-xs text-slate-500">
                {post.category} · {post.publishedAt}
              </div>
              <div className="mt-1 text-xs font-medium text-blue-700">
                {post.status === "published" ? "Published" : "Draft"}
              </div>
            </button>
          ))}
        </div>
      </aside>

      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <h2 className="text-lg font-bold text-slate-900">Biên tập bài viết</h2>
        <p className="mt-1 text-xs text-slate-500">
          Dữ liệu lưu vào <code>data/posts.json</code>
        </p>

        <div className="mt-3 grid gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600 sm:grid-cols-2">
          <div>
            <span className="font-semibold text-slate-700">Slug tự động:</span>{" "}
            {slugPreview || "(chờ tiêu đề)"}
          </div>
          <div>
            <span className="font-semibold text-slate-700">
              Thời gian đọc tự động:
            </span>{" "}
            {readTimePreview}
          </div>
        </div>

        {statusText ? (
          <div className="mt-3 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
            {statusText}
          </div>
        ) : null}

        {errorText ? (
          <div className="mt-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
            {errorText}
          </div>
        ) : null}

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="text-sm">
            <div className="mb-1 font-medium text-slate-700">Tiêu đề</div>
            <input
              value={form.title}
              onChange={(e) =>
                setForm((p) => ({ ...p, title: e.target.value }))
              }
              className="w-full rounded-md border border-slate-300 px-3 py-2"
              disabled={!isAuthorized}
            />
          </label>

          <div className="text-sm">
            <div className="mb-1 font-medium text-slate-700">
              Slug (tự động từ tiêu đề)
            </div>
            <div className="w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-slate-700">
              {slugPreview || "-"}
            </div>
          </div>

          <label className="text-sm sm:col-span-2">
            <div className="mb-1 font-medium text-slate-700">Mô tả ngắn</div>
            <textarea
              value={form.excerpt}
              onChange={(e) =>
                setForm((p) => ({ ...p, excerpt: e.target.value }))
              }
              rows={3}
              className="w-full rounded-md border border-slate-300 px-3 py-2"
              disabled={!isAuthorized}
            />
          </label>

          <label className="text-sm">
            <div className="mb-1 font-medium text-slate-700">Chuyên mục</div>
            <input
              value={form.category}
              onChange={(e) =>
                setForm((p) => ({ ...p, category: e.target.value }))
              }
              list="admin-category-options"
              className="w-full rounded-md border border-slate-300 px-3 py-2"
              disabled={!isAuthorized}
            />
            <datalist id="admin-category-options">
              {categoryOptions.map((category) => (
                <option key={category} value={category} />
              ))}
            </datalist>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {categoryOptions.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, category }))}
                  disabled={!isAuthorized}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${form.category === category ? "border-blue-500 bg-blue-50 text-blue-700" : "border-slate-200 bg-white text-slate-600 hover:border-blue-200"}`}
                >
                  {category}
                </button>
              ))}
            </div>
          </label>

          <label className="text-sm">
            <div className="mb-1 font-medium text-slate-700">
              Tags (phân cách dấu phẩy)
            </div>
            <input
              value={form.tagsCsv}
              onChange={(e) =>
                setForm((p) => ({ ...p, tagsCsv: e.target.value }))
              }
              className="w-full rounded-md border border-slate-300 px-3 py-2"
              disabled={!isAuthorized}
            />
          </label>

          <label className="text-sm">
            <div className="mb-1 font-medium text-slate-700">Ngày publish</div>
            <input
              type="date"
              value={form.publishedAt}
              onChange={(e) =>
                setForm((p) => ({ ...p, publishedAt: e.target.value }))
              }
              className="w-full rounded-md border border-slate-300 px-3 py-2"
              disabled={!isAuthorized}
            />
          </label>

          <div className="text-sm">
            <div className="mb-1 font-medium text-slate-700">
              Thời gian đọc (tự động)
            </div>
            <div className="w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-slate-700">
              {readTimePreview}
            </div>
          </div>

          <label className="text-sm">
            <div className="mb-1 font-medium text-slate-700">Tác giả</div>
            <input
              value={form.author}
              onChange={(e) =>
                setForm((p) => ({ ...p, author: e.target.value }))
              }
              className="w-full rounded-md border border-slate-300 px-3 py-2"
              disabled={!isAuthorized}
            />
          </label>

          <label className="text-sm">
            <div className="mb-1 font-medium text-slate-700">
              Hiệu đính chuyên môn
            </div>
            <input
              value={form.clinicalReviewer}
              onChange={(e) =>
                setForm((p) => ({ ...p, clinicalReviewer: e.target.value }))
              }
              className="w-full rounded-md border border-slate-300 px-3 py-2"
              disabled={!isAuthorized}
            />
          </label>

          <label className="text-sm sm:col-span-2">
            <div className="mb-1 font-medium text-slate-700">
              Hero image URL
            </div>
            <input
              value={form.heroImage}
              onChange={(e) =>
                setForm((p) => ({ ...p, heroImage: e.target.value }))
              }
              className="w-full rounded-md border border-slate-300 px-3 py-2"
              disabled={!isAuthorized}
            />
          </label>

          <div className="text-sm sm:col-span-2">
            <div className="mb-1 font-medium text-slate-700">Upload ảnh</div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                disabled={!isAuthorized}
                className="max-w-full"
              />
              <button
                type="button"
                onClick={uploadImage}
                disabled={!isAuthorized || isUploading || !selectedFile}
                className="rounded-md bg-slate-900 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
              >
                {isUploading ? "Đang upload..." : "Upload"}
              </button>
            </div>
          </div>

          <label className="text-sm sm:col-span-2">
            <div className="mb-2 font-medium text-slate-700">
              Nội dung bài viết
            </div>
            <div className="mb-2 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => applyLinePrefix("## ")}
                disabled={!isAuthorized}
                className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                H2
              </button>
              <button
                type="button"
                onClick={() => applyLinePrefix("### ")}
                disabled={!isAuthorized}
                className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                H3
              </button>
              <button
                type="button"
                onClick={() => applyWrap("**")}
                disabled={!isAuthorized}
                className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Đậm
              </button>
              <button
                type="button"
                onClick={() => applyWrap("*")}
                disabled={!isAuthorized}
                className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Nghiêng
              </button>
              <button
                type="button"
                onClick={() => applyLinePrefix("- ")}
                disabled={!isAuthorized}
                className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Bullet list
              </button>
              <button
                type="button"
                onClick={() => applyLinePrefix("> ")}
                disabled={!isAuthorized}
                className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Quote
              </button>
              <button
                type="button"
                onClick={insertLinkTemplate}
                disabled={!isAuthorized}
                className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Link
              </button>
              <button
                type="button"
                onClick={() => {
                  if (form.heroImage.trim())
                    insertImageMarkdown(form.heroImage.trim());
                }}
                disabled={!isAuthorized || !form.heroImage.trim()}
                className="rounded-md border border-blue-200 bg-blue-50 px-2 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-100"
              >
                Chèn ảnh hero
              </button>
            </div>
            <textarea
              ref={contentRef}
              value={form.content}
              onChange={(e) => setContent(e.target.value)}
              rows={16}
              className="w-full rounded-md border border-slate-300 px-3 py-2 font-mono text-xs leading-6"
              disabled={!isAuthorized}
            />
            <p className="mt-2 text-xs text-slate-500">
              Hỗ trợ Markdown cơ bản: tiêu đề (<code>##</code>, <code>###</code>
              ), đậm, nghiêng, danh sách, quote, link và ảnh với cú pháp
              <code> ![mô tả](url)</code>. Để tạo FAQ SEO tự động, dùng mẫu:{" "}
              <code>Q: Câu hỏi</code> và
              <code> A: Câu trả lời</code> (hoặc <code>Hỏi:</code>/
              <code>Đáp:</code>).
            </p>
          </label>

          <label className="text-sm">
            <div className="mb-1 font-medium text-slate-700">Trạng thái</div>
            <select
              value={form.status}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  status: e.target.value === "draft" ? "draft" : "published",
                }))
              }
              className="w-full rounded-md border border-slate-300 px-3 py-2"
              disabled={!isAuthorized}
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </label>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={savePost}
            disabled={!isAuthorized || isSaving}
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
          >
            {isSaving ? "Đang lưu..." : form.id ? "Cập nhật" : "Tạo bài"}
          </button>

          <button
            type="button"
            onClick={removePost}
            disabled={!isAuthorized || isSaving || !form.id}
            className="rounded-md border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 disabled:opacity-50"
          >
            Xóa bài
          </button>
        </div>
      </section>
    </div>
  );
}
