import { beforeEach, describe, expect, it } from 'vitest';
import { SECTION_IDS } from '@/types/biodata';
import { createDemoBiodata } from '@/data/demoBiodata';
import { createEmptyBiodata } from '@/data/emptyBiodata';
import { calculateAge } from '@/utils/age';
import { packSections } from '@/utils/pagination';
import { pdfFileName } from '@/utils/text';
import { buildViewModel } from '@/view/buildViewModel';
import { validateBiodata } from '@/schemas/biodata';
import { useBiodataStore } from '@/store/useBiodataStore';
import { TEMPLATES } from '@/templates/registry';
import { PLAN_DAYS, PLAN_PRICES, accessFor, applyPlan, blankEntitlement, consumeCredit } from '@/services/billing';
import { aspectValue } from '@/types/photo.types';
import { PHOTO_MAX_BYTES, PhotoValidationError, validatePhotoFile } from '@/utils/imageValidation';

describe('photograph', () => {
  it('accepts jpg, png, and webp and rejects other files and oversized photographs', () => {
    expect(() => validatePhotoFile(new File([new Uint8Array(32)], 'portrait.jpg', { type: 'image/jpeg' }))).not.toThrow();
    expect(() => validatePhotoFile(new File([new Uint8Array(32)], 'portrait.png', { type: 'image/png' }))).not.toThrow();
    expect(() => validatePhotoFile(new File([new Uint8Array(32)], 'portrait.webp', { type: 'image/webp' }))).not.toThrow();
    expect(() => validatePhotoFile(new File([new Uint8Array(8)], 'notes.txt', { type: 'text/plain' }))).toThrow(PhotoValidationError);
    expect(() => validatePhotoFile(new File([new Uint8Array(PHOTO_MAX_BYTES + 1)], 'big.jpg', { type: 'image/jpeg' }))).toThrow(/photoSize/);
  });

  it('maps crop aspect ratios', () => {
    expect(aspectValue('1:1', 100, 200)).toBe(1);
    expect(aspectValue('3:4', 0, 0)).toBeCloseTo(0.75);
    expect(aspectValue('4:5', 0, 0)).toBeCloseTo(0.8);
    expect(aspectValue('2:3', 0, 0)).toBeCloseTo(2 / 3);
    expect(aspectValue('original', 800, 400)).toBe(2);
    expect(aspectValue('original', 0, 0)).toBeCloseTo(0.75);
  });

  it('keeps the photograph when the template changes', () => {
    useBiodataStore.getState().startNew();
    useBiodataStore.getState().setPersonal({
      photo: 'data:image/jpeg;base64,cropped',
      photoOriginal: 'data:image/jpeg;base64,original',
    });
    const before = useBiodataStore.getState().biodata.personal.photo;
    TEMPLATES.forEach((template) => useBiodataStore.getState().setTemplate(template.id));
    expect(useBiodataStore.getState().biodata.personal.photo).toBe(before);
    expect(useBiodataStore.getState().biodata.personal.photoOriginal).toContain('original');
  });
});

describe('calculateAge', () => {
  it('counts full years', () => {
    expect(calculateAge('2000-01-15', new Date(2026, 0, 15))).toBe(26);
    expect(calculateAge('2000-01-16', new Date(2026, 0, 15))).toBe(25);
  });

  it('rejects future and invalid dates', () => {
    expect(calculateAge('2999-01-01', new Date(2026, 0, 1))).toBeNull();
    expect(calculateAge('2024-02-31')).toBeNull();
    expect(calculateAge('')).toBeNull();
  });
});

describe('packSections', () => {
  it('keeps a short biodata on one page', () => {
    expect(packSections([100, 80], 10, () => 300)).toEqual([[0, 1]]);
  });

  it('opens another page when the next block does not fit', () => {
    expect(packSections([200, 180], 20, () => 250)).toEqual([[0], [1]]);
  });

  it('uses a smaller budget on the first page', () => {
    const pages = packSections([100, 100, 100], 0, (page) => (page === 0 ? 150 : 250));
    expect(pages[0]).toEqual([0]);
    expect(pages[1]?.length).toBe(2);
  });
});

describe('buildViewModel', () => {
  it('omits empty fields and hidden sections', () => {
    const biodata = createEmptyBiodata();
    biodata.personal.fullName = 'Asha Patil';
    biodata.personal.motherTongue = 'Marathi';
    biodata.family.fatherName = 'Ravi Patil';
    const view = buildViewModel(biodata, 'en', ['family'], SECTION_IDS);
    expect(view.name).toBe('Asha Patil');
    expect(view.blocks.some((block) => block.sectionId === 'family')).toBe(false);
    expect(view.blocks.some((block) => block.rows.some((row) => row.value === 'Marathi'))).toBe(true);
    expect(view.blocks.some((block) => block.rows.some((row) => row.label === 'Weight'))).toBe(false);
  });

  it('keeps Hindi text as entered', () => {
    const biodata = createDemoBiodata();
    biodata.personal.fullName = 'मीरा कुलकर्णी';
    const view = buildViewModel(biodata, 'hi', [], SECTION_IDS);
    expect(view.name).toBe('मीरा कुलकर्णी');
    expect(view.blocks[0]?.title).toBe('व्यक्तिगत विवरण');
  });

  it('follows section order', () => {
    const biodata = createDemoBiodata();
    const view = buildViewModel(biodata, 'en', [], ['contact', 'personal', 'family', 'education', 'professional', 'lifestyle', 'horoscope', 'partner']);
    expect(view.blocks[0]?.sectionId).toBe('contact');
  });
});

describe('pdf filename', () => {
  it('builds a readable file name', () => {
    expect(pdfFileName('Aman Pradhan')).toBe('Aman_Pradhan_Marriage_Biodata.pdf');
    expect(pdfFileName('मीरा')).toBe('मीरा_Marriage_Biodata.pdf');
  });
});

describe('templates share one record', () => {
  it('registers a unique palette for every template', () => {
    expect(TEMPLATES.length).toBeGreaterThanOrEqual(36);
    const colors = new Set(TEMPLATES.map((template) => template.defaultTheme.primaryColor));
    expect(colors.size).toBe(TEMPLATES.length);
    const ids = new Set(TEMPLATES.map((template) => template.id));
    expect(ids.size).toBe(TEMPLATES.length);
  });
});

describe('store', () => {
  beforeEach(() => {
    useBiodataStore.getState().startNew();
  });

  it('keeps entered data when the template changes', () => {
    useBiodataStore.getState().setPersonal({ fullName: 'Asha Patil', currentCity: 'Pune' });
    const before = useBiodataStore.getState().biodata;
    TEMPLATES.forEach((template) => useBiodataStore.getState().setTemplate(template.id));
    expect(useBiodataStore.getState().biodata).toEqual(before);
    expect(useBiodataStore.getState().templateId).toBe(TEMPLATES[TEMPLATES.length - 1]?.id);
  });
});

describe('plans', () => {
  const now = Date.parse('2026-12-04T00:00:00Z');

  it('uses the published prices', () => {
    expect(PLAN_PRICES).toEqual({ free: 0, single: 49, pack: 149, all: 199 });
  });

  it('includes four templates and charges for the rest', () => {
    const entitlement = blankEntitlement();
    expect(accessFor(entitlement, 'traditional', now).allowed).toBe(true);
    expect(accessFor(entitlement, 'minimal', now).allowed).toBe(true);
    expect(accessFor(entitlement, 'classic', now).allowed).toBe(true);
    expect(accessFor(entitlement, 'simple', now).allowed).toBe(true);
    expect(accessFor(entitlement, 'royal', now).allowed).toBe(false);
  });

  it('unlocks one template, five downloads, or every template for 30 days', () => {
    const single = applyPlan(blankEntitlement(), 'single', 'royal', now);
    expect(single?.unlockedTemplates).toEqual(['royal']);
    expect(accessFor(single!, 'royal', now)).toEqual({ allowed: true, consumeCredit: false });
    expect(accessFor(single!, 'floral', now).allowed).toBe(false);

    const pack = applyPlan(blankEntitlement(), 'pack', null, now);
    expect(pack?.credits).toBe(5);
    expect(accessFor(pack!, 'photo', now)).toEqual({ allowed: true, consumeCredit: true });
    expect(consumeCredit(pack!).credits).toBe(4);

    const all = applyPlan(blankEntitlement(), 'all', null, now);
    expect(all?.allAccessUntil).toBe(now + PLAN_DAYS * 24 * 60 * 60 * 1000);
    expect(accessFor(all!, 'muslim', now)).toEqual({ allowed: true, consumeCredit: false });
    expect(accessFor(all!, 'muslim', all!.allAccessUntil! + 1).allowed).toBe(false);
  });
});

describe('validateBiodata', () => {
  it('asks for a name before the rest of an empty form', () => {
    const issue = validateBiodata(createEmptyBiodata(), []);
    expect(issue?.step).toBe(0);
  });

  it('accepts a complete sample', () => {
    expect(validateBiodata(createDemoBiodata(), [])).toBeNull();
  });
});
