import { TEMPLATE_FLAGS_KEY } from '@/constants/storage';

export interface TemplateAdminRecord {
  id: string;
  active: boolean;
  category: string;
}

export interface FaqRecord {
  id: string;
  questionKey: string;
  answerKey: string;
  published: boolean;
}

export interface AdminContentService {
  listTemplateFlags(): Record<string, boolean>;
  setTemplateActive(id: string, active: boolean): void;
  listFaq(): FaqRecord[];
}

const defaultFaq: FaqRecord[] = Array.from({ length: 8 }, (_, index) => ({
  id: `faq-${index + 1}`,
  questionKey: `faq.q${index + 1}`,
  answerKey: `faq.a${index + 1}`,
  published: true,
}));

function readFlags(): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(TEMPLATE_FLAGS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') return {};
    return parsed as Record<string, boolean>;
  } catch {
    return {};
  }
}

export const adminContentService: AdminContentService = {
  listTemplateFlags: readFlags,
  setTemplateActive(id, active) {
    const next = { ...readFlags(), [id]: active };
    localStorage.setItem(TEMPLATE_FLAGS_KEY, JSON.stringify(next));
  },
  listFaq: () => defaultFaq.filter((item) => item.published),
};

export function isTemplateActive(id: string): boolean {
  const flags = adminContentService.listTemplateFlags();
  return flags[id] !== false;
}
