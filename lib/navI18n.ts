/**
 * Nhãn menu & CTA navbar — dịch thủ công (không dùng Google Translate cho vùng này).
 * Giữ đồng bộ với mã ngôn ngữ trong components/LanguageSwitcher.tsx
 */

export const ORCAX_LANG_CODES = [
  "vi",
  "en",
  "km",
  "id",
  "ja",
  "ko",
  "th",
  "zh-CN",
] as const;

export type OrcaxLangCode = (typeof ORCAX_LANG_CODES)[number];

export type NavLabels = {
  home: string;
  about: string;
  aiScreening: string;
  experience: string;
  journey: string;
  minigame: string;
  blog: string;
  contact: string;
  generalContact: string;
  experienceNowNav: string;
  contactNow: string;
};

const VI: NavLabels = {
  home: "Trang chủ",
  about: "Giới thiệu",
  aiScreening: "AI tầm soát",
  experience: "Trải nghiệm",
  journey: "Hành trình",
  minigame: "Minigame",
  blog: "Tin tức",
  contact: "Đặt lịch",
  generalContact: "Liên hệ",
  experienceNowNav: "Trải nghiệm",
  contactNow: "Đặt lịch khám",
};

const NAV_I18N: Record<OrcaxLangCode, NavLabels> = {
  vi: VI,
  en: {
    home: "Home",
    about: "About",
    aiScreening: "AI screening",
    experience: "Experience",
    journey: "Journey",
    minigame: "Minigames",
    blog: "News",
    contact: "Book visit",
    generalContact: "Contact",
    experienceNowNav: "Experience",
    contactNow: "Book a visit",
  },
  id: {
    home: "Beranda",
    about: "Tentang",
    aiScreening: "Skrining AI",
    experience: "Pengalaman",
    journey: "Perjalanan",
    minigame: "Minigame",
    blog: "Berita",
    contact: "Reservasi",
    generalContact: "Kontak",
    experienceNowNav: "Jelajahi",
    contactNow: "Buat janji",
  },
  km: {
    home: "ទំព័រដើម",
    about: "អំពី",
    aiScreening: "ការត្រួតពិនិត្យ AI",
    experience: "បទពិសោធន៍",
    journey: "ដំណើរ",
    minigame: "ហ្គេម",
    blog: "ព័ត៌មាន",
    contact: "កក់ណាត់",
    generalContact: "ទំនាក់ទំនង",
    experienceNowNav: "សាកល្បង",
    contactNow: "កក់ទុក",
  },
  ja: {
    home: "ホーム",
    about: "概要",
    aiScreening: "AI検診",
    experience: "体験",
    journey: "旅",
    minigame: "ミニゲーム",
    blog: "お知らせ",
    contact: "予約",
    generalContact: "お問い合わせ",
    experienceNowNav: "体験する",
    contactNow: "予約する",
  },
  ko: {
    home: "홈",
    about: "소개",
    aiScreening: "AI 검진",
    experience: "체험",
    journey: "여정",
    minigame: "미니게임",
    blog: "소식",
    contact: "예약",
    generalContact: "문의",
    experienceNowNav: "체험하기",
    contactNow: "예약하기",
  },
  th: {
    home: "หน้าแรก",
    about: "เกี่ยวกับ",
    aiScreening: "คัดกรอง AI",
    experience: "ประสบการณ์",
    journey: "เส้นทาง",
    minigame: "มินิเกม",
    blog: "ข่าว",
    contact: "นัดหมาย",
    generalContact: "ติดต่อ",
    experienceNowNav: "สัมผัสประสบการณ์",
    contactNow: "จองนัด",
  },
  "zh-CN": {
    home: "首页",
    about: "介绍",
    aiScreening: "AI筛查",
    experience: "体验",
    journey: "历程",
    minigame: "小游戏",
    blog: "资讯",
    contact: "预约",
    generalContact: "联系",
    experienceNowNav: "去体验",
    contactNow: "预约挂号",
  },
};

export function normalizeOrcaxLang(code: string | null | undefined): OrcaxLangCode {
  const c = (code || "vi").trim();
  if ((ORCAX_LANG_CODES as readonly string[]).includes(c)) {
    return c as OrcaxLangCode;
  }
  return "vi";
}

export function getNavLabels(code: string | null | undefined): NavLabels {
  return NAV_I18N[normalizeOrcaxLang(code)];
}
