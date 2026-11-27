"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X, ArrowRight } from "lucide-react";
import { SITE } from "@/lib/site";

const navLinks = [
  { href: "/", label: SITE.nav.home },
  { href: "/gioi-thieu", label: SITE.nav.about },
  { href: "/trai-nghiem", label: SITE.nav.experience },
  { href: "/minigame", label: SITE.nav.minigame },
  { href: "/trai-nghiem/hanh-trinh", label: SITE.nav.journey },
  { href: "/tin-tuc", label: SITE.nav.blog },
  { href: "/dat-lich", label: SITE.nav.contact },
];

export default function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur border-b border-gray-100">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-20">
          <Link
            href="/"
            className="flex items-center gap-2 font-display font-semibold text-xl text-orcax-dark"
          >
            <span>{SITE.name}</span>
          </Link>

          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-gray-600 hover:text-orcax-dark font-medium transition"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-4">
            <Link
              href="/trai-nghiem"
              className="inline-flex items-center gap-2 whitespace-nowrap px-5 py-2.5 bg-orcax-blue text-white rounded-full font-medium hover:bg-blue-600 transition"
            >
              {SITE.nav.experienceNowNav}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <button
            type="button"
            className="md:hidden p-2 rounded-lg hover:bg-gray-100"
            onClick={() => setOpen(!open)}
            aria-label={open ? "Đóng menu" : "Mở menu"}
          >
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {open && (
          <div className="md:hidden py-4 border-t border-gray-100">
            <nav className="flex flex-col gap-2">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="py-2 text-gray-600 hover:text-orcax-dark font-medium"
                  onClick={() => setOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href="/dat-lich"
                className="mt-2 inline-flex items-center gap-2 px-4 py-2 bg-orcax-blue text-white rounded-full font-medium w-fit"
                onClick={() => setOpen(false)}
              >
                {SITE.nav.contactNow}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
