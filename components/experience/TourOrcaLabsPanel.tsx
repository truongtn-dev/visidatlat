"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
} from "react";
import Link from "next/link";
import QRCode from "qrcode";
import ReactMarkdown from "react-markdown";
import {
  BookMarked,
  Bot,
  Camera,
  ClipboardList,
  Copy,
  Eye,
  Image as ImageIcon,
  Link2,
  Map,
  MessageCircle,
  Mic,
  MicOff,
  Phone,
  Radio,
  ScanLine,
  Sparkles,
  Stethoscope,
  Volume2,
  X,
} from "lucide-react";
import type { Locale, NavigateSceneResult, SceneId } from "../ExperienceImmersiveOutdoor";
import { resolveVoiceCommandToScene } from "@/lib/tourVoiceCommands";
import { normalizeVietnameseVoiceTranscript } from "@/lib/viVoiceTranscriptFix";
import { speakOrcaxReply } from "@/lib/orcaxSpeakReply";
import SimpleEyeTwin3D from "./SimpleEyeTwin3D";
import TourJourneyPickList from "./TourJourneyPickList";
import { TourPeerConnectForm, TourPeerProvider } from "./TourPeerSync";
import type { TourJourneyId } from "@/lib/tourJourneys";
import {
  getJourneyChatPromptSuggestions,
  loadSceneBookmarks,
  loadVisitChecklist,
  MAX_SCENE_BOOKMARKS,
  saveSceneBookmarks,
  saveVisitChecklist,
  sceneBookmarkLabel,
  VISIT_CHECKLIST_ITEMS,
} from "@/lib/orcaxLabPatientExtras";
import { getOrcaLabKnowledgeQuickChips, VISI_HOSPITALS } from "@/lib/visiChatKnowledge";

/** Cùng một pipeline TTS cho chat và cho thông báo sau lệnh cảnh (`/api/orcax-tts` → MP3). */
const speakPanelTts = speakOrcaxReply;

export type VisionFilterMode =
  | "none"
  | "cataract"
  | "glaucoma"
  | "amd"
  | "conjunctivitis";

type ChatMsg = { id: number; role: "user" | "bot"; text: string };

function localeToBcp(locale: Locale): string {
  if (locale === "vi") return "vi-VN";
  if (locale === "km") return "km-KH";
  return "en-US";
}

/** Ngôn ngữ gửi lên /api/visi-chat (Gemini) + Web Speech + TTS. */
const CHAT_LOCALE_OPTIONS: { value: string; label: string }[] = [
  { value: "vi-VN", label: "Tiếng Việt" },
  { value: "en-US", label: "English" },
  { value: "km-KH", label: "ភាសាខ្មែរ" },
  { value: "zh-CN", label: "简体中文" },
  { value: "zh-TW", label: "繁體中文" },
  { value: "ja-JP", label: "日本語" },
  { value: "ko-KR", label: "한국어" },
  { value: "th-TH", label: "ไทย" },
  { value: "fr-FR", label: "Français" },
  { value: "de-DE", label: "Deutsch" },
  { value: "es-ES", label: "Español" },
  { value: "id-ID", label: "Bahasa Indonesia" },
  { value: "ms-MY", label: "Bahasa Melayu" },
];

function chatUiStrings(bcp: string) {
  const l = bcp.toLowerCase();
  if (l.startsWith("vi"))
    return {
      langLabel: "Ngôn ngữ trả lời",
      placeholder: "Nhập câu hỏi…",
      send: "Gửi",
      loading: "Đang trả lời…",
      noReply: "Không nhận được phản hồi. Vui lòng thử lại.",
      netErr: "Lỗi mạng. Kiểm tra kết nối và thử lại.",
    };
  if (l.startsWith("en"))
    return {
      langLabel: "Reply language",
      placeholder: "Ask anything…",
      send: "Send",
      loading: "Replying…",
      noReply: "No reply received. Please try again.",
      netErr: "Network error. Check your connection and try again.",
    };
  if (l.startsWith("zh"))
    return {
      langLabel: "回复语言",
      placeholder: "输入问题…",
      send: "发送",
      loading: "正在回复…",
      noReply: "未收到回复，请重试。",
      netErr: "网络错误，请检查连接。",
    };
  if (l.startsWith("ja"))
    return {
      langLabel: "返答の言語",
      placeholder: "質問を入力…",
      send: "送信",
      loading: "返信中…",
      noReply: "応答を取得できませんでした。",
      netErr: "通信エラーです。接続を確認してください。",
    };
  if (l.startsWith("ko"))
    return {
      langLabel: "응답 언어",
      placeholder: "질문을 입력…",
      send: "보내기",
      loading: "응답 중…",
      noReply: "응답을 받지 못했습니다.",
      netErr: "네트워크 오류입니다. 연결을 확인하세요.",
    };
  return {
    langLabel: "Reply language",
    placeholder: "Ask anything…",
    send: "Send",
    loading: "Replying…",
    noReply: "No reply received. Please try again.",
    netErr: "Network error. Check your connection and try again.",
  };
}

/** Gộp xuống dòng + sửa bullet kiểu "* **Tiêu đề:**" dính một dòng (LLM hay trả về như vậy). */
function normalizeChatMarkdown(text: string): string {
  let t = text
    .replace(/\r\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]+\n/g, "\n")
    .trim();
  t = t.replace(/\s\*\s+\*\*/g, "\n\n- **");
  return t;
}

type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  locale: Locale;
  activeSceneId: SceneId;
  onNavigateScene: (id: SceneId) => Promise<NavigateSceneResult>;
  /** Đồng bộ từ WebRTC — tránh broadcast vòng lặp (tuỳ parent). */
  onRemoteTourScene?: (id: SceneId) => void;
  visionFilter: VisionFilterMode;
  onVisionFilterChange: (m: VisionFilterMode) => void;
  /** Khi đang theo hành trình chỉ đường — QR gồm `journey` + `step` + `scene`. */
  journeyForQr?: { id: string; stepIndex: number } | null;
  /** Tab “Hành trình” — chọn luồng chỉ đường 360° (chỉ trang có `journey` trên URL). */
  onJourneyPick?: (id: TourJourneyId) => void;
  /** Mở panel và nhảy tab (vd. sidebar “Chọn hành trình” → "5"). */
  forcedOrcaSection?: "1" | "2" | "3" | "4" | "5" | null;
  onForcedOrcaSectionConsumed?: () => void;
};

export default function TourOrcaLabsPanel({
  isOpen: open,
  onOpenChange,
  locale,
  activeSceneId,
  onNavigateScene,
  onRemoteTourScene,
  visionFilter,
  onVisionFilterChange,
  journeyForQr = null,
  onJourneyPick,
  forcedOrcaSection = null,
  onForcedOrcaSectionConsumed,
}: Props) {
  const panelId = useId();
  const [section, setSection] = useState<"1" | "2" | "3" | "4" | "5">("1");
  const [peerBootstrapped, setPeerBootstrapped] = useState(false);

  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  const [listeningChat, setListeningChat] = useState(false);
  const [listeningNav, setListeningNav] = useState(false);
  /** Câu Web Speech vừa nhận (lệnh cảnh) — giúp thấy khi ồn / nhận sai. */
  const [lastNavHeard, setLastNavHeard] = useState<string | null>(null);
  const recogRef = useRef<{
    start: () => void;
    stop: () => void;
    onresult: ((ev: Event) => void) | null;
    onerror: ((ev: Event) => void) | null;
    onend: (() => void) | null;
  } | null>(null);

  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [selfieLoading, setSelfieLoading] = useState(false);
  const [selfieResult, setSelfieResult] = useState<string | null>(null);
  const [selfieWebcamOpen, setSelfieWebcamOpen] = useState(false);
  const selfieCaptureInputRef = useRef<HTMLInputElement>(null);
  const selfieGalleryInputRef = useRef<HTMLInputElement>(null);
  const selfieVideoRef = useRef<HTMLVideoElement>(null);
  const selfieStreamRef = useRef<MediaStream | null>(null);
  const [eye3dOpen, setEye3dOpen] = useState(false);
  const [chatLocaleBcp, setChatLocaleBcp] = useState(() => localeToBcp(locale));

  const knowledgeChips = useMemo(() => getOrcaLabKnowledgeQuickChips(), []);
  const journeyPrompts = useMemo(
    () =>
      getJourneyChatPromptSuggestions(
        locale,
        journeyForQr?.id ?? null,
        journeyForQr != null ? journeyForQr.stepIndex : null,
      ),
    [locale, journeyForQr?.id, journeyForQr?.stepIndex],
  );

  const [visitDone, setVisitDone] = useState<Record<string, boolean>>({});
  const [bookmarks, setBookmarks] = useState<{ sceneId: string; savedAt: number }[]>([]);
  const [copyHint, setCopyHint] = useState<string | null>(null);

  const tourUrl = useMemo(() => {
    if (typeof window === "undefined") return "";
    const p = new URLSearchParams();
    p.set("scene", activeSceneId);
    if (journeyForQr?.id) {
      p.set("journey", journeyForQr.id);
      p.set("step", String(Math.max(0, journeyForQr.stepIndex)));
    }
    return `${window.location.origin}${window.location.pathname}?${p.toString()}`;
  }, [activeSceneId, journeyForQr?.id, journeyForQr?.stepIndex]);

  useEffect(() => {
    if (!open || !tourUrl) return;
    void QRCode.toDataURL(tourUrl, { margin: 1, width: 160 }).then(setQrDataUrl);
  }, [open, tourUrl]);

  useEffect(() => {
    if (!open || typeof window === "undefined") return;
    setVisitDone(loadVisitChecklist());
    setBookmarks(loadSceneBookmarks());
  }, [open]);

  const toggleVisitItem = useCallback((id: string) => {
    setVisitDone((prev) => {
      const n = { ...prev, [id]: !prev[id] };
      saveVisitChecklist(n);
      return n;
    });
  }, []);

  const addBookmark = useCallback(() => {
    const id = activeSceneId;
    setBookmarks((prev) => {
      const next = [{ sceneId: id, savedAt: Date.now() }, ...prev.filter((b) => b.sceneId !== id)].slice(
        0,
        MAX_SCENE_BOOKMARKS,
      );
      saveSceneBookmarks(next);
      return next;
    });
  }, [activeSceneId]);

  const removeBookmark = useCallback((sceneId: string) => {
    setBookmarks((prev) => {
      const next = prev.filter((b) => b.sceneId !== sceneId);
      saveSceneBookmarks(next);
      return next;
    });
  }, []);

  const copyTourUrl = useCallback(async () => {
    if (!tourUrl) return;
    try {
      await navigator.clipboard.writeText(tourUrl);
      setCopyHint(
        locale === "en" ? "Link copied." : locale === "km" ? "បានចម្លងតំណ។" : "Đã copy link tour.",
      );
      window.setTimeout(() => setCopyHint(null), 2200);
    } catch {
      setCopyHint(
        locale === "en"
          ? "Could not copy — select the URL manually."
          : locale === "km"
            ? "មិនអាចចម្លង — ជ្រើស URL ដោយដៃ។"
            : "Không copy được — thử chọn URL thủ công.",
      );
      window.setTimeout(() => setCopyHint(null), 3200);
    }
  }, [tourUrl, locale]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    setChatLocaleBcp(localeToBcp(locale));
  }, [locale]);

  useEffect(() => {
    if (section === "4") setPeerBootstrapped(true);
  }, [section]);

  const forcedSectionConsumedRef = useRef(onForcedOrcaSectionConsumed);
  forcedSectionConsumedRef.current = onForcedOrcaSectionConsumed;
  useEffect(() => {
    if (forcedOrcaSection == null) return;
    setSection(forcedOrcaSection);
    forcedSectionConsumedRef.current?.();
  }, [forcedOrcaSection]);

  useEffect(() => {
    if (section === "5" && !onJourneyPick) setSection("1");
  }, [section, onJourneyPick]);

  useEffect(() => {
    return () => {
      selfieStreamRef.current?.getTracks().forEach((t) => t.stop());
      selfieStreamRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!selfieWebcamOpen || !selfieVideoRef.current || !selfieStreamRef.current) return;
    const v = selfieVideoRef.current;
    v.srcObject = selfieStreamRef.current;
    void v.play().catch(() => {
      /* AbortError khi đóng sớm — bỏ qua */
    });
  }, [selfieWebcamOpen]);

  const chatUi = chatUiStrings(chatLocaleBcp);

  const sendChat = useCallback(
    async (text: string) => {
      const t = text.trim();
      if (!t) return;
      // Pre-unlock Audio playback during user click gesture
      if (typeof window !== "undefined") {
        try {
          const dummy = new Audio(
            "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA",
          );
          dummy.volume = 0.01;
          void dummy.play().catch(() => {});
        } catch {
          /* noop */
        }
      }
      const id = Date.now();
      const ui = chatUiStrings(chatLocaleBcp);
      setMessages((m) => [...m, { id, role: "user", text: t }]);
      setChatLoading(true);
      try {
        const res = await fetch("/api/visi-chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: t, locale: chatLocaleBcp }),
        });
        const data = (await res.json()) as { reply?: string; ok?: boolean };
        const reply =
          typeof data.reply === "string" ? data.reply : ui.noReply;
        setMessages((m) => [...m, { id: id + 1, role: "bot", text: reply }]);
        void speakPanelTts(reply, chatLocaleBcp);
      } catch {
        setMessages((m) => [...m, { id: id + 1, role: "bot", text: ui.netErr }]);
      } finally {
        setChatLoading(false);
      }
    },
    [chatLocaleBcp],
  );

  const startRecognition = useCallback(
    (mode: "chat" | "nav") => {
      const win = window as unknown as {
        SpeechRecognition?: new () => SpeechRecLike;
        webkitSpeechRecognition?: new () => SpeechRecLike;
      };
      type SpeechRecLike = {
        lang: string;
        interimResults: boolean;
        maxAlternatives: number;
        continuous: boolean;
        onresult: ((ev: Event) => void) | null;
        onerror: ((ev: Event) => void) | null;
        onend: (() => void) | null;
        start: () => void;
        stop: () => void;
      };
      const SR = win.SpeechRecognition || win.webkitSpeechRecognition;
      if (!SR) {
        alert("Trình duyệt không hỗ trợ nhận dạng giọng nói.");
        return;
      }
      const r = new SR();
      r.lang = mode === "chat" ? chatLocaleBcp : localeToBcp(locale);
      r.interimResults = false;
      r.maxAlternatives = 1;
      r.continuous = false;
      r.onresult = (ev: Event) => {
        const result = ev as unknown as { results: Array<Array<{ transcript: string }>> };
        const raw = result.results[0]?.[0]?.transcript?.trim() || "";
        const langForFix = mode === "chat" ? chatLocaleBcp : localeToBcp(locale);
        const transcript =
          langForFix.toLowerCase().startsWith("vi") ?
            normalizeVietnameseVoiceTranscript(raw)
          : raw;
        if (mode === "chat") {
          setListeningChat(false);
          void sendChat(transcript);
        } else {
          setListeningNav(false);
          void (async () => {
            const scene = resolveVoiceCommandToScene(transcript);
            if (!scene) {
              void speakPanelTts(
                "Mình chưa hiểu cảnh bạn muốn. Thử nói: sảnh, tiểu phẫu, hoặc ngoài trời.",
                "vi-VN",
              );
              return;
            }
            const nav = await onNavigateScene(scene as SceneId);
            if (nav.ok) {
              void speakPanelTts("Đã chuyển cảnh cho bạn.", "vi-VN");
            } else if (nav.reason === "floor4_locked") {
              void speakPanelTts(
                "Khu phẫu thuật tầng bốn đang tạm khóa trên tour này. Bạn có thể nói tiểu phẫu, xét nghiệm, sảnh, hoặc chọn cảnh ở menu bên trái.",
                "vi-VN",
              );
            } else if (nav.reason === "no_viewer") {
              void speakPanelTts(
                "Ảnh ba trăm sáu mươi độ đang tải, bạn thử lại sau vài giây.",
                "vi-VN",
              );
            } else {
              void speakPanelTts(
                "Không tải được ảnh cảnh đó. Thử cảnh khác hoặc kiểm tra mạng.",
                "vi-VN",
              );
            }
          })();
        }
      };
      r.onerror = () => {
        setListeningChat(false);
        setListeningNav(false);
      };
      r.onend = () => {
        setListeningChat(false);
        setListeningNav(false);
      };
      recogRef.current = r;
      if (mode === "chat") setListeningChat(true);
      else setListeningNav(true);
      r.start();
    },
    [locale, onNavigateScene, sendChat, chatLocaleBcp],
  );

  const stopRecognition = useCallback(() => {
    try {
      recogRef.current?.stop();
    } catch {
      /* noop */
    }
    setListeningChat(false);
    setListeningNav(false);
  }, []);

  const onSelfie = useCallback(async (file: File | null) => {
    if (!file) return;
    setSelfieLoading(true);
    setSelfieResult(null);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const r = new FileReader();
        r.onload = () => resolve(String(r.result));
        r.onerror = () => reject(new Error("read"));
        r.readAsDataURL(file);
      });
      const mime = file.type || "image/jpeg";
      const res = await fetch("/api/visi-eye-screen", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64: dataUrl, mimeType: mime }),
      });
      const data = (await res.json()) as { ok?: boolean; reply?: string; error?: string };
      setSelfieResult(data.reply || data.error || "Không có kết quả.");
    } catch {
      setSelfieResult("Lỗi tải ảnh lên.");
    } finally {
      setSelfieLoading(false);
    }
  }, []);

  const closeSelfieWebcam = useCallback(() => {
    selfieStreamRef.current?.getTracks().forEach((t) => t.stop());
    selfieStreamRef.current = null;
    if (selfieVideoRef.current) selfieVideoRef.current.srcObject = null;
    setSelfieWebcamOpen(false);
  }, []);

  const openSelfieWebcam = useCallback(async () => {
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      alert("Trình duyệt không hỗ trợ camera trực tiếp. Dùng nút chọn ảnh hoặc chụp trên điện thoại.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      selfieStreamRef.current = stream;
      setSelfieWebcamOpen(true);
    } catch {
      alert("Không bật được camera. Kiểm tra quyền trình duyệt hoặc thử nút chọn ảnh / camera trên điện thoại.");
    }
  }, []);

  const snapSelfieFromWebcam = useCallback(() => {
    const v = selfieVideoRef.current;
    if (!v || v.videoWidth < 8) return;
    const canvas = document.createElement("canvas");
    canvas.width = v.videoWidth;
    canvas.height = v.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(v, 0, 0);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const file = new File([blob], "selfie-mat.jpg", { type: "image/jpeg" });
        closeSelfieWebcam();
        void onSelfie(file);
      },
      "image/jpeg",
      0.92,
    );
  }, [closeSelfieWebcam, onSelfie]);

  const onSelfieFileInputChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const f = e.target.files?.[0] ?? null;
      e.target.value = "";
      void onSelfie(f);
    },
    [onSelfie],
  );

  return (
    <TourPeerProvider
      peerActive={peerBootstrapped}
      activeSceneId={activeSceneId}
      onRemoteScene={(id) =>
        (onRemoteTourScene || onNavigateScene)(id as SceneId)
      }
    >
      {!open && (
        <button
          type="button"
          className="immersive360-orca-fab"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => onOpenChange(true)}
        >
          <Sparkles className="w-6 h-6" aria-hidden />
          <span className="immersive360-orca-fab-label">OrcaX AI</span>
        </button>
      )}

      {open && (
        <div
          id={panelId}
          className="immersive360-orca-panel"
          role="dialog"
          aria-label="OrcaX — trợ lý & công cụ tour"
          onClick={(e) => {
            if (e.target === e.currentTarget) onOpenChange(false);
          }}
        >
          <div className="immersive360-orca-panel-inner flex flex-col min-h-0 h-full">
            <div className="immersive360-orca-panel-head shrink-0">
              <div className="min-w-0 pr-1">
                <p className="text-[10px] sm:text-xs font-bold uppercase tracking-widest text-blue-600">
                  OrcaX Lab
                </p>
                <h2 className="immersive360-orca-title mt-1 text-slate-900">
                  Trợ lý & công cụ tour 360°
                </h2>
              </div>
              <button
                type="button"
                className="p-2 rounded-full hover:bg-slate-100 text-slate-500"
                onClick={() => onOpenChange(false)}
                aria-label="Đóng"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="immersive360-orca-tabs shrink-0">
              {(
                [
                  ["1", "Tương tác", MessageCircle],
                  ["2", "Trải nghiệm", Eye],
                  ["3", "Tầm soát", Stethoscope],
                  ["4", "Kết nối", Link2],
                  ...(onJourneyPick ? ([["5", "Hành trình", Map]] as const) : []),
                ] as const
              ).map(([id, label, Icon]) => (
                <button
                  key={id}
                  type="button"
                  className={`immersive360-orca-tab ${section === id ? "is-active" : ""}`}
                  onClick={() => setSection(id as "1" | "2" | "3" | "4" | "5")}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {label}
                </button>
              ))}
            </div>

            <div className="immersive360-orca-body custom-scrollbar flex flex-col flex-1 min-h-0">
              {section === "1" && (
                <div className="flex flex-col flex-1 min-h-0 gap-3">
                  <p className="text-xs text-slate-600 leading-relaxed shrink-0">
                    {chatLocaleBcp.toLowerCase().startsWith("vi")
                      ? "Trợ lý đa ngôn ngữ: hỏi tự do (mắt, VISI, tour 360°, kiến thức phổ thông ngắn…). Giọng đọc TTS và mic theo ngôn ngữ bạn chọn."
                      : "Multilingual assistant — ask about eyes, VISI, the 360° tour, or brief general questions. TTS and mic follow the language you select below."}
                  </p>

                  <details className="shrink-0 group rounded-xl border border-slate-200 bg-slate-50/90 open:bg-white open:ring-1 open:ring-slate-200">
                    <summary className="cursor-pointer list-none px-2.5 py-2 text-[11px] font-bold text-slate-800 flex items-center gap-2 [&::-webkit-details-marker]:hidden">
                      <ClipboardList className="w-3.5 h-3.5 shrink-0 text-slate-600" aria-hidden />
                      {locale === "en"
                        ? "Visit checklist (saved on this device)"
                        : locale === "km"
                          ? "បញ្ជីមុនមកពិនិត្យ (រក្សាទុកនៅឧបករណ៍នេះ)"
                          : "Chuẩn bị đến khám (lưu trên thiết bị này)"}
                      <span className="ml-auto text-[10px] font-semibold text-slate-500 group-open:hidden">
                        {locale === "en" ? "Tap" : "▼"}
                      </span>
                    </summary>
                    <ul className="space-y-2 border-t border-slate-100 px-2.5 pb-2.5 pt-1 max-h-[min(38vh,220px)] overflow-y-auto">
                      {VISIT_CHECKLIST_ITEMS.map((it) => (
                        <li key={it.id} className="flex items-start gap-2">
                          <input
                            type="checkbox"
                            id={`${panelId}-visit-${it.id}`}
                            checked={!!visitDone[it.id]}
                            onChange={() => toggleVisitItem(it.id)}
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded border-slate-300"
                          />
                          <label
                            htmlFor={`${panelId}-visit-${it.id}`}
                            className="text-[11px] leading-snug text-slate-700 cursor-pointer"
                          >
                            {it.label[locale] ?? it.label.vi}
                          </label>
                        </li>
                      ))}
                    </ul>
                  </details>

                  <div className="shrink-0 space-y-1.5">
                    <p className="text-[10px] font-bold text-slate-600">
                      {locale === "en" ? "Suggested prompts" : locale === "km" ? "សំណួរណែនាំ" : "Gợi ý câu hỏi"}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {journeyPrompts.map((text, i) => (
                        <button
                          key={`j-${i}`}
                          type="button"
                          className="rounded-lg border border-blue-200 bg-blue-50/90 px-2 py-1 text-left text-[10px] font-semibold text-blue-900 hover:bg-blue-100 max-w-full"
                          onClick={() => setInput(text)}
                        >
                          {text.length > 72 ? `${text.slice(0, 72)}…` : text}
                        </button>
                      ))}
                      {(locale === "en"
                        ? [
                            "How do I book an eye exam at VISI Da Lat?",
                            "What are signs of an eye emergency?",
                          ]
                        : locale === "km"
                          ? [
                              "តើខ្ញុំអាចកក់កាលវិភាគពិនិត្យភ្នែកនៅ VISI យ៉ាងដូចម្តេច?",
                              "តើសញ្ញាអាសន្នភ្នែកមានអ្វីខ្លះ?",
                            ]
                          : [
                              "Tôi muốn đặt lịch khám mắt tại VISI Đà Lạt.",
                              "Dấu hiệu cấp cứu nhãn khoa là gì?",
                            ]
                      ).map((text, i) => (
                        <button
                          key={`s-${i}`}
                          type="button"
                          className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-left text-[10px] font-semibold text-slate-800 hover:bg-slate-50"
                          onClick={() => setInput(text)}
                        >
                          {text}
                        </button>
                      ))}
                      {knowledgeChips.map((chip) => (
                        <button
                          key={chip.id}
                          type="button"
                          className="rounded-lg border border-emerald-200 bg-emerald-50/90 px-2 py-1 text-left text-[10px] font-semibold text-emerald-900 hover:bg-emerald-100 max-w-full"
                          onClick={() => setInput(chip.prompt)}
                          title={chip.prompt}
                        >
                          {chip.title}
                        </button>
                      ))}
                    </div>
                    {locale !== "vi" && (
                      <p className="text-[9px] text-slate-500">
                        {locale === "en"
                          ? "VISI quick cards send Vietnamese prompts (best match for the local knowledge base)."
                          : "កាត VISI ប្រើប្រយោគភាសាវៀតណាម — សូមប្តូរភាសាជជែកខាងក្រោមទៅ «Tiếng Việt» បើចង់ចម្លងដូចគ្នា។"}
                      </p>
                    )}
                  </div>

                  <div className="shrink-0">
                    <label className="block text-[10px] font-bold uppercase tracking-wide text-slate-500 mb-1">
                      {chatUi.langLabel}
                    </label>
                    <select
                      value={chatLocaleBcp}
                      onChange={(e) => setChatLocaleBcp(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800"
                    >
                      {CHAT_LOCALE_OPTIONS.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div
                    ref={listRef}
                    role="log"
                    aria-relevant="additions"
                    aria-label={
                      locale === "en"
                        ? "Chat replies"
                        : locale === "km"
                          ? "ការឆ្លើយតបជជែក"
                          : "Khung trả lời chat"
                    }
                    className="flex-1 min-h-[max(280px,min(52vh,520px))] overflow-y-auto rounded-xl border border-slate-200 bg-white p-3 text-sm space-y-2"
                  >
                    {messages.length === 0 && (
                      <p className="text-slate-400 text-xs">
                        {chatLocaleBcp.toLowerCase().startsWith("vi")
                          ? "Thử hỏi: đục thủy tinh thể, đặt lịch, hoặc một câu chào…"
                          : "Try: cataracts, booking, or a quick greeting…"}
                      </p>
                    )}
                    {messages.map((m) => (
                      <div
                        key={m.id}
                        className={
                          m.role === "user" ? "flex justify-end" : "flex justify-start"
                        }
                      >
                        {m.role === "user" ? (
                          <span className="inline-block rounded-lg px-3 py-1.5 max-w-[95%] bg-blue-600 text-white whitespace-pre-wrap text-left">
                            {m.text}
                          </span>
                        ) : (
                          <div className="max-w-[95%] rounded-lg px-3 py-2 bg-slate-100 text-slate-800 text-left space-y-1.5">
                            <div className="visi-chat-md text-[13px] leading-snug">
                              <ReactMarkdown>{normalizeChatMarkdown(m.text)}</ReactMarkdown>
                            </div>
                            <div className="flex justify-end pt-1">
                              <button
                                type="button"
                                title="Đọc câu trả lời này bằng giọng nói"
                                onClick={() => void speakPanelTts(m.text, chatLocaleBcp)}
                                className="inline-flex items-center gap-1.5 text-[11px] text-indigo-700 hover:text-indigo-900 font-semibold bg-white/90 hover:bg-white px-2.5 py-1 rounded-md border border-slate-200 shadow-sm transition-all active:scale-95"
                              >
                                <Volume2 className="w-3.5 h-3.5 shrink-0 text-indigo-600" />
                                <span>Đọc bằng giọng nói</span>
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                    {chatLoading && (
                      <p className="text-xs text-slate-400">{chatUi.loading}</p>
                    )}
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <input
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          void sendChat(input);
                          setInput("");
                        }
                      }}
                      className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm"
                      placeholder={chatUi.placeholder}
                      aria-label={chatUi.placeholder}
                    />
                    <button
                      type="button"
                      className="px-3 py-2 rounded-xl bg-blue-600 text-white text-sm font-bold"
                      disabled={chatLoading}
                      onClick={() => {
                        void sendChat(input);
                        setInput("");
                      }}
                    >
                      {chatUi.send}
                    </button>
                  </div>
                  <div className="flex flex-row flex-nowrap gap-2 shrink-0 pt-2 border-t border-slate-100 pb-1">
                    <button
                      type="button"
                      className="flex-1 min-w-0 inline-flex items-center justify-center gap-1.5 px-2 py-2.5 rounded-xl bg-emerald-50 text-emerald-800 text-[11px] font-bold border border-emerald-200 sm:gap-2 sm:px-3 sm:text-xs"
                      onClick={() => (listeningChat ? stopRecognition() : startRecognition("chat"))}
                    >
                      {listeningChat ? <MicOff className="w-4 h-4 shrink-0" /> : <Mic className="w-4 h-4 shrink-0" />}
                      <span className="truncate sm:whitespace-normal sm:text-center">
                        {listeningChat ? "Dừng mic" : "Nói cho bot (chat)"}
                      </span>
                    </button>
                    <button
                      type="button"
                      className="flex-1 min-w-0 inline-flex items-center justify-center gap-1.5 px-2 py-2.5 rounded-xl bg-amber-50 text-amber-900 text-[11px] font-bold border border-amber-200 sm:gap-2 sm:px-3 sm:text-xs"
                      onClick={() => (listeningNav ? stopRecognition() : startRecognition("nav"))}
                    >
                      <Radio className="w-4 h-4 shrink-0" />
                      <span className="truncate sm:whitespace-normal sm:text-center">
                        {listeningNav ? "Đang nghe…" : "Lệnh cảnh"}
                      </span>
                    </button>
                  </div>
                  {lastNavHeard != null && lastNavHeard !== "" && (
                    <p className="text-[10px] text-slate-500 text-center leading-snug px-1">
                      Vừa nghe: &quot;{lastNavHeard}&quot;
                      <span className="block text-slate-400 mt-0.5">
                        Ở chỗ ồn, máy có thể nghe sai — thử tai nghe, nói gần mic, hoặc chọn cảnh ở menu trái.
                      </span>
                    </p>
                  )}
                </div>
              )}

              {section === "2" && (
                <div className="space-y-4">
                  <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3">
                    <p className="text-xs font-bold text-slate-900 mb-2 flex items-center gap-2">
                      <BookMarked className="w-4 h-4 shrink-0 text-amber-800" aria-hidden />
                      {locale === "en"
                        ? "Saved scenes (this device)"
                        : locale === "km"
                          ? "រក្សាទុកឈុត (ឧបករណ៍នេះ)"
                          : "Đánh dấu cảnh (lưu trên thiết bị này)"}
                    </p>
                    <button
                      type="button"
                      onClick={addBookmark}
                      className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 text-left text-[11px] font-bold text-amber-950 hover:bg-amber-50"
                    >
                      {locale === "en"
                        ? `Save current scene — ${sceneBookmarkLabel(activeSceneId, locale)}`
                        : locale === "km"
                          ? `រក្សាទុកឈុតនេះ — ${sceneBookmarkLabel(activeSceneId, locale)}`
                          : `Lưu cảnh hiện tại — ${sceneBookmarkLabel(activeSceneId, locale)}`}
                    </button>
                    {bookmarks.length === 0 ? (
                      <p className="text-[10px] text-slate-600 mt-2 leading-snug">
                        {locale === "en"
                          ? "No bookmarks yet. Save a few favorite spots to jump back quickly."
                          : locale === "km"
                            ? "មិនទាន់មាន — រក្សាទុកឈុតដែលចូលចិត្ត។"
                            : "Chưa có cảnh đã lưu. Bấm nút trên để đánh dấu vài điểm hay quay lại."}
                      </p>
                    ) : (
                      <ul className="mt-2 space-y-2 max-h-[min(36vh,240px)] overflow-y-auto pr-0.5">
                        {bookmarks.map((b) => (
                          <li
                            key={b.sceneId}
                            className="flex flex-wrap items-center gap-2 rounded-lg border border-amber-100 bg-white/90 px-2 py-1.5"
                          >
                            <span className="text-[11px] font-semibold text-slate-800 min-w-0 flex-1">
                              {sceneBookmarkLabel(b.sceneId, locale)}
                            </span>
                            <button
                              type="button"
                              className="shrink-0 rounded-lg bg-blue-600 px-2 py-1 text-[10px] font-bold text-white hover:bg-blue-700"
                              onClick={() => void onNavigateScene(b.sceneId as SceneId)}
                            >
                              {locale === "en" ? "Go" : locale === "km" ? "ទៅ" : "Tới cảnh"}
                            </button>
                            <button
                              type="button"
                              className="shrink-0 rounded-lg border border-slate-200 px-2 py-1 text-[10px] font-bold text-slate-600 hover:bg-slate-50"
                              onClick={() => removeBookmark(b.sceneId)}
                            >
                              {locale === "en" ? "Remove" : locale === "km" ? "លុប" : "Xóa"}
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-700 mb-2 flex items-center gap-2">
                      <Eye className="w-4 h-4" /> Mô phỏng thị giác
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {(
                        [
                          ["none", "Bình thường"],
                          ["cataract", "Đục TTT (mờ)"],
                          ["glaucoma", "Glaucoma (tối biên)"],
                          ["amd", "AMD (trung tâm)"],
                          ["conjunctivitis", "Viêm kết mạc (đỏ nhẹ)"],
                        ] as const
                      ).map(([k, lab]) => (
                        <button
                          key={k}
                          type="button"
                          className={`px-3 py-2 rounded-xl text-xs font-bold border ${
                            visionFilter === k
                              ? "bg-blue-600 text-white border-blue-600"
                              : "bg-white border-slate-200 text-slate-700"
                          }`}
                          onClick={() => onVisionFilterChange(k)}
                        >
                          {lab}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => setEye3dOpen(true)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-bold"
                    >
                      <Bot className="w-4 h-4" /> Mắt 3D trong phòng trưng bày
                    </button>
                    <p className="text-[11px] text-slate-500 mt-2">
                      Mô hình mắt giải phẫu (giác mạc trong, mống, đồng tử) trong phòng ảnh tối — xoay để xem.
                    </p>
                  </div>
                </div>
              )}

              {section === "3" && (
                <div className="space-y-4">
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Ảnh mắt được AI đọc theo hướng <strong>sàng lọc &amp; gợi ý loại trừ</strong> (tham chiếu các nhóm bệnh lý nhãn khoa thường gặp),{" "}
                    <strong>không phải chẩn đoán xác định</strong> và không thay khám bác sĩ. Câu hỏi chat dạng text được ghi nhận thống kê phía server (tần suất / chủ đề).
                  </p>
                  <div className="rounded-xl border border-dashed border-slate-300 p-4 bg-white">
                    <p className="text-xs font-bold text-slate-800 mb-2 flex items-center gap-2">
                      <ScanLine className="w-4 h-4" /> AI Selfie sàng lọc
                    </p>
                    <p className="text-[11px] text-slate-500 mb-3">
                      Chụp cận vùng mắt (đủ sáng, không lóa). Trên máy tính có thể dùng webcam; trên điện thoại có thể mở camera hoặc chọn ảnh có sẵn.
                    </p>
                    <input
                      ref={selfieCaptureInputRef}
                      type="file"
                      accept="image/*"
                      capture="user"
                      className="sr-only"
                      aria-hidden
                      tabIndex={-1}
                      disabled={selfieLoading}
                      onChange={onSelfieFileInputChange}
                    />
                    <input
                      ref={selfieGalleryInputRef}
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      aria-hidden
                      tabIndex={-1}
                      disabled={selfieLoading}
                      onChange={onSelfieFileInputChange}
                    />
                    <div className="flex flex-col sm:flex-row flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={selfieLoading}
                        onClick={() => void openSelfieWebcam()}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-[11px] font-bold text-blue-900 hover:bg-blue-100 disabled:opacity-50"
                      >
                        <Camera className="h-4 w-4 shrink-0" aria-hidden />
                        Webcam (máy tính)
                      </button>
                      <button
                        type="button"
                        disabled={selfieLoading}
                        onClick={() => selfieCaptureInputRef.current?.click()}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-[11px] font-bold text-emerald-900 hover:bg-emerald-100 disabled:opacity-50"
                      >
                        <Camera className="h-4 w-4 shrink-0" aria-hidden />
                        Camera / chụp (điện thoại)
                      </button>
                      <button
                        type="button"
                        disabled={selfieLoading}
                        onClick={() => selfieGalleryInputRef.current?.click()}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] font-bold text-slate-800 hover:bg-slate-100 disabled:opacity-50"
                      >
                        <ImageIcon className="h-4 w-4 shrink-0" aria-hidden />
                        Chọn ảnh từ máy
                      </button>
                    </div>
                    {selfieLoading && <p className="text-xs text-slate-500 mt-2">Đang phân tích…</p>}
                    {selfieResult && (
                      <div className="mt-2 max-h-[min(60vh,480px)] overflow-y-auto border-t border-slate-100 pt-2 pr-1">
                        <div className="visi-chat-md text-[12px] leading-snug text-slate-700">
                          <ReactMarkdown>{normalizeChatMarkdown(selfieResult)}</ReactMarkdown>
                        </div>
                        <p className="mt-2 text-[10px] text-slate-500 leading-snug">
                          {locale === "en"
                            ? "If you have sudden vision loss, severe eye pain, double vision, or eye injury — seek urgent care or call a VISI hotline (Connect tab), not only this on-screen result."
                            : locale === "km"
                              ? "បើមានការបាត់បង់ភ្លឺភ្នែកភ្លាមៗ ឈឺខ្លាំង ឃើញពីរ ឬរបួសភ្នែក — សូមទៅពេទ្យបន្ទាន់ ឬហៅលេខ VISI (ផ្ទាំង «ភ្ជាប់») កុំពឹងតែលទ្ធផលនៅលើអេក្រង់។"
                              : "Nếu có dấu hiệu đau đỏ, mờ đột ngột, nhìn đôi hoặc chấn thương mắt — hãy liên hệ cấp cứu / hotline VISI (tab Kết nối) thay vì chỉ dựa vào kết quả trên màn hình."}
                        </p>
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-800 mb-2">Kiểm tra thị lực & mù màu (mở tab mới)</p>
                    <div className="flex flex-col gap-2">
                      <Link
                        href="/ai-tam-soat/kiem-tra-thi-luc"
                        className="text-sm text-blue-600 font-semibold hover:underline"
                        target="_blank"
                        rel="noreferrer"
                      >
                        Kiểm tra thị lực
                      </Link>
                      <Link
                        href="/minigame/test-mu-mau"
                        className="text-sm text-blue-600 font-semibold hover:underline"
                        target="_blank"
                        rel="noreferrer"
                      >
                        Kiểm tra mù màu (Ishihara)
                      </Link>
                      <Link
                        href="/minigame/do-nhay-tuong-phan"
                        className="text-sm text-blue-600 font-semibold hover:underline"
                        target="_blank" 
                        rel="noreferrer"
                      >
                        Độ nhạy tương phản
                      </Link>
                      <Link
                        href="/minigame/a-eye"
                        className="text-sm text-blue-600 font-semibold hover:underline"
                        target="_blank"
                        rel="noreferrer"
                      >
                        A-Eye — bài test nâng cao
                      </Link>
                    </div>
                  </div>
                </div>
              )}

              {section === "4" && (
                <div className="space-y-4">
                  <TourPeerConnectForm />
                  <div className="rounded-xl border border-slate-200 p-3 bg-white">
                    <p className="text-xs font-bold text-slate-800 mb-2 flex items-center gap-2">
                      <Phone className="w-4 h-4 shrink-0 text-emerald-700" aria-hidden />
                      {locale === "en" ? "VISI hotlines" : locale === "km" ? "លេខទូរស័ព្ទ VISI" : "Hotline VISI"}
                    </p>
                    <ul className="space-y-3">
                      {VISI_HOSPITALS.map((h) => {
                        const tel = h.hotline.replace(/\s/g, "");
                        return (
                          <li key={h.id} className="text-[11px] leading-snug border-b border-slate-100 last:border-0 pb-2 last:pb-0">
                            <p className="font-bold text-slate-900">{h.name}</p>
                            <a
                              href={`tel:${tel}`}
                              className="mt-0.5 inline-block font-bold text-blue-600 hover:underline"
                            >
                              {h.hotline}
                            </a>
                            <p className="text-[10px] text-slate-500 mt-0.5">{h.address}</p>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                  <div className="rounded-xl border border-slate-200 p-3 bg-slate-50/80">
                    <p className="text-xs font-bold text-slate-800 mb-2">
                      {locale === "en" ? "Share this tour link" : locale === "km" ? "ចែករំលែកតំណ tour" : "Copy link tour này"}
                    </p>
                    <p className="text-[10px] text-slate-600 break-all mb-2">{tourUrl || "…"}</p>
                    <button
                      type="button"
                      onClick={() => void copyTourUrl()}
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2 text-[11px] font-bold text-slate-800 hover:bg-slate-50"
                    >
                      <Copy className="w-4 h-4 shrink-0" aria-hidden />
                      {locale === "en" ? "Copy link" : locale === "km" ? "ចម្លងតំណ" : "Copy link"}
                    </button>
                    {copyHint != null && copyHint !== "" && (
                      <p className="mt-2 text-[10px] font-semibold text-emerald-800">{copyHint}</p>
                    )}
                  </div>
                  <div className="rounded-xl border border-slate-200 p-3 bg-white">
                    <p className="text-xs font-bold text-slate-800 mb-2">
                      QR O2O — {journeyForQr?.id ? "cảnh + hành trình chỉ đường" : "mở đúng cảnh này"}
                    </p>
                    <p className="text-[10px] text-slate-500 break-all mb-2">{tourUrl}</p>
                    {qrDataUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={qrDataUrl} alt="QR tour" className="w-40 h-40 mx-auto" />
                    ) : (
                      <p className="text-xs text-slate-400">Đang tạo QR…</p>
                    )}
                  </div>
                </div>
              )}

              {section === "5" && onJourneyPick && (
                <div className="flex flex-col flex-1 min-h-0 gap-2">
                  <p className="text-xs font-bold text-slate-800 flex items-center gap-2 shrink-0">
                    <Map className="w-4 h-4" /> Hành trình chỉ đường 360°
                  </p>
                  <div className="min-h-0 flex-1 overflow-y-auto pr-0.5 -mr-0.5">
                    <TourJourneyPickList
                      locale={locale}
                      onPick={(id) => {
                        onJourneyPick(id);
                        onOpenChange(false);
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {selfieWebcamOpen && (
        <div
          className="fixed inset-0 z-[2200] flex items-center justify-center p-4 bg-black/55"
          role="dialog"
          aria-modal="true"
          aria-labelledby="selfie-webcam-title"
        >
          <div className="w-full max-w-lg rounded-2xl bg-white p-4 shadow-2xl">
            <div className="mb-2 flex items-center justify-between gap-2">
              <h3 id="selfie-webcam-title" className="text-sm font-bold text-slate-900">
                Webcam — chụp cận vùng mắt
              </h3>
              <button
                type="button"
                className="rounded-full p-2 hover:bg-slate-100"
                onClick={closeSelfieWebcam}
                aria-label="Đóng"
              >
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>
            <video
              ref={selfieVideoRef}
              className="aspect-video w-full rounded-xl bg-black object-cover"
              playsInline
              muted
              autoPlay
            />
            <p className="mt-2 text-[10px] text-slate-500">
              Đặt mặt đủ sáng, nhìn thẳng ống kính. Bấm chụp khi ổn định.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={snapSelfieFromWebcam}
                className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
              >
                Chụp &amp; gửi phân tích
              </button>
              <button
                type="button"
                onClick={closeSelfieWebcam}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Huỷ
              </button>
            </div>
          </div>
        </div>
      )}

      {eye3dOpen && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4 bg-black/50" role="presentation">
          <div className="bg-white rounded-2xl max-w-lg w-full p-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-bold text-slate-900">Mắt giải phẫu — phòng trưng bày ảo</h3>
              <button type="button" className="p-2 rounded-full hover:bg-slate-100" onClick={() => setEye3dOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <SimpleEyeTwin3D visionFilter={visionFilter} onVisionFilterSync={onVisionFilterChange} />
          </div>
        </div>
      )}
    </TourPeerProvider>
  );
}
