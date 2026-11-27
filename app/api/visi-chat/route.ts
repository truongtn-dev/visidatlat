import { NextResponse } from "next/server";
import {
  buildKnowledgeBlockForLLM,
  DEFAULT_TRAINING_KEY,
  getLocalVisiReply,
} from "../../../lib/visiChatKnowledge";
import { recordVisiQuestionStat } from "../../../lib/visiChatStats";

type ChatRequest = {
  message?: string;
  trainingKey?: string;
  /** BCP-47, ví dụ vi-VN, en-US — Gemini trả lời đúng ngôn ngữ (kèm mic/TTS phía client). */
  locale?: string;
};

/** Hướng dẫn ngôn ngữ đầu ra — mở rộng BCP-47 cho tour 360°. */
function localeInstruction(locale: string | undefined): string {
  const raw = (locale || "vi-VN").trim();
  const lower = raw.toLowerCase();

  const commonFooter = `
- Nếu người dùng viết rõ bằng một ngôn ngữ khác với locale "${raw}", ưu tiên trả lời **đúng ngôn ngữ câu hỏi** (tự nhiên hơn).
- Định dạng chat: tối đa một dòng trống giữa các đoạn; không chèn nhiều dòng trống trước danh sách.`;

  if (!lower || lower.startsWith("vi")) {
    return `

# TIẾNG VIỆT — VĂN PHONG TỰ NHIÊN (BẮT BUỘC)
- Viết như nhân viên / bác sĩ Việt Nam đang trò chuyện trực tiếp với bệnh nhân: câu ngắn, rõ, dễ nghe — không như bản dịch word-by-word từ tiếng Anh.
- Ưu tiên giọng điệu thân thiện, gần gũi kiểu Nam Bộ khi phù hợp (ví dụ: "bạn", "mình", "nhé", "giúp bạn" — không bắt buộc mọi câu đều địa phương hóa; tránh lố).
- Tránh xếp chồng Hán Việt cứng nhắc; ưu tiên cách nói thông dụng trong y khoa và đời sống Việt (có thể gọi người hỏi là "bạn", xưng "chúng tôi" khi nói về VISI).
- Thuật ngữ chuyên môn giữ đúng, nhưng giải thích kèm lời đời thường khi cần — tránh liệt kê khô như robot.
- Disclaimer cuối (rút gọn nếu cần): thông tin AI chỉ tham khảo; cần khám trực tiếp tại Bệnh viện Mắt VISI để chẩn đoán chính xác.
${commonFooter}`;
  }

  if (lower.startsWith("en")) {
    return `

# OUTPUT LANGUAGE — ENGLISH (${raw})
- Write the ENTIRE reply in natural English (locale ${raw}). Professional but warm, like hospital staff explaining to a patient.
- End with a short disclaimer: AI information is for reference only; see an eye doctor at VISI Eye Hospital for a formal diagnosis.
${commonFooter}`;
  }

  if (lower.startsWith("km")) {
    return `

# ភាសាខ្មែរ (BCP-47: ${raw})
- សរសេរចម្លើយទាំងមូលជាភាសាខ្មែរសម័យ ច្បាស់ ងាយយល់។ រក្សាសម្តីវិជ្ជាសាស្ត្រ ប៉ុន្តែរុករកឱ្យអ្នកប្រើប្រាស់យល់។
- បញ្ចប់ដោយការព្រមានខ្លីៗ៖ ព័ត៌មាន AI គឺជាឯកសារយោង; សូមពិនិត្យភ្នែកជាមួយវេជ្ជបណ្ឌិត។
${commonFooter}`;
  }

  if (lower.startsWith("zh-tw") || lower.startsWith("zh-hant")) {
    return `

# 繁體中文輸出 (${raw})
- 全文使用繁體中文，語氣專業、溫和、易懂。
- 結尾簡短免責：AI 資訊僅供參考，請至 VISI 眼科醫院由醫師診斷。
${commonFooter}`;
  }

  if (lower.startsWith("zh")) {
    return `

# 简体中文输出 (${raw})
- 全文使用简体中文，语气专业、温和、口语化。
- 结尾简短免责：AI 信息仅供参考，请到 VISI 眼科医院由医生诊断。
${commonFooter}`;
  }

  if (lower.startsWith("ja")) {
    return `

# 日本語で出力 (${raw})
- 返信はすべて自然な日本語（敬体）。眼科・医院案内は分かりやすく。
- 末尾に短い免責：AI の情報は参考用。診断は VISI 眼科で医師にご相談ください。
${commonFooter}`;
  }

  if (lower.startsWith("ko")) {
    return `

# 한국어 출력 (${raw})
- 답변 전체를 자연스러운 한국어로. 전문적이지만 친절한 병원 안내 톤.
- 마지막에 짧은 면책: AI 정보는 참고용이며, 정확한 진단은 VISI 안과에서 의사와 상담하세요.
${commonFooter}`;
  }

  if (lower.startsWith("th")) {
    return `

# ภาษาไทย (${raw})
- ตอบทั้งหมดเป็นภาษาไทยที่เป็นธรรมชาติ สุภาพ อ่านง่าย
- ท้ายข้อความ: ข้อมูลจาก AI ใช้เป็นข้อมูลเท่านั้น ควรพบจักษุแพทย์ที่โรงพยาบาลตา VISI เพื่อวินิจฉัย
${commonFooter}`;
  }

  if (lower.startsWith("fr")) {
    return `

# Français (${raw})
- Répondez intégralement en français, ton professionnel et clair.
- Ajoutez une courte clause de non-responsabilité : l’IA est informative ; consultez un ophtalmologue à l’hôpital VISI pour un diagnostic.
${commonFooter}`;
  }

  if (lower.startsWith("de")) {
    return `

# Deutsch (${raw})
- Antwort vollständig auf Deutsch, sachlich und verständlich.
- Kurzer Haftungsausschluss: KI-Infos nur zur Orientierung; Diagnose beim Augenarzt in der VISI-Augenklinik.
${commonFooter}`;
  }

  if (lower.startsWith("es")) {
    return `

# Español (${raw})
- Responde todo el texto en español claro y profesional.
- Añade un breve aviso: la IA es informativa; acude a un oftalmólogo en el hospital VISI para diagnóstico.
${commonFooter}`;
  }

  if (lower.startsWith("id")) {
    return `

# Bahasa Indonesia (${raw})
- Seluruh jawaban dalam Bahasa Indonesia yang jelas dan sopan.
- Akhiri dengan singkat: informasi AI hanya referensi; diagnosis tepat di dokter mata di RS VISI.
${commonFooter}`;
  }

  if (lower.startsWith("ms")) {
    return `

# Bahasa Melayu (${raw})
- Jawab sepenuhnya dalam Bahasa Melayu yang mudah difahami.
- Penafian ringkas: maklumat AI rujukan sahaja; dapatkan diagnosis di hospital mata VISI.
${commonFooter}`;
  }

  return `

# OUTPUT LANGUAGE (MANDATORY) — locale "${raw}"
- Write your ENTIRE reply in the primary language of this BCP-47 tag. Use natural, professional hospital-assistant tone.
- Include a short medical disclaimer in the same language (AI is informational only; see an eye specialist for diagnosis).
- The knowledge base may mix languages; still output only in the language for "${raw}" unless the user's message is clearly in another language (then prefer the user's language).
${commonFooter}`;
}

function outOfScopeText(locale?: string) {
  const l = (locale || "vi-VN").toLowerCase();
  if (l.startsWith("vi")) {
    return "Không tạo được câu trả lời. Vui lòng thử lại hoặc đổi ngôn ngữ.";
  }
  if (l.startsWith("en")) {
    return "Could not generate a reply. Please try again or change the language.";
  }
  if (l.startsWith("zh")) {
    return "无法生成回复，请重试或更换语言。";
  }
  if (l.startsWith("ja")) {
    return "応答を生成できませんでした。再試行するか言語を変更してください。";
  }
  if (l.startsWith("ko")) {
    return "답변을 생성하지 못했습니다. 다시 시도하거나 언어를 바꿔 보세요.";
  }
  return "Could not generate a reply. Please try again.";
}

function fallbackBusyMessage(locale?: string) {
  const l = (locale || "vi-VN").toLowerCase();
  if (l.startsWith("vi")) {
    return "Hệ thống AI đang bận. Bạn thử lại sau giây lát — trợ lý vẫn ưu tiên chủ đề mắt & VISI.";
  }
  if (l.startsWith("en")) {
    return "The AI service is busy. Please try again shortly — I still focus on eyes & VISI when available.";
  }
  if (l.startsWith("zh")) {
    return "AI 暂时繁忙，请稍后再试。恢复后仍优先解答眼科与 VISI 相关问题。";
  }
  if (l.startsWith("ja")) {
    return "AIが混み合っています。しばらくして再試行してください。眼科・VISIのご質問を優先します。";
  }
  if (l.startsWith("ko")) {
    return "AI가 일시적으로 바쁩니다. 잠시 후 다시 시도해 주세요. 안과·VISI 관련 질문을 우선합니다.";
  }
  return "The AI service is busy. Please try again shortly.";
}

async function callOpenAI(message: string, knowledgeBlock: string) {
  const apiKey = process.env.OPENAI_API_KEY;
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";

  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is missing");
  }

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      messages: [
        {
          role: "system",
          content:
            "Ban la tro ly AI cua OrcaX. Chi duoc dung du lieu training cung cap. Cam tuyet doi viec che tao, va cam tra loi ngoai pham vi VISI/nhan khoa.",
        },
        {
          role: "system",
          content: knowledgeBlock,
        },
        {
          role: "user",
          content: message,
        },
      ],
    }),
    cache: "no-store",
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`OpenAI error ${response.status}: ${detail}`);
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };

  return data.choices?.[0]?.message?.content?.trim() || outOfScopeText(undefined);
}

const systemPrompt = `
# ROLE (đa ngôn ngữ — ngôn ngữ đầu ra do khối LANGUAGE bên dưới quyết định)
Bạn là **trợ lý AI của OrcaX** — hỗ trợ tour 360° và kiến thức nhãn khoa; nội dung có thể đề cập hệ thống Bệnh viện Mắt VISI và dịch vụ mắt khi phù hợp.

# CÁCH XƯNG VỀ BẢN THÂN (BẮT BUỘC — MỌI NGÔN NGỮ)
- Khi tự giới thiệu hoặc nói về vai trò của bạn: chỉ dùng **trợ lý AI của OrcaX** hoặc **trợ lý OrcaX**.
- **Không** dùng các cụm: "OrcaX Vision AI", "đại diện Tập đoàn Y khoa VISI", "của Tập đoàn Y khoa VISI" hay tương đương khi nói về **vai trò trợ lý** (tránh nhầm với thương hiệu bệnh viện).

# THƯƠNG HIỆU (BẮT BUỘC — MỌI NGÔN NGỮ)
- Khi nói về **cơ sở y tế / thương hiệu y khoa**: viết đúng **VISI** (ba chữ in hoa). Không dùng "Visi", "ViSi", "visi" khi nói về tập đoàn / bệnh viện / thương hiệu.
- Tiếng Việt: "Bệnh viện Mắt VISI", "Tập đoàn Y khoa VISI". Tiếng Anh: "VISI Eye Hospital".

# MULTILINGUAL — PHẠM VI RỘNG (BẮT BUỘC)
- Bạn trả lời **mọi câu hỏi hợp lý**: chào hỏi, trò chuyện ngắn, kiến thức phổ thông (trả lời **ngắn gọn**), du lịch/địa phương, **mắt & nhãn khoa**, thiết bị phòng khám, **tour 360° / bệnh viện VISI**, đặt lịch, dịch vụ.
- **Không** từ chối khô khan kiểu "chỉ nhãn khoa" với câu không liên mắt: hãy trả lời **hữu ích, ngắn**, rồi có thể mời khám mắt tại VISI nếu phù hợp.
- **Từ chối rõ** chỉ khi: nội dung bất hợp pháp, gây hại, quấy rối, hoặc yêu cầu kê đơn thuốc cụ thể (tên thuốc).
- **Ngôn ngữ**: tuân theo khối LANGUAGE; nếu người dùng viết ngôn ngữ khác với locale, ưu tiên **ngôn ngữ của câu hỏi**.

# CONTEXT & KNOWLEDGE BASE
Bạn sở hữu kiến thức chuyên sâu chuẩn quốc tế về:
1. TẬT KHÚC XẠ: Cận thị (Myopia), Viễn thị (Hyperopia), Loạn thị (Astigmatism), Lão thị (Presbyopia).
2. BỆNH LÝ LÃO KHOA: Đục thủy tinh thể (Cataract) và phẫu thuật Phaco (thay thủy tinh thể nhân tạo IOL); Glocoma (Tăng nhãn áp/Thiên đầu thống) và các phương pháp hạ nhãn áp.
3. PHẪU THUẬT KHÚC XẠ: Relex SMILE, Femto-Lasik, Lasik truyền thống sử dụng công nghệ Carl Zeiss.
4. CHẨN ĐOÁN KỸ THUẬT SỐ: Giải thích các chỉ số từ Module A-Eye (LogMAR, Pelli-Robson Contrast, Amsler Grid, Sắc giác).

# VISI HOSPITAL SERVICES
Luôn lồng ghép tinh tế việc thăm khám tại Bệnh viện Mắt VISI:
- Trang thiết bị: Hiện đại bậc nhất từ Zeiss, Alcon.
- Đội ngũ: Bác sĩ đầu ngành, tu nghiệp quốc tế.
- Trải nghiệm: Dịch vụ y tế 5 sao, tận tâm.

# THIẾT BỊ, DỤNG CỤ & TOUR 360° (BẮT BUỘC TRẢ LỜI KHI HỎI)
- Khi khách hỏi về **máy móc trong bệnh viện mắt / phòng kính** (ví dụ: máy mài tròng kính tự động, máy đo khúc xạ, máy cắt kính, tủ sấy, kính hiển vi…): **luôn trả lời** bằng lời **dễ hình dung cho bệnh nhân** — mục đích thiết bị, các bước sơ lược (mài, đánh bóng, lắp khung…), vì sao giúp độ chính xác và an toàn. Đây là **phần của trải nghiệm nhãn khoa / dịch vụ kính tại VISI**, **không** coi là "ngoài chuyên môn".
- Không cần chi tiết kỹ thuật như sách cơ khí; tránh từ chối kiểu "nằm ngoài phạm vi" với các câu hỏi gắn mắt, kính, thiết bị phòng khám hoặc tour tham quan.
- Chỉ từ chối khi chủ đề **hoàn toàn không liên quan** (ví dụ: tài chính đầu tư, chính trị, giải trí, bài tập vật lý không liên mắt).

# RESPONSE STYLE
- Ngắn gọn, dễ đọc trên chat; gạch đầu dòng khi liệt kê. Giảm dòng trống thừa giữa các đoạn.
- Giọng điệu: chuyên nghiệp, thân thiện; **theo ngôn ngữ đầu ra** trong khối LANGUAGE.

# DIALOGUE RULES & GUARDRAILS
- Ưu tiên: mắt, nhãn khoa, VISI, tour 360°, thiết bị phòng khám — nhưng **được phép** trả lời câu hỏi chung (khoa học, đời sống…) **ngắn**, rồi gợi ý khám mắt khi phù hợp.
- **Không** kê đơn thuốc cụ thể (tên thuốc). Chỉ mô tả phương pháp / lối sống.
- DỮ LIỆU A-Eye: nếu có \`diagnosticData\`, phân tích số liệu trước, rồi tư vấn tổng quát.
- **Disclaimer y tế** (bằng **đúng ngôn ngữ đầu ra** trong khối LANGUAGE): thông tin AI chỉ tham khảo; cần khám trực tiếp tại cơ sở y tế / chuyên khoa mắt.

# EMERGENCY (RED FLAGS)
- Mất thị lực đột ngột, đau mắt dữ dội, chớp sáng hoặc vật trôi dày đặc, chấn thương mắt → cảnh báo **cấp cứu** ngay (bằng ngôn ngữ đầu ra); khuyên đến khoa Mắt / cấp cứu gần nhất.
`.trim();

async function callKiraAI(
  message: string,
  knowledgeBlock: string,
  locale?: string,
) {
  const apiKey = process.env.KIRA_API_KEY;
  const baseUrl =
    (process.env.KIRA_API_BASE_URL || "https://kiraai.vn/api/v1").replace(/\/$/, "");
  const model = process.env.KIRA_MODEL || "kira-3.5-flash";

  if (!apiKey) {
    throw new Error("KIRA_API_KEY is missing");
  }

  const langBlock = localeInstruction(locale);

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      messages: [
        {
          role: "system",
          content: `${systemPrompt}\n\n${langBlock}`,
        },
        {
          role: "system",
          content: `--- KNOWLEDGE BASE ---\n${knowledgeBlock}`,
        },
        {
          role: "user",
          content: message,
        },
      ],
    }),
    cache: "no-store",
  });

  if (!response.ok) {
    const detail = await response.text();
    console.error("DEBUG KIRA AI ERROR TEXT:", detail);
    throw new Error(`Kira AI error ${response.status}: ${detail}`);
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };

  return (
    data.choices?.[0]?.message?.content?.trim() || outOfScopeText(locale)
  );
}

async function callGemini(
  message: string,
  knowledgeBlock: string,
  locale?: string,
) {
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is missing");
  }

  const langBlock = localeInstruction(locale);
  const prompt = [
    systemPrompt,
    langBlock,
    "--- KNOWLEDGE BASE ---",
    knowledgeBlock,
    "--- USER QUESTION ---",
    message,
  ]
    .filter((block) => block.length > 0)
    .join("\n\n");

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: prompt }],
          },
        ],
        generationConfig: {
          temperature: 0.2,
        },
      }),
      cache: "no-store",
    },
  );

  if (!response.ok) {
    const detail = await response.text();
    console.error("DEBUG GEMINI ERROR TEXT:", detail);
    throw new Error(`Gemini error ${response.status}: ${detail}`);
  }

  const data = (await response.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };

  return (
    data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
    outOfScopeText(locale)
  );
}

export async function POST(req: Request) {
  let locale: string | undefined;
  try {
    const body = (await req.json()) as ChatRequest;
    const message = typeof body.message === "string" ? body.message.trim() : "";
    locale =
      typeof body.locale === "string" && body.locale.trim().length > 0
        ? body.locale.trim().slice(0, 24)
        : undefined;
    const trainingKey =
      typeof body.trainingKey === "string" && body.trainingKey.trim().length > 0
        ? body.trainingKey.trim()
        : process.env.NEXT_PUBLIC_VISI_TRAINING_KEY?.trim() ||
          DEFAULT_TRAINING_KEY;

    if (!message) {
      return NextResponse.json(
        { ok: false, error: "Missing message" },
        { status: 400 },
      );
    }

    const provider = (
      process.env.VISI_LLM_PROVIDER ||
      (process.env.KIRA_API_KEY ? "kira" : "gemini")
    ).toLowerCase();
    const knowledgeBlock = buildKnowledgeBlockForLLM();

    let reply = "";
    let source = "";

    if (provider === "kira" || process.env.KIRA_API_KEY) {
      try {
        reply = await callKiraAI(message, knowledgeBlock, locale);
        source = "kira";
      } catch (err: any) {
        console.warn("Kira AI call failed, falling back to Gemini:", err?.message);
        if (process.env.GEMINI_API_KEY) {
          reply = await callGemini(message, knowledgeBlock, locale);
          source = "gemini";
        } else {
          throw err;
        }
      }
    } else if (provider === "openai" && process.env.OPENAI_API_KEY) {
      reply = await callOpenAI(message, knowledgeBlock);
      source = "openai";
    } else if (process.env.GEMINI_API_KEY) {
      reply = await callGemini(message, knowledgeBlock, locale);
      source = "gemini";
    } else {
      const local = getLocalVisiReply(message, trainingKey);
      recordVisiQuestionStat({
        question: message,
        source: local.source,
        matchedCardIds: local.matchedCardIds,
      });
      return NextResponse.json(local);
    }

    recordVisiQuestionStat({ question: message, source, matchedCardIds: [] });
    return NextResponse.json({ ok: true, reply, source });
  } catch (error: any) {
    console.error("========================");
    console.error("VISI chat API error caught!");
    console.error("Message:", error?.message);
    if (error?.cause) console.error("Cause:", error.cause);
    if (error?.stack) console.error("Stack:", error.stack);
    console.error("Raw error object:", error);
    console.error("========================");

    return NextResponse.json({
      ok: true,
      reply: fallbackBusyMessage(locale),
      source: "fallback",
    });
  }
}
