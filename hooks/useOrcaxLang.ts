"use client";

import { useSyncExternalStore } from "react";
import { normalizeOrcaxLang, type OrcaxLangCode } from "@/lib/navI18n";

function readLangFromBrowser(): OrcaxLangCode {
  if (typeof window === "undefined") return "vi";
  const ls = window.localStorage.getItem("orcax-lang");
  if (ls) return normalizeOrcaxLang(ls);
  const cookie = window.document.cookie
    .split(";")
    .map((p) => p.trim())
    .find((p) => p.startsWith("googtrans="))
    ?.split("=")[1];
  const part = cookie?.split("/").filter(Boolean)[1];
  if (part) return normalizeOrcaxLang(part);
  return "vi";
}

function subscribe(onStoreChange: () => void) {
  const onLang = () => onStoreChange();
  window.addEventListener("orcax-lang-change", onLang);
  window.addEventListener("storage", onLang);
  return () => {
    window.removeEventListener("orcax-lang-change", onLang);
    window.removeEventListener("storage", onLang);
  };
}

function getServerSnapshot(): OrcaxLangCode {
  return "vi";
}

export function useOrcaxLang(): OrcaxLangCode {
  return useSyncExternalStore(subscribe, readLangFromBrowser, getServerSnapshot);
}
