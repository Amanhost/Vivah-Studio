import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SimpleForm } from '@/components/forms/SimpleForm';
import { DesignPanel } from '@/components/customization/DesignPanel';
import { LivePreview, type PreviewHandle } from '@/components/preview/LivePreview';
import { TemplatePicker } from '@/components/templates/TemplatePicker';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { useI18n } from '@/hooks/useI18n';
import { usePageTitle } from '@/hooks/usePageTitle';
import { biodataRepository } from '@/services/repository';
import { rememberDraft, useBiodataStore } from '@/store/useBiodataStore';
import { UNTITLED_DRAFT } from '@/constants/storage';

type Panel = 'details' | 'templates' | 'design';

export function EditorPage({ initialPanel = 'details' }: { initialPanel?: Panel }) {
  const { t } = useI18n();
  usePageTitle(t('nav.create'));
  const [params, setParams] = useSearchParams();
  const requested = params.get('panel');
  const panel: Panel = requested === 'templates' || requested === 'design' ? requested : initialPanel;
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
    <div className="editor-shell flex min-h-0 flex-1 flex-col">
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
          <Button variant="secondary" onClick={() => void saveNow()}>{t('common.save')}</Button>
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
      <div className="grid min-h-0 flex-1 md:grid-cols-[minmax(320px,460px)_1fr]">
        <section className={`editor-form no-print min-h-0 overflow-auto border-r border-ink/10 bg-canvas p-4 ${mobile === 'preview' ? 'hidden md:block' : ''}`}>
          <div className="mb-4 flex gap-2">
            {(['details', 'templates', 'design'] as Panel[]).map((item) => (
              <button
                key={item}
                type="button"
                className={`flex-1 rounded-full px-2 py-2 text-xs sm:flex-none sm:px-3 sm:text-sm ${active === item ? 'bg-ink text-white' : 'bg-white'}`}
                onClick={() => setActive(item)}
              >
                {t(`editor.${item}`)}
              </button>
            ))}
          </div>
          {active === 'details' ? <SimpleForm onPreview={() => setMobile('preview')} /> : null}
          {active === 'templates' ? <TemplatePicker layout="stack" /> : null}
          {active === 'design' ? <DesignPanel /> : null}
        </section>
        <section className={`min-h-0 ${mobile === 'form' ? 'hidden md:block' : ''}`}>
          <LivePreview
            ref={previewRef}
            onNeedForm={() => {
              setMobile('form');
              setActive('details');
            }}
          />
        </section>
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
