"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { getNavLabels } from "@/lib/navI18n";
import { useOrcaxLang } from "@/hooks/useOrcaxLang";
import LanguageSwitcher from "@/components/LanguageSwitcher";

type NavLink = {
  href: string;
  label: string;
  children?: Array<{ href: string; label: string }>;
};

export default function NavbarOriginal() {
  const pathname = usePathname();
  const orcaxLang = useOrcaxLang();
  const nav = useMemo(() => getNavLabels(orcaxLang), [orcaxLang]);
  const navLinks = useMemo(
    () =>
      [
        { href: "/", label: nav.home },
        { href: "/gioi-thieu", label: nav.about },
        { href: "/ai-tam-soat", label: nav.aiScreening },
        {
          href: "/trai-nghiem",
          label: nav.experience,
          children: [
            { href: "/trai-nghiem/hanh-trinh", label: nav.journey },
            { href: "/minigame", label: nav.minigame },
          ],
        },
        { href: "/tin-tuc", label: nav.blog },
        { href: "/dat-lich", label: nav.contact },
        { href: "/lien-he", label: nav.generalContact },
      ] satisfies NavLink[],
    [nav],
  );

  const isHome = pathname === "/";
  const [menuOpen, setMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const isLinkActive = useCallback(
    (link: NavLink) => {
      if (link.href === "/") return pathname === "/";
      if (pathname.startsWith(link.href)) return true;
      return (
        link.children?.some((child) =>
          child.href === "/" ? pathname === "/" : pathname.startsWith(child.href),
        ) ?? false
      );
    },
    [pathname],
  );

  // Đóng menu khi chuyển route (click link)
  useEffect(() => {
    closeMenu();
  }, [pathname, closeMenu]);

  // Body scroll lock + Escape để đóng; bù padding khi mất scrollbar để lần mở thứ 2 panel không lệch phải
  useEffect(() => {
    if (!menuOpen) return;
    const onEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMenu();
    };
    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onEscape);
    return () => {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
      document.body.style.paddingRight = "";
      document.removeEventListener("keydown", onEscape);
    };
  }, [menuOpen, closeMenu]);

  const menuPanelContent = (
    <div className="nav-menu-panel-portal notranslate" translate="no">
      <div
        id="nav-menu-panel"
        className={`navigation-content-wrap nav-menu-panel ${menuOpen ? "nav-menu-panel--open" : ""}`}
      >
        <div className="navigation-content-block">
          <div className="navigation-content-wrapper">
            <div className="navigation-contents">
              <div className="navigation-links-flex">
                {navLinks.map((link) => {
                  const active = isLinkActive(link);
                  return (
                    <div key={link.href}>
                      <Link
                        href={link.href}
                        aria-current={active ? "page" : undefined}
                        className={`single-navigation-links w-inline-block ${active ? "w--current" : ""}`}
                        onClick={(e) => {
                          closeMenu();
                          if (link.href === "/" && pathname !== "/") {
                            e.preventDefault();
                            window.location.href = "/";
                          }
                        }}
                      >
                        <div className="navigation-inline-wrap">
                          <div className="navigation-text-flex">
                            <div className="navigation-link-text">
                              {link.label}
                            </div>
                          </div>
                        </div>
                        <div className="navigation-link-border">
                          <div className="navigation-link-border-inner" />
                        </div>
                      </Link>
                      {link.children?.length ? (
                        <div className="ml-5 mt-1 space-y-1 border-l border-slate-200/80 pl-3">
                          {link.children.map((child) => {
                            const childActive = pathname.startsWith(child.href);
                            return (
                              <Link
                                key={child.href}
                                href={child.href}
                                aria-current={childActive ? "page" : undefined}
                                className={`single-navigation-links w-inline-block ${childActive ? "w--current" : ""}`}
                                onClick={closeMenu}
                              >
                                <div className="navigation-inline-wrap">
                                  <div className="navigation-text-flex">
                                    <div className="navigation-link-text text-[0.95em]">
                                      {child.label}
                                    </div>
                                  </div>
                                </div>
                                <div className="navigation-link-border">
                                  <div className="navigation-link-border-inner" />
                                </div>
                              </Link>
                            );
                          })}
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
              <div className="navigation-button-wrapper">
                <div className="mb-3 flex">
                  <LanguageSwitcher className="w-full" fullWidth />
                </div>
                <Link
                  href="/dat-lich"
                  className="navigation-button w-inline-block"
                  onClick={closeMenu}
                >
                  <div className="navigation-button-text-wrap">
                    <div className="navigation-button-text">
                      {nav.contactNow}
                    </div>
                    <div className="navigation-button-text absolute">
                      {nav.contactNow}
                    </div>
                  </div>
                </Link>
              </div>
            </div>
          </div>
          <div className="navigation-bg-wrap">
            <div className="navigation-bg-top" />
            <div className="navigation-bg-bottom" />
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <div
        data-animation="default"
        data-duration="0"
        data-easing="ease"
        data-easing2="ease"
        role="banner"
        translate="no"
        className={`navbar w-nav notranslate ${menuOpen ? "nav-menu-open" : ""}`}
      >
        <div className="container navbar-container navbar-container--wide">
          <div className="navbar-wrap">
            <div className="navbar-flex-wrap navbar-flex-wrap--balanced">
              <div className="nav-flex-left navbar-brand-cell">
                <Link
                  href="/"
                  aria-current={isHome ? "page" : undefined}
                  className={`main-logo-wrap w-nav-brand visi-orcax-logo-wrap ${isHome ? "w--current" : ""}`}
                  aria-label="VISI.ORCAX.VN - Trang chủ"
                  onClick={(e) => {
                    if (pathname !== "/") {
                      e.preventDefault();
                      window.location.href = "/";
                    }
                  }}
                >
                  <span className="visi-logo-icon" aria-hidden>
                    <svg
                      viewBox="0 0 48 48"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      className="visi-logo-v-svg"
                    >
                      <defs>
                        <linearGradient
                          id="vPrimary"
                          x1="0"
                          y1="0"
                          x2="48"
                          y2="48"
                          gradientUnits="userSpaceOnUse"
                        >
                          <stop stopColor="#1e3a8a" />
                          <stop offset="1" stopColor="#3b82f6" />
                        </linearGradient>
                        <linearGradient
                          id="vSecondary"
                          x1="48"
                          y1="0"
                          x2="0"
                          y2="48"
                          gradientUnits="userSpaceOnUse"
                        >
                          <stop stopColor="#60a5fa" />
                          <stop offset="1" stopColor="#2563eb" />
                        </linearGradient>
                      </defs>
                      {/* Lớp nền chữ V lớn */}
                      <path
                        d="M10 12 L24 38 L38 12"
                        stroke="url(#vPrimary)"
                        strokeWidth="8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      {/* Mắt / Mí trên đan vào */}
                      <path
                        d="M6 24 Q 24 8 42 24"
                        stroke="url(#vSecondary)"
                        strokeWidth="6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        opacity="0.95"
                      />
                      {/* Tròn con ngươi */}
                      <circle cx="24" cy="20" r="4.5" fill="#1e40af" />
                    </svg>
                  </span>
                  <span className="visi-logo-h">VISI</span>
                  <span className="visi-logo-vertical">.ORCAX.VN</span>
                </Link>
              </div>
              <div className="navbar-nav-cell">
                <div className="nav-links-wrapper">
                  <div className="nav-links-flex nav-links-flex--wide">
                    {navLinks.map((link) => {
                      const active = isLinkActive(link);
                      return (
                        <div key={link.href} className="group relative focus-within:z-[60]">
                          <Link
                            href={link.href}
                            aria-current={active ? "page" : undefined}
                            aria-haspopup={link.children?.length ? "menu" : undefined}
                            className={`single-nav-link w-inline-block ${active ? "w--current" : ""}`}
                            onClick={(e) => {
                              if (link.href === "/" && pathname !== "/") {
                                e.preventDefault();
                                window.location.href = "/";
                              }
                            }}
                          >
                            <div className="flex items-center gap-1">
                              <span>{link.label}</span>
                              {link.children?.length ? (
                                <span className="text-[0.72em] opacity-80" aria-hidden>
                                  ▾
                                </span>
                              ) : null}
                            </div>
                          </Link>
                          {link.children?.length ? (
                            <div
                              className="pointer-events-none absolute left-1/2 top-full z-50 min-w-[220px] -translate-x-1/2 pt-2 opacity-0 transition duration-150 group-hover:pointer-events-auto group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:opacity-100"
                              role="menu"
                              aria-label={link.label}
                            >
                              <div className="rounded-xl border border-slate-200 bg-white/95 py-1.5 shadow-xl backdrop-blur">
                                {link.children.map((child) => {
                                  const childActive = pathname.startsWith(child.href);
                                  return (
                                    <Link
                                      key={child.href}
                                      href={child.href}
                                      role="menuitem"
                                      aria-current={childActive ? "page" : undefined}
                                      className={`block px-4 py-2.5 text-[0.9375rem] font-normal text-slate-700 transition hover:bg-slate-100 ${childActive ? "bg-slate-100 text-slate-900" : ""}`}
                                    >
                                      {child.label}
                                    </Link>
                                  );
                                })}
                              </div>
                            </div>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
              <div className="nav-flex-right">
                <div className="nav-right-flex nav-right-flex--with-language">
                  <LanguageSwitcher className="nav-language-switcher hidden 2xl:block" />
                  <div className="nav-button-wrap">
                    <Link
                      data-wf-primary-button-variant="blue"
                      href="/trai-nghiem"
                      className="primary-button w-variant-4c2497dc-c520-3049-f2ee-2eb4bb579d66 w-inline-block whitespace-nowrap"
                    >
                      <div className="primary-button-flex">
                        <div className="primary-button-text-wrap">
                          <div className="primary-button-text w-variant-4c2497dc-c520-3049-f2ee-2eb4bb579d66 whitespace-nowrap">
                            {nav.experienceNowNav}
                          </div>
                          <div className="primary-button-text-hover w-variant-4c2497dc-c520-3049-f2ee-2eb4bb579d66 whitespace-nowrap">
                            {nav.experienceNowNav}
                          </div>
                        </div>
                        <div className="primary-button-arrow-wrapper w-variant-4c2497dc-c520-3049-f2ee-2eb4bb579d66">
                          <div className="primary-button-arrow-wrap">
                            <img
                              src="/images/button-arrow-blue.svg"
                              loading="lazy"
                              alt="Arrow"
                              className="primary-button-arrow"
                            />
                            <img
                              src="/images/button-arrow-blue.svg"
                              loading="lazy"
                              alt="Arrow"
                              className="primary-button-arrow-hover"
                            />
                          </div>
                        </div>
                      </div>
                      <div className="primary-button-hover-bg" />
                    </Link>
                  </div>
                  <div className="navigations-wrapper">
                    <nav
                      role="navigation"
                      className="navigation w-nav-menu"
                      aria-label="Menu chính"
                    >
                      <div className="container navigation-container">
                        <div className="hamburger-wrapper">
                          <button
                            type="button"
                            className={`hamburger-button w-nav-button ${menuOpen ? "w--open" : ""}`}
                            aria-expanded={menuOpen}
                            aria-controls="nav-menu-panel"
                            aria-label={menuOpen ? "Đóng menu" : "Mở menu"}
                            onClick={() => setMenuOpen((prev) => !prev)}
                          >
                            <div className="hamburger-wrap">
                              <div className="hamburger-bars-wrap" aria-hidden>
                                <span className="hamburger-bar _01" />
                                <span className="hamburger-bar _02" />
                                <span className="hamburger-bar _03" />
                              </div>
                            </div>
                          </button>
                        </div>
                      </div>
                    </nav>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {mounted &&
        menuOpen &&
        typeof document !== "undefined" &&
        createPortal(menuPanelContent, document.body)}
    </>
  );
}
