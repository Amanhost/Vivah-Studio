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

export async function downloadBiodataPdf(pages: HTMLElement[], fullName: string): Promise<void> {
  if (!pages.length) throw new Error('empty');
  await ensureFonts();
  const [{ jsPDF }, html2canvasModule] = await Promise.all([import('jspdf'), import('html2canvas')]);
  const html2canvas = html2canvasModule.default;
  const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait', compress: true });
  for (let index = 0; index < pages.length; index += 1) {
    const page = pages[index];
    const canvas = await html2canvas(page, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff',
      logging: false,
      width: page.offsetWidth,
      height: page.offsetHeight,
    });
    const image = canvas.toDataURL('image/jpeg', 0.95);
    if (index > 0) pdf.addPage();
    pdf.addImage(image, 'JPEG', 0, 0, 210, 297);
  }
  pdf.save(pdfFileName(fullName));
}

export function nextFrame(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => resolve());
  });
}
