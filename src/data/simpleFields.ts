import type { Biodata, SimpleStep } from '@/types/biodata';

export type FieldInput = 'text' | 'date' | 'textarea' | 'select';
export type FieldOptions = 'gender' | 'marital' | 'complexion' | 'diet' | 'manglik' | 'rashi' | 'nakshatra';

export interface FieldDef {
  key: string;
  step: SimpleStep;
  label: string;
  input: FieldInput;
  options?: FieldOptions;
  required?: boolean;
}

export const SIMPLE_FIELDS: FieldDef[] = [
  { key: 'fullName', step: 'basic', label: 'field.fullName', input: 'text', required: true },
  { key: 'dateOfBirth', step: 'basic', label: 'field.dob', input: 'date' },
  { key: 'height', step: 'basic', label: 'field.height', input: 'text' },
  { key: 'gender', step: 'basic', label: 'field.gender', input: 'select', options: 'gender' },
  { key: 'maritalStatus', step: 'basic', label: 'field.maritalStatus', input: 'select', options: 'marital' },
  { key: 'religion', step: 'basic', label: 'field.religion', input: 'text' },
  { key: 'caste', step: 'basic', label: 'field.caste', input: 'text' },
  { key: 'subCaste', step: 'basic', label: 'field.subCaste', input: 'text' },
  { key: 'bloodGroup', step: 'basic', label: 'field.bloodGroup', input: 'text' },
  { key: 'complexion', step: 'basic', label: 'field.complexion', input: 'select', options: 'complexion' },
  { key: 'motherTongue', step: 'basic', label: 'field.motherTongue', input: 'text' },
  { key: 'currentCity', step: 'basic', label: 'field.city', input: 'text' },
  { key: 'education', step: 'basic', label: 'simple.education', input: 'text' },
  { key: 'occupation', step: 'basic', label: 'field.occupation', input: 'text' },
  { key: 'income', step: 'basic', label: 'field.income', input: 'text' },
  { key: 'rashi', step: 'basic', label: 'field.rashi', input: 'select', options: 'rashi' },
  { key: 'nakshatra', step: 'basic', label: 'field.nakshatra', input: 'select', options: 'nakshatra' },
  { key: 'manglik', step: 'basic', label: 'field.manglik', input: 'select', options: 'manglik' },
  { key: 'gotra', step: 'basic', label: 'field.gotra', input: 'text' },
  { key: 'diet', step: 'basic', label: 'field.diet', input: 'select', options: 'diet' },
  { key: 'hobbies', step: 'basic', label: 'field.hobbies', input: 'text' },
  { key: 'expectations', step: 'basic', label: 'field.expectations', input: 'textarea' },
  { key: 'fatherName', step: 'family', label: 'field.fatherName', input: 'text' },
  { key: 'fatherOccupation', step: 'family', label: 'field.fatherOccupation', input: 'text' },
  { key: 'motherName', step: 'family', label: 'field.motherName', input: 'text' },
  { key: 'motherOccupation', step: 'family', label: 'field.motherOccupation', input: 'text' },
  { key: 'brothers', step: 'family', label: 'field.brothers', input: 'text' },
  { key: 'sisters', step: 'family', label: 'field.sisters', input: 'text' },
  { key: 'nativePlace', step: 'family', label: 'field.nativePlace', input: 'text' },
  { key: 'familyBackground', step: 'family', label: 'field.familyBackground', input: 'textarea' },
  { key: 'contactPerson', step: 'contact', label: 'field.contactPerson', input: 'text' },
  { key: 'relationship', step: 'contact', label: 'field.relationship', input: 'text' },
  { key: 'mobile', step: 'contact', label: 'field.mobile', input: 'text' },
  { key: 'email', step: 'contact', label: 'field.email', input: 'text' },
  { key: 'whatsapp', step: 'contact', label: 'field.whatsapp', input: 'text' },
  { key: 'address', step: 'contact', label: 'field.address', input: 'textarea' },
];

const byKey = new Map(SIMPLE_FIELDS.map((field) => [field.key, field]));

export function fieldDef(key: string): FieldDef | undefined {
  return byKey.get(key);
}

export function readField(biodata: Biodata, key: string): string {
  const custom = biodata.sheet?.customFields.find((field) => field.id === key);
  if (custom) return custom.value;
  switch (key) {
    case 'fullName': return biodata.personal.fullName;
    case 'dateOfBirth': return biodata.personal.dateOfBirth;
    case 'height': return biodata.personal.height;
    case 'gender': return biodata.personal.gender;
    case 'maritalStatus': return biodata.personal.maritalStatus;
    case 'religion': return biodata.personal.religion;
    case 'caste': return biodata.personal.caste;
    case 'subCaste': return biodata.personal.subCaste;
    case 'bloodGroup': return biodata.personal.bloodGroup;
    case 'complexion': return biodata.personal.complexion;
    case 'motherTongue': return biodata.personal.motherTongue;
    case 'currentCity': return biodata.personal.currentCity;
    case 'education': return biodata.education[0]?.degree ?? '';
    case 'occupation': return biodata.professional.occupation;
    case 'income': return biodata.professional.income;
    case 'rashi': return biodata.horoscope.rashi;
    case 'nakshatra': return biodata.horoscope.nakshatra;
    case 'manglik': return biodata.horoscope.manglik;
    case 'gotra': return biodata.horoscope.gotra;
    case 'diet': return biodata.lifestyle.diet;
    case 'hobbies': return biodata.lifestyle.hobbies;
    case 'expectations': return biodata.partner.expectations;
    case 'fatherName': return biodata.family.fatherName;
    case 'fatherOccupation': return biodata.family.fatherOccupation;
    case 'motherName': return biodata.family.motherName;
    case 'motherOccupation': return biodata.family.motherOccupation;
    case 'brothers': return biodata.family.brothers;
    case 'sisters': return biodata.family.sisters;
    case 'nativePlace': return biodata.family.nativePlace;
    case 'familyBackground': return biodata.family.familyBackground;
    case 'contactPerson': return biodata.contact.contactPerson;
    case 'relationship': return biodata.contact.relationship;
    case 'mobile': return biodata.contact.mobile;
    case 'email': return biodata.contact.email;
    case 'whatsapp': return biodata.contact.whatsapp;
    case 'address': return biodata.contact.address;
    default: return '';
  }
}

export function seedFieldOrder(biodata: Biodata): string[] {
  const base = biodata.sheet?.fieldOrder?.length ? [...biodata.sheet.fieldOrder] : [];
  SIMPLE_FIELDS.forEach((field) => {
    if (readField(biodata, field.key).trim() && !base.includes(field.key)) base.push(field.key);
  });
  return base;
}
