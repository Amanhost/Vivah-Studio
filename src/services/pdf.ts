import { A4_HEIGHT, A4_WIDTH } from '@/constants/a4';
import { pdfFileName } from '@/utils/text';

const FAMILIES = [
  'Outfit',
  'Fraunces',
  'Playfair Display',
  'Cormorant Garamond',
  'Libre Baskerville',
  'EB Garamond',
  'Lora',
  'Cinzel',
  'Inter',
  'Source Sans 3',
  'Poppins',
  'Mukta',
  'Noto Sans Devanagari',
  'Tiro Devanagari Hindi',
  'Noto Naskh Arabic',
  'Great Vibes',
];

export async function ensureFonts(): Promise<void> {
  if (!document.fonts) return;
  await document.fonts.ready;
  await Promise.all(
    FAMILIES.flatMap((family) => [
      document.fonts.load(`400 16px "${family}"`, 'Meera कुळकर्णी مرحبا'),
      document.fonts.load(`700 28px "${family}"`, 'शुभ विवाह'),
    ]),
  );
}

export function nextFrame(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => resolve());
  });
}

export function savePdfFile(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/** Phones drop a file download that starts after the PDF has finished building. */
export function pdfNeedsGesture(): boolean {
  const ua = navigator.userAgent;
  const ios = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const android = /Android/i.test(ua);
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  return ios || android || coarse;
}

export async function sharePdfFile(blob: Blob, filename: string): Promise<boolean> {
  const file = new File([blob], filename, { type: 'application/pdf' });
  if (!navigator.share || !navigator.canShare?.({ files: [file] })) return false;
  await navigator.share({ files: [file], title: filename.replace(/\.pdf$/i, '').replace(/_/g, ' ') });
  return true;
}

function unlockPage(): () => void {
  const root = document.documentElement;
  root.classList.add('pdf-capturing');
  const previous = {
    overflow: root.style.overflow,
    maxWidth: root.style.maxWidth,
    bodyOverflow: document.body.style.overflow,
    bodyMaxWidth: document.body.style.maxWidth,
  };
  root.style.overflow = 'visible';
  root.style.maxWidth = 'none';
  document.body.style.overflow = 'visible';
  document.body.style.maxWidth = 'none';
  return () => {
    root.classList.remove('pdf-capturing');
    root.style.overflow = previous.overflow;
    root.style.maxWidth = previous.maxWidth;
    document.body.style.overflow = previous.bodyOverflow;
    document.body.style.maxWidth = previous.bodyMaxWidth;
  };
}

function copyStyles(target: Document): void {
  document.querySelectorAll('style, link[rel="stylesheet"]').forEach((node) => {
    target.head.appendChild(node.cloneNode(true));
  });
  const lock = target.createElement('style');
  lock.textContent = `html,body{margin:0;padding:0;width:${A4_WIDTH}px;min-width:${A4_WIDTH}px;max-width:none!important;overflow:visible!important;background:#fff} .biodata-page{width:${A4_WIDTH}px!important;min-width:${A4_WIDTH}px!important;max-width:${A4_WIDTH}px!important;height:${A4_HEIGHT}px!important}`;
  target.head.appendChild(lock);
}

async function whenIframeReady(doc: Document): Promise<void> {
  const links = Array.from(doc.querySelectorAll('link[rel="stylesheet"]'));
  await Promise.all(
    links.map(
      (link) =>
        new Promise<void>((resolve) => {
          if ((link as HTMLLinkElement).sheet) {
            resolve();
            return;
          }
          link.addEventListener('load', () => resolve(), { once: true });
          link.addEventListener('error', () => resolve(), { once: true });
        }),
    ),
  );
  if (doc.fonts) {
    await doc.fonts.ready;
    await Promise.all(
      FAMILIES.flatMap((family) => [
        doc.fonts.load(`400 16px "${family}"`, 'Meera कुळकर्णी مرحبا').catch(() => undefined),
        doc.fonts.load(`700 28px "${family}"`, 'शुभ विवाह').catch(() => undefined),
      ]),
    );
  }
  await nextFrame();
  await nextFrame();
}

/**
 * The on-screen preview is CSS-scaled to the phone. Capturing that node, or a
 * clone still living under the phone's max-width, paints labels on top of values.
 * This iframe has its own A4 viewport, so the sheet lays out at 794×1123.
 */
async function mountPrintPage(page: HTMLElement): Promise<{ sheet: HTMLElement; cleanup: () => void }> {
  const restore = unlockPage();
  const iframe = document.createElement('iframe');
  iframe.setAttribute('aria-hidden', 'true');
  iframe.setAttribute('title', 'PDF');
  iframe.width = String(A4_WIDTH);
  iframe.height = String(A4_HEIGHT);
  iframe.style.cssText = [
    'position:fixed',
    'left:0',
    'top:0',
    `width:${A4_WIDTH}px`,
    `height:${A4_HEIGHT}px`,
    'min-width:794px',
    'max-width:none',
    'border:0',
    'margin:0',
    'padding:0',
    'background:#ffffff',
    'z-index:30',
    'pointer-events:none',
  ].join(';');
  document.body.appendChild(iframe);

  const doc = iframe.contentDocument;
  if (!doc) {
    iframe.remove();
    restore();
    throw new Error('pdf');
  }
  doc.open();
  doc.write(
    `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=${A4_WIDTH},initial-scale=1"></head><body></body></html>`,
  );
  doc.close();
  copyStyles(doc);

  const clone = page.cloneNode(true) as HTMLElement;
  clone.style.transform = 'none';
  clone.style.margin = '0';
  clone.style.boxShadow = 'none';
  clone.style.zoom = '1';
  clone.style.width = `${A4_WIDTH}px`;
  clone.style.minWidth = `${A4_WIDTH}px`;
  clone.style.maxWidth = `${A4_WIDTH}px`;
  clone.style.height = `${A4_HEIGHT}px`;
  doc.body.appendChild(clone);
  await whenIframeReady(doc);

  return {
    sheet: clone,
    cleanup() {
      iframe.remove();
      restore();
    },
  };
}

async function captureSheet(sheet: HTMLElement): Promise<Blob> {
  const [{ snapdom }, { pdf }] = await Promise.all([import('@zumer/snapdom'), import('@zumer/snapdom-pdf')]);
  let lastError: unknown;
  for (const scale of [2, 1]) {
    try {
      const capture = await snapdom(sheet, {
        scale,
        dpr: 1,
        embedFonts: true,
        backgroundColor: '#ffffff',
        reconcile: true,
        fast: false,
        plugins: [
          pdf({
            forms: false,
            fields: false,
            outline: false,
            vectorText: false,
            text: true,
          }),
        ],
      });
      // "fit" keeps this sheet on one page. A fixed A4 box is a hair shorter than
      // the painted page and was adding a blank sheet after every biodata page.
      return await capture.toPdf({
        page: 'fit',
        vectorText: false,
        text: true,
        image: true,
        fields: false,
        quality: 0.92,
        backgroundColor: '#ffffff',
        embedFonts: true,
        download: false,
      });
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError instanceof Error ? lastError : new Error('pdf');
}

async function renderPdf(pages: HTMLElement[], filename: string): Promise<Blob> {
  const { PDFDocument } = await import('pdf-lib');
  const merged = await PDFDocument.create();
  merged.setTitle(filename.replace(/\.pdf$/i, '').replace(/_/g, ' '));
  merged.setCreator('Vivah Studio');
  merged.setProducer('Vivah Studio');

  for (const page of pages) {
    const { sheet, cleanup } = await mountPrintPage(page);
    try {
      if (sheet.offsetWidth < A4_WIDTH - 4) throw new Error('narrow');
      const blob = await captureSheet(sheet);
      const source = await PDFDocument.load(await blob.arrayBuffer());
      const copied = await merged.copyPages(source, source.getPageIndices());
      copied.forEach((copiedPage) => merged.addPage(copiedPage));
    } finally {
      cleanup();
    }
  }

  const bytes = await merged.save();
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return new Blob([copy], { type: 'application/pdf' });
}

export async function buildBiodataPdf(pages: HTMLElement[], fullName: string): Promise<{ blob: Blob; filename: string }> {
  if (!pages.length) throw new Error('empty');
  await ensureFonts();
  const filename = pdfFileName(fullName);
  const blob = await renderPdf(pages, filename);
  if (!blob.size) throw new Error('empty');
  return { blob, filename };
}

export async function downloadBiodataPdf(pages: HTMLElement[], fullName: string): Promise<void> {
  const { blob, filename } = await buildBiodataPdf(pages, fullName);
  savePdfFile(blob, filename);
}
