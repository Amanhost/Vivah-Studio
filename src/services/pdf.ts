import { A4_WIDTH } from '@/constants/a4';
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

function savePdfFile(blob: Blob, filename: string): void {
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

/**
 * The on-screen preview is CSS-scaled to the phone width. Capturing that scaled
 * node makes labels and values paint on top of each other. These clones sit at
 * the real A4 width, outside that scale, so the PDF matches the template.
 */
async function mountPrintPages(pages: HTMLElement[]): Promise<{ host: HTMLElement; cleanup: () => void }> {
  const host = document.createElement('div');
  host.setAttribute('data-pdf-capture', 'true');
  host.style.cssText = [
    'position:fixed',
    'left:0',
    'top:0',
    `width:${A4_WIDTH}px`,
    'margin:0',
    'padding:0',
    'background:#ffffff',
    'z-index:35',
    'pointer-events:none',
  ].join(';');

  pages.forEach((page, index) => {
    const clone = page.cloneNode(true) as HTMLElement;
    clone.style.transform = 'none';
    clone.style.margin = '0';
    clone.style.boxShadow = 'none';
    clone.style.breakInside = 'avoid';
    if (index < pages.length - 1) {
      clone.style.breakAfter = 'page';
      clone.style.pageBreakAfter = 'always';
    }
    host.appendChild(clone);
  });

  const root = document.documentElement;
  const body = document.body;
  const previous = {
    rootOverflow: root.style.overflow,
    bodyOverflow: body.style.overflow,
    bodyMaxWidth: body.style.maxWidth,
  };
  root.style.overflow = 'visible';
  body.style.overflow = 'visible';
  body.style.maxWidth = 'none';
  body.appendChild(host);
  await nextFrame();
  await nextFrame();

  return {
    host,
    cleanup() {
      host.remove();
      root.style.overflow = previous.rootOverflow;
      body.style.overflow = previous.bodyOverflow;
      body.style.maxWidth = previous.bodyMaxWidth;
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
    const { host, cleanup } = await mountPrintPages([page]);
    try {
      const sheet = host.firstElementChild;
      if (!(sheet instanceof HTMLElement)) throw new Error('empty');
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

export async function downloadBiodataPdf(pages: HTMLElement[], fullName: string): Promise<void> {
  if (!pages.length) throw new Error('empty');
  await ensureFonts();
  const filename = pdfFileName(fullName);
  const blob = await renderPdf(pages, filename);
  if (!blob.size) throw new Error('empty');
  savePdfFile(blob, filename);
}
