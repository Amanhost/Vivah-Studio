import type { Biodata } from '@/types/biodata';
import { createEducation, createEmptyBiodata } from '@/data/emptyBiodata';

/** Fictional sample used only for template thumbnails and the explicit “load sample” action. */
export function createDemoBiodata(): Biodata {
  const biodata = createEmptyBiodata();
  biodata.personal = {
    ...biodata.personal,
    fullName: 'Meera Kulkarni',
    gender: 'female',
    dateOfBirth: '1997-04-12',
    height: '5 ft 4 in',
    weight: '54 kg',
    bloodGroup: 'B+',
    complexion: 'wheatish',
    maritalStatus: 'never_married',
    religion: 'Hindu',
    caste: 'Brahmin',
    subCaste: 'Deshastha',
    motherTongue: 'Marathi',
    nationality: 'Indian',
    currentCity: 'Pune',
    currentState: 'Maharashtra',
    country: 'India',
  };
  biodata.family = {
    fatherName: 'Aniruddha Kulkarni',
    fatherOccupation: 'Civil engineer',
    motherName: 'Savita Kulkarni',
    motherOccupation: 'School teacher',
    brothers: '1',
    sisters: '1',
    siblingsMarried: '1 brother married, 1 sister unmarried',
    familyType: 'nuclear',
    familyValues: 'moderate',
    familyBackground: 'A close-knit family based in Pune, with roots in Satara.',
    nativePlace: 'Satara',
    address: 'Kothrud, Pune, Maharashtra',
  };
  biodata.education = [
    createEducation({
      id: 'demo-edu-1',
      qualification: 'Bachelor of Engineering',
      degree: 'B.E.',
      specialization: 'Computer Engineering',
      institution: 'Savitribai Phule Pune University',
      year: '2019',
      certifications: 'AWS Cloud Practitioner',
    }),
    createEducation({
      id: 'demo-edu-2',
      qualification: 'Higher Secondary',
      degree: 'HSC',
      specialization: 'Science',
      institution: 'Fergusson College, Pune',
      year: '2015',
    }),
  ];
  biodata.professional = {
    occupation: 'Software engineer',
    jobTitle: 'Senior product engineer',
    company: 'Northwind Labs',
    employmentType: 'private',
    workLocation: 'Pune',
    income: '1800000',
    currency: 'INR',
    business: '',
    additional: 'Leads a small platform team and mentors new graduates.',
  };
  biodata.lifestyle = {
    diet: 'vegetarian',
    smoking: 'no',
    drinking: 'no',
    hobbies: 'Classical music, reading, weekend treks',
    interests: 'Marathi theatre, cooking',
    languages: 'Marathi, Hindi, English',
    description: 'Warm, independent, and close to family. Enjoys quiet evenings and travel within India.',
  };
  biodata.horoscope = {
    dateOfBirth: '1997-04-12',
    timeOfBirth: '06:40',
    placeOfBirth: 'Pune',
    rashi: 'meen',
    nakshatra: 'revati',
    gotra: 'Bharadwaj',
    manglik: 'no',
    details: '',
  };
  biodata.partner = {
    ageMin: '27',
    ageMax: '32',
    heightMin: '5 ft 6 in',
    heightMax: '6 ft 0 in',
    education: 'Graduate or postgraduate',
    profession: 'Settled in a respectful profession',
    location: 'Pune or Mumbai',
    community: '',
    expectations: 'A kind partner who values family and honest conversation.',
  };
  biodata.contact = {
    contactPerson: 'Aniruddha Kulkarni',
    relationship: 'Father',
    mobile: '9876543210',
    alternateMobile: '',
    email: 'family.kulkarni@example.com',
    address: 'Kothrud, Pune, Maharashtra',
    whatsapp: '9876543210',
  };
  return biodata;
}
