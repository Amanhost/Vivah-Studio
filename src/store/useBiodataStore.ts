import { create } from 'zustand';
import type { Biodata, ContactInfo, EducationRecord, FamilyInfo, HoroscopeInfo, LifestyleInfo, PartnerPreferences, PersonalInfo, ProfessionalInfo, SectionId, SheetSettings } from '@/types/biodata';
import { SECTION_IDS } from '@/types/biodata';
import type { Draft } from '@/types/draft';
import type { Language } from '@/types/language';
import type { ThemeSettings } from '@/types/theme';
import { LANGUAGE_KEY, LAST_DRAFT_KEY, UNTITLED_DRAFT } from '@/constants/storage';
import { createEducation, createEmptyBiodata, emptySheet, normalizeSectionOrder } from '@/data/emptyBiodata';
import { createDemoBiodata } from '@/data/demoBiodata';
import { seedFieldOrder } from '@/data/simpleFields';
import { defaultPhotoCrop } from '@/types/photo.types';
import { uid } from '@/utils/uid';

export interface ToastMessage {
  id: string;
  message: string;
  tone: 'success' | 'error' | 'info';
}

interface BiodataState {
  draftId: string;
  draftName: string;
  biodata: Biodata;
  templateId: string;
  themeOverrides: Partial<ThemeSettings>;
  language: Language;
  hiddenSections: SectionId[];
  sectionOrder: SectionId[];
  step: number;
  createdAt: string;
  hydrated: boolean;
  dirty: boolean;
  saving: boolean;
  lastSavedAt: string | null;
  formVersion: number;
  toasts: ToastMessage[];
  designPast: DesignSnap[];
  designFuture: DesignSnap[];
  setPersonal: (patch: Partial<PersonalInfo>) => void;
  setFamily: (patch: Partial<FamilyInfo>) => void;
  setEducation: (records: EducationRecord[]) => void;
  setProfessional: (patch: Partial<ProfessionalInfo>) => void;
  setLifestyle: (patch: Partial<LifestyleInfo>) => void;
  setHoroscope: (patch: Partial<HoroscopeInfo>) => void;
  setPartner: (patch: Partial<PartnerPreferences>) => void;
  setContact: (patch: Partial<ContactInfo>) => void;
  setSheet: (patch: Partial<SheetSettings>) => void;
  setTemplate: (templateId: string) => void;
  setTheme: (patch: Partial<ThemeSettings>) => void;
  resetTheme: () => void;
  setLanguage: (language: Language) => void;
  setStep: (step: number) => void;
  setDraftName: (name: string) => void;
  toggleSection: (sectionId: SectionId, hidden: boolean) => void;
  moveSection: (sectionId: SectionId, direction: -1 | 1) => void;
  setSectionOrder: (order: SectionId[]) => void;
  undoDesign: () => void;
  redoDesign: () => void;
  loadSample: () => void;
  clearForm: () => void;
  startNew: () => void;
  applyDraft: (draft: Draft) => void;
  markHydrated: () => void;
  markSaving: (saving: boolean) => void;
  markSaved: (iso: string) => void;
  toast: (message: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;
  toDraft: () => Draft;
}

interface DesignSnap {
  templateId: string;
  themeOverrides: Partial<ThemeSettings>;
  sectionOrder: SectionId[];
  hiddenSections: SectionId[];
}

function designSnap(state: { templateId: string; themeOverrides: Partial<ThemeSettings>; sectionOrder: SectionId[]; hiddenSections: SectionId[] }): DesignSnap {
  return {
    templateId: state.templateId,
    themeOverrides: { ...state.themeOverrides },
    sectionOrder: [...state.sectionOrder],
    hiddenSections: [...state.hiddenSections],
  };
}

function rememberDesign(get: () => BiodataState, set: (partial: Partial<BiodataState>) => void) {
  set({ designPast: [...get().designPast, designSnap(get())].slice(-30), designFuture: [] });
}

function preferredLanguage(): Language {
  try {
    const stored = localStorage.getItem(LANGUAGE_KEY);
    if (stored === 'en' || stored === 'hi' || stored === 'mr') return stored;
  } catch {
    /* private mode */
  }
  return 'en';
}

function blankSession(): Pick<
  BiodataState,
  | 'draftId'
  | 'draftName'
  | 'biodata'
  | 'templateId'
  | 'themeOverrides'
  | 'language'
  | 'hiddenSections'
  | 'sectionOrder'
  | 'step'
  | 'createdAt'
  | 'dirty'
> {
  return {
    draftId: uid(),
    draftName: UNTITLED_DRAFT,
    biodata: createEmptyBiodata(),
    templateId: 'traditional',
    themeOverrides: {},
    language: preferredLanguage(),
    hiddenSections: [],
    sectionOrder: [...SECTION_IDS],
    step: 0,
    createdAt: new Date().toISOString(),
    dirty: false,
  };
}

function touch(set: (partial: Partial<BiodataState>) => void, patch: Partial<BiodataState>) {
  set({ ...patch, dirty: true });
}

function definedPatch<T extends object>(patch: Partial<T>): Partial<T> {
  return Object.fromEntries(Object.entries(patch).filter(([, value]) => value !== undefined)) as Partial<T>;
}

function mergeSection<T extends object>(current: T, patch: Partial<T>): T | null {
  const next = { ...current, ...definedPatch(patch) };
  if (JSON.stringify(next) === JSON.stringify(current)) return null;
  return next;
}

export const useBiodataStore = create<BiodataState>((set, get) => ({
  ...blankSession(),
  hydrated: false,
  saving: false,
  lastSavedAt: null,
  formVersion: 0,
  toasts: [],
  designPast: [],
  designFuture: [],
  setPersonal: (patch) => {
    const next = mergeSection(get().biodata.personal, patch);
    if (!next) return;
    touch(set, { biodata: { ...get().biodata, personal: next } });
  },
  setFamily: (patch) => {
    const next = mergeSection(get().biodata.family, patch);
    if (!next) return;
    touch(set, { biodata: { ...get().biodata, family: next } });
  },
  setEducation: (records) => {
    if (JSON.stringify(records) === JSON.stringify(get().biodata.education)) return;
    touch(set, { biodata: { ...get().biodata, education: records } });
  },
  setProfessional: (patch) => {
    const next = mergeSection(get().biodata.professional, patch);
    if (!next) return;
    touch(set, { biodata: { ...get().biodata, professional: next } });
  },
  setLifestyle: (patch) => {
    const next = mergeSection(get().biodata.lifestyle, patch);
    if (!next) return;
    touch(set, { biodata: { ...get().biodata, lifestyle: next } });
  },
  setHoroscope: (patch) => {
    const next = mergeSection(get().biodata.horoscope, patch);
    if (!next) return;
    touch(set, { biodata: { ...get().biodata, horoscope: next } });
  },
  setPartner: (patch) => {
    const next = mergeSection(get().biodata.partner, patch);
    if (!next) return;
    touch(set, { biodata: { ...get().biodata, partner: next } });
  },
  setContact: (patch) => {
    const next = mergeSection(get().biodata.contact, patch);
    if (!next) return;
    touch(set, { biodata: { ...get().biodata, contact: next } });
  },
  setSheet: (patch) => {
    const current = get().biodata.sheet ?? emptySheet();
    const next = { ...current, ...definedPatch(patch) };
    if (JSON.stringify(next) === JSON.stringify(current)) return;
    touch(set, { biodata: { ...get().biodata, sheet: next } });
  },
  setTemplate: (templateId) => {
    if (templateId === get().templateId) return;
    rememberDesign(get, set);
    touch(set, { templateId });
  },
  setTheme: (patch) => {
    rememberDesign(get, set);
    const next = { ...get().themeOverrides };
    for (const [key, value] of Object.entries(patch) as [keyof ThemeSettings, ThemeSettings[keyof ThemeSettings] | undefined][]) {
      if (value === undefined) delete next[key];
      else next[key] = value as never;
    }
    touch(set, { themeOverrides: next });
  },
  resetTheme: () => {
    rememberDesign(get, set);
    touch(set, { themeOverrides: {} });
  },
  setLanguage: (language) => {
    try {
      localStorage.setItem(LANGUAGE_KEY, language);
    } catch {
      /* ignore */
    }
    touch(set, { language });
  },
  setStep: (step) => set({ step }),
  setDraftName: (name) => touch(set, { draftName: name.trim() || UNTITLED_DRAFT }),
  toggleSection: (sectionId, hidden) => {
    rememberDesign(get, set);
    const current = new Set(get().hiddenSections);
    if (hidden) current.add(sectionId);
    else current.delete(sectionId);
    touch(set, { hiddenSections: SECTION_IDS.filter((id) => current.has(id)) });
  },
  moveSection: (sectionId, direction) => {
    const order = normalizeSectionOrder(get().sectionOrder);
    const index = order.indexOf(sectionId);
    const nextIndex = index + direction;
    if (index < 0 || nextIndex < 0 || nextIndex >= order.length) return;
    rememberDesign(get, set);
    const swap = order[nextIndex];
    order[nextIndex] = sectionId;
    order[index] = swap;
    touch(set, { sectionOrder: order });
  },
  setSectionOrder: (order) => {
    const next = normalizeSectionOrder(order);
    if (next.join() === normalizeSectionOrder(get().sectionOrder).join()) return;
    rememberDesign(get, set);
    touch(set, { sectionOrder: next });
  },
  undoDesign: () => {
    const past = get().designPast;
    const previous = past[past.length - 1];
    if (!previous) return;
    set({
      ...previous,
      designPast: past.slice(0, -1),
      designFuture: [...get().designFuture, designSnap(get())],
      dirty: true,
    });
  },
  redoDesign: () => {
    const future = get().designFuture;
    const next = future[future.length - 1];
    if (!next) return;
    set({
      ...next,
      designFuture: future.slice(0, -1),
      designPast: [...get().designPast, designSnap(get())],
      dirty: true,
    });
  },
  loadSample: () => {
    const current = get();
    const biodata = createDemoBiodata();
    biodata.sheet = {
      ...biodata.sheet,
      godName: '|| Shree Ganeshay Namah ||',
      fieldOrder: seedFieldOrder(biodata),
    };
    set({
      biodata,
      hiddenSections: [],
      sectionOrder: [...SECTION_IDS],
      themeOverrides: {},
      step: 0,
      dirty: true,
      designPast: [],
      designFuture: [],
      formVersion: current.formVersion + 1,
    });
  },
  clearForm: () => {
    const current = get();
    set({
      biodata: createEmptyBiodata(),
      hiddenSections: [],
      sectionOrder: [...SECTION_IDS],
      step: 0,
      dirty: true,
      designPast: [],
      designFuture: [],
      formVersion: current.formVersion + 1,
    });
  },
  startNew: () => {
    const language = get().language;
    const session = blankSession();
    session.language = language;
    set({
      ...session,
      hydrated: true,
      saving: false,
      lastSavedAt: null,
      formVersion: get().formVersion + 1,
      toasts: get().toasts,
      designPast: [],
      designFuture: [],
    });
  },
  applyDraft: (draft) => {
    set({
      draftId: draft.id,
      draftName: draft.name,
      biodata: {
        ...draft.biodata,
        sheet: draft.biodata.sheet ?? emptySheet(),
        personal: {
          ...createEmptyBiodata().personal,
          ...draft.biodata.personal,
          photoCrop: draft.biodata.personal.photoCrop ?? defaultPhotoCrop(),
        },
      },
      templateId: draft.templateId,
      themeOverrides: draft.themeOverrides,
      language: draft.language,
      hiddenSections: draft.hiddenSections,
      sectionOrder: normalizeSectionOrder(draft.sectionOrder),
      step: draft.step,
      createdAt: draft.createdAt,
      hydrated: true,
      dirty: false,
      formVersion: get().formVersion + 1,
      designPast: [],
      designFuture: [],
    });
    try {
      localStorage.setItem(LAST_DRAFT_KEY, draft.id);
    } catch {
      /* ignore */
    }
  },
  markHydrated: () => set({ hydrated: true }),
  markSaving: (saving) => set({ saving }),
  markSaved: (iso) => set({ saving: false, dirty: false, lastSavedAt: iso }),
  toast: (message, tone = 'info') => {
    const id = uid();
    set({ toasts: [...get().toasts, { id, message, tone }] });
    window.setTimeout(() => get().dismissToast(id), 4200);
  },
  dismissToast: (id) => set({ toasts: get().toasts.filter((toast) => toast.id !== id) }),
  toDraft: () => {
    const state = get();
    const fullName = state.biodata.personal.fullName.trim();
    const name = state.draftName === UNTITLED_DRAFT && fullName ? fullName : state.draftName;
    return {
      id: state.draftId,
      name,
      biodata: state.biodata,
      templateId: state.templateId,
      themeOverrides: state.themeOverrides,
      language: state.language,
      hiddenSections: state.hiddenSections,
      sectionOrder: normalizeSectionOrder(state.sectionOrder),
      step: state.step,
      createdAt: state.createdAt,
      updatedAt: new Date().toISOString(),
    };
  },
}));

export function rememberDraft(id: string) {
  try {
    localStorage.setItem(LAST_DRAFT_KEY, id);
  } catch {
    /* ignore */
  }
}

export function readLastDraftId(): string | null {
  try {
    return localStorage.getItem(LAST_DRAFT_KEY);
  } catch {
    return null;
  }
}

export { createEducation };
