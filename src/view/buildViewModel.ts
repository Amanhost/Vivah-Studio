import type { Biodata, EducationRecord, SectionId } from '@/types/biodata';
import type { Language } from '@/types/language';
import { normalizeSectionOrder } from '@/data/emptyBiodata';
import { calculateAge } from '@/utils/age';
import { chunkText, clean, formatIncome, joinRange } from '@/utils/text';
import { translate } from '@/i18n';

export interface InfoRow {
  label: string;
  value: string;
}

export interface ViewBlock {
  key: string;
  sectionId: SectionId;
  title?: string;
  rows: InfoRow[];
  text?: string;
}

export interface BiodataView {
  name: string;
  photo: string | null;
  tagline: string;
  invocation: string;
  blocks: ViewBlock[];
  language: Language;
}

function rows(pairs: Array<[string, string]>): InfoRow[] {
  return pairs
    .map(([label, value]) => ({ label, value: clean(value) }))
    .filter((row) => row.value.length > 0);
}

function pushRows(
  blocks: ViewBlock[],
  sectionId: SectionId,
  title: string,
  info: InfoRow[],
  texts: string[] = [],
) {
  const chunks = texts.flatMap((text) => chunkText(text));
  if (!info.length && !chunks.length) return;
  if (info.length) {
    for (let index = 0; index < info.length; index += 8) {
      blocks.push({
        key: `${sectionId}-rows-${index}`,
        sectionId,
        title: index === 0 ? title : undefined,
        rows: info.slice(index, index + 8),
      });
    }
  }
  chunks.forEach((text, index) => {
    blocks.push({
      key: `${sectionId}-text-${index}`,
      sectionId,
      title: !info.length && index === 0 ? title : undefined,
      rows: [],
      text,
    });
  });
}

function option(language: Language, group: string, value: string): string {
  if (!value) return '';
  const key = `option.${group}.${value}`;
  const label = translate(language, key);
  return label === key ? value : label;
}

function named(language: Language, group: string, value: string): string {
  if (!value) return '';
  const key = `${group}.${value}`;
  const label = translate(language, key);
  return label === key ? value : label;
}

function educationBlocks(records: EducationRecord[], language: Language, title: string): ViewBlock[] {
  const t = (key: string) => translate(language, key);
  const blocks: ViewBlock[] = [];
  let visibleIndex = 0;
  records.forEach((record) => {
    const info = rows([
      [t('field.qualification'), record.qualification],
      [t('field.degree'), record.degree],
      [t('field.specialization'), record.specialization],
      [t('field.institution'), record.institution],
      [t('field.year'), record.year],
    ]);
    const notes = chunkText(record.certifications);
    if (!info.length && !notes.length) return;
    const showTitle = visibleIndex === 0;
    if (info.length) {
      blocks.push({
        key: `education-${record.id}`,
        sectionId: 'education',
        title: showTitle ? title : undefined,
        rows: info,
      });
    }
    notes.forEach((text, index) => {
      blocks.push({
        key: `education-${record.id}-note-${index}`,
        sectionId: 'education',
        title: !info.length && showTitle && index === 0 ? title : undefined,
        rows: [],
        text,
      });
    });
    visibleIndex += 1;
  });
  return blocks;
}

export function buildViewModel(
  biodata: Biodata,
  language: Language,
  hiddenSections: SectionId[],
  sectionOrder: SectionId[],
): BiodataView {
  const t = (key: string) => translate(language, key);
  const hidden = new Set(hiddenSections);
  const omitted = new Set(biodata.sheet?.omittedFields ?? []);
  const order = biodata.sheet?.fieldOrder ?? [];
  const rank = (key: string) => {
    const index = order.indexOf(key === 'age' ? 'dateOfBirth' : key);
    return index === -1 ? 1000 : index + (key === 'age' ? 0.1 : 0);
  };
  const keep = (items: Array<[string, string, string]>) =>
    rows(
      items
        .filter(([key]) => !omitted.has(key) && !(key === 'age' && omitted.has('dateOfBirth')))
        .sort((a, b) => rank(a[0]) - rank(b[0]))
        .map(([, label, value]) => [label, value]),
    );
  const customRows = (step: 'basic' | 'family' | 'contact') =>
    keep(
      (biodata.sheet?.customFields ?? [])
        .filter((field) => field.step === step)
        .map((field) => [field.id, field.label, field.value]),
    );
  const age = calculateAge(biodata.personal.dateOfBirth);
  const blocks: ViewBlock[] = [];

  const personalRows = keep([
    ['dateOfBirth', t('field.dob'), biodata.personal.dateOfBirth.split('-').reverse().join('/')],
    ['age', t('field.age'), age === null ? '' : `${age} ${t('common.years')}`],
    ['height', t('field.height'), biodata.personal.height],
    ['weight', t('field.weight'), biodata.personal.weight],
    ['bloodGroup', t('field.bloodGroup'), biodata.personal.bloodGroup],
    ['complexion', t('field.complexion'), option(language, 'complexion', biodata.personal.complexion)],
    ['gender', t('field.gender'), option(language, 'gender', biodata.personal.gender)],
    ['maritalStatus', t('field.maritalStatus'), option(language, 'marital', biodata.personal.maritalStatus)],
    ['religion', t('field.religion'), biodata.personal.religion],
    ['caste', t('field.caste'), biodata.personal.caste],
    ['subCaste', t('field.subCaste'), biodata.personal.subCaste],
    ['motherTongue', t('field.motherTongue'), biodata.personal.motherTongue],
    ['nationality', t('field.nationality'), biodata.personal.nationality],
    ['currentCity', t('field.city'), biodata.personal.currentCity],
    ['currentState', t('field.state'), biodata.personal.currentState],
    ['country', t('field.country'), biodata.personal.country],
  ]).concat(customRows('basic'));

  const family = biodata.family;
  const familyRows = keep([
    ['fatherName', t('field.fatherName'), family.fatherName],
    ['fatherOccupation', t('field.fatherOccupation'), family.fatherOccupation],
    ['motherName', t('field.motherName'), family.motherName],
    ['motherOccupation', t('field.motherOccupation'), family.motherOccupation],
    ['brothers', t('field.brothers'), family.brothers],
    ['sisters', t('field.sisters'), family.sisters],
    ['siblingsMarried', t('field.siblingsMarried'), family.siblingsMarried],
    ['familyType', t('field.familyType'), option(language, 'familyType', family.familyType)],
    ['familyValues', t('field.familyValues'), option(language, 'familyValues', family.familyValues)],
    ['nativePlace', t('field.nativePlace'), family.nativePlace],
    ['familyAddress', t('field.familyAddress'), family.address],
    ['familyBackground', t('field.familyBackground'), family.familyBackground],
  ]).concat(customRows('family'));

  const job = biodata.professional;
  const professionalRows = keep([
    ['occupation', t('field.occupation'), job.occupation],
    ['jobTitle', t('field.jobTitle'), job.jobTitle],
    ['company', t('field.company'), job.company],
    ['employmentType', t('field.employmentType'), option(language, 'employment', job.employmentType)],
    ['workLocation', t('field.workLocation'), job.workLocation],
    ['income', t('field.income'), formatIncome(job.income, job.currency)],
  ]);

  const life = biodata.lifestyle;
  const lifestyleRows = keep([
    ['diet', t('field.diet'), option(language, 'diet', life.diet)],
    ['smoking', t('field.smoking'), option(language, 'habit', life.smoking)],
    ['drinking', t('field.drinking'), option(language, 'habit', life.drinking)],
    ['hobbies', t('field.hobbies'), life.hobbies],
    ['interests', t('field.interests'), life.interests],
    ['languages', t('field.languages'), life.languages],
  ]);

  const horo = biodata.horoscope;
  const horoscopeDob = horo.dateOfBirth || '';
  const horoscopeRows = keep([
    ['horoscopeDob', t('field.dob'), horoscopeDob ? horoscopeDob.split('-').reverse().join('/') : ''],
    ['timeOfBirth', t('field.timeOfBirth'), horo.timeOfBirth],
    ['placeOfBirth', t('field.placeOfBirth'), horo.placeOfBirth],
    ['rashi', t('field.rashi'), named(language, 'rashi', horo.rashi)],
    ['nakshatra', t('field.nakshatra'), named(language, 'nakshatra', horo.nakshatra)],
    ['gotra', t('field.gotra'), horo.gotra],
    ['manglik', t('field.manglik'), option(language, 'manglik', horo.manglik)],
  ]);

  const partner = biodata.partner;
  const partnerRows = keep([
    ['ageRange', t('field.ageRange'), joinRange(partner.ageMin, partner.ageMax, t('common.years'))],
    ['heightRange', t('field.heightRange'), joinRange(partner.heightMin, partner.heightMax)],
    ['preferredEducation', t('field.preferredEducation'), partner.education],
    ['preferredProfession', t('field.preferredProfession'), partner.profession],
    ['preferredLocation', t('field.preferredLocation'), partner.location],
    ['preferredCommunity', t('field.preferredCommunity'), partner.community],
    ['expectations', t('field.expectations'), partner.expectations],
  ]);

  const contact = biodata.contact;
  const contactRows = keep([
    ['contactPerson', t('field.contactPerson'), contact.contactPerson],
    ['relationship', t('field.relationship'), contact.relationship],
    ['mobile', t('field.mobile'), contact.mobile],
    ['alternateMobile', t('field.alternateMobile'), contact.alternateMobile],
    ['whatsapp', t('field.whatsapp'), contact.whatsapp],
    ['email', t('field.email'), contact.email],
    ['address', t('field.address'), contact.address],
  ]).concat(customRows('contact'));

  const producers: Record<SectionId, () => ViewBlock[]> = {
    personal: () => {
      const next: ViewBlock[] = [];
      pushRows(next, 'personal', t('section.personal'), personalRows);
      return next;
    },
    family: () => {
      const next: ViewBlock[] = [];
      pushRows(next, 'family', t('section.family'), familyRows);
      return next;
    },
    education: () => (omitted.has('education') ? [] : educationBlocks(biodata.education, language, t('section.education'))),
    professional: () => {
      const next: ViewBlock[] = [];
      pushRows(next, 'professional', t('section.professional'), professionalRows, [
        job.business,
        job.additional,
      ]);
      return next;
    },
    lifestyle: () => {
      const next: ViewBlock[] = [];
      pushRows(next, 'lifestyle', t('section.lifestyle'), lifestyleRows, [life.description]);
      return next;
    },
    horoscope: () => {
      const next: ViewBlock[] = [];
      pushRows(next, 'horoscope', t('section.horoscope'), horoscopeRows, [horo.details]);
      return next;
    },
    partner: () => {
      const next: ViewBlock[] = [];
      pushRows(next, 'partner', t('section.partner'), partnerRows);
      return next;
    },
    contact: () => {
      const next: ViewBlock[] = [];
      pushRows(next, 'contact', t('section.contact'), contactRows);
      return next;
    },
  };

  normalizeSectionOrder(sectionOrder).forEach((sectionId) => {
    if (hidden.has(sectionId)) return;
    blocks.push(...producers[sectionId]());
  });

  const city = clean(biodata.personal.currentCity);
  const tagline = [
    age === null ? '' : `${age} ${t('common.years')}`,
    clean(biodata.personal.height),
    city,
  ]
    .filter(Boolean)
    .join('   ·   ');

  return {
    name: clean(biodata.personal.fullName),
    photo: biodata.personal.photo,
    tagline,
    invocation: clean(biodata.sheet?.godName ?? ''),
    blocks,
    language,
  };
}
