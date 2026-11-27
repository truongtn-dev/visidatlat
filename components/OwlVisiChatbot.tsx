"use client";

import {
  FormEvent,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import ReactMarkdown from "react-markdown";
import { Mic, Square, Volume2, VolumeX } from "lucide-react";
import { cancelSpeakOrcaxReply, speakOrcaxReply } from "@/lib/orcaxSpeakReply";
import { normalizeVietnameseVoiceTranscript } from "@/lib/viVoiceTranscriptFix";
import { DEFAULT_TRAINING_KEY } from "../lib/visiChatKnowledge";

type Message = {
  id: number;
  role: "bot" | "user";
  text: string;
};

const ACTIVE_TRAINING_KEY =
  process.env.NEXT_PUBLIC_VISI_TRAINING_KEY?.trim() || DEFAULT_TRAINING_KEY;
const ALLOWED_TRAINING_KEYS = new Set([DEFAULT_TRAINING_KEY]);
const IS_TRAINING_KEY_VALID = ALLOWED_TRAINING_KEYS.has(ACTIVE_TRAINING_KEY);

const QUICK_PROMPTS = [
  "VISI có bao nhiêu cơ sở?",
  "Tư vấn phẫu thuật cận",
  "Dấu hiệu bệnh mắt cần đi khám",
  "Đặt lịch khám tại VISI",
];
const LOCAL_FALLBACK_REPLY =
  "Mình đang ở chế độ local. Bạn hỏi giúp mình cụ thể hơn về bệnh lý mắt, phẫu thuật mắt hoặc hệ thống bệnh viện VISI nhé.";

/** Ngôn ngữ nhận dạng giọng + hướng Gemini/TTS (BCP-47). */
const CHAT_VOICE_LOCALES: { value: string; label: string }[] = [
  { value: "vi-VN", label: "Tiếng Việt" },
  { value: "en-US", label: "English (US)" },
  { value: "km-KH", label: "ភាសាខ្មែរ" },
  { value: "zh-CN", label: "中文（简体）" },
  { value: "zh-TW", label: "中文（繁體）" },
  { value: "ja-JP", label: "日本語" },
  { value: "ko-KR", label: "한국어" },
  { value: "th-TH", label: "ไทย" },
  { value: "fr-FR", label: "Français" },
  { value: "de-DE", label: "Deutsch" },
];

/** Gộp xuống dòng thừa từ LLM (3+ \n → 2) để ReactMarkdown không tạo <p> rỗng / gap cao. */
function normalizeChatMarkdown(text: string): string {
  return text
    .replace(/\r\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]+\n/g, "\n")
    .trim();
}

function inputPlaceholder(locale: string): string {
  if (locale.toLowerCase().startsWith("vi")) {
    return "Nhập câu hỏi về VISI và nhãn khoa...";
  }
  if (locale.toLowerCase().startsWith("en")) {
    return "Ask about VISI and eye health...";
  }
  if (locale.toLowerCase().startsWith("km")) {
    return "សួរអំពីសុខភាពភ្នែក / VISI...";
  }
  if (locale.toLowerCase().startsWith("zh")) {
    return "输入眼科或 VISI 相关问题...";
  }
  if (locale.toLowerCase().startsWith("ja")) {
    return "眼科・VISIについて質問...";
  }
  if (locale.toLowerCase().startsWith("ko")) {
    return "안과·VISI 관련 질문...";
  }
  if (locale.toLowerCase().startsWith("th")) {
    return "ถามเรื่องสายตา / VISI...";
  }
  return "Ask about eye health / VISI...";
}

type WebSpeechRecognitionCtor = new () => {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  onresult: ((this: unknown, ev: { results: { [k: number]: { [j: number]: { transcript: string } } } }) => void) | null;
  onerror: ((this: unknown, ev: unknown) => void) | null;
  onend: ((this: unknown, ev: Event) => void) | null;
};

function getSpeechRecognitionCtor(): WebSpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: WebSpeechRecognitionCtor;
    webkitSpeechRecognition?: WebSpeechRecognitionCtor;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

function OwlAvatar({ size = 54 }: { size?: number }) {
  return (
    <img
      src="/images/NPC/8.png"
      alt="Trợ lý OrcaX"
      width={size}
      height={size}
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        objectFit: "cover",
      }}
      className="shrink-0"
    />
  );
}

export default function OwlVisiChatbot() {
  const formId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      role: "bot",
      text: "Xin chào, mình là trợ lý AI OrcaX. Mình hỗ trợ tư vấn chuyên sâu về nhãn khoa, bệnh mắt, phẫu thuật mắt và đặt lịch khám tại hệ thống VISI.",
    },
  ]);
  const [selectedLocale, setSelectedLocale] = useState("vi-VN");
  const [voiceSupported, setVoiceSupported] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [ttsEnabled, setTtsEnabled] = useState(true);

  const selectedLocaleRef = useRef(selectedLocale);
  const ttsEnabledRef = useRef(ttsEnabled);
  const recognitionRef = useRef<InstanceType<WebSpeechRecognitionCtor> | null>(null);
  useEffect(() => {
    selectedLocaleRef.current = selectedLocale;
  }, [selectedLocale]);
  useEffect(() => {
    ttsEnabledRef.current = ttsEnabled;
  }, [ttsEnabled]);

  useEffect(() => {
    setVoiceSupported(!!getSpeechRecognitionCtor());
  }, []);

  const canSend = useMemo(() => input.trim().length > 0, [input]);

  const stopVoiceListening = useCallback(() => {
    try {
      recognitionRef.current?.stop();
    } catch {
      /* */
    }
    recognitionRef.current = null;
    setIsListening(false);
  }, []);

  useEffect(() => {
    return () => {
      stopVoiceListening();
      cancelSpeakOrcaxReply();
    };
  }, [stopVoiceListening]);

  const speakReply = useCallback(async (plainText: string) => {
    await speakOrcaxReply(plainText, selectedLocaleRef.current);
  }, []);

  const sendMessage = useCallback(
    async (rawText: string) => {
      const text = rawText.trim();
      if (!text) return;

      const locale = selectedLocaleRef.current;

      const userMessage: Message = {
        id: Date.now(),
        role: "user",
        text,
      };

      setMessages((prev) => [...prev, userMessage]);
      setInput("");

      setIsLoading(true);
      let reply = "";

      try {
        const response = await fetch("/api/visi-chat", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            message: text,
            trainingKey: ACTIVE_TRAINING_KEY,
            locale,
          }),
        });

        if (response.ok) {
          const data = (await response.json()) as {
            ok?: boolean;
            reply?: string;
          };
          reply = typeof data.reply === "string" ? data.reply : "";
        }
      } catch {
        reply = "";
      }

      if (!reply) {
        reply = IS_TRAINING_KEY_VALID
          ? LOCAL_FALLBACK_REPLY
          : `Training key chatbot không hợp lệ. Vui lòng dùng key '${DEFAULT_TRAINING_KEY}'.`;
      }

      const botMessage: Message = {
        id: Date.now() + 1,
        role: "bot",
        text: reply,
      };

      setMessages((prev) => [...prev, botMessage]);
      setIsLoading(false);

      if (ttsEnabledRef.current) {
        void speakReply(reply);
      }
    },
    [speakReply],
  );

  const startVoiceListening = useCallback(() => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor || isLoading) return;

    stopVoiceListening();

    const rec = new Ctor();
    rec.lang = selectedLocaleRef.current;
    rec.interimResults = false;
    rec.continuous = false;
    rec.maxAlternatives = 1;

    rec.onresult = (event) => {
      const raw = event.results[0]?.[0]?.transcript?.trim() ?? "";
      const transcript =
        selectedLocaleRef.current.toLowerCase().startsWith("vi") ?
          normalizeVietnameseVoiceTranscript(raw)
        : raw;
      if (transcript) void sendMessage(transcript);
    };

    rec.onerror = () => {
      setIsListening(false);
      recognitionRef.current = null;
    };

    rec.onend = () => {
      setIsListening(false);
      recognitionRef.current = null;
    };

    recognitionRef.current = rec;
    try {
      rec.start();
      setIsListening(true);
    } catch {
      setIsListening(false);
      recognitionRef.current = null;
    }
  }, [isLoading, stopVoiceListening, sendMessage]);

  const toggleVoiceListening = useCallback(() => {
    if (isListening) stopVoiceListening();
    else startVoiceListening();
  }, [isListening, stopVoiceListening, startVoiceListening]);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="fixed bottom-4 right-4 z-[1000] sm:bottom-6 sm:right-6">
      {isOpen ? (
        <section className="flex h-[70vh] max-h-[600px] w-[min(92vw,390px)] flex-col overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-[0_20px_55px_rgba(15,23,42,0.25)]">
          <header className="flex items-center gap-3 border-b border-blue-100 bg-gradient-to-r from-[#ecf3ff] to-[#dbeafe] px-4 py-3">
            <OwlAvatar size={40} />
            <div className="min-w-0">
              <div className="truncate text-[20px] font-bold leading-tight text-slate-900">
                Trợ lý OrcaX              </div>
            
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="ml-auto rounded-md border border-blue-200 bg-white px-3 py-1.5 text-[13px] font-semibold leading-none text-slate-700 hover:bg-blue-50"
              aria-label="Đóng chatbot"
            >
              Đóng
            </button>
          </header>

          <div className="border-b border-blue-100 bg-white px-3 py-2">
            <label
              htmlFor={`${formId}-locale`}
              className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500"
            >
              Ngôn ngữ hội thoại / giọng nói
            </label>
            <select
              id={`${formId}-locale`}
              value={selectedLocale}
              onChange={(e) => setSelectedLocale(e.target.value)}
              disabled={isListening}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-2 text-[14px] font-medium text-slate-800 outline-none focus:ring-2 focus:ring-blue-300"
            >
              {CHAT_VOICE_LOCALES.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setTtsEnabled((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-semibold ${
                  ttsEnabled
                    ? "border-blue-200 bg-blue-50 text-blue-800"
                    : "border-slate-200 bg-slate-100 text-slate-600"
                }`}
                aria-pressed={ttsEnabled}
              >
                {ttsEnabled ? (
                  <Volume2 className="h-3.5 w-3.5" aria-hidden />
                ) : (
                  <VolumeX className="h-3.5 w-3.5" aria-hidden />
                )}
                {ttsEnabled ? "Đọc đáp án" : "Tắt đọc"}
              </button>
              {!voiceSupported ? (
                <span className="text-[11px] text-amber-700">
                  Trình duyệt không hỗ trợ nhận giọng (thử Chrome/Edge).
                </span>
              ) : null}
            </div>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50 px-3 py-3">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`max-w-[90%] break-words rounded-xl px-3 py-2.5 text-[15px] leading-[1.45] ${
                  message.role === "bot"
                    ? "mr-auto border border-blue-100 bg-white text-slate-700"
                    : "ml-auto whitespace-pre-line bg-blue-600 text-white"
                }`}
              >
                {message.role === "bot" ? (
                  <div className="visi-chat-md">
                    <ReactMarkdown
                      components={{
                        img: ({ node, ...props }) => (
                          <div className="my-1.5 overflow-hidden rounded-lg border border-blue-100 shadow-sm">
                            <img
                              {...props}
                              className="block h-auto w-full max-w-full"
                              style={{ maxHeight: "250px", objectFit: "cover" }}
                              loading="lazy"
                            />
                          </div>
                        ),
                        strong: ({ node, ...props }) => (
                          <strong {...props} className="font-semibold" />
                        ),
                        ul: ({ node, ...props }) => (
                          <ul {...props} className="list-disc" />
                        ),
                        ol: ({ node, ...props }) => (
                          <ol {...props} className="list-decimal" />
                        ),
                        li: ({ node, ...props }) => (
                          <li {...props} className="pl-0.5" />
                        ),
                        p: ({ node, ...props }) => <p {...props} />,
                      }}
                    >
                      {normalizeChatMarkdown(message.text)}
                    </ReactMarkdown>
                  </div>
                ) : (
                  message.text
                )}
              </div>
            ))}
            {isLoading ? (
              <div className="mr-auto max-w-[90%] rounded-xl border border-blue-100 bg-white px-3 py-2.5 text-[15px] leading-[1.45] text-slate-500">
                OrcaX đang phân tích thông tin...
              </div>
            ) : null}
          </div>

          <div className="border-t border-blue-100 bg-white px-3 py-2">
            <div className="mb-2 flex flex-wrap gap-2">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessage(prompt)}
                  className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 text-[12px] font-medium leading-none text-blue-700 hover:bg-blue-100"
                >
                  {prompt}
                </button>
              ))}
            </div>
            <form onSubmit={onSubmit} className="flex items-center gap-2">
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder={inputPlaceholder(selectedLocale)}
                className="h-11 flex-1 rounded-lg border border-slate-200 px-3 text-[15px] leading-none text-slate-700 outline-none ring-blue-300 placeholder:text-[15px] placeholder:text-slate-400 focus:ring-2"
                aria-label="Câu hỏi"
              />
              <button
                type="button"
                onClick={toggleVoiceListening}
                disabled={!voiceSupported || isLoading}
                title={
                  voiceSupported
                    ? isListening
                      ? "Dừng mic"
                      : "Nói câu hỏi"
                    : "Không hỗ trợ nhận giọng"
                }
                aria-label={isListening ? "Dừng nhận giọng" : "Nói câu hỏi"}
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border text-white disabled:cursor-not-allowed disabled:opacity-40 ${
                  isListening
                    ? "border-rose-300 bg-rose-600 animate-pulse"
                    : "border-blue-300 bg-blue-600"
                }`}
              >
                {isListening ? (
                  <Square className="h-4 w-4 fill-current" aria-hidden />
                ) : (
                  <Mic className="h-5 w-5" aria-hidden />
                )}
              </button>
              <button
                type="submit"
                disabled={!canSend || isLoading}
                className="h-11 rounded-lg bg-blue-600 px-4 text-[15px] font-semibold leading-none text-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                Gửi
              </button>
            </form>
            <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[12px] font-medium leading-relaxed text-amber-800">
              Lưu ý: Nội dung chỉ mang tính tham khảo, không thay thế chẩn đoán
              của bác sĩ nhãn khoa. 
            </div>
          </div>
        </section>
      ) : null}

      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="Mở chatbot OrcaX"
        className="visi-chatbot-float mt-3 flex items-center gap-3 rounded-full border border-blue-200 bg-white px-3 py-2 shadow-[0_14px_35px_rgba(37,99,235,0.28)]"
      >
        <OwlAvatar />
        <span className="pr-1 text-left text-[13px] font-semibold leading-tight text-slate-800 sm:text-[14px]">
          Trợ lý OrcaX
          <span className="block text-[11px] font-normal text-slate-500 sm:text-[12px]">
           Hỗ trợ giải đáp nhanh chóng
          </span>
        </span>
      </button>
    </div>
  );
}
