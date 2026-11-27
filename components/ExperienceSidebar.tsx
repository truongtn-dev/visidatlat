"use client";

import React, { useState } from "react";
import {
  X,
  ChevronDown,
  Map,
  Building,
  Stethoscope,
  Bed,
  ShieldCheck,
  Menu,
  RotateCcw,
  LogOut,
  ChevronRight,
  Monitor,
  Route,
} from "lucide-react";
import { SceneId, Locale } from "./ExperienceImmersiveOutdoor";

type SceneGroup = {
  id: string;
  label: Record<Locale, string>;
  icon: React.ElementType;
  scenes: SceneId[];
};

const SCENE_GROUPS: SceneGroup[] = [
  {
    id: "outdoor",
    label: {
      vi: "NGOÀI TRỜI / MẶT TIỀN",
      en: "EXTERIOR / FACADE",
      km: "បរិវេណខាងក្រៅ / ផ្នែកខាងមុខ"
    },
    icon: Map,
    scenes: ["outdoor", "outsideB2", "outsideB2B"],
  },
  {
    id: "floor1",
    label: {
      vi: "TẦNG 1 (TIẾP NHẬN & QUẦY KÍNH)",
      en: "FLOOR 1 (RECEPTION & OPTICAL)",
      km: "ជាន់ទី ១ (ទទួលភ្ញៀវ និងវ៉ែនតា)"
    },
    icon: Building,
    scenes: [
      "porch",
      "outsideOpticalDesk",
      "insideOpticalDesk",
      "opticalEquipment",
      "outsideMainLobby",
      "checkinDesk",
      "insidePharmacy",
      "waitingArea",
      "emergencyArea",
      "elevatorFloor1",
    ],
  },
  {
    id: "floor2",
    label: {
      vi: "TẦNG 2 (KHU PHẪU THUẬT)",
      en: "FLOOR 2 (SURGICAL AREA)",
      km: "ជាន់ទី ២ (ផ្នែកវះកាត់)"
    },
    icon: ShieldCheck,
    scenes: ["elevatorFloor2"],
  },
  {
    id: "floor3",
    label: {
      vi: "TẦNG 3 (NỘI TRÚ & XÉT NGHIỆM)",
      en: "FLOOR 3 (INPATIENT & LAB)",
      km: "ជាន់ទី ៣ (សម្រាកព្យាបាល និងពិសោធន៍)"
    },
    icon: Bed,
    scenes: [
      "elevatorFloor3",
      "lobbyFloor3",
      "lobbyFloor3Center",
      "patientRoom1",
      "insidePatientRoom1",
      "patientRoom1Equipment",
      "patientRoom2",
      "insidePatientRoom2",
      "restroomFloor3",
      "patientRoom3",
      "insidePatientRoom3",
      "checkinDeskFloor3",
      "outsideLab",
      "insideLab",
      "labEquipment",
    ],
  },
  {
    id: "floor4",
    label: {
      vi: "TẦNG 4 (LƯU TRÚ)",
      en: "FLOOR 4 (ACCOMMODATION)",
      km: "ជាន់ទី ៤ (កន្លែងស្នាក់នៅ)"
    },
    icon: Building,
    scenes: [
      "elevatorFloor4",
      "lobbyFloor4",
      "lobbyFloor4B",
      "restroomFloor4",
      "outsidePatientRoom4",
      "insidePatientRoom4",
    ],
  },
  {
    id: "b1",
    label: {
      vi: "TẦNG B1 (KHÁM & CHẨN ĐOÁN)",
      en: "BASEMENT 1 (CLINICS & DIAGNOSTICS)",
      km: "ជាន់ B1 (ពិនិត្យ និងរោគវិនិច្ឆ័យ)"
    },
    icon: Stethoscope,
    scenes: [
      "elevatorB1",
      "lobbyB1",
      "lobbyB1B",
      "examRoom1",
      "examRoom1Equipment",
      "examRoom2",
      "examRoom2Equipment",
      "outsideRefraction",
      "refractionRoom1",
      "refractionRoom1Equipment",
      "refractionRoom2",
      "refractionRoom2Equipment",
      "restroomB1",
      "outsideImaging",
      "imagingRoom",
      "imagingEquipment1",
      "imagingEquipment2",
      "imagingEquipment3",
      "imagingEquipment4",
      "imagingEquipment5",
      "outsideMinorSurgery",
      "minorSurgeryRoom",
      "minorSurgeryEquipment",
    ],
  },
  {
    id: "b2",
    label: {
      vi: "TẦNG B2 (HẦM GỬI XE)",
      en: "BASEMENT 2 (PARKING)",
      km: "ជាន់ B2 (ចតយានយុន្ត)"
    },
    icon: Map,
    scenes: ["elevatorB2"],
  },
];

type Props = {
  activeSceneId: SceneId;
  onSceneChange: (sceneId: SceneId) => void;
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
  onReset: () => void;
  onExit: () => void;
  sceneLabels: Record<string, Record<Locale, string>>;
  /** Trang tour có hành trình 360 — mở hộp chọn luồng / khu vực (thay modal quy trình cũ). */
  onOpenJourneySelection?: () => void;
};

const SIDEBAR_TRANSLATIONS: Record<string, Record<Locale, string>> = {
  title: {
    vi: "Sơ đồ Bệnh viện",
    en: "Hospital Map",
    km: "ផែនទីមន្ទីរពេទ្យ"
  },
  journey: {
    vi: "Hành trình",
    en: "Journey",
    km: "ដំណើរ",
  },
  pickJourney: {
    vi: "Chọn hành trình",
    en: "Choose route",
    km: "ជ្រើសផ្លូវ",
  },
  exit: {
    vi: "Thoát",
    en: "Exit",
    km: "ចាកចេញ"
  },
  resetView: {
    vi: "Đặt lại góc nhìn",
    en: "Reset View",
    km: "កំណត់ទិដ្ឋភាពឡើងវិញ"
  },
};

/** Đà Lạt: tầng 2 (phẫu thuật) không có ảnh công khai nên chỉ hiện cảnh thang máy — không ẩn nhóm nào. */
const IS_FLOOR_4_LOCKED = false;

export default function ExperienceSidebar({
  activeSceneId,
  onSceneChange,
  locale,
  onLocaleChange,
  onReset,
  onExit,
  sceneLabels,
  onOpenJourneySelection,
}: Props) {
  const [isOpen, setIsOpen] = useState(true);
  const [expandedGroups, setExpandedGroups] = useState<string[]>(["outdoor", "floor1", "floor2", "floor3", "floor4", "b1", "b2"]);

  const filteredGroups = IS_FLOOR_4_LOCKED 
    ? SCENE_GROUPS.filter(g => g.id !== "floor4")
    : SCENE_GROUPS;

  const toggleGroup = (groupId: string) => {
    setExpandedGroups((prev) =>
      prev.includes(groupId)
        ? prev.filter((id) => id !== groupId)
        : [...prev, groupId]
    );
  };

  const getActiveGroupName = () => {
    const group = SCENE_GROUPS.find(g => g.scenes.includes(activeSceneId));
    return group ? group.label[locale] : "";
  };

  return (
    <>
      <button
        className="immersive360-sidebar-toggle"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Toggle Sidebar"
      >
        {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>

      <aside className={`immersive360-sidebar ${isOpen ? "is-open" : ""}`}>
        <div className="immersive360-sidebar-header">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-200">
              <Monitor className="w-5 h-5" />
            </div>
            <div>
              <div className="immersive360-sidebar-title">{SIDEBAR_TRANSLATIONS.title[locale]}</div>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest leading-none mt-1">{getActiveGroupName()}</p>
            </div>
          </div>
          <button
            className="md:hidden p-1.5 text-slate-400 hover:text-slate-600 transition-colors"
            onClick={() => setIsOpen(false)}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-2 custom-scrollbar">
          {filteredGroups.map((group) => {
            const isExpanded = expandedGroups.includes(group.id);
            const Icon = group.icon;

            return (
              <div key={group.id} className="mb-2">
                <button
                  onClick={() => toggleGroup(group.id)}
                  className="w-full flex items-center justify-between px-5 py-1.5 text-blue-600 hover:bg-blue-50/50 transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-1.5 rounded-md transition-all ${isExpanded ? "bg-blue-600 text-white" : "bg-blue-100 text-blue-600"}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-bold tracking-wider">{group.label[locale]}</span>
                  </div>
                  <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${isExpanded ? "rotate-180" : ""}`} />
                </button>

                <div className={`overflow-hidden transition-all duration-500 ease-in-out ${isExpanded ? "max-h-[1000px] opacity-100" : "max-h-0 opacity-0"}`}>
                  <div className="py-1">
                    {group.scenes.map((sceneId) => {
                      const isActive = activeSceneId === sceneId;
                      return (
                        <button
                          key={sceneId}
                          onClick={() => {
                            onSceneChange(sceneId);
                            if (window.innerWidth < 768) setIsOpen(false);
                          }}
                          className={`immersive360-map-item ${isActive ? "is-active" : ""}`}
                        >
                          <div className={`w-1.5 h-1.5 rounded-full transition-all ${isActive ? "bg-blue-600 scale-125" : "bg-slate-300"}`} />
                          <span className="min-w-0 flex-1 truncate text-left">
                            {sceneLabels[sceneId]?.[locale] || sceneId}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="p-3 bg-slate-50/50 border-t border-slate-100 space-y-2">
          <div className="flex items-center gap-2">
            <select
              className="flex-1 h-9 rounded-full bg-white border border-slate-200 px-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all cursor-pointer"
              value={locale}
              onChange={(e) => onLocaleChange(e.target.value as Locale)}
            >
              <option value="vi">Tiếng Việt</option>
              <option value="en">English</option>
              <option value="km">ភាសាខ្មែរ</option>
            </select>

            <button
              onClick={onReset}
              className="w-9 h-9 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50 hover:text-blue-600 transition-all shadow-sm"
              title={SIDEBAR_TRANSLATIONS.resetView[locale]}
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          <div className="flex gap-2">
            {onOpenJourneySelection ? (
              <button
                type="button"
                onClick={() => {
                  onOpenJourneySelection();
                  if (window.innerWidth < 768) setIsOpen(false);
                }}
                className="flex-1 h-9 rounded-full border border-emerald-200 bg-emerald-600 text-white hover:bg-emerald-700 flex items-center justify-center gap-2 text-xs font-bold transition-all shadow-sm"
              >
                <Route className="w-3.5 h-3.5 shrink-0" aria-hidden />
                {SIDEBAR_TRANSLATIONS.pickJourney[locale]}
              </button>
            ) : (
              <button
                type="button"
                disabled
                className="flex-1 h-9 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center gap-2 text-xs font-bold cursor-not-allowed"
                title={
                  locale === "en"
                    ? "Available on the 360° journey page"
                    : locale === "km"
                      ? "មានតែនៅទំព័រ tour 360°"
                      : "Chỉ dùng trên trang tour 360°"
                }
              >
                <Route className="w-3.5 h-3.5 shrink-0 opacity-50" aria-hidden />
                {SIDEBAR_TRANSLATIONS.journey[locale]}
              </button>
            )}
            <button
              type="button"
              onClick={onExit}
              className="flex-1 h-9 rounded-full bg-red-50 text-red-600 hover:bg-red-600 hover:text-white flex items-center justify-center gap-2 text-xs font-bold transition-all shadow-sm"
            >
              <LogOut className="w-3.5 h-3.5" />
              {SIDEBAR_TRANSLATIONS.exit[locale]}
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}