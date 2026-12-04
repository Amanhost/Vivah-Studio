import { useEffect, type ReactNode } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useFieldArray, useForm, type DefaultValues, type FieldValues, type Resolver } from 'react-hook-form';
import type { ZodTypeAny } from 'zod';
import { PhotoField } from '@/components/photo/PhotoField';
import { Button } from '@/components/ui/Button';
import { FieldLabel, SelectInput, TextArea, TextInput } from '@/components/ui/Fields';
import {
  BLOOD_GROUPS,
  COMPLEXIONS,
  CURRENCIES,
  DIETS,
  EMPLOYMENT,
  FAMILY_TYPES,
  FAMILY_VALUES,
  GENDERS,
  HABITS,
  MANGLIK,
  MARITAL,
  NAKSHATRAS,
  RASHIS,
} from '@/constants/options';
import { createEducation } from '@/data/emptyBiodata';
import { useI18n } from '@/hooks/useI18n';
import {
  contactSchema,
  educationSchema,
  familySchema,
  horoscopeSchema,
  partnerSchema,
  personalSchema,
  professionalSchema,
} from '@/schemas/biodata';
import { useBiodataStore } from '@/store/useBiodataStore';
import type { ContactInfo, EducationRecord, FamilyInfo, HoroscopeInfo, LifestyleInfo, PartnerPreferences, ProfessionalInfo, SectionId } from '@/types/biodata';
import { calculateAge } from '@/utils/age';

const STEPS: Array<{ id: SectionId; label: string }> = [
  { id: 'personal', label: 'steps.personal' },
  { id: 'family', label: 'steps.family' },
  { id: 'education', label: 'steps.education' },
  { id: 'professional', label: 'steps.professional' },
  { id: 'lifestyle', label: 'steps.lifestyle' },
  { id: 'horoscope', label: 'steps.horoscope' },
  { id: 'partner', label: 'steps.partner' },
  { id: 'contact', label: 'steps.contact' },
];

function useSyncedForm<T extends FieldValues>(values: T, setValues: (values: T) => void, schema?: ZodTypeAny) {
  const formVersion = useBiodataStore((state) => state.formVersion);
  const form = useForm<T>({
    defaultValues: values as DefaultValues<T>,
    resolver: schema ? (zodResolver(schema) as Resolver<T>) : undefined,
    mode: 'onBlur',
  });
  useEffect(() => {
    form.reset(values);
    // Reset only when a draft is loaded, cleared, or sample data is applied.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formVersion]);
  useEffect(() => {
    const subscription = form.watch((next) => setValues(next as T));
    return () => subscription.unsubscribe();
  }, [form, setValues]);
  return form;
}

function errorText(t: (key: string) => string, message?: string) {
  return message ? t(message) : undefined;
}

export function BiodataForm({ onPreview }: { onPreview: () => void }) {
  const { t } = useI18n();
  const step = useBiodataStore((state) => state.step);
  const setStep = useBiodataStore((state) => state.setStep);
  const hidden = useBiodataStore((state) => state.hiddenSections);
  const formVersion = useBiodataStore((state) => state.formVersion);
  const current = STEPS[step] ?? STEPS[0];

  return (
    <div>
      <ol className="mb-5 grid grid-cols-4 gap-2" aria-label={t('a11y.step')}>
        {STEPS.map((item, index) => (
          <li key={item.id}>
            <button
              type="button"
              className={`w-full rounded-2xl px-2 py-2 text-left text-xs ${index === step ? 'bg-wine text-white' : 'bg-white text-ink/70'} ${hidden.includes(item.id) ? 'opacity-60' : ''}`}
              onClick={() => setStep(index)}
            >
              <span className="block font-semibold">{index + 1}</span>
              {t(item.label)}
            </button>
          </li>
        ))}
      </ol>
      {current.id === 'personal' && <PersonalStep key={formVersion} onAdvance={() => setStep(1)} />}
      {current.id === 'family' && <FamilyStep key={formVersion} onBack={() => setStep(0)} onAdvance={() => setStep(2)} />}
      {current.id === 'education' && <EducationStep key={formVersion} onBack={() => setStep(1)} onAdvance={() => setStep(3)} />}
      {current.id === 'professional' && <ProfessionalStep key={formVersion} onBack={() => setStep(2)} onAdvance={() => setStep(4)} />}
      {current.id === 'lifestyle' && <LifestyleStep key={formVersion} onBack={() => setStep(3)} onAdvance={() => setStep(5)} />}
      {current.id === 'horoscope' && <HoroscopeStep key={formVersion} onBack={() => setStep(4)} onAdvance={() => setStep(6)} />}
      {current.id === 'partner' && <PartnerStep key={formVersion} onBack={() => setStep(5)} onAdvance={() => setStep(7)} />}
      {current.id === 'contact' && <ContactStep key={formVersion} onBack={() => setStep(6)} onAdvance={onPreview} last />}
    </div>
  );
}

function StepFrame({
  section,
  onBack,
  onAdvance,
  last,
  skip,
  submit,
  children,
}: {
  section: SectionId;
  onBack?: () => void;
  onAdvance: () => void;
  last?: boolean;
  skip?: boolean;
  submit: () => void;
  children: ReactNode;
}) {
  const { t } = useI18n();
  const hidden = useBiodataStore((state) => state.hiddenSections.includes(section));
  const toggleSection = useBiodataStore((state) => state.toggleSection);

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (hidden) {
          onAdvance();
          return;
        }
        submit();
      }}
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-2xl">{t(`section.${section}`)}</h2>
        <label className="flex items-center gap-2 text-sm text-ink/70">
          <input type="checkbox" checked={hidden} onChange={(event) => toggleSection(section, event.target.checked)} />
          {t('common.hideSection')}
        </label>
      </div>
      {children}
      <div className="flex flex-wrap gap-2 pt-2">
        {onBack ? (
          <Button variant="secondary" onClick={onBack}>
            {t('common.back')}
          </Button>
        ) : null}
        <Button type="submit">{last ? t('common.preview') : t('common.next')}</Button>
        {skip ? (
          <Button
            variant="ghost"
            onClick={() => {
              toggleSection(section, true);
              onAdvance();
            }}
          >
            {t('common.skip')}
          </Button>
        ) : null}
      </div>
    </form>
  );
}

function PersonalStep({ onAdvance }: { onAdvance: () => void }) {
  const { t } = useI18n();
  const personal = useBiodataStore((state) => state.biodata.personal);
  const setPersonal = useBiodataStore((state) => state.setPersonal);
  const form = useSyncedForm(personal, (values) => {
    const { photo: _photo, photoOriginal: _original, ...rest } = values;
    setPersonal(rest);
  }, personalSchema);
  const dob = form.watch('dateOfBirth');
  const age = calculateAge(dob || '');

  return (
    <StepFrame section="personal" onAdvance={onAdvance} submit={() => void form.handleSubmit(() => onAdvance())()}>
      <FieldLabel label={t('field.fullName')} error={errorText(t, form.formState.errors.fullName?.message)}>
        <TextInput {...form.register('fullName')} />
      </FieldLabel>
      <PhotoField />
      <div className="grid gap-4 sm:grid-cols-2">
        <FieldLabel label={t('field.gender')} error={errorText(t, form.formState.errors.gender?.message)}>
          <SelectInput {...form.register('gender')}>
            <option value="">{t('ph.select')}</option>
            {GENDERS.map((value) => (
              <option key={value} value={value}>{t(`option.gender.${value}`)}</option>
            ))}
          </SelectInput>
        </FieldLabel>
        <FieldLabel label={t('field.dob')} error={errorText(t, form.formState.errors.dateOfBirth?.message)}>
          <TextInput type="date" {...form.register('dateOfBirth')} />
        </FieldLabel>
        <FieldLabel label={t('field.age')} hint={age !== null && age < 18 ? t('hint.under18') : t('hint.ageAuto')}>
          <TextInput readOnly value={age === null ? '' : String(age)} />
        </FieldLabel>
        <FieldLabel label={t('field.height')} error={errorText(t, form.formState.errors.height?.message)}>
          <TextInput placeholder={t('ph.height')} {...form.register('height')} />
        </FieldLabel>
        <FieldLabel label={t('field.weight')} optional={t('common.optional')}>
          <TextInput {...form.register('weight')} />
        </FieldLabel>
        <FieldLabel label={t('field.bloodGroup')} optional={t('common.optional')}>
          <SelectInput {...form.register('bloodGroup')}>
            <option value="">{t('ph.select')}</option>
            {BLOOD_GROUPS.map((value) => (
              <option key={value} value={value}>{value}</option>
            ))}
          </SelectInput>
        </FieldLabel>
        <FieldLabel label={t('field.complexion')} optional={t('common.optional')}>
          <SelectInput {...form.register('complexion')}>
            <option value="">{t('ph.select')}</option>
            {COMPLEXIONS.map((value) => (
              <option key={value} value={value}>{t(`option.complexion.${value}`)}</option>
            ))}
          </SelectInput>
        </FieldLabel>
        <FieldLabel label={t('field.maritalStatus')} error={errorText(t, form.formState.errors.maritalStatus?.message)}>
          <SelectInput {...form.register('maritalStatus')}>
            <option value="">{t('ph.select')}</option>
            {MARITAL.map((value) => (
              <option key={value} value={value}>{t(`option.marital.${value}`)}</option>
            ))}
          </SelectInput>
        </FieldLabel>
        <FieldLabel label={t('field.religion')} optional={t('common.optional')}>
          <TextInput {...form.register('religion')} />
        </FieldLabel>
        <FieldLabel label={t('field.caste')} optional={t('common.optional')}>
          <TextInput {...form.register('caste')} />
        </FieldLabel>
        <FieldLabel label={t('field.subCaste')} optional={t('common.optional')}>
          <TextInput {...form.register('subCaste')} />
        </FieldLabel>
        <FieldLabel label={t('field.motherTongue')} error={errorText(t, form.formState.errors.motherTongue?.message)}>
          <TextInput {...form.register('motherTongue')} />
        </FieldLabel>
        <FieldLabel label={t('field.nationality')} error={errorText(t, form.formState.errors.nationality?.message)}>
          <TextInput {...form.register('nationality')} />
        </FieldLabel>
        <FieldLabel label={t('field.city')} error={errorText(t, form.formState.errors.currentCity?.message)}>
          <TextInput {...form.register('currentCity')} />
        </FieldLabel>
        <FieldLabel label={t('field.state')} error={errorText(t, form.formState.errors.currentState?.message)}>
          <TextInput {...form.register('currentState')} />
        </FieldLabel>
        <FieldLabel label={t('field.country')} error={errorText(t, form.formState.errors.country?.message)}>
          <TextInput {...form.register('country')} />
        </FieldLabel>
      </div>
    </StepFrame>
  );
}

function FamilyStep({ onBack, onAdvance }: { onBack: () => void; onAdvance: () => void }) {
  const { t } = useI18n();
  const family = useBiodataStore((state) => state.biodata.family);
  const setFamily = useBiodataStore((state) => state.setFamily);
  const form = useSyncedForm(family, setFamily as (values: FamilyInfo) => void, familySchema);
  return (
    <StepFrame section="family" onBack={onBack} onAdvance={onAdvance} submit={() => void form.handleSubmit(() => onAdvance())()}>
      <div className="grid gap-4 sm:grid-cols-2">
        <FieldLabel label={t('field.fatherName')} error={errorText(t, form.formState.errors.fatherName?.message)}>
          <TextInput {...form.register('fatherName')} />
        </FieldLabel>
        <FieldLabel label={t('field.fatherOccupation')} optional={t('common.optional')}>
          <TextInput {...form.register('fatherOccupation')} />
        </FieldLabel>
        <FieldLabel label={t('field.motherName')} error={errorText(t, form.formState.errors.motherName?.message)}>
          <TextInput {...form.register('motherName')} />
        </FieldLabel>
        <FieldLabel label={t('field.motherOccupation')} optional={t('common.optional')}>
          <TextInput {...form.register('motherOccupation')} />
        </FieldLabel>
        <FieldLabel label={t('field.brothers')}>
          <TextInput type="number" min={0} {...form.register('brothers')} />
        </FieldLabel>
        <FieldLabel label={t('field.sisters')}>
          <TextInput type="number" min={0} {...form.register('sisters')} />
        </FieldLabel>
      </div>
      <FieldLabel label={t('field.siblingsMarried')} optional={t('common.optional')}>
        <TextInput placeholder={t('ph.siblings')} {...form.register('siblingsMarried')} />
      </FieldLabel>
      <div className="grid gap-4 sm:grid-cols-2">
        <FieldLabel label={t('field.familyType')}>
          <SelectInput {...form.register('familyType')}>
            <option value="">{t('ph.select')}</option>
            {FAMILY_TYPES.map((value) => (
              <option key={value} value={value}>{t(`option.familyType.${value}`)}</option>
            ))}
          </SelectInput>
        </FieldLabel>
        <FieldLabel label={t('field.familyValues')}>
          <SelectInput {...form.register('familyValues')}>
            <option value="">{t('ph.select')}</option>
            {FAMILY_VALUES.map((value) => (
              <option key={value} value={value}>{t(`option.familyValues.${value}`)}</option>
            ))}
          </SelectInput>
        </FieldLabel>
      </div>
      <FieldLabel label={t('field.nativePlace')} error={errorText(t, form.formState.errors.nativePlace?.message)}>
        <TextInput {...form.register('nativePlace')} />
      </FieldLabel>
      <FieldLabel label={t('field.familyBackground')} optional={t('common.optional')}>
        <TextArea {...form.register('familyBackground')} />
      </FieldLabel>
      <FieldLabel label={t('field.familyAddress')} optional={t('common.optional')}>
        <TextArea {...form.register('address')} />
      </FieldLabel>
    </StepFrame>
  );
}

function EducationStep({ onBack, onAdvance }: { onBack: () => void; onAdvance: () => void }) {
  const { t } = useI18n();
  const education = useBiodataStore((state) => state.biodata.education);
  const setEducation = useBiodataStore((state) => state.setEducation);
  const form = useSyncedForm({ education }, (values) => setEducation(values.education as EducationRecord[]), educationSchema);
  const rows = useFieldArray({ control: form.control, name: 'education' });
  const listError = form.formState.errors.education;
  const message = !Array.isArray(listError) && listError?.message ? t(String(listError.message)) : undefined;

  return (
    <StepFrame section="education" onBack={onBack} onAdvance={onAdvance} skip submit={() => void form.handleSubmit(() => onAdvance())()}>
      {message ? <p className="text-sm text-red-700">{message}</p> : null}
      {rows.fields.map((field, index) => (
        <fieldset key={field.id} className="space-y-3 rounded-3xl bg-white p-4">
          <legend className="px-1 text-sm font-semibold">{t('section.education')} {index + 1}</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            <FieldLabel label={t('field.qualification')} error={errorText(t, form.formState.errors.education?.[index]?.qualification?.message)}>
              <TextInput {...form.register(`education.${index}.qualification`)} />
            </FieldLabel>
            <FieldLabel label={t('field.degree')} optional={t('common.optional')}>
              <TextInput {...form.register(`education.${index}.degree`)} />
            </FieldLabel>
            <FieldLabel label={t('field.specialization')} optional={t('common.optional')}>
              <TextInput {...form.register(`education.${index}.specialization`)} />
            </FieldLabel>
            <FieldLabel label={t('field.institution')}>
              <TextInput {...form.register(`education.${index}.institution`)} />
            </FieldLabel>
            <FieldLabel label={t('field.year')}>
              <TextInput {...form.register(`education.${index}.year`)} />
            </FieldLabel>
          </div>
          <FieldLabel label={t('field.certifications')} optional={t('common.optional')}>
            <TextArea {...form.register(`education.${index}.certifications`)} />
          </FieldLabel>
          {rows.fields.length > 1 ? (
            <Button variant="ghost" onClick={() => rows.remove(index)}>{t('common.removeRow')}</Button>
          ) : null}
        </fieldset>
      ))}
      <Button variant="secondary" onClick={() => rows.append(createEducation())}>{t('common.add')}</Button>
    </StepFrame>
  );
}

function ProfessionalStep({ onBack, onAdvance }: { onBack: () => void; onAdvance: () => void }) {
  const { t } = useI18n();
  const professional = useBiodataStore((state) => state.biodata.professional);
  const setProfessional = useBiodataStore((state) => state.setProfessional);
  const form = useSyncedForm(professional, setProfessional as (values: ProfessionalInfo) => void, professionalSchema);
  const employment = form.watch('employmentType');
  const showBusiness = employment === 'business' || employment === 'self_employed';
  return (
    <StepFrame section="professional" onBack={onBack} onAdvance={onAdvance} skip submit={() => void form.handleSubmit(() => onAdvance())()}>
      <div className="grid gap-4 sm:grid-cols-2">
        <FieldLabel label={t('field.occupation')} error={errorText(t, form.formState.errors.occupation?.message)}>
          <TextInput {...form.register('occupation')} />
        </FieldLabel>
        <FieldLabel label={t('field.jobTitle')} optional={t('common.optional')}>
          <TextInput {...form.register('jobTitle')} />
        </FieldLabel>
        <FieldLabel label={t('field.company')} optional={t('common.optional')}>
          <TextInput {...form.register('company')} />
        </FieldLabel>
        <FieldLabel label={t('field.employmentType')}>
          <SelectInput {...form.register('employmentType')}>
            <option value="">{t('ph.select')}</option>
            {EMPLOYMENT.map((value) => (
              <option key={value} value={value}>{t(`option.employment.${value}`)}</option>
            ))}
          </SelectInput>
        </FieldLabel>
        <FieldLabel label={t('field.workLocation')} optional={t('common.optional')}>
          <TextInput {...form.register('workLocation')} />
        </FieldLabel>
        <FieldLabel label={t('field.currency')}>
          <SelectInput {...form.register('currency')}>
            {CURRENCIES.map((value) => (
              <option key={value} value={value}>{value}</option>
            ))}
          </SelectInput>
        </FieldLabel>
        <FieldLabel label={t('field.income')} optional={t('common.optional')} error={errorText(t, form.formState.errors.income?.message)}>
          <TextInput inputMode="decimal" placeholder={t('ph.income')} {...form.register('income')} />
        </FieldLabel>
      </div>
      {showBusiness ? (
        <FieldLabel label={t('field.business')} hint={t('hint.business')}>
          <TextArea {...form.register('business')} />
        </FieldLabel>
      ) : null}
      <FieldLabel label={t('field.additional')} optional={t('common.optional')}>
        <TextArea {...form.register('additional')} />
      </FieldLabel>
    </StepFrame>
  );
}

function LifestyleStep({ onBack, onAdvance }: { onBack: () => void; onAdvance: () => void }) {
  const { t } = useI18n();
  const lifestyle = useBiodataStore((state) => state.biodata.lifestyle);
  const setLifestyle = useBiodataStore((state) => state.setLifestyle);
  const form = useSyncedForm(lifestyle, setLifestyle as (values: LifestyleInfo) => void);
  return (
    <StepFrame section="lifestyle" onBack={onBack} onAdvance={onAdvance} skip submit={() => void form.handleSubmit(() => onAdvance())()}>
      <p className="text-sm text-ink/60">{t('hint.optionalStep')}</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <FieldLabel label={t('field.diet')} optional={t('common.optional')}>
          <SelectInput {...form.register('diet')}>
            <option value="">{t('ph.select')}</option>
            {DIETS.map((value) => (
              <option key={value} value={value}>{t(`option.diet.${value}`)}</option>
            ))}
          </SelectInput>
        </FieldLabel>
        <FieldLabel label={t('field.smoking')} optional={t('common.optional')}>
          <SelectInput {...form.register('smoking')}>
            <option value="">{t('ph.select')}</option>
            {HABITS.map((value) => (
              <option key={value} value={value}>{t(`option.habit.${value}`)}</option>
            ))}
          </SelectInput>
        </FieldLabel>
        <FieldLabel label={t('field.drinking')} optional={t('common.optional')}>
          <SelectInput {...form.register('drinking')}>
            <option value="">{t('ph.select')}</option>
            {HABITS.map((value) => (
              <option key={value} value={value}>{t(`option.habit.${value}`)}</option>
            ))}
          </SelectInput>
        </FieldLabel>
      </div>
      <FieldLabel label={t('field.hobbies')} optional={t('common.optional')}>
        <TextInput {...form.register('hobbies')} />
      </FieldLabel>
      <FieldLabel label={t('field.interests')} optional={t('common.optional')}>
        <TextInput {...form.register('interests')} />
      </FieldLabel>
      <FieldLabel label={t('field.languages')} optional={t('common.optional')}>
        <TextInput {...form.register('languages')} />
      </FieldLabel>
      <FieldLabel label={t('field.description')} optional={t('common.optional')}>
        <TextArea {...form.register('description')} />
      </FieldLabel>
    </StepFrame>
  );
}

function HoroscopeStep({ onBack, onAdvance }: { onBack: () => void; onAdvance: () => void }) {
  const { t } = useI18n();
  const horoscope = useBiodataStore((state) => state.biodata.horoscope);
  const setHoroscope = useBiodataStore((state) => state.setHoroscope);
  const form = useSyncedForm(horoscope, setHoroscope as (values: HoroscopeInfo) => void, horoscopeSchema);
  return (
    <StepFrame section="horoscope" onBack={onBack} onAdvance={onAdvance} skip submit={() => void form.handleSubmit(() => onAdvance())()}>
      <p className="text-sm text-ink/60">{t('hint.optionalStep')}</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <FieldLabel label={t('field.dob')} optional={t('common.optional')} error={errorText(t, form.formState.errors.dateOfBirth?.message)}>
          <TextInput type="date" {...form.register('dateOfBirth')} />
        </FieldLabel>
        <FieldLabel label={t('field.timeOfBirth')} optional={t('common.optional')}>
          <TextInput type="time" {...form.register('timeOfBirth')} />
        </FieldLabel>
        <FieldLabel label={t('field.placeOfBirth')} optional={t('common.optional')}>
          <TextInput {...form.register('placeOfBirth')} />
        </FieldLabel>
        <FieldLabel label={t('field.rashi')} optional={t('common.optional')}>
          <SelectInput {...form.register('rashi')}>
            <option value="">{t('ph.select')}</option>
            {RASHIS.map((value) => (
              <option key={value} value={value}>{t(`rashi.${value}`)}</option>
            ))}
          </SelectInput>
        </FieldLabel>
        <FieldLabel label={t('field.nakshatra')} optional={t('common.optional')}>
          <SelectInput {...form.register('nakshatra')}>
            <option value="">{t('ph.select')}</option>
            {NAKSHATRAS.map((value) => (
              <option key={value} value={value}>{t(`nakshatra.${value}`)}</option>
            ))}
          </SelectInput>
        </FieldLabel>
        <FieldLabel label={t('field.gotra')} optional={t('common.optional')}>
          <TextInput {...form.register('gotra')} />
        </FieldLabel>
        <FieldLabel label={t('field.manglik')} optional={t('common.optional')}>
          <SelectInput {...form.register('manglik')}>
            <option value="">{t('ph.select')}</option>
            {MANGLIK.map((value) => (
              <option key={value} value={value}>{t(`option.manglik.${value}`)}</option>
            ))}
          </SelectInput>
        </FieldLabel>
      </div>
      <FieldLabel label={t('field.horoscopeDetails')} optional={t('common.optional')}>
        <TextArea {...form.register('details')} />
      </FieldLabel>
    </StepFrame>
  );
}

function PartnerStep({ onBack, onAdvance }: { onBack: () => void; onAdvance: () => void }) {
  const { t } = useI18n();
  const partner = useBiodataStore((state) => state.biodata.partner);
  const setPartner = useBiodataStore((state) => state.setPartner);
  const form = useSyncedForm(partner, setPartner as (values: PartnerPreferences) => void, partnerSchema);
  return (
    <StepFrame section="partner" onBack={onBack} onAdvance={onAdvance} skip submit={() => void form.handleSubmit(() => onAdvance())()}>
      <div className="grid gap-4 sm:grid-cols-2">
        <FieldLabel label={t('field.ageMin')} optional={t('common.optional')}>
          <TextInput type="number" min={18} {...form.register('ageMin')} />
        </FieldLabel>
        <FieldLabel label={t('field.ageMax')} optional={t('common.optional')} error={errorText(t, form.formState.errors.ageMax?.message)}>
          <TextInput type="number" min={18} {...form.register('ageMax')} />
        </FieldLabel>
        <FieldLabel label={t('field.heightMin')} optional={t('common.optional')}>
          <TextInput placeholder={t('ph.height')} {...form.register('heightMin')} />
        </FieldLabel>
        <FieldLabel label={t('field.heightMax')} optional={t('common.optional')}>
          <TextInput {...form.register('heightMax')} />
        </FieldLabel>
      </div>
      <FieldLabel label={t('field.preferredEducation')} optional={t('common.optional')}>
        <TextInput {...form.register('education')} />
      </FieldLabel>
      <FieldLabel label={t('field.preferredProfession')} optional={t('common.optional')}>
        <TextInput {...form.register('profession')} />
      </FieldLabel>
      <FieldLabel label={t('field.preferredLocation')} optional={t('common.optional')}>
        <TextInput {...form.register('location')} />
      </FieldLabel>
      <FieldLabel label={t('field.preferredCommunity')} optional={t('common.optional')}>
        <TextInput {...form.register('community')} />
      </FieldLabel>
      <FieldLabel label={t('field.expectations')} optional={t('common.optional')}>
        <TextArea {...form.register('expectations')} />
      </FieldLabel>
    </StepFrame>
  );
}

function ContactStep({ onBack, onAdvance, last }: { onBack: () => void; onAdvance: () => void; last?: boolean }) {
  const { t } = useI18n();
  const contact = useBiodataStore((state) => state.biodata.contact);
  const setContact = useBiodataStore((state) => state.setContact);
  const form = useSyncedForm(contact, setContact as (values: ContactInfo) => void, contactSchema);
  return (
    <StepFrame section="contact" onBack={onBack} onAdvance={onAdvance} last={last} skip submit={() => void form.handleSubmit(() => onAdvance())()}>
      <div className="grid gap-4 sm:grid-cols-2">
        <FieldLabel label={t('field.contactPerson')} error={errorText(t, form.formState.errors.contactPerson?.message)}>
          <TextInput {...form.register('contactPerson')} />
        </FieldLabel>
        <FieldLabel label={t('field.relationship')} error={errorText(t, form.formState.errors.relationship?.message)}>
          <TextInput {...form.register('relationship')} />
        </FieldLabel>
        <FieldLabel label={t('field.mobile')} error={errorText(t, form.formState.errors.mobile?.message)}>
          <TextInput {...form.register('mobile')} />
        </FieldLabel>
        <FieldLabel label={t('field.alternateMobile')} optional={t('common.optional')} error={errorText(t, form.formState.errors.alternateMobile?.message)}>
          <TextInput {...form.register('alternateMobile')} />
        </FieldLabel>
        <FieldLabel label={t('field.whatsapp')} optional={t('common.optional')} error={errorText(t, form.formState.errors.whatsapp?.message)}>
          <TextInput {...form.register('whatsapp')} />
        </FieldLabel>
        <FieldLabel label={t('field.email')} error={errorText(t, form.formState.errors.email?.message)}>
          <TextInput type="email" {...form.register('email')} />
        </FieldLabel>
      </div>
      <FieldLabel label={t('field.address')} error={errorText(t, form.formState.errors.address?.message)}>
        <TextArea {...form.register('address')} />
      </FieldLabel>
    </StepFrame>
  );
}
