/**
 * Nội dung hỗ trợ bệnh nhân trong OrcaX Lab (checklist, bookmark tour, gợi ý chat theo hành trình).
 * (Không import `ExperienceImmersiveOutdoor` — tránh vòng phụ thuộc module.)
 */

import { getTourJourney, isValidTourJourneyId, type TourJourneyId } from "@/lib/tourJourneys";

type LabLocale = "vi" | "en" | "km";

export const VISIT_CHECKLIST_STORAGE_KEY = "orcax-lab-visit-checklist-v1";
export const TOUR_BOOKMARKS_STORAGE_KEY = "orcax-tour-scene-bookmarks-v1";
export const MAX_SCENE_BOOKMARKS = 8;

export type VisitChecklistItem = {
  id: string;
  label: Record<LabLocale, string>;
};

export const VISIT_CHECKLIST_ITEMS: VisitChecklistItem[] = [
  {
    id: "id-doc",
    label: {
      vi: "Mang CMND/CCCD hoặc giấy tờ tùy thân",
      en: "Bring ID or official ID document",
      km: "យកអត្តសញ្ញាណប័ណ្ណ ឬឯកសារកំណត់អត្តសញ្ញាណ",
    },
  },
  {
    id: "glasses-old",
    label: {
      vi: "Mang kính đang đeo (nếu có) để đối chiếu",
      en: "Bring your current glasses (if any) for comparison",
      km: "យកវ៉ែនតាដែលកំពុងពាក់ (បើមាន) ដើម្បីប្រៀបធៀប",
    },
  },
  {
    id: "drops",
    label: {
      vi: "Nhỏ mắt / thuốc theo đơn (nếu bác sĩ đã dặn)",
      en: "Eye drops or meds as prescribed (if instructed)",
      km: "ថ្នាំចុកភ្នែក តាមវេជ្ជបញ្ជា (បើមាន)",
    },
  },
  {
    id: "no-makeup-eye",
    label: {
      vi: "Hạn chế trang điểm mắt khi khám / chụp mắt",
      en: "Limit eye makeup on exam / photo days",
      km: "កាត់បន្ថយម៉េកអាប់ភ្នែកពេលពិនិត្យ",
    },
  },
  {
    id: "companion",
    label: {
      vi: "Người nhà đi cùng (nếu cần hỗ trợ di chuyển / phiên dịch)",
      en: "Bring someone if you need mobility or language help",
      km: "មានអ្នករួមដំណើរបើត្រូវការ",
    },
  },
  {
    id: "arrive-early",
    label: {
      vi: "Đến sớm 10–15 phút so với giờ hẹn (nếu có lịch)",
      en: "Arrive 10–15 minutes early if you have an appointment",
      km: "មកមុន ១០–១៥ នាទីបើមានកាលវិភាគ",
    },
  },
];

/** Nhãn cảnh cho bookmark — đủ các cảnh tour thường gặp (bố cục VISI Đà Lạt). */
export const TOUR_SCENE_BOOKMARK_LABELS: Partial<Record<string, Record<LabLocale, string>>> = {
  outdoor: { vi: "Lối vào", en: "Entrance", km: "ច្រកចូល" },
  porch: { vi: "Hiên trước cửa", en: "Porch", km: "រានហាល" },
  outsideOpticalDesk: { vi: "Quầy kính", en: "Optical desk", km: "បញ្ជរវ៉ែនតា" },
  insideOpticalDesk: { vi: "Trong quầy kính", en: "Inside optical", km: "ក្នុងបញ្ជរវ៉ែនតា" },
  outsideMainLobby: { vi: "Sảnh chính", en: "Main lobby", km: "សាលធំ" },
  checkinDesk: { vi: "Quầy check-in", en: "Check-in", km: "ចុះឈ្មោះ" },
  insidePharmacy: { vi: "Quầy thuốc", en: "Pharmacy", km: "ឱសថស្ថាន" },
  waitingArea: { vi: "Khu vực chờ", en: "Waiting", km: "រង់ចាំ" },
  emergencyArea: { vi: "Cấp cứu", en: "Emergency", km: "សង្គ្រោះបន្ទាន់" },
  elevatorFloor1: { vi: "Thang máy T1", en: "Elevator F1", km: "ជណ្តើរយន្ត ១" },
  elevatorFloor2: { vi: "Thang máy T2", en: "Elevator F2", km: "ជណ្តើរយន្ត ២" },
  elevatorFloor3: { vi: "Thang máy T3", en: "Elevator F3", km: "ជណ្តើរយន្ត ៣" },
  lobbyFloor3: { vi: "Sảnh T3", en: "Lobby F3", km: "សាល ៣" },
  patientRoom1: { vi: "Phòng bệnh 1", en: "Room 1", km: "បន្ទប់ ១" },
  outsideLab: { vi: "Xét nghiệm", en: "Lab", km: "ពិសោធន៍" },
  elevatorFloor4: { vi: "Thang máy T4", en: "Elevator F4", km: "ជណ្តើរយន្ត ៤" },
  lobbyFloor4: { vi: "Sảnh T4", en: "Lobby F4", km: "សាល ៤" },
  elevatorB1: { vi: "Thang máy B1", en: "Elevator B1", km: "ជណ្តើរយន្ត B1" },
  lobbyB1: { vi: "Sảnh B1", en: "Lobby B1", km: "សាល B1" },
  outsideRefraction: { vi: "Khúc xạ", en: "Refraction", km: "វាស់កម្រិតភ្នែក" },
  outsideImaging: { vi: "Chẩn đoán", en: "Diagnostics", km: "រោគវិនិច្ឆ័យ" },
  outsideMinorSurgery: { vi: "Tiểu phẫu", en: "Minor surgery", km: "វះកាត់តូច" },
  elevatorB2: { vi: "Thang máy B2", en: "Elevator B2", km: "ជណ្តើរយន្ត B2" },
  outsideB2: { vi: "Ngoài B2", en: "Outside B2", km: "ខាងក្រៅ B2" },
};

export function sceneBookmarkLabel(sceneId: string, loc: LabLocale): string {
  const row = TOUR_SCENE_BOOKMARK_LABELS[sceneId];
  if (row) return row[loc] ?? row.vi;
  return sceneId;
}

export function loadVisitChecklist(): Record<string, boolean> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(VISIT_CHECKLIST_STORAGE_KEY);
    if (!raw) return {};
    const o = JSON.parse(raw) as unknown;
    return o && typeof o === "object" ? (o as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

export function saveVisitChecklist(map: Record<string, boolean>) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(VISIT_CHECKLIST_STORAGE_KEY, JSON.stringify(map));
  } catch {
    /* noop */
  }
}

export type SceneBookmark = { sceneId: string; savedAt: number };

export function loadSceneBookmarks(): SceneBookmark[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(TOUR_BOOKMARKS_STORAGE_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw) as unknown;
    if (!Array.isArray(arr)) return [];
    return arr
      .filter((x): x is SceneBookmark => x && typeof x === "object" && typeof (x as SceneBookmark).sceneId === "string")
      .slice(0, MAX_SCENE_BOOKMARKS);
  } catch {
    return [];
  }
}

export function saveSceneBookmarks(list: SceneBookmark[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(TOUR_BOOKMARKS_STORAGE_KEY, JSON.stringify(list.slice(0, MAX_SCENE_BOOKMARKS)));
  } catch {
    /* noop */
  }
}

/** Gợi ý câu hỏi gửi chat theo bước hành trình hiện tại. */
export function getJourneyChatPromptSuggestions(
  locale: LabLocale,
  journeyId: string | null | undefined,
  stepIndex: number | null | undefined,
): string[] {
  if (!journeyId || !isValidTourJourneyId(journeyId) || stepIndex == null) return [];
  const def = getTourJourney(journeyId as TourJourneyId);
  const i = Math.max(0, Math.min(stepIndex, def.steps.length - 1));
  const st = def.steps[i];
  const title = st.title[locale] ?? st.title.vi;
  const cap = st.caption[locale] ?? st.caption.vi;
  const shortCap = cap.length > 100 ? `${cap.slice(0, 100)}…` : cap;

  if (locale === "en") {
    return [
      `I'm on the tour step "${title}". What should I notice here?`,
      `Explain briefly: ${shortCap}`,
    ];
  }
  if (locale === "km") {
    return [
      `ខ្ញុំនៅជំហាន "${title}" ក្នុង tour — តើគួរកត់សម្គាល់អ្វី?`,
      shortCap,
    ];
  }
  return [
    `Tôi đang ở bước "${title}" trong tour 360° — cần lưu ý gì ở khu này?`,
    `Giải thích ngắn gọn: ${shortCap}`,
  ];
}
