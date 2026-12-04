import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SimpleForm } from '@/components/forms/SimpleForm';
import { DesignPanel } from '@/components/customization/DesignPanel';
import { LivePreview, type PreviewHandle } from '@/components/preview/LivePreview';
import { BackgroundTools, PresetList, TypeTools } from '@/components/studio/DesignTools';
import { Marketplace } from '@/components/studio/Marketplace';
import { SectionSorter } from '@/components/studio/SectionSorter';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { useI18n } from '@/hooks/useI18n';
import { usePageTitle } from '@/hooks/usePageTitle';
import { biodataRepository } from '@/services/repository';
import { rememberDraft, useBiodataStore } from '@/store/useBiodataStore';
import { UNTITLED_DRAFT } from '@/constants/storage';

type Panel = 'details' | 'templates' | 'backgrounds' | 'type' | 'colors' | 'sections' | 'photo' | 'presets';

export function EditorPage({ initialPanel = 'details' }: { initialPanel?: Panel }) {
  const { t } = useI18n();
  usePageTitle(t('nav.create'));
  const [params, setParams] = useSearchParams();
  const requested = params.get('panel');
  const panel: Panel = requested === 'templates' || requested === 'design' || requested === 'sections' ? (requested === 'design' ? 'colors' : requested) : initialPanel;
  const [active, setActive] = useState<Panel>(panel);
  const [mobile, setMobile] = useState<'form' | 'preview'>('form');
  const [confirmClear, setConfirmClear] = useState(false);
  const previewRef = useRef<PreviewHandle>(null);
  const saving = useBiodataStore((state) => state.saving);
  const lastSaved = useBiodataStore((state) => state.lastSavedAt);
  const draftName = useBiodataStore((state) => state.draftName);
  const setDraftName = useBiodataStore((state) => state.setDraftName);
  const loadSample = useBiodataStore((state) => state.loadSample);
  const clearForm = useBiodataStore((state) => state.clearForm);
  const undoDesign = useBiodataStore((state) => state.undoDesign);
  const redoDesign = useBiodataStore((state) => state.redoDesign);
  const canUndo = useBiodataStore((state) => state.designPast.length > 0);
  const canRedo = useBiodataStore((state) => state.designFuture.length > 0);
  const toast = useBiodataStore((state) => state.toast);

  useEffect(() => {
    if (params.get('action') !== 'download') return;
    const timer = window.setTimeout(() => {
      void previewRef.current?.download();
      setParams({}, { replace: true });
    }, 500);
    return () => window.clearTimeout(timer);
  }, [params, setParams]);

  async function saveNow() {
    const draft = useBiodataStore.getState().toDraft();
    useBiodataStore.getState().markSaving(true);
    try {
      await biodataRepository.save(draft);
      if (draft.name !== useBiodataStore.getState().draftName) {
        useBiodataStore.setState({ draftName: draft.name });
      }
      rememberDraft(draft.id);
      useBiodataStore.getState().markSaved(draft.updatedAt);
      toast(t('common.saved'), 'success');
    } catch {
      useBiodataStore.getState().markSaving(false);
      toast(t('error.save'), 'error');
    }
  }

  return (
    <div className="editor-shell flex min-h-0 w-full min-w-0 max-w-full flex-1 flex-col">
      <div className="no-print flex flex-col gap-2 border-b border-ink/10 bg-white px-3 py-2 sm:flex-row sm:flex-wrap sm:items-center">
        <label className="min-w-0 text-sm sm:flex-1">
          <span className="sr-only">{t('field.draftName')}</span>
          <input
            className="w-full min-w-0 rounded-full border border-ink/10 px-3 py-2"
            value={draftName === UNTITLED_DRAFT ? '' : draftName}
            placeholder={t('common.untitled')}
            aria-label={t('field.draftName')}
            onChange={(event) => setDraftName(event.target.value)}
          />
        </label>
        <p className="text-xs text-ink/50">{saving ? t('common.saving') : lastSaved ? t('common.saved') : t('hint.localSave')}</p>
        <div className="flex flex-wrap gap-2 sm:ml-auto">
          <Button variant="ghost" disabled={!canUndo} onClick={() => undoDesign()}>{t('studio.undo')}</Button>
          <Button variant="ghost" disabled={!canRedo} onClick={() => redoDesign()}>{t('studio.redo')}</Button>
          <Button variant="secondary" onClick={() => void saveNow()}>{t('common.save')}</Button>
          <Button
            onClick={() => {
              setMobile('preview');
              void previewRef.current?.download();
            }}
          >
            {t('studio.download')}
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              loadSample();
              toast(t('toast.sample'), 'info');
            }}
          >
            {t('editor.sample')}
          </Button>
          <Button variant="ghost" onClick={() => setConfirmClear(true)}>{t('common.clear')}</Button>
        </div>
      </div>
      <div className="no-print flex border-b border-ink/10 bg-canvas md:hidden">
        <button type="button" className={`flex-1 py-2 text-sm ${mobile === 'form' ? 'text-wine' : ''}`} onClick={() => setMobile('form')}>
          {t('editor.formTab')}
        </button>
        <button type="button" className={`flex-1 py-2 text-sm ${mobile === 'preview' ? 'text-wine' : ''}`} onClick={() => setMobile('preview')}>
          {t('editor.previewTab')}
        </button>
      </div>
      <div className="grid min-h-0 w-full min-w-0 max-w-full flex-1 md:grid-cols-[minmax(280px,380px)_minmax(0,1fr)] xl:grid-cols-[minmax(280px,360px)_minmax(0,1fr)_300px]">
        <section className={`editor-form no-print min-h-0 min-w-0 max-w-full overflow-auto border-r border-ink/10 bg-canvas p-3 ${mobile === 'preview' ? 'hidden md:block' : ''}`}>
          <div className="mb-3 flex gap-1 overflow-auto">
            {(['details', 'templates', 'presets', 'backgrounds', 'type', 'colors', 'sections', 'photo'] as Panel[]).map((item) => (
              <button
                key={item}
                type="button"
                className={`shrink-0 px-2 py-1 text-xs ${active === item ? 'bg-ink text-white' : 'bg-white'}`}
                onClick={() => setActive(item)}
              >
                {t(item === 'details' ? 'studio.details' : item === 'templates' ? 'studio.templates' : item === 'presets' ? 'studio.presets' : item === 'backgrounds' ? 'studio.backgrounds' : item === 'type' ? 'studio.type' : item === 'colors' ? 'studio.colors' : item === 'sections' ? 'studio.sections' : 'studio.photo')}
              </button>
            ))}
          </div>
          {active === 'details' ? <SimpleForm onPreview={() => setMobile('preview')} /> : null}
          {active === 'templates' ? <Marketplace /> : null}
          {active === 'presets' ? <PresetList /> : null}
          {active === 'backgrounds' ? <BackgroundTools /> : null}
          {active === 'type' ? <TypeTools /> : null}
          {active === 'colors' || active === 'photo' ? <DesignPanel /> : null}
          {active === 'sections' ? <SectionSorter /> : null}
        </section>
        <section className={`min-h-0 min-w-0 max-w-full ${mobile === 'form' ? 'hidden md:block' : ''}`}>
          <LivePreview
            ref={previewRef}
            onNeedForm={() => {
              setMobile('form');
              setActive('details');
            }}
          />
        </section>
        <aside className="no-print hidden min-h-0 overflow-auto border-l border-ink/10 bg-white p-3 xl:block">
          <DesignPanel />
        </aside>
      </div>
      {confirmClear ? (
        <Modal title={t('editor.clearTitle')} onClose={() => setConfirmClear(false)}>
          <p className="text-sm leading-6 text-ink/75">{t('editor.clearBody')}</p>
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setConfirmClear(false)}>{t('common.cancel')}</Button>
            <Button
              variant="danger"
              onClick={() => {
                clearForm();
                setConfirmClear(false);
                toast(t('toast.cleared'), 'success');
              }}
            >
              {t('common.clear')}
            </Button>
          </div>
        </Modal>
      ) : null}
    </div>
  );
}
