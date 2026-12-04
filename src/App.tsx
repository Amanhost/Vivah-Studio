import { useEffect } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { SiteLayout } from '@/components/layout/SiteLayout';
import { translate } from '@/i18n';
import { useI18n } from '@/hooks/useI18n';
import { biodataRepository } from '@/services/repository';
import { readLastDraftId, rememberDraft, useBiodataStore } from '@/store/useBiodataStore';
import { HomePage } from '@/pages/HomePage';
import { EditorPage } from '@/pages/EditorPage';
import { DraftsPage } from '@/pages/DraftsPage';
import { AboutPage, ContactPage, CreatePage, FaqPage, NotFoundPage, PrivacyPage, TemplatesPage, TermsPage } from '@/pages/ContentPages';
import { PricingPage } from '@/pages/PricingPage';

function snapshot(state: ReturnType<typeof useBiodataStore.getState>) {
  return JSON.stringify({
    id: state.draftId,
    name: state.draftName,
    biodata: state.biodata,
    templateId: state.templateId,
    themeOverrides: state.themeOverrides,
    language: state.language,
    hiddenSections: state.hiddenSections,
    sectionOrder: state.sectionOrder,
    step: state.step,
  });
}

function Autosave() {
  const hydrated = useBiodataStore((state) => state.hydrated);
  const dirty = useBiodataStore((state) => state.dirty);
  const signature = useBiodataStore(snapshot);

  useEffect(() => {
    if (!hydrated || !dirty) return;
    let cancel = false;
    const timer = window.setTimeout(() => {
      void (async () => {
        const draft = useBiodataStore.getState().toDraft();
        useBiodataStore.getState().markSaving(true);
        try {
          await biodataRepository.save(draft);
          if (cancel) return;
          rememberDraft(draft.id);
          const saved = JSON.stringify({
            id: draft.id,
            name: draft.name,
            biodata: draft.biodata,
            templateId: draft.templateId,
            themeOverrides: draft.themeOverrides,
            language: draft.language,
            hiddenSections: draft.hiddenSections,
            sectionOrder: draft.sectionOrder,
            step: draft.step,
          });
          const latest = snapshot(useBiodataStore.getState());
          useBiodataStore.setState({
            saving: false,
            lastSavedAt: draft.updatedAt,
            dirty: latest !== saved,
            draftName: draft.name,
          });
        } catch {
          if (cancel) return;
          useBiodataStore.getState().markSaving(false);
          const language = useBiodataStore.getState().language;
          useBiodataStore.getState().toast(translate(language, 'error.save'), 'error');
        }
      })();
    }, 700);
    return () => {
      cancel = true;
      window.clearTimeout(timer);
    };
  }, [hydrated, dirty, signature]);

  return null;
}

function Bootstrap() {
  const { t } = useI18n();
  const hydrated = useBiodataStore((state) => state.hydrated);

  useEffect(() => {
    const id = readLastDraftId();
    if (!id) {
      useBiodataStore.getState().markHydrated();
      return;
    }
    biodataRepository
      .get(id)
      .then((draft) => {
        if (draft) useBiodataStore.getState().applyDraft(draft);
        else useBiodataStore.getState().markHydrated();
      })
      .catch(() => useBiodataStore.getState().markHydrated());
  }, []);

  if (!hydrated) {
    return <p className="p-10 text-sm text-ink/70">{t('common.loading')}</p>;
  }

  return (
    <>
      <Autosave />
      <Routes>
        <Route element={<SiteLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/create" element={<CreatePage />} />
          <Route path="/editor" element={<EditorPage />} />
          <Route path="/templates" element={<TemplatesPage />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/customize" element={<EditorPage initialPanel="design" />} />
          <Route path="/preview" element={<EditorPage initialPanel="details" />} />
          <Route path="/drafts" element={<DraftsPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <Bootstrap />
    </BrowserRouter>
  );
}
