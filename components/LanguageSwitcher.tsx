"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Globe } from "lucide-react";

type LanguageItem = {
  code: string;
  label: string;
};

const LANGUAGES: LanguageItem[] = [
  { code: "vi", label: "Vietnamese" },
  { code: "en", label: "English" },
  { code: "km", label: "Khmer" },
  { code: "id", label: "Bahasa Indonesia" },
  { code: "ja", label: "Japanese" },
  { code: "ko", label: "Korean" },
  { code: "th", label: "Thai" },
  { code: "zh-CN", label: "Chinese" },
];

const GOOGLE_TRANSLATE_SCRIPT_ID = "google-translate-script";
const GOOGLE_TRANSLATE_ELEMENT_ID = "google_translate_element";

declare global {
  interface Window {
    googleTranslateElementInit?: () => void;
    google?: any;
  }
}

type Props = {
  className?: string;
  compact?: boolean;
  fullWidth?: boolean;
};

/**
 * Hybrid: (1) Navbar + khối hero/ticker/split trang chủ dùng i18n trong app + `notranslate` — không bị Google làm vỡ font.
 * (2) Phần nội dung còn lại vẫn dịch qua Google Translate widget (combo ẩn).
 */
export default function LanguageSwitcher({
  className = "",
  compact = false,
  fullWidth = false,
}: Props) {
  const [open, setOpen] = useState(false);
  const [selectedCode, setSelectedCode] = useState("vi");
  const [translateReady, setTranslateReady] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const observerRef = useRef<MutationObserver | null>(null);
  const isTranslateLoadingRef = useRef(false);

  const selectedLanguage = useMemo(
    () => LANGUAGES.find((item) => item.code === selectedCode) ?? LANGUAGES[0],
    [selectedCode],
  );

  const hideToolbarFrames = useCallback(() => {
    const selectors = [
      ".goog-te-banner-frame",
      ".goog-te-banner-frame.skiptranslate",
      ".VIpgJd-yAWNEb-L7lbkb",
      ".VIpgJd-yAWNEb-VIpgJd-fmcmS-sn54Q",
      ".VIpgJd-ZVi9od-ORHb-OEVmcd",
      "iframe.goog-te-banner-frame",
      "iframe.goog-te-banner-frame.skiptranslate",
      "iframe[src*='translate.google.com']",
      "iframe[src*='translate.googleapis.com']",
      "iframe[id$='.container']",
      "iframe[id^=':'][id$='.container']",
    ];

    selectors.forEach((selector) => {
      document.querySelectorAll<HTMLElement>(selector).forEach((el) => {
        el.style.setProperty("display", "none", "important");
        el.style.setProperty("visibility", "hidden", "important");
        el.style.setProperty("opacity", "0", "important");
        el.style.setProperty("pointer-events", "none", "important");
        el.style.setProperty("height", "0", "important");
      });
    });

    document.body.style.setProperty("top", "0px", "important");
    document.body.style.setProperty("margin-top", "0px", "important");
    document.body.style.setProperty("padding-top", "0px", "important");
    document.documentElement.style.setProperty("top", "0px", "important");
    document.documentElement.style.setProperty("padding-top", "0px", "important");
  }, []);

  const ensureTranslateLoaded = useCallback(() => {
    if (typeof window === "undefined") return;

    if (!observerRef.current) {
      observerRef.current = new MutationObserver(hideToolbarFrames);
      observerRef.current.observe(document.documentElement, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["style", "class"],
      });
    }

    let holder = document.getElementById(GOOGLE_TRANSLATE_ELEMENT_ID);
    if (!holder) {
      holder = document.createElement("div");
      holder.id = GOOGLE_TRANSLATE_ELEMENT_ID;
      holder.style.position = "fixed";
      holder.style.left = "-9999px";
      holder.style.top = "-9999px";
      holder.style.visibility = "hidden";
      document.body.appendChild(holder);
    }

    window.googleTranslateElementInit = () => {
      if (!window.google?.translate?.TranslateElement) return;
      if (!document.getElementById(GOOGLE_TRANSLATE_ELEMENT_ID)) return;

      new window.google.translate.TranslateElement(
        {
          pageLanguage: "vi",
          autoDisplay: false,
          includedLanguages: LANGUAGES.map((item) => item.code)
            .filter((code) => code !== "vi")
            .join(","),
        },
        GOOGLE_TRANSLATE_ELEMENT_ID,
      );

      setTranslateReady(true);
      hideToolbarFrames();
    };

    if (window.google?.translate?.TranslateElement) {
      setTranslateReady(true);
      hideToolbarFrames();
      return;
    }

    if (!document.getElementById(GOOGLE_TRANSLATE_SCRIPT_ID)) {
      if (!isTranslateLoadingRef.current) {
        isTranslateLoadingRef.current = true;
        const script = document.createElement("script");
        script.id = GOOGLE_TRANSLATE_SCRIPT_ID;
        script.src =
          "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
        script.async = true;
        document.head.appendChild(script);
      }
      return;
    }

    window.googleTranslateElementInit?.();
  }, [hideToolbarFrames]);

  useEffect(() => {
    const saved = window.localStorage.getItem("orcax-lang") || "vi";
    const cookieValue = document.cookie
      .split(";")
      .map((part) => part.trim())
      .find((part) => part.startsWith("googtrans="))
      ?.split("=")[1];

    const cookieCode = cookieValue?.split("/").filter(Boolean)[1];
    const initial = (cookieCode && LANGUAGES.some((l) => l.code === cookieCode) ? cookieCode : null) || saved;
    const code = LANGUAGES.some((item) => item.code === initial) ? initial : "vi";

    setSelectedCode(code);
    window.localStorage.setItem("orcax-lang", code);
    if (code !== "vi") {
      ensureTranslateLoaded();
      window.setTimeout(() => triggerCombo(code), 300);
    }
  }, [ensureTranslateLoaded]);

  useEffect(() => {
    return () => {
      observerRef.current?.disconnect();
      observerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const onClickOutside = (event: MouseEvent) => {
      if (!menuRef.current) return;
      if (!menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const setGoogleTranslateCookie = (code: string) => {
    const value = `/vi/${code}`;
    const oneYear = 60 * 60 * 24 * 365;
    document.cookie = `googtrans=${value}; path=/; max-age=${oneYear}`;

    const host = window.location.hostname;
    if (host.includes(".")) {
      document.cookie = `googtrans=${value}; path=/; domain=.${host}; max-age=${oneYear}`;
    }
  };

  const clearGoogleTranslateCookie = () => {
    const hostname = window.location.hostname;
    const hosts = new Set<string>([hostname, `.${hostname}`]);

    const parts = hostname.split(".");
    if (parts.length >= 2) {
      const parent = parts.slice(-2).join(".");
      hosts.add(parent);
      hosts.add(`.${parent}`);
    }

    hosts.forEach((host) => {
      document.cookie = `googtrans=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; domain=${host}`;
    });

    document.cookie =
      "googtrans=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
  };

  const triggerCombo = (targetCode: string, attempt = 0) => {
    const combo = document.querySelector<HTMLSelectElement>(".goog-te-combo");
    if (!combo) {
      if (attempt === 0) window.googleTranslateElementInit?.();
      if (attempt < 25) {
        window.setTimeout(() => triggerCombo(targetCode, attempt + 1), 150);
      }
      return;
    }

    combo.value = targetCode;
    combo.dispatchEvent(new Event("change", { bubbles: true }));
  };

  const openTranslate = (code: string) => {
    setSelectedCode(code);
    window.localStorage.setItem("orcax-lang", code);
    setOpen(false);
    window.dispatchEvent(new CustomEvent("orcax-lang-change", { detail: code }));

    if (code === "vi") {
      clearGoogleTranslateCookie();
      triggerCombo("vi");
      window.setTimeout(() => window.location.reload(), 200);
      return;
    }

    setGoogleTranslateCookie(code);
    ensureTranslateLoaded();
    triggerCombo(code);
  };

  return (
    <div ref={menuRef} className={`relative notranslate ${className}`} translate="no">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Chọn ngôn ngữ"
        onClick={() => {
          setOpen((prev) => {
            const next = !prev;
            if (next && !translateReady) {
              ensureTranslateLoaded();
            }
            return next;
          });
        }}
        className={`inline-flex items-center rounded-full border border-slate-300 bg-white text-xs font-semibold text-slate-700 shadow-sm transition hover:border-blue-400 hover:text-blue-700 ${
          compact
            ? "gap-0 p-2"
            : fullWidth
              ? "w-full justify-between gap-2 px-3 py-2 text-sm"
              : "gap-1 px-3 py-1.5"
        }`}
      >
        <Globe className="h-3.5 w-3.5" />
        {!compact && (
          <span>
            {fullWidth
              ? selectedLanguage.label
              : selectedLanguage.code.toUpperCase()}
          </span>
        )}
        {!compact && <ChevronDown className="h-3.5 w-3.5" />}
      </button>

      {open && (
        <div
          role="menu"
          className={`z-[1200] mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl ${
            fullWidth ? "relative w-full" : "absolute right-0 w-52"
          }`}
        >
          {LANGUAGES.map((item) => {
            const active = item.code === selectedCode;
            return (
              <button
                key={item.code}
                type="button"
                role="menuitem"
                onClick={() => openTranslate(item.code)}
                className={`flex w-full items-center justify-between px-3 py-2 text-left text-sm transition ${
                  active
                    ? "bg-blue-50 font-semibold text-blue-700"
                    : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                <span>{item.label}</span>
                <span className="text-[11px] uppercase text-slate-400">
                  {item.code}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
