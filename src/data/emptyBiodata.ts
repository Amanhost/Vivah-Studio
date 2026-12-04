import { SECTION_IDS, type Biodata, type EducationRecord, type SectionId } from '@/types/biodata';
import { defaultPhotoCrop } from '@/types/photo.types';
import { uid } from '@/utils/uid';

export function createEducation(partial?: Partial<EducationRecord>): EducationRecord {
  return {
    id: partial?.id ?? uid(),
    qualification: partial?.qualification ?? '',
    degree: partial?.degree ?? '',
    specialization: partial?.specialization ?? '',
    institution: partial?.institution ?? '',
    year: partial?.year ?? '',
    certifications: partial?.certifications ?? '',
  };
}

export function createEmptyBiodata(): Biodata {
  return {
    personal: {
      fullName: '',
      photo: null,
      photoOriginal: null,
      photoCrop: defaultPhotoCrop(),
      gender: '',
      dateOfBirth: '',
      height: '',
      weight: '',
      bloodGroup: '',
      complexion: '',
      maritalStatus: '',
      religion: '',
      caste: '',
      subCaste: '',
      motherTongue: '',
      nationality: '',
      currentCity: '',
      currentState: '',
      country: '',
    },
    family: {
      fatherName: '',
      fatherOccupation: '',
      motherName: '',
      motherOccupation: '',
      brothers: '',
      sisters: '',
      siblingsMarried: '',
      familyType: '',
      familyValues: '',
      familyBackground: '',
      nativePlace: '',
      address: '',
    },
    education: [createEducation()],
    professional: {
      occupation: '',
      jobTitle: '',
      company: '',
      employmentType: '',
      workLocation: '',
      income: '',
      currency: 'INR',
      business: '',
      additional: '',
    },
    lifestyle: {
      diet: '',
      smoking: '',
      drinking: '',
      hobbies: '',
      interests: '',
      languages: '',
      description: '',
    },
    horoscope: {
      dateOfBirth: '',
      timeOfBirth: '',
      placeOfBirth: '',
      rashi: '',
      nakshatra: '',
      gotra: '',
      manglik: '',
      details: '',
    },
    partner: {
      ageMin: '',
      ageMax: '',
      heightMin: '',
      heightMax: '',
      education: '',
      profession: '',
      location: '',
      community: '',
      expectations: '',
    },
    contact: {
      contactPerson: '',
      relationship: '',
      mobile: '',
      alternateMobile: '',
      email: '',
      address: '',
      whatsapp: '',
    },
    sheet: emptySheet(),
  };
}

export function emptySheet(): Biodata['sheet'] {
  return {
    godName: '',
    omittedFields: [],
    fieldOrder: ['fullName', 'dateOfBirth', 'height', 'fatherName', 'motherName', 'brothers', 'sisters', 'nativePlace', 'contactPerson', 'mobile', 'address'],
    customFields: [],
  };
}

export function normalizeSectionOrder(order: SectionId[]): SectionId[] {
  const next = order.filter((id) => SECTION_IDS.includes(id));
  SECTION_IDS.forEach((id) => {
    if (!next.includes(id)) next.push(id);
  });
  return next;
}
