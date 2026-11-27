import { NextResponse } from "next/server";
import { recordVisiQuestionStat } from "@/lib/visiChatStats";
import { sendToGoogleSheets } from "@/lib/webhook";
import { buildEyeScreeningKnowledgeBlock } from "@/lib/eyeScreenKnowledge";
import { buildEyeScreenFewShotParts } from "@/lib/eyeScreenFewShot";

/** Không gửi ảnh base64 lên Sheet; chỉ meta + bản text Gemini. */
const MAX_REPLY_CHARS_FOR_SHEET = 45_000;

type Body = {
  imageBase64?: string;
  mimeType?: string;
  locale?: string;
  followUpQuestion?: string;
  latestScreeningReply?: string;
};

/**
 * Sàng lọc ảnh minh họa — không thay khám.
 * Ưu tiên bệnh lý / quan sát lâm sàng — không lan man về chất lượng ảnh, ảnh tĩnh, cách chụp.
 * Prompt ngắn (ít token đầu vào); không dùng ** trong hướng dẫn.
 */
const PROMPT_VI_BASE = `Bạn là hỗ trợ viên sàng lọc ảnh nhãn khoa (MINH HỌA GIÁO DỤC), thuộc VISI. Người dùng gửi ảnh cận cảnh vùng mắt (selfie).
Thương hiệu: luôn viết VISI (ba chữ in hoa), không viết Visi.

MỤC TIÊU
- Giảm kết luận chung chung kiểu "mắt bình thường". Dù ảnh không thấy bất thường rõ, vẫn phải phân tích có hệ thống theo nhóm bệnh và nêu dấu hiệu ủng hộ/chống.
- Không chẩn đoán xác định. Dùng ngôn ngữ xác suất: "gợi ý", "cần loại trừ", "chưa đủ để kết luận".

ĐỊNH DẠNG BẮT BUỘC
- Chỉ dùng gạch đầu dòng bắt đầu bằng "- " (không dùng markdown đậm/in nghiêng).
- 10–18 dòng, ngắn gọn nhưng có chiều sâu lâm sàng.
- Dòng đầu: mô tả quan sát trung tính từ ảnh (không nói "bạn bị...", "chẩn đoán là...").
- Luôn có mục "cần loại trừ thêm" theo nhóm bệnh, kể cả khi chưa thấy tổn thương rõ.

KHUNG PHÂN TÍCH CHI TIẾT (ƯU TIÊN BỆNH THƯỜNG GẶP + NGUY CƠ CAO)
- Bắt buộc tách rõ trong bài: (1) bệnh/tổn thương GIÁC MẠC (bề mặt trong suốt phía trước) và (2) ĐỤC THỦY TINH THỂ trong đồng tử — người dùng hay gọi chung là “cườm” nhưng trên ảnh phải diễn đạt đúng hai nhóm.
- Bề mặt nhãn cầu/kết mạc:
  + Viêm kết mạc (virus/vi khuẩn/dị ứng), xuất huyết dưới kết mạc (đốm đỏ tươi theo vùng), mộng thịt/pinguecula, polyp kết mạc/niêm mạc dư.
- Mi mắt - bờ mi - tuyến Meibomius:
  + Lẹo/chắp (sốn), viêm bờ mi, rối loạn tuyến Meibomius, phù mi, viêm mô mềm quanh mắt.
- Giác mạc - tiền phòng (kể cả các bệnh “nhìn thấy đục/trắng” nhưng KHÔNG phải đục thủy tinh thể):
  + Khô mắt mức độ vừa/nặng (màng nước mắt kém, điểm nhấp nháy xốp), viêm/loét giác mạc (bạch mạc, đục cục bộ giác mạc, lan tỏa), phù giác mạc (mờ sữa/kính mờ), giác mạc hình nón (cong nhọn), sẹo/leukoma, cặn/vòng mo (arcus), băng vôi/bã nhờn (band), tổn thương do hở mi/ló lồi, nhiễm trùng/nấm/herpes (khung tri thức kèm theo).
  + Cảnh giác kính áp tròng: đỏ kèm điểm giác mạc nghi ngờ khi đeo lens lâu.
- Đồng tử - mống mắt:
  + Bất đối xứng đồng tử, đồng tử méo/không đều, phản xạ đồng tử bất thường nghi ngờ.
- Lệch trục thị giác:
  + Lác ẩn/lác hiện, bất đồng vận nhãn thô.
- Đục thủy tinh thể / “cườm khô” và glôcôm (“cườm nước”) — trình bày riêng khỏi bệnh giác mạc:
  + Đục TTT: đục nằm trong vùng lỗ đồng tử, ánh phản chiếu đen đồng tử xám/trắng đục; nêu khi chỉ nghi ngờ nhẹ.
  + Glôcôm: không xác định chỉ từ ảnh; nêu khi có mắt đỏ đau dữ dội, giác mạc mờ, đồng tử giãn/meo gợi ý cấp tính.

KHI ẢNH "TƯƠNG ĐỐI BÌNH THƯỜNG"
- Không dùng một câu "bình thường" rồi kết thúc.
- Phải ghi: "chưa thấy bất thường nổi bật trên ảnh tĩnh" + ít nhất 3 nhóm bệnh vẫn cần loại trừ sớm; trong đó BẮT BUỘC có ít nhất một ý về bệnh lý giác mạc (viêm/loét nhẹ, khô mắt bề mặt, keratoconus sớm khó thấy, v.v.) và một ý về đục thủy tinh thể sớm hoặc glôcôm mạn không lộ trên ảnh.

CỜ ĐỎ CẦN KHÁM NGAY (nêu khi có liên quan hoặc để sàng lọc an toàn)
- Đau nhức mắt nhiều, nhìn mờ tăng nhanh, sợ ánh sáng nhiều, chảy mủ, sưng nóng đỏ lan rộng quanh mắt, chấn thương hóa chất/vật sắc, giảm thị lực đột ngột, nhìn quầng xanh đỏ quanh đèn.

AN TOÀN TƯ VẤN
- Không kê đơn thuốc, không chỉ định liều.
- Đưa 2–4 khuyến nghị an toàn thực hành: không dụi mắt, vệ sinh bờ mi, nghỉ màn hình/chớp mắt, khám chuyên khoa sớm nếu triệu chứng kéo dài hoặc tăng nặng.

CẤM
- Không bàn chất lượng ảnh, sáng/tối, độ nét, ảnh tĩnh, selfie, góc chụp, trừ khi ảnh hoàn toàn không đọc được (khi đó chỉ 1 dòng báo không đọc được, không phân tích kỹ thuật).
- Không bài giảng về thiết bị chụp, ánh sáng học bài, điện thoại.

Bắt buộc kết thúc bằng đúng câu: Thông tin chỉ mang tính tham khảo; cần khám trực tiếp tại Bệnh viện Mắt VISI.`;

const PROMPT_VI = `${PROMPT_VI_BASE}

${buildEyeScreeningKnowledgeBlock()}`;

function buildFollowUpPrompt(question: string, latestScreeningReply?: string): string {
  const context = (latestScreeningReply || "").trim();
  const safeContext = context ? context.slice(0, 7000) : "";
  return [
    "Bạn là trợ lý theo dõi sau sàng lọc ảnh mắt của VISI.",
    "Nhiệm vụ: trả lời câu hỏi follow-up ngắn gọn, dễ hiểu, an toàn y khoa.",
    'Chỉ tư vấn theo hướng "sàng lọc và gợi ý loại trừ", không chẩn đoán xác định.',
    "Không kê đơn thuốc, không cho liều dùng.",
    "Nếu có dấu hiệu cảnh báo (đau tăng, mờ nhanh, sợ sáng nhiều, mủ, chấn thương, giảm thị lực đột ngột) thì khuyên đi khám ngay.",
    "Định dạng: 4-10 gạch đầu dòng, mỗi dòng bắt đầu bằng '- '.",
    "Kết thúc bằng đúng câu: Thông tin chỉ mang tính tham khảo; cần khám trực tiếp tại Bệnh viện Mắt VISI.",
    safeContext ? `\nNgữ cảnh từ lần phân tích ảnh trước:\n${safeContext}` : "",
    `\nCâu hỏi người dùng:\n${question}`,
  ]
    .filter(Boolean)
    .join("\n");
}

/** Gemini có thể trả nhiều `parts` — nối tất cả. finishReason MAX_TOKENS = cắt giữa câu nếu maxOutputTokens quá thấp. */
function extractGeminiReply(data: unknown): { text: string; blocked?: string } {
  const d = data as {
    promptFeedback?: { blockReason?: string };
    candidates?: Array<{
      finishReason?: string;
      content?: { parts?: Array<{ text?: string }> };
    }>;
  };

  if (d.promptFeedback?.blockReason) {
    return {
      text: "",
      blocked: `Nội dung bị chặn bởi bộ lọc an toàn (${d.promptFeedback.blockReason}). Thử ảnh khác hoặc rõ hơn vùng mắt.`,
    };
  }

  const cand = d.candidates?.[0];
  if (!cand) {
    return { text: "", blocked: "Không có phản hồi từ mô hình. Thử lại sau." };
  }

  const parts = cand.content?.parts;
  if (!parts?.length) {
    return { text: "", blocked: "Mô hình không trả về văn bản (có thể ảnh không đọc được)." };
  }

  const text = parts
    .map((p) => (typeof p.text === "string" ? p.text : ""))
    .join("")
    .trim();

  const fr = cand.finishReason;
  if (fr === "MAX_TOKENS") {
    if (!text) {
      return {
        text: "",
        blocked: "Phản hồi quá dài bị cắt. Thử lại hoặc giảm độ phân giải ảnh.",
      };
    }
    return {
      text:
        text +
        "\n\n(Hệ thống: phản hồi có thể bị giới hạn độ dài — nếu thiếu mục, thử ảnh nhỏ hơn hoặc hỏi lại.)",
    };
  }

  return { text };
}

async function callKiraVision(
  base64: string,
  mime: string,
  followUpQuestion?: string,
  latestScreeningReply?: string,
) {
  const apiKey = process.env.KIRA_API_KEY;
  const baseUrl =
    (process.env.KIRA_API_BASE_URL || "https://kiraai.vn/api/v1").replace(/\/$/, "");
  const model = process.env.KIRA_MODEL || "kira-3.5-flash";

  const isFollowUpMode = Boolean(followUpQuestion);

  const contentParts: any[] = [];
  if (isFollowUpMode) {
    contentParts.push({
      type: "text",
      text: buildFollowUpPrompt(followUpQuestion!, latestScreeningReply),
    });
  } else {
    contentParts.push({
      type: "text",
      text: `${PROMPT_VI}\n\nẢnh dưới đây là ảnh vùng mắt người dùng gửi — hãy phân tích theo đúng quy trình và định dạng bắt buộc.`,
    });
    if (base64) {
      contentParts.push({
        type: "image_url",
        image_url: {
          url: `data:${mime};base64,${base64}`,
        },
      });
    }
  }

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.15,
      max_tokens: 4096,
      messages: [
        {
          role: "user",
          content: contentParts,
        },
      ],
    }),
    cache: "no-store",
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Kira Vision error ${response.status}: ${detail}`);
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };

  return data.choices?.[0]?.message?.content?.trim() || "Không phân tích được ảnh.";
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Body;
    const raw =
      typeof body.imageBase64 === "string" ? body.imageBase64.trim() : "";
    const followUpQuestion =
      typeof body.followUpQuestion === "string" ? body.followUpQuestion.trim() : "";
    const mime =
      typeof body.mimeType === "string" && body.mimeType.includes("/")
        ? body.mimeType
        : "image/jpeg";

    if (!raw && !followUpQuestion) {
      return NextResponse.json(
        { ok: false, error: "Missing imageBase64 or followUpQuestion" },
        { status: 400 },
      );
    }

    const isFollowUpMode = Boolean(followUpQuestion);
    const base64 = raw.includes(",") ? raw.split(",").pop() || raw : raw;

    // Try Kira Vision first if key is available
    const kiraKey = process.env.KIRA_API_KEY;
    if (kiraKey) {
      try {
        recordVisiQuestionStat({
          question: isFollowUpMode ? followUpQuestion : "[tour-eye-screening-selfie]",
          source: isFollowUpMode ? "kira-vision-followup" : "kira-vision",
          matchedCardIds: [],
        });

        const reply = await callKiraVision(
          base64,
          mime,
          followUpQuestion,
          body.latestScreeningReply,
        );

        const replyForSheet = reply.slice(0, MAX_REPLY_CHARS_FOR_SHEET);
        const lines = replyForSheet.split(/\n/).map((l) => l.trim()).filter(Boolean);
        const doctorSummary = lines.slice(0, 2).join(" ").slice(0, 420);

        void sendToGoogleSheets({
          source: isFollowUpMode ? "tour-eye-screening-selfie-followup" : "tour-eye-screening-selfie",
          name: "Tour 360° (ẩn danh)",
          phone: "",
          mimeType: mime,
          model: process.env.KIRA_MODEL || "kira-3.5-flash",
          geminiReply: replyForSheet,
          metadata: "OrcaX tour · AI selfie mắt (Kira AI Vision, không thay khám bác sĩ).",
          doctorSummary,
        }).catch((err) => console.error("[visi-eye-screen] Google Sheets log:", err));

        return NextResponse.json({ ok: true, reply, source: "kira-vision" });
      } catch (err: any) {
        console.warn("Kira Vision error, falling back to Gemini:", err?.message);
      }
    }

    const apiKey = process.env.GEMINI_API_KEY;
    const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";

    if (!apiKey) {
      return NextResponse.json({
        ok: false,
        error: "GEMINI_API_KEY / KIRA_API_KEY chưa cấu hình.",
      });
    }

    recordVisiQuestionStat({
      question: isFollowUpMode ? followUpQuestion : "[tour-eye-screening-selfie]",
      source: isFollowUpMode ? "gemini-vision-followup" : "gemini-vision",
      matchedCardIds: [],
    });

    const fewShotParts = !isFollowUpMode ? buildEyeScreenFewShotParts() : [];
    const userImageParts =
      !isFollowUpMode && fewShotParts.length > 0
        ? [
            {
              text: "Ảnh dưới đây là ảnh người dùng gửi — chỉ phân tích sàng lọc cho ảnh này; ảnh minh họa phía trên chỉ để so sánh mẫu.",
            },
            {
              inline_data: {
                mime_type: mime,
                data: base64,
              },
            },
          ]
        : !isFollowUpMode
          ? [
              {
                inline_data: {
                  mime_type: mime,
                  data: base64,
                },
              },
            ]
          : [];

    const parts = isFollowUpMode
      ? [{ text: buildFollowUpPrompt(followUpQuestion, body.latestScreeningReply) }]
      : [{ text: PROMPT_VI }, ...fewShotParts, ...userImageParts];

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts,
            },
          ],
          generationConfig: {
            temperature: 0.15,
            maxOutputTokens: 8192,
            topP: 0.85,
          },
        }),
        cache: "no-store",
      },
    );

    if (!response.ok) {
      const detail = await response.text();
      console.error("visi-eye-screen:", detail);
      return NextResponse.json({
        ok: false,
        error: "Gemini vision error",
        detail: detail.slice(0, 400),
      });
    }

    const data = await response.json();
    const extracted = extractGeminiReply(data);
    const reply =
      extracted.blocked ||
      extracted.text ||
      "Không phân tích được ảnh. Vui lòng thử ảnh rõ hơn vùng mắt.";

    const replyForSheet = reply.slice(0, MAX_REPLY_CHARS_FOR_SHEET);
    const lines = replyForSheet.split(/\n/).map((l) => l.trim()).filter(Boolean);
    const doctorSummary = lines.slice(0, 2).join(" ").slice(0, 420);

    void sendToGoogleSheets({
      source: isFollowUpMode ? "tour-eye-screening-selfie-followup" : "tour-eye-screening-selfie",
      name: "Tour 360° (ẩn danh)",
      phone: "",
      mimeType: mime,
      model,
      geminiReply: replyForSheet,
      metadata: "OrcaX tour · AI selfie mắt (minh họa, không thay khám bác sĩ).",
      doctorSummary,
    }).catch((err) => console.error("[visi-eye-screen] Google Sheets log:", err));

    return NextResponse.json({ ok: true, reply, source: "gemini-vision" });
  } catch (e: unknown) {
    console.error(e);
    return NextResponse.json(
      { ok: false, error: e instanceof Error ? e.message : "Server error" },
      { status: 500 },
    );
  }
}
