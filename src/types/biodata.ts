export type Gender = '' | 'male' | 'female' | 'other';

export type MaritalStatus =
  | ''
  | 'never_married'
  | 'divorced'
  | 'widowed'
  | 'awaiting_divorce';

export type Complexion = '' | 'very_fair' | 'fair' | 'wheatish' | 'dusky' | 'dark';

export type FamilyType = '' | 'nuclear' | 'joint' | 'other';

export type FamilyValues = '' | 'traditional' | 'moderate' | 'liberal';

export type Diet = '' | 'vegetarian' | 'non_vegetarian' | 'eggetarian' | 'vegan' | 'jain';

export type Habit = '' | 'no' | 'occasionally' | 'yes';

export type EmploymentType =
  | ''
  | 'private'
  | 'government'
  | 'business'
  | 'self_employed'
  | 'not_working'
  | 'student';

export type Manglik = '' | 'yes' | 'no' | 'partial' | 'unknown';

import type { PhotoCropState } from '@/types/photo.types';

export interface PersonalInfo {
  fullName: string;
  /** Cropped photograph shown in templates and the PDF. */
  photo: string | null;
  /** Compressed original, kept so the crop can be redone after a template change. */
  photoOriginal: string | null;
  photoCrop: PhotoCropState;
  gender: Gender;
  dateOfBirth: string;
  height: string;
  weight: string;
  bloodGroup: string;
  complexion: Complexion;
  maritalStatus: MaritalStatus;
  religion: string;
  caste: string;
  subCaste: string;
  motherTongue: string;
  nationality: string;
  currentCity: string;
  currentState: string;
  country: string;
}

export interface FamilyInfo {
  fatherName: string;
  fatherOccupation: string;
  motherName: string;
  motherOccupation: string;
  brothers: string;
  sisters: string;
  siblingsMarried: string;
  familyType: FamilyType;
  familyValues: FamilyValues;
  familyBackground: string;
  nativePlace: string;
  address: string;
}

export interface EducationRecord {
  id: string;
  qualification: string;
  degree: string;
  specialization: string;
  institution: string;
  year: string;
  certifications: string;
}

export interface ProfessionalInfo {
  occupation: string;
  jobTitle: string;
  company: string;
  employmentType: EmploymentType;
  workLocation: string;
  income: string;
  currency: string;
  business: string;
  additional: string;
}

export interface LifestyleInfo {
  diet: Diet;
  smoking: Habit;
  drinking: Habit;
  hobbies: string;
  interests: string;
  languages: string;
  description: string;
}

export interface HoroscopeInfo {
  dateOfBirth: string;
  timeOfBirth: string;
  placeOfBirth: string;
  rashi: string;
  nakshatra: string;
  gotra: string;
  manglik: Manglik;
  details: string;
}

export interface PartnerPreferences {
  ageMin: string;
  ageMax: string;
  heightMin: string;
  heightMax: string;
  education: string;
  profession: string;
  location: string;
  community: string;
  expectations: string;
}

export interface ContactInfo {
  contactPerson: string;
  relationship: string;
  mobile: string;
  alternateMobile: string;
  email: string;
  address: string;
  whatsapp: string;
}

export type SimpleStep = 'basic' | 'family' | 'contact';

export interface CustomField {
  id: string;
  step: SimpleStep;
  label: string;
  value: string;
}

export interface SheetSettings {
  godName: string;
  omittedFields: string[];
  fieldOrder: string[];
  customFields: CustomField[];
}

export interface Biodata {
  personal: PersonalInfo;
  family: FamilyInfo;
  education: EducationRecord[];
  professional: ProfessionalInfo;
  lifestyle: LifestyleInfo;
  horoscope: HoroscopeInfo;
  partner: PartnerPreferences;
  contact: ContactInfo;
  sheet: SheetSettings;
}

export type SectionId =
  | 'personal'
  | 'family'
  | 'education'
  | 'professional'
  | 'lifestyle'
  | 'horoscope'
  | 'partner'
  | 'contact';

export const SECTION_IDS: SectionId[] = [
  'personal',
  'family',
  'education',
  'professional',
  'lifestyle',
  'horoscope',
  'partner',
  'contact',
];
