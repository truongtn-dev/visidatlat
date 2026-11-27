import Link from "next/link";
import {
  Facebook,
  Twitter,
  Instagram,
  Mail,
  Phone,
  MapPin,
  Send,
  Youtube,
  AtSign,
  Video,
} from "lucide-react";
import { SITE } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="bg-orcax-dark text-white">
      <div className="container mx-auto px-4 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">
          <div className="lg:col-span-1">
            <Link href="/" className="text-2xl font-display font-semibold">
              {SITE.name}
            </Link>
            <p className="mt-4 text-gray-400 text-sm leading-relaxed">
              {SITE.description}
            </p>
            <form className="mt-6 flex gap-2" action="#" method="get">
              <input
                type="email"
                name="email"
                placeholder={SITE.footer.newsletterPlaceholder}
                className="flex-1 min-w-0 px-4 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white/30"
                required
              />
              <button
                type="submit"
                className="p-2 rounded-lg bg-white/20 hover:bg-white/30 transition"
                aria-label="Đăng ký"
              >
                <Send className="w-5 h-5" />
              </button>
            </form>
          </div>

          <div>
            <h3 className="font-semibold text-sm uppercase tracking-wider text-gray-400 mb-4">
              {SITE.footer.mainPages}
            </h3>
            <ul className="space-y-2">
              <li>
                <Link
                  href="/"
                  className="text-gray-300 hover:text-white transition"
                >
                  {SITE.nav.home}
                </Link>
              </li>
              <li>
                <Link
                  href="/gioi-thieu"
                  className="text-gray-300 hover:text-white transition"
                >
                  {SITE.nav.about}
                </Link>
              </li>
              <li>
                <Link
                  href="/trai-nghiem"
                  className="text-gray-300 hover:text-white transition"
                >
                  {SITE.nav.experience}
                </Link>
              </li>
              <li>
                <Link
                  href="/minigame"
                  className="text-gray-300 hover:text-white transition"
                >
                  {SITE.nav.minigame}
                </Link>
              </li>
              <li>
                <Link
                  href="/trai-nghiem/hanh-trinh"
                  className="text-gray-300 hover:text-white transition"
                >
                  {SITE.nav.journey}
                </Link>
              </li>
              <li>
                <Link
                  href="/tin-tuc"
                  className="text-gray-300 hover:text-white transition"
                >
                  {SITE.nav.blog}
                </Link>
              </li>
              <li>
                <Link
                  href="/dat-lich"
                  className="text-gray-300 hover:text-white transition"
                >
                  {SITE.nav.contact}
                </Link>
              </li>
              <li>
                <Link
                  href="/lien-he"
                  className="text-gray-300 hover:text-white transition"
                >
                  Liên hệ
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-sm uppercase tracking-wider text-gray-400 mb-4">
              {SITE.footer.utilityPages}
            </h3>
            <ul className="space-y-2">
              <li>
                <Link
                  href="/401"
                  className="text-gray-300 hover:text-white transition"
                >
                  {SITE.footer.passwordProtected}
                </Link>
              </li>
              <li>
                <Link
                  href="/utility-pages/license"
                  className="text-gray-300 hover:text-white transition"
                >
                  {SITE.footer.allLicenses}
                </Link>
              </li>
              <li>
                <Link
                  href="/404"
                  className="text-gray-300 hover:text-white transition"
                >
                  404
                </Link>
              </li>
              <li>
                <Link
                  href="/utility-pages/changelog"
                  className="text-gray-300 hover:text-white transition"
                >
                  {SITE.footer.changelog}
                </Link>
              </li>
              <li>
                <Link
                  href="/utility-pages/style-guide"
                  className="text-gray-300 hover:text-white transition"
                >
                  {SITE.footer.styleGuide}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-sm uppercase tracking-wider text-gray-400 mb-4">
              {SITE.footer.contact}
            </h3>
            <ul className="space-y-3 text-gray-300">
              <li className="flex items-center gap-2">
                <MapPin className="w-4 h-4 shrink-0" />
                <span>{SITE.address}</span>
              </li>
              <li>
                <a
                  href={`mailto:${SITE.email}`}
                  className="flex items-center gap-2 hover:text-white transition"
                >
                  <Mail className="w-4 h-4 shrink-0" />
                  {SITE.email}
                </a>
              </li>
              <li>
                <a
                  href={`tel:${SITE.phone.replace(/\s/g, "")}`}
                  className="flex items-center gap-2 hover:text-white transition"
                >
                  <Phone className="w-4 h-4 shrink-0" />
                  {SITE.phone}
                </a>
              </li>
            </ul>
            <div className="flex gap-4 mt-6">
              <a
                href={SITE.social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition"
                aria-label="Facebook"
              >
                <Facebook className="w-5 h-5" />
              </a>
              <a
                href={SITE.social.twitter}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition"
                aria-label="Twitter"
              >
                <Twitter className="w-5 h-5" />
              </a>
              <a
                href={SITE.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition"
                aria-label="Instagram"
              >
                <Instagram className="w-5 h-5" />
              </a>
              <a
                href={SITE.social.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition"
                aria-label="YouTube"
              >
                <Youtube className="w-5 h-5" />
              </a>
              <a
                href={SITE.social.tiktok}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition"
                aria-label="TikTok"
              >
                <Video className="w-5 h-5" />
              </a>
              <a
                href={SITE.social.threads}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition"
                aria-label="Threads"
              >
                <AtSign className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/10 text-center text-gray-400 text-sm">
          <p>
            {SITE.footer.copyright}
            {" | "}
            <Link
              href="/utility-pages/license"
              className="hover:text-white transition"
            >
              {SITE.footer.copyrightLinks.license}
            </Link>
            {" | "}
            <a
              href="https://amziro.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition"
            >
              {SITE.footer.copyrightLinks.designedBy}
            </a>
            {" | "}
            <a
              href={SITE.url}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition"
            >
              {SITE.footer.copyrightLinks.poweredBy}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
