type QuestionStat = {
  normalizedQuestion: string;
  count: number;
  lastAskedAt: string;
  sources: Record<string, number>;
  matchedCardIds: Record<string, number>;
};

type StatsStore = {
  byQuestion: Map<string, QuestionStat>;
};

declare global {
  // eslint-disable-next-line no-var
  var __visiChatStatsStore: StatsStore | undefined;
}

function getStore(): StatsStore {
  if (!global.__visiChatStatsStore) {
    global.__visiChatStatsStore = {
      byQuestion: new Map<string, QuestionStat>(),
    };
  }
  return global.__visiChatStatsStore;
}

function normalizeQuestion(question: string) {
  return question
    .toLowerCase()
    .replace(/đ/g, "d")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function recordVisiQuestionStat(input: {
  question: string;
  source: string;
  matchedCardIds?: string[];
}) {
  const normalized = normalizeQuestion(input.question);
  if (!normalized) return;

  const store = getStore();
  const existed = store.byQuestion.get(normalized);
  const now = new Date().toISOString();

  if (!existed) {
    const next: QuestionStat = {
      normalizedQuestion: normalized,
      count: 1,
      lastAskedAt: now,
      sources: { [input.source]: 1 },
      matchedCardIds: {},
    };

    for (const id of input.matchedCardIds || []) {
      next.matchedCardIds[id] = (next.matchedCardIds[id] || 0) + 1;
    }

    store.byQuestion.set(normalized, next);
    return;
  }

  existed.count += 1;
  existed.lastAskedAt = now;
  existed.sources[input.source] = (existed.sources[input.source] || 0) + 1;

  for (const id of input.matchedCardIds || []) {
    existed.matchedCardIds[id] = (existed.matchedCardIds[id] || 0) + 1;
  }
}

export function getTopVisiQuestionStats(limit = 20) {
  const store = getStore();
  return Array.from(store.byQuestion.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}
