"use client";

import { useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { Camera, ImageIcon, ScanLine, X } from "lucide-react";

function normalizeMarkdown(text: string): string {
  return text.replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
}

function formatScreeningReply(text: string): string {
  const headingPattern =
    /^(Ảnh mắt|Bề mặt nhãn cầu\/kết mạc|Mi mắt - bờ mi - tuyến Meibomius|Giác mạc - tiền phòng|Đồng tử - mống mắt|Lệch trục thị giác|Cườm\/đục|Cần loại trừ thêm|Cờ đỏ cần khám ngay|Khuyến nghị an toàn|Thông tin chỉ mang tính tham khảo)\s*:\s*(.*)$/i;

  const lines = normalizeMarkdown(text)
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const clean = line.replace(/^[-*]\s*/, "").trim();
      const match = clean.match(headingPattern);
      if (match) {
        const title = match[1].trim();
        const content = match[2].trim();
        return content ? `- **${title}:** ${content}` : `- **${title}**`;
      }
      return `- ${clean}`;
    });

  return lines.join("\n");
}

type FollowUpMessage = {
  role: "user" | "assistant";
  content: string;
};

export default function AiSelfieScreeningPanel() {
  const captureInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const webcamVideoRef = useRef<HTMLVideoElement | null>(null);
  const webcamStreamRef = useRef<MediaStream | null>(null);

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");
  const [followUpInput, setFollowUpInput] = useState("");
  const [followUpLoading, setFollowUpLoading] = useState(false);
  const [followUpMessages, setFollowUpMessages] = useState<FollowUpMessage[]>([]);
  const [webcamOpen, setWebcamOpen] = useState(false);
  const [webcamError, setWebcamError] = useState("");

  const stopWebcam = () => {
    webcamStreamRef.current?.getTracks().forEach((t) => t.stop());
    webcamStreamRef.current = null;
  };

  const readFileAsBase64 = (file: File) =>
    new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () => reject(new Error("Không đọc được ảnh"));
      reader.readAsDataURL(file);
    });

  const submitImage = async (dataUrl: string, mimeType = "image/jpeg") => {
    setLoading(true);
    setResult("");
    setFollowUpMessages([]);
    setFollowUpInput("");
    try {
      const response = await fetch("/api/visi-eye-screen", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: dataUrl,
          mimeType,
          locale: "vi",
        }),
      });
      const data = (await response.json()) as { ok?: boolean; reply?: string; error?: string };
      if (!response.ok || !data.ok) {
        setResult(data.error || "Không thể phân tích ảnh lúc này.");
      } else {
        setResult(data.reply || "");
      }
    } catch {
      setResult("Không thể kết nối hệ thống AI selfie. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  const submitFollowUp = async () => {
    const question = followUpInput.trim();
    if (!question || !result || followUpLoading) return;

    const nextUserMessage: FollowUpMessage = { role: "user", content: question };
    const transcriptText = [
      result,
      ...followUpMessages.map((item) =>
        item.role === "user" ? `Người dùng: ${item.content}` : `Trợ lý: ${item.content}`,
      ),
      `Người dùng: ${question}`,
    ].join("\n");

    setFollowUpInput("");
    setFollowUpMessages((prev) => [...prev, nextUserMessage]);
    setFollowUpLoading(true);
    try {
      const response = await fetch("/api/visi-eye-screen", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locale: "vi",
          followUpQuestion: question,
          latestScreeningReply: transcriptText,
        }),
      });
      const data = (await response.json()) as { ok?: boolean; reply?: string; error?: string };
      const assistantReply =
        !response.ok || !data.ok
          ? data.error || "Không thể trả lời lúc này. Vui lòng thử lại."
          : data.reply || "Mình chưa có thêm thông tin phù hợp.";
      setFollowUpMessages((prev) => [...prev, { role: "assistant", content: assistantReply }]);
    } catch {
      setFollowUpMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Không thể kết nối AI tư vấn follow-up. Vui lòng thử lại." },
      ]);
    } finally {
      setFollowUpLoading(false);
    }
  };

  const onFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;
    const dataUrl = await readFileAsBase64(file);
    await submitImage(dataUrl, file.type || "image/jpeg");
  };

  const openWebcam = async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setWebcamError("Thiết bị/trình duyệt không hỗ trợ webcam.");
      setWebcamOpen(true);
      return;
    }
    setWebcamError("");
    setWebcamOpen(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: false,
      });
      webcamStreamRef.current = stream;
      if (webcamVideoRef.current) {
        webcamVideoRef.current.srcObject = stream;
        await webcamVideoRef.current.play();
      }
    } catch {
      setWebcamError("Không mở được webcam. Hãy cho phép quyền camera.");
    }
  };

  const captureWebcam = async () => {
    const video = webcamVideoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
    stopWebcam();
    setWebcamOpen(false);
    await submitImage(dataUrl, "image/jpeg");
  };

  return (
    <section className="rounded-[32px] border border-white/80 bg-white/80 p-5 shadow-[0_30px_80px_-24px_rgba(30,64,175,0.25)] backdrop-blur md:p-6">
      <p className="text-sm text-slate-600 leading-relaxed md:text-[15px]">
        Ảnh mắt được xử lý bởi mô hình thị giác (Gemini) kèm <strong>kho tri thức nhãn khoa</strong> trong hệ thống —{" "}
        không phải mô hình huấn luyện riêng trên ảnh lâm sàng. Mục tiêu là <strong>sàng lọc & gợi ý loại trừ</strong> (kể cả nhóm bệnh giác mạc, đục thủy tinh thể, glôcôm…),{" "}
        <strong>không phải chẩn đoán xác định</strong> và không thay khám bác sĩ.
      </p>

      <div className="mt-4 rounded-2xl border border-dashed border-blue-200 bg-gradient-to-b from-blue-50/70 to-white p-4">
        <p className="mb-2 flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-800">
          <ScanLine className="h-4 w-4" /> AI Selfie sàng lọc
        </p>
        <p className="mb-3 text-xs text-slate-500">
          Chụp cận vùng mắt (đủ sáng, không lóa). Trên máy tính có thể dùng webcam; trên điện thoại có thể mở camera hoặc chọn ảnh có sẵn.
        </p>

        <input
          ref={captureInputRef}
          type="file"
          accept="image/*"
          capture="user"
          className="sr-only"
          onChange={onFileChange}
        />
        <input
          ref={galleryInputRef}
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={onFileChange}
        />

        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
          <button
            type="button"
            disabled={loading}
            onClick={() => void openWebcam()}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-black text-blue-900 hover:bg-blue-100 disabled:opacity-50"
          >
            <Camera className="h-4 w-4" />
            Webcam (máy tính)
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => captureInputRef.current?.click()}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-black text-emerald-900 hover:bg-emerald-100 disabled:opacity-50"
          >
            <Camera className="h-4 w-4" />
            Camera / chụp (điện thoại)
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => galleryInputRef.current?.click()}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-black text-slate-800 hover:bg-slate-100 disabled:opacity-50"
          >
            <ImageIcon className="h-4 w-4" />
            Chọn ảnh từ máy
          </button>
        </div>

        {loading ? <p className="mt-2 text-xs text-slate-500">Đang phân tích...</p> : null}
        {result ? (
          <div className="visi-chat-md mt-3 max-h-[420px] overflow-y-auto rounded-xl border border-slate-200 bg-white p-4 text-[15px] leading-7 text-slate-700">
            <ReactMarkdown>{formatScreeningReply(result)}</ReactMarkdown>
          </div>
        ) : null}

        {result ? (
          <div className="mt-3 rounded-xl border border-slate-200 bg-white p-3">
            <p className="text-xs font-black uppercase tracking-wide text-slate-700">
              Hỏi thêm về kết quả vừa phân tích
            </p>
            {followUpMessages.length ? (
              <div className="mt-2 max-h-64 space-y-2 overflow-y-auto rounded-lg bg-slate-50 p-2">
                {followUpMessages.map((message, index) => (
                  <div
                    key={`${message.role}-${index}`}
                    className={`rounded-lg px-3 py-2 text-[15px] leading-7 ${
                      message.role === "user"
                        ? "bg-blue-600 text-white"
                        : "border border-slate-200 bg-white text-slate-700"
                    }`}
                  >
                    {message.role === "user" ? (
                      message.content
                    ) : (
                      <ReactMarkdown>{formatScreeningReply(message.content)}</ReactMarkdown>
                    )}
                  </div>
                ))}
              </div>
            ) : null}
            <div className="mt-2 flex flex-col gap-2 sm:flex-row">
              <input
                value={followUpInput}
                onChange={(e) => setFollowUpInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    void submitFollowUp();
                  }
                }}
                placeholder="Ví dụ: Với kết quả này tôi nên khám chuyên khoa trong bao lâu?"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-700 outline-none ring-blue-200 focus:ring"
              />
              <button
                type="button"
                onClick={() => void submitFollowUp()}
                disabled={followUpLoading || !followUpInput.trim()}
                className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-black text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {followUpLoading ? "Đang trả lời..." : "Gửi câu hỏi"}
              </button>
            </div>
          </div>
        ) : null}
      </div>

      {webcamOpen ? (
        <div className="fixed inset-0 z-[2200] flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-4 shadow-2xl">
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Webcam - chụp cận vùng mắt</h3>
              <button
                type="button"
                onClick={() => {
                  stopWebcam();
                  setWebcamOpen(false);
                }}
                className="rounded-full p-2 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {webcamError ? (
              <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">{webcamError}</p>
            ) : (
              <>
                <video ref={webcamVideoRef} className="h-auto w-full rounded-xl bg-black" playsInline muted />
                <div className="mt-3 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      stopWebcam();
                      setWebcamOpen(false);
                    }}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Hủy
                  </button>
                  <button
                    type="button"
                    onClick={() => void captureWebcam()}
                    className="rounded-xl bg-blue-600 px-3 py-2 text-xs font-bold text-white hover:bg-blue-700"
                  >
                    Chụp & phân tích
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      ) : null}
    </section>
  );
}
