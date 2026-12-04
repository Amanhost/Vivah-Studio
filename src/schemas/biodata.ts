import { z } from 'zod';
import type { Biodata, SectionId } from '@/types/biodata';
import { calculateAge } from '@/utils/age';

const phonePattern = /^\+?[0-9][0-9\s-]{6,16}$/;

function filled(value: string | undefined): boolean {
  return Boolean(value && value.trim());
}

export const personalSchema = z
  .object({
    fullName: z.string().trim().min(2, 'error.nameMin'),
    gender: z.string().min(1, 'error.required'),
    dateOfBirth: z
      .string()
      .min(1, 'error.required')
      .refine((value) => calculateAge(value) !== null, 'error.dob'),
    height: z.string().trim().min(1, 'error.required'),
    maritalStatus: z.string().min(1, 'error.required'),
    motherTongue: z.string().trim().min(1, 'error.required'),
    nationality: z.string().trim().min(1, 'error.required'),
    currentCity: z.string().trim().min(1, 'error.required'),
    currentState: z.string().trim().min(1, 'error.required'),
    country: z.string().trim().min(1, 'error.required'),
  })
  .passthrough();

export const familySchema = z
  .object({
    fatherName: z.string().trim().min(2, 'error.nameMin'),
    motherName: z.string().trim().min(2, 'error.nameMin'),
    nativePlace: z.string().trim().min(2, 'error.required'),
  })
  .passthrough();

export const educationRowSchema = z
  .object({
    id: z.string(),
    qualification: z.string(),
    degree: z.string(),
    specialization: z.string(),
    institution: z.string(),
    year: z.string(),
    certifications: z.string(),
  })
  .superRefine((row, ctx) => {
    const any = [row.degree, row.specialization, row.institution, row.year, row.certifications].some(filled);
    if (any && !filled(row.qualification)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'error.required', path: ['qualification'] });
    }
  });

export const educationSchema = z.object({
  education: z.array(educationRowSchema).superRefine((records, ctx) => {
    const meaningful = records.some((row) =>
      [row.qualification, row.degree, row.specialization, row.institution, row.year, row.certifications].some(
        filled,
      ),
    );
    if (!meaningful) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'error.education', path: ['education'] });
    }
  }),
});

export const professionalSchema = z
  .object({
    occupation: z.string().trim().min(2, 'error.required'),
    income: z.string().refine((value) => !filled(value) || !Number.isNaN(Number(value.replace(/,/g, ''))), 'error.income'),
  })
  .passthrough();

export const partnerSchema = z
  .object({
    ageMin: z.string(),
    ageMax: z.string(),
    heightMin: z.string(),
    heightMax: z.string(),
  })
  .passthrough()
  .superRefine((value, ctx) => {
    if (filled(value.ageMin) && filled(value.ageMax) && Number(value.ageMax) < Number(value.ageMin)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'error.ageRange', path: ['ageMax'] });
    }
  });

const optionalPhone = z.string().refine((value) => !filled(value) || phonePattern.test(value.trim()), 'error.phone');

export const contactSchema = z
  .object({
    contactPerson: z.string().trim().min(2, 'error.nameMin'),
    relationship: z.string().trim().min(2, 'error.required'),
    mobile: z.string().trim().regex(phonePattern, 'error.phone'),
    alternateMobile: optionalPhone,
    whatsapp: optionalPhone,
    email: z.string().trim().email('error.email'),
    address: z.string().trim().min(5, 'error.required'),
  })
  .passthrough();

export const horoscopeSchema = z
  .object({
    dateOfBirth: z.string().refine((value) => !filled(value) || calculateAge(value) !== null, 'error.dob'),
  })
  .passthrough();

export interface ValidationIssue {
  step: number;
  message: string;
  field?: string;
}

function issueFrom(step: number, error: z.ZodError): ValidationIssue {
  const first = error.issues[0];
  return {
    step,
    message: first?.message ?? 'error.required',
    field: first?.path[0]?.toString(),
  };
}

export function validateBiodata(biodata: Biodata, hidden: SectionId[]): ValidationIssue | null {
  const skipped = new Set(hidden);
  if (!skipped.has('personal')) {
    const parsed = personalSchema.safeParse(biodata.personal);
    if (!parsed.success) return issueFrom(0, parsed.error);
  }
  if (!skipped.has('family')) {
    const parsed = familySchema.safeParse(biodata.family);
    if (!parsed.success) return issueFrom(1, parsed.error);
  }
  if (!skipped.has('education')) {
    const parsed = educationSchema.safeParse({ education: biodata.education });
    if (!parsed.success) return issueFrom(2, parsed.error);
  }
  if (!skipped.has('professional')) {
    const parsed = professionalSchema.safeParse(biodata.professional);
    if (!parsed.success) return issueFrom(3, parsed.error);
  }
  if (!skipped.has('horoscope')) {
    const parsed = horoscopeSchema.safeParse(biodata.horoscope);
    if (!parsed.success) return issueFrom(5, parsed.error);
  }
  if (!skipped.has('partner')) {
    const parsed = partnerSchema.safeParse(biodata.partner);
    if (!parsed.success) return issueFrom(6, parsed.error);
  }
  if (!skipped.has('contact')) {
    const parsed = contactSchema.safeParse(biodata.contact);
    if (!parsed.success) return issueFrom(7, parsed.error);
  }
  return null;
}
