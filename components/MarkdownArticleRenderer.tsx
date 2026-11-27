import Image from "next/image";
import type { ReactNode } from "react";

type Props = {
  content: string;
};

function renderInline(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const pattern = /(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^\)]+\)|`[^`]+`)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null = pattern.exec(text);

  while (match) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    if (token.startsWith("**") && token.endsWith("**")) {
      nodes.push(
        <strong
          key={`${match.index}-strong`}
          className="font-bold text-slate-900"
        >
          {token.slice(2, -2)}
        </strong>,
      );
    } else if (token.startsWith("*") && token.endsWith("*")) {
      nodes.push(
        <em key={`${match.index}-em`} className="italic">
          {token.slice(1, -1)}
        </em>,
      );
    } else if (token.startsWith("`") && token.endsWith("`")) {
      nodes.push(
        <code
          key={`${match.index}-code`}
          className="rounded bg-slate-100 px-1.5 py-0.5 text-[0.9em] text-slate-800"
        >
          {token.slice(1, -1)}
        </code>,
      );
    } else if (token.startsWith("[")) {
      const m = token.match(/^\[([^\]]+)\]\(([^\)]+)\)$/);
      if (m) {
        const label = m[1];
        const href = m[2];
        nodes.push(
          <a
            key={`${match.index}-link`}
            href={href}
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-blue-700 underline decoration-blue-300 underline-offset-2 hover:text-blue-800"
          >
            {label}
          </a>,
        );
      } else {
        nodes.push(token);
      }
    } else {
      nodes.push(token);
    }

    lastIndex = match.index + token.length;
    match = pattern.exec(text);
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

export default function MarkdownArticleRenderer({ content }: Props) {
  const lines = content
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => line.trimEnd());

  const blocks: ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trim();
    if (!line) {
      i += 1;
      continue;
    }

    if (line.startsWith("![") && line.includes("](")) {
      const imageMatch = line.match(/^!\[([^\]]*)\]\(([^\)]+)\)$/);
      if (imageMatch) {
        const alt = imageMatch[1] || "Hình minh họa";
        const src = imageMatch[2];
        blocks.push(
          <figure
            key={`img-${i}`}
            className="mx-auto my-6 w-full max-w-3xl overflow-hidden rounded-2xl border border-slate-200"
          >
            <Image
              src={src}
              alt={alt}
              width={1200}
              height={700}
              className="h-auto w-full object-cover"
            />
            <figcaption className="border-t border-slate-200 bg-slate-50 px-4 py-2 text-sm text-slate-500">
              {alt}
            </figcaption>
          </figure>,
        );
        i += 1;
        continue;
      }
    }

    if (line.startsWith("### ")) {
      blocks.push(
        <h3
          key={`h3-${i}`}
          className="mt-6 text-xl font-extrabold text-slate-900"
        >
          {renderInline(line.slice(4).trim())}
        </h3>,
      );
      i += 1;
      continue;
    }

    if (line.startsWith("## ")) {
      blocks.push(
        <h2
          key={`h2-${i}`}
          className="mt-8 text-2xl font-extrabold text-slate-900"
        >
          {renderInline(line.slice(3).trim())}
        </h2>,
      );
      i += 1;
      continue;
    }

    if (line.startsWith("- ")) {
      const items: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("- ")) {
        items.push(lines[i].trim().slice(2).trim());
        i += 1;
      }
      blocks.push(
        <ul
          key={`ul-${i}`}
          className="my-4 list-disc space-y-2 pl-6 text-slate-700"
        >
          {items.map((item, idx) => (
            <li
              key={`li-${idx}`}
              className="text-sm leading-relaxed sm:text-base"
            >
              {renderInline(item)}
            </li>
          ))}
        </ul>,
      );
      continue;
    }

    if (/^\d+\.\s/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s/.test(lines[i].trim())) {
        items.push(
          lines[i]
            .trim()
            .replace(/^\d+\.\s/, "")
            .trim(),
        );
        i += 1;
      }
      blocks.push(
        <ol
          key={`ol-${i}`}
          className="my-4 list-decimal space-y-2 pl-6 text-slate-700"
        >
          {items.map((item, idx) => (
            <li
              key={`oli-${idx}`}
              className="text-sm leading-relaxed sm:text-base"
            >
              {renderInline(item)}
            </li>
          ))}
        </ol>,
      );
      continue;
    }

    if (line.startsWith(">")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        const raw = lines[i].trim();
        const text = raw.replace(/^>\s?/, "");
        quoteLines.push(text);
        i += 1;
      }

      const groups: string[] = [];
      let bucket: string[] = [];
      for (const ql of quoteLines) {
        if (!ql.trim()) {
          if (bucket.length > 0) {
            groups.push(bucket.join(" "));
            bucket = [];
          }
          continue;
        }
        bucket.push(ql.trim());
      }
      if (bucket.length > 0) {
        groups.push(bucket.join(" "));
      }

      blocks.push(
        <blockquote
          key={`quote-${i}`}
          className="my-5 border-l-4 border-blue-300 bg-blue-50 px-4 py-3 text-sm italic text-slate-700 sm:text-base"
        >
          {groups.map((group, idx) => (
            <p
              key={`q-${idx}`}
              className={idx === groups.length - 1 ? "" : "mb-3"}
            >
              {renderInline(group)}
            </p>
          ))}
        </blockquote>,
      );
      continue;
    }

    const paragraphLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].trim().startsWith("## ") &&
      !lines[i].trim().startsWith("### ") &&
      !lines[i].trim().startsWith("- ") &&
      !/^\d+\.\s/.test(lines[i].trim()) &&
      !lines[i].trim().startsWith("> ") &&
      !lines[i].trim().startsWith("![")
    ) {
      paragraphLines.push(lines[i].trim());
      i += 1;
    }

    if (paragraphLines.length > 0) {
      const paragraph = paragraphLines.join(" ");
      blocks.push(
        <p
          key={`p-${i}`}
          className="my-4 text-sm leading-relaxed text-slate-700 sm:text-base"
        >
          {renderInline(paragraph)}
        </p>,
      );
      continue;
    }

    i += 1;
  }

  if (blocks.length === 0) {
    return <p className="text-sm text-slate-500">Bài viết chưa có nội dung.</p>;
  }

  return <div>{blocks}</div>;
}
