import knowledge from "../data/visi-chat-knowledge.json";

export type VisiHospital = {
  id: string;
  name: string;
  address: string;
  hotline: string;
  website: string;
};

type KnowledgeCard = {
  id: string;
  title: string;
  triggers: string[];
  summary: string;
  details: string[];
  caution?: string;
  referenceHospitalIds?: string[];
  referenceUrls?: string[];
};

type LocalReplySource =
  | "training-guard"
  | "local-empty"
  | "local-emergency"
  | "local-out-of-scope"
  | "local-clarify"
  | "local-knowledge";

export type LocalVisiReply = {
  ok: true;
  reply: string;
  source: LocalReplySource;
  matchedCardIds: string[];
};

export const DEFAULT_TRAINING_KEY = "VISI-NHAN-KHOA-2026-V1";
const ALLOWED_TRAINING_KEYS = new Set([DEFAULT_TRAINING_KEY]);

export const VISI_NETWORK_LAST_UPDATED = knowledge.meta.networkLastUpdated;
export const VISI_HOSPITALS: VisiHospital[] = knowledge.hospitals;

const HOSPITAL_BY_ID = new Map(
  VISI_HOSPITALS.map((hospital) => [hospital.id, hospital]),
);
const KNOWLEDGE_CARDS: KnowledgeCard[] = knowledge.cards;
const DOMAIN_HINTS: string[] = knowledge.domainHints;
const EMERGENCY_HINTS: string[] = knowledge.emergencyHints;

function normalizeText(input: string) {
  return input
    .toLowerCase()
    .replace(/đ/g, "d")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokenize(input: string) {
  return normalizeText(input)
    .split(" ")
    .filter((token) => token.length > 1);
}

function isInDomain(normalizedQuestion: string) {
  return DOMAIN_HINTS.some((hint) => normalizedQuestion.includes(hint));
}

function isFacilityIntent(normalizedQuestion: string) {
  const facilityPhrases = [
    "bao nhieu co so",
    "bao nhieu benh vien",
    "he thong benh vien",
    "benh vien visi",
    "co so visi",
    "chi nhanh visi",
    "thuoc visi",
  ];

  return facilityPhrases.some((phrase) => normalizedQuestion.includes(phrase));
}

function isPhacoPainIntent(normalizedQuestion: string) {
  const phacoHints = ["phaco", "duc thuy tinh the", "cuom kho"];
  const painHints = ["co dau", "dau khong", "dau ko", "dau k", "dau nhieu"];

  return (
    phacoHints.some((hint) => normalizedQuestion.includes(hint)) &&
    painHints.some((hint) => normalizedQuestion.includes(hint))
  );
}

function scoreCard(normalizedQuestion: string, card: KnowledgeCard) {
  const questionTokens = tokenize(normalizedQuestion);
  const triggerTokenSet = new Set(
    card.triggers
      .flatMap((trigger) => tokenize(trigger))
      .filter((token) => token.length > 1),
  );
  let score = 0;

  for (const trigger of card.triggers) {
    const nTrigger = normalizeText(trigger);
    if (normalizedQuestion.includes(nTrigger)) {
      score += nTrigger.includes(" ") ? 7 : 4;
    }
  }

  for (const token of questionTokens) {
    if (triggerTokenSet.has(token)) {
      score += 1;
    }
  }

  return score;
}

function formatReferenceLines(card: KnowledgeCard) {
  if (card.id !== "visi-network") {
    return "";
  }

  const refHospitals = (card.referenceHospitalIds || [])
    .map((id) => HOSPITAL_BY_ID.get(id))
    .filter((hospital): hospital is VisiHospital => Boolean(hospital));

  const refUrls = card.referenceUrls || [];

  const hospitalLines = refHospitals.map(
    (hospital) => `- ${hospital.name}: ${hospital.website}`,
  );
  const urlLines = refUrls.map((url) => `- Nguồn hệ thống: ${url}`);

  const lines = [...hospitalLines, ...urlLines];
  if (!lines.length) {
    return "";
  }

  return `\nNguồn tham chiếu:\n${lines.join("\n")}`;
}

function formatCardAnswer(card: KnowledgeCard) {
  const lines = card.details.map((item, index) => {
    const trimmed = item.trim();
    return /^\d+\./.test(trimmed) ? trimmed : `${index + 1}. ${trimmed}`;
  });
  const caution = card.caution ? `\nLưu ý quan trọng: ${card.caution}` : "";
  const references = formatReferenceLines(card);

  return `${card.title}: ${card.summary}\n${lines.join("\n")}${caution}${references}`;
}

function buildEmergencyReply() {
  return (
    "Dấu hiệu cấp cứu nhãn khoa: giảm thị lực đột ngột, đau nhức dữ dội, chấn thương mắt, hóa chất bắn vào mắt. " +
    "Bạn nên đến cơ sở y tế gần nhất ngay hoặc gọi hotline bệnh viện VISI gần bạn để được hướng dẫn khẩn."
  );
}

function buildOutOfScopeReply() {
  return "Mình là trợ lý AI OrcaX và chỉ hỗ trợ chủ đề nhãn khoa (bệnh mắt, phẫu thuật mắt, đặt lịch, cơ sở bệnh viện VISI).";
}

export function buildKnowledgeBlockForLLM() {
  const cards = KNOWLEDGE_CARDS.map(
    (card) => `- ${formatCardAnswer(card)}`,
  ).join("\n\n");

  return [
    "PHAM VI BAT BUOC:",
    "- Chi tra loi trong linh vuc VISI + nhan khoa.",
    "- Thuong hieu: viet dung VISI (ba chu in hoa). Khong viet Visi / ViSi khi noi benh vien hoac tap doan.",
    "- Khong duoc bịa du lieu ngoai training.",
    "- Neu ngoai pham vi phai tu choi lich su.",
    "",
    "DU LIEU TRAINING:",
    cards,
    "",
    `Cap nhat he thong VISI: ${VISI_NETWORK_LAST_UPDATED}.`,
  ].join("\n");
}

export function getLocalVisiReply(
  question: string,
  trainingKey?: string,
): LocalVisiReply {
  const key = trainingKey?.trim() || DEFAULT_TRAINING_KEY;
  if (!ALLOWED_TRAINING_KEYS.has(key)) {
    return {
      ok: true,
      reply:
        "Training key chatbot không hợp lệ. Vui lòng dùng key VISI-NHAN-KHOA-2026-V1 để giới hạn đúng phạm vi VISI nhãn khoa.",
      source: "training-guard",
      matchedCardIds: [],
    };
  }

  const normalizedQuestion = normalizeText(question);
  if (!normalizedQuestion) {
    return {
      ok: true,
      reply:
        "Bạn hãy nhập câu hỏi cụ thể về VISI hoặc nhãn khoa, ví dụ: VISI có bao nhiêu cơ sở, dấu hiệu glaucoma, tư vấn mổ cận.",
      source: "local-empty",
      matchedCardIds: [],
    };
  }

  if (EMERGENCY_HINTS.some((hint) => normalizedQuestion.includes(hint))) {
    return {
      ok: true,
      reply: buildEmergencyReply(),
      source: "local-emergency",
      matchedCardIds: [],
    };
  }

  if (!isInDomain(normalizedQuestion)) {
    return {
      ok: true,
      reply: buildOutOfScopeReply(),
      source: "local-out-of-scope",
      matchedCardIds: [],
    };
  }

  if (isPhacoPainIntent(normalizedQuestion)) {
    const phacoPainCard = KNOWLEDGE_CARDS.find((card) => card.id === "phaco-pain");
    if (phacoPainCard) {
      return {
        ok: true,
        reply: formatCardAnswer(phacoPainCard),
        source: "local-knowledge",
        matchedCardIds: [phacoPainCard.id],
      };
    }
  }

  if (isFacilityIntent(normalizedQuestion)) {
    const networkCard = KNOWLEDGE_CARDS.find(
      (card) => card.id === "visi-network",
    );
    if (networkCard) {
      return {
        ok: true,
        reply: `${formatCardAnswer(networkCard)}\n\nLưu ý: Thông tin mang tính tham khảo, không thay thế chẩn đoán trực tiếp từ bác sĩ nhãn khoa.`,
        source: "local-knowledge",
        matchedCardIds: [networkCard.id],
      };
    }
  }

  const ranked = KNOWLEDGE_CARDS.map((card) => ({
    card,
    score: scoreCard(normalizedQuestion, card),
  }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  if (!ranked.length) {
    return {
      ok: true,
      reply:
        "Mình chưa thấy đủ dữ kiện để trả lời chính xác. Bạn có thể hỏi rõ hơn theo nhóm: bệnh lý mắt, phẫu thuật mắt, hệ thống bệnh viện VISI, đặt lịch khám.",
      source: "local-clarify",
      matchedCardIds: [],
    };
  }

  const topCards = ranked.slice(0, 1).map((item) => item.card);
  const mergedReply = topCards
    .map((card) => formatCardAnswer(card))
    .join("\n\n");

  return {
    ok: true,
    reply: `${mergedReply}`,
    source: "local-knowledge",
    matchedCardIds: topCards.map((card) => card.id),
  };
}

/** Thẻ kiến thức VISI — nút gợi ý trong OrcaX Lab (chat). */
const ORCA_LAB_QUICK_CARD_IDS = ["visi-network", "booking", "cataract", "glaucoma", "phaco-pain"] as const;

export type OrcaLabKnowledgeChip = {
  id: string;
  title: string;
  /** Câu gửi vào ô chat (tiếng Việt, khớp training). */
  prompt: string;
};

export function getOrcaLabKnowledgeQuickChips(): OrcaLabKnowledgeChip[] {
  const out: OrcaLabKnowledgeChip[] = [];
  for (const id of ORCA_LAB_QUICK_CARD_IDS) {
    const c = KNOWLEDGE_CARDS.find((x) => x.id === id);
    if (!c) continue;
    out.push({
      id: c.id,
      title: c.title,
      prompt: `${c.title}: ${c.summary}`.trim(),
    });
  }
  return out;
}
