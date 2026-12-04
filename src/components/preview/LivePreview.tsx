import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { Download, Printer, ZoomIn, ZoomOut } from 'lucide-react';
import { A4_HEIGHT, A4_WIDTH } from '@/constants/a4';
import { useI18n } from '@/hooks/useI18n';
import { buildBiodataPdf, nextFrame, pdfNeedsGesture, savePdfFile, sharePdfFile } from '@/services/pdf';
import { useBiodataStore } from '@/store/useBiodataStore';
import { getTemplate, templateTitle } from '@/templates/registry';
import { resolveTheme } from '@/utils/theme';
import { buildViewModel } from '@/view/buildViewModel';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { PricingPlans } from '@/components/pricing/PricingPlans';
import { fill } from '@/i18n';
import { useEntitlement } from '@/hooks/useEntitlement';
import { accessFor, consumeCredit, getEntitlement, replaceEntitlement } from '@/services/billing';
import { isPremiumTemplate } from '@/templates/registry';

export interface PreviewHandle {
  download: () => Promise<void>;
  print: () => Promise<void>;
}

export const LivePreview = forwardRef<PreviewHandle, { onNeedForm?: () => void }>(function LivePreview({ onNeedForm }, ref) {
  const { t } = useI18n();
  const biodata = useBiodataStore((state) => state.biodata);
  const templateId = useBiodataStore((state) => state.templateId);
  const overrides = useBiodataStore((state) => state.themeOverrides);
  const language = useBiodataStore((state) => state.language);
  const hidden = useBiodataStore((state) => state.hiddenSections);
  const order = useBiodataStore((state) => state.sectionOrder);
  const rootRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const allowFitRef = useRef(true);
  const [zoom, setZoom] = useState(0.72);
  const [busy, setBusy] = useState(false);
  const [page, setPage] = useState(0);
  const [pageCount, setPageCount] = useState(1);
  const [upgrade, setUpgrade] = useState(false);
  const [readyPdf, setReadyPdf] = useState<{ blob: Blob; filename: string } | null>(null);
  const [sheetHeight, setSheetHeight] = useState(A4_HEIGHT);
  const entitlement = useEntitlement();

  const template = getTemplate(templateId);
  const theme = resolveTheme(template.defaultTheme, overrides);
  const view = useMemo(() => buildViewModel(biodata, language, hidden, order), [biodata, language, hidden, order]);
  const Preview = template.Component;

  function planLabel() {
    if (!isPremiumTemplate(templateId)) return t('pricing.badgeIncluded');
    if (entitlement.allAccessUntil && entitlement.allAccessUntil > Date.now()) {
      return fill(t('pricing.until'), { date: new Date(entitlement.allAccessUntil).toLocaleDateString() });
    }
    if (entitlement.unlockedTemplates.includes(templateId)) return fill(t('pricing.unlocked'), { name: templateTitle(template, t) });
    if (entitlement.credits > 0) return fill(t('pricing.credits'), { count: entitlement.credits });
    return t('pricing.badgePremium');
  }

  useEffect(() => {
    const node = scrollerRef.current;
    if (!node) return;
    const fit = () => {
      if (!allowFitRef.current) return;
      const styles = getComputedStyle(node);
      const pad = parseFloat(styles.paddingLeft) + parseFloat(styles.paddingRight);
      const available = node.clientWidth - pad;
      if (available < 80) return;
      const next = Math.min(1, Math.max(0.28, available / A4_WIDTH));
      setZoom(Number(next.toFixed(3)));
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  async function withFullSize<T>(action: () => Promise<T>) {
    const previous = zoom;
    allowFitRef.current = false;
    flushSync(() => setZoom(1));
    await nextFrame();
    await nextFrame();
    try {
      return await action();
    } finally {
      allowFitRef.current = true;
      flushSync(() => setZoom(previous));
    }
  }

  function permitExport(): { consumeCredit: boolean } | null {
    const state = useBiodataStore.getState();
    if (!state.biodata.personal.fullName.trim()) {
      state.toast(t('error.nameForPdf'), 'error');
      state.setStep(0);
      onNeedForm?.();
      return null;
    }
    const access = accessFor(getEntitlement(), state.templateId);
    if (!access.allowed) {
      setUpgrade(true);
      return null;
    }
    return access;
  }

  function settleCredit(consume: boolean) {
    if (!consume) return;
    replaceEntitlement(consumeCredit(getEntitlement()));
  }

  async function download() {
    const access = permitExport();
    if (!access) return;
    const state = useBiodataStore.getState();
    setBusy(true);
    try {
      const pages = Array.from(rootRef.current?.querySelectorAll('.biodata-page') ?? []) as HTMLElement[];
      if (!pages.length) throw new Error('empty');
      const file = await buildBiodataPdf(pages, state.biodata.personal.fullName);
      settleCredit(access.consumeCredit);
      if (pdfNeedsGesture()) {
        setReadyPdf(file);
        return;
      }
      savePdfFile(file.blob, file.filename);
      useBiodataStore.getState().toast(t('toast.downloaded'), 'success');
    } catch {
      useBiodataStore.getState().toast(t('error.pdf'), 'error');
    } finally {
      setBusy(false);
    }
  }

  async function keepPdf() {
    if (!readyPdf) return;
    try {
      const shared = await sharePdfFile(readyPdf.blob, readyPdf.filename);
      if (!shared) savePdfFile(readyPdf.blob, readyPdf.filename);
      setReadyPdf(null);
      useBiodataStore.getState().toast(t('toast.downloaded'), 'success');
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      savePdfFile(readyPdf.blob, readyPdf.filename);
      setReadyPdf(null);
      useBiodataStore.getState().toast(t('toast.downloaded'), 'success');
    }
  }

  async function print() {
    const access = permitExport();
    if (!access) return;
    await withFullSize(async () => {
      document.documentElement.classList.add('is-printing');
      window.print();
      document.documentElement.classList.remove('is-printing');
    });
    settleCredit(access.consumeCredit);
  }

  useImperativeHandle(ref, () => ({ download, print }));

  useEffect(() => {
    const count = rootRef.current?.querySelectorAll('.biodata-page').length || 1;
    setPageCount((current) => (current === count ? current : count));
    const height = rootRef.current?.scrollHeight;
    if (height && height > 0) setSheetHeight((current) => (current === height ? current : height));
  });

  return (
    <div className="editor-preview flex h-full min-h-0 w-full min-w-0 max-w-full flex-col bg-[#ebe4da]">
      <div className="no-print flex flex-wrap items-center gap-2 border-b border-ink/10 px-2 py-2 sm:px-3">
        <Button onClick={() => void download()} disabled={busy}>
          <Download size={16} aria-hidden />
          {busy ? t('editor.preparing') : t('common.download')}
        </Button>
        <Button variant="secondary" onClick={() => void print()} disabled={busy}>
          <Printer size={16} aria-hidden />
          {t('common.print')}
        </Button>
        <Button variant="ghost" aria-label={t('common.zoomOut')} onClick={() => setZoom((value) => Math.max(0.35, Number((value - 0.1).toFixed(2))))}>
          <ZoomOut size={16} />
        </Button>
        <Button variant="ghost" aria-label={t('common.zoomIn')} onClick={() => setZoom((value) => Math.min(1.3, Number((value + 0.1).toFixed(2))))}>
          <ZoomIn size={16} />
        </Button>
        <span className="text-xs text-ink/60">{Math.round(zoom * 100)}%</span>
        <span className="text-xs text-ink/60">{planLabel()}</span>
        <div className="ml-auto flex items-center gap-2 text-sm">
          <Button
            variant="ghost"
            onClick={() => {
              const next = Math.max(0, page - 1);
              setPage(next);
              rootRef.current?.querySelectorAll('.biodata-page')[next]?.scrollIntoView({ block: 'start' });
            }}
          >
            {t('common.back')}
          </Button>
          <span>
            {t('common.page')} {Math.min(page + 1, pageCount)} {t('common.of')} {pageCount}
          </span>
          <Button
            variant="ghost"
            onClick={() => {
              const total = rootRef.current?.querySelectorAll('.biodata-page').length ?? 1;
              const next = Math.min(total - 1, page + 1);
              setPage(next);
              rootRef.current?.querySelectorAll('.biodata-page')[next]?.scrollIntoView({ block: 'start' });
            }}
          >
            {t('common.next')}
          </Button>
        </div>
      </div>
      <div ref={scrollerRef} className="min-h-0 w-full min-w-0 max-w-full flex-1 overflow-auto p-2 sm:p-4">
        <div className="mx-auto overflow-hidden" style={{ width: Math.round(A4_WIDTH * zoom), height: Math.max(1, Math.round(sheetHeight * zoom)) }}>
          <div ref={rootRef} className="preview-zoom" style={{ width: A4_WIDTH, transform: `scale(${zoom})`, transformOrigin: 'top left' }}>
            <Preview view={view} theme={theme} language={language} />
          </div>
        </div>
      </div>
      {upgrade ? (
        <Modal title={t('pricing.lockedTitle')} onClose={() => setUpgrade(false)} wide>
          <p className="mb-4 text-sm leading-6 text-ink/75">{fill(t('pricing.lockedBody'), { name: templateTitle(template, t) })}</p>
          <PricingPlans initialTemplateId={templateId} onActivated={() => setUpgrade(false)} />
        </Modal>
      ) : null}
      {busy
        ? createPortal(
            <div className="no-print fixed inset-0 z-[80] flex items-center justify-center bg-ink/40 p-4">
              <p className="rounded-full bg-white px-5 py-3 text-sm">{t('editor.preparing')}</p>
            </div>,
            document.body,
          )
        : null}
      {readyPdf
        ? createPortal(
            <div className="no-print fixed inset-0 z-[80] flex items-end justify-center bg-ink/40 p-4 sm:items-center">
              <div role="dialog" aria-modal="true" aria-labelledby="pdf-ready-title" className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-card">
                <h2 id="pdf-ready-title" className="font-display text-2xl text-ink">{t('pdf.ready')}</h2>
                <p className="mt-2 text-sm leading-6 text-ink/75">{t('pdf.readyBody')}</p>
                <div className="mt-5 flex flex-col gap-2">
                  <Button onClick={() => void keepPdf()}>{t('pdf.save')}</Button>
                  <Button variant="secondary" onClick={() => setReadyPdf(null)}>{t('common.cancel')}</Button>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
});
