import { useState, type ReactNode } from 'react';
import { Plus, RotateCcw } from 'lucide-react';
import { COMPLEXIONS, DIETS, GENDERS, MANGLIK, MARITAL, NAKSHATRAS, RASHIS } from '@/constants/options';
import { emptySheet } from '@/data/emptyBiodata';
import { fieldDef, readField, SIMPLE_FIELDS, type FieldDef, type FieldOptions } from '@/data/simpleFields';
import { PhotoField } from '@/components/photo/PhotoField';
import { Button } from '@/components/ui/Button';
import { useI18n } from '@/hooks/useI18n';
import { LANGUAGES, type Language } from '@/types/language';
import type { SimpleStep } from '@/types/biodata';
import { UNTITLED_DRAFT } from '@/constants/storage';
import { useBiodataStore } from '@/store/useBiodataStore';
import { createEducation } from '@/data/emptyBiodata';
import { uid } from '@/utils/uid';

const STEPS: SimpleStep[] = ['basic', 'family', 'contact'];

const OPTION_LIST: Record<FieldOptions, readonly string[]> = {
  gender: GENDERS,
  marital: MARITAL,
  complexion: COMPLEXIONS,
  diet: DIETS,
  manglik: MANGLIK,
  rashi: RASHIS,
  nakshatra: NAKSHATRAS,
};

export function SimpleForm({ onPreview }: { onPreview: () => void }) {
  const { t, language, setLanguage } = useI18n();
  const biodata = useBiodataStore((state) => state.biodata);
  const sheet = biodata.sheet ?? emptySheet();
  const stepIndex = Math.min(useBiodataStore((state) => state.step), 2);
  const setStep = useBiodataStore((state) => state.setStep);
  const setSheet = useBiodataStore((state) => state.setSheet);
  const setDraftName = useBiodataStore((state) => state.setDraftName);
  const draftName = useBiodataStore((state) => state.draftName);
  const clearForm = useBiodataStore((state) => state.clearForm);
  const step = STEPS[stepIndex] ?? 'basic';
  const [adding, setAdding] = useState(false);
  const [customLabel, setCustomLabel] = useState('');
  const [nameError, setNameError] = useState('');

  const shown = sheet.fieldOrder.filter((key) => !sheet.omittedFields.includes(key) && (fieldDef(key)?.step === step || sheet.customFields.some((field) => field.id === key && field.step === step)));
  const available = SIMPLE_FIELDS.filter((field) => field.step === step && !shown.includes(field.key));

  function write(key: string, value: string) {
    const state = useBiodataStore.getState();
    const current = state.biodata;
    if (key === 'education') {
      const record = current.education[0] ?? createEducation();
      state.setEducation([{ ...record, degree: value }]);
      return;
    }
    const personalKeys = ['fullName', 'dateOfBirth', 'height', 'gender', 'maritalStatus', 'religion', 'caste', 'subCaste', 'bloodGroup', 'complexion', 'motherTongue', 'currentCity'] as const;
    if ((personalKeys as readonly string[]).includes(key)) {
      state.setPersonal({ [key]: value } as Partial<typeof current.personal>);
      return;
    }
    if (['occupation', 'income'].includes(key)) {
      state.setProfessional({ [key]: value } as Partial<typeof current.professional>);
      return;
    }
    if (['rashi', 'nakshatra', 'manglik', 'gotra'].includes(key)) {
      state.setHoroscope({ [key]: value } as Partial<typeof current.horoscope>);
      return;
    }
    if (key === 'diet' || key === 'hobbies') {
      state.setLifestyle({ [key]: value } as Partial<typeof current.lifestyle>);
      return;
    }
    if (key === 'expectations') {
      state.setPartner({ expectations: value });
      return;
    }
    if (['fatherName', 'fatherOccupation', 'motherName', 'motherOccupation', 'brothers', 'sisters', 'nativePlace', 'familyBackground'].includes(key)) {
      state.setFamily({ [key]: value } as Partial<typeof current.family>);
      return;
    }
    if (['contactPerson', 'relationship', 'mobile', 'email', 'whatsapp', 'address'].includes(key)) {
      state.setContact({ [key]: value } as Partial<typeof current.contact>);
      return;
    }
    state.setSheet({
      customFields: (current.sheet?.customFields ?? []).map((field) => (field.id === key ? { ...field, value } : field)),
    });
  }

  function move(key: string, direction: -1 | 1) {
    const local = [...shown];
    const index = local.indexOf(key);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= local.length) return;
    const moved = local[index];
    local[index] = local[target];
    local[target] = moved;
    const next = [...sheet.fieldOrder];
    shown.forEach((item, itemIndex) => {
      next[sheet.fieldOrder.indexOf(item)] = local[itemIndex];
    });
    setSheet({ fieldOrder: next });
  }

  function hideField(key: string) {
    if (key === 'fullName') return;
    if (sheet.customFields.some((field) => field.id === key)) {
      setSheet({
        fieldOrder: sheet.fieldOrder.filter((item) => item !== key),
        customFields: sheet.customFields.filter((field) => field.id !== key),
      });
      return;
    }
    setSheet({
      omittedFields: [...new Set([...sheet.omittedFields, key])],
      fieldOrder: sheet.fieldOrder.filter((item) => item !== key),
    });
  }

  function addKnown(field: FieldDef) {
    setSheet({
      fieldOrder: sheet.fieldOrder.includes(field.key) ? sheet.fieldOrder : [...sheet.fieldOrder, field.key],
      omittedFields: sheet.omittedFields.filter((item) => item !== field.key),
    });
  }

  function addCustom() {
    const label = customLabel.trim();
    if (!label) return;
    const id = uid();
    setSheet({
      customFields: [...sheet.customFields, { id, step, label, value: '' }],
      fieldOrder: [...sheet.fieldOrder, id],
    });
    setCustomLabel('');
    setAdding(false);
  }

  function next() {
    if (step === 'basic' && !biodata.personal.fullName.trim()) {
      setNameError(t('error.nameForPdf'));
      return;
    }
    setNameError('');
    if (stepIndex < 2) setStep(stepIndex + 1);
    else onPreview();
  }

  const inputClass = 'w-full bg-white px-3 py-2.5 text-sm text-[#374151] outline-none';

  return (
    <div className="bg-white">
      <div className="flex border-b border-[#e5e7eb]">
        {STEPS.map((item, index) => (
          <button
            key={item}
            type="button"
            className={`px-3 py-2 text-sm ${index === stepIndex ? 'border-b-2 border-[#2563eb] font-semibold text-[#111827]' : 'text-[#6b7280]'}`}
            onClick={() => setStep(index)}
          >
            {t(`simple.heading.${item}`)}
          </button>
        ))}
      </div>

      <div className="px-1 py-4">
        <h2 className="text-2xl font-semibold text-[#111827]">{t(`simple.heading.${step}`)}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className="inline-flex h-9 items-center gap-1 bg-[#2563eb] px-3 text-sm font-medium text-white" onClick={() => setAdding((open) => !open)}>
            <Plus size={15} aria-hidden />
            {t('simple.add')}
          </button>
        </div>

        {adding ? (
          <div className="mt-3 border border-[#d1d5db] bg-white">
            {available.map((field) => (
              <button key={field.key} type="button" className="block w-full border-b border-[#e5e7eb] px-3 py-2 text-left text-sm hover:bg-[#f9fafb]" onClick={() => { addKnown(field); setAdding(false); }}>
                {t(field.label)}
              </button>
            ))}
            <div className="flex">
              <input className="min-w-0 flex-1 px-3 py-2 text-sm outline-none" value={customLabel} placeholder={t('simple.customLabel')} aria-label={t('simple.customLabel')} onChange={(event) => setCustomLabel(event.target.value)} />
              <button type="button" className="bg-[#2563eb] px-3 text-sm text-white" onClick={addCustom}>{t('simple.add')}</button>
            </div>
          </div>
        ) : null}

        {step === 'basic' ? (
          <div className="mt-4 space-y-3">
            <div className="flex flex-wrap gap-2">
              {LANGUAGES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`border px-3 py-1 text-sm ${language === item.id ? 'border-[#2563eb] bg-[#2563eb] text-white' : 'border-[#d1d5db] bg-white text-[#374151]'}`}
                  onClick={() => setLanguage(item.id as Language)}
                >
                  {item.native}
                </button>
              ))}
            </div>
            <FieldCard label={t('simple.title')}>
              <input className={inputClass} value={draftName === UNTITLED_DRAFT ? '' : draftName} placeholder={t('common.untitled')} onChange={(event) => setDraftName(event.target.value)} />
            </FieldCard>
            <FieldCard label={t('simple.godName')}>
              <input className={inputClass} value={sheet.godName} placeholder="|| Shree Ganeshay Namah ||" onChange={(event) => setSheet({ godName: event.target.value })} />
            </FieldCard>
            <PhotoField />
          </div>
        ) : null}

        <div className="mt-4 space-y-4">
          {shown.map((key, index) => {
            const known = fieldDef(key);
            const custom = sheet.customFields.find((field) => field.id === key);
            const label = known ? t(known.label) : custom?.label ?? key;
            const value = readField(biodata, key);
            return (
              <div key={key} className="flex items-start gap-2">
                <div className="min-w-0 flex-1">
                  <FieldCard label={label}>
                    {known?.input === 'select' && known.options ? (
                      <select className={inputClass} value={value} aria-label={label} onChange={(event) => write(key, event.target.value)}>
                        <option value="">{t('ph.select')}</option>
                        {known.options === 'rashi' || known.options === 'nakshatra'
                          ? OPTION_LIST[known.options].map((option) => <option key={option} value={option}>{t(`${known.options}.${option}`)}</option>)
                          : known.options === 'complexion' || known.options === 'gender' || known.options === 'marital' || known.options === 'diet' || known.options === 'manglik'
                            ? OPTION_LIST[known.options].map((option) => <option key={option} value={option}>{t(`option.${known.options === 'marital' ? 'marital' : known.options}.${option}`)}</option>)
                            : null}
                      </select>
                    ) : known?.input === 'textarea' || (!known && custom) ? (
                      <textarea className={`${inputClass} min-h-20`} value={value} aria-label={label} onChange={(event) => write(key, event.target.value)} />
                    ) : (
                      <input className={inputClass} type={known?.input === 'date' ? 'date' : 'text'} value={value} aria-label={label} placeholder={label} onChange={(event) => write(key, event.target.value)} />
                    )}
                  </FieldCard>
                  {known?.required && nameError ? <p className="mt-1 text-xs text-red-700">{nameError}</p> : null}
                </div>
                <div className="flex w-7 flex-col items-center gap-2 pt-2 text-[#4b5563]">
                  <button type="button" aria-label={t('design.moveUp')} disabled={index === 0} className="disabled:opacity-30" onClick={() => move(key, -1)}>▲</button>
                  <button type="button" aria-label={t('design.moveDown')} disabled={index === shown.length - 1} className="disabled:opacity-30" onClick={() => move(key, 1)}>▼</button>
                  {key === 'fullName' ? null : (
                    <button type="button" aria-label={t('common.remove')} className="text-lg leading-none text-[#f0a3ad]" onClick={() => hideField(key)}>×</button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex items-center justify-between gap-2">
          <button type="button" className="inline-flex items-center gap-1 text-sm text-[#6b7280]" onClick={() => clearForm()}>
            <RotateCcw size={14} aria-hidden /> {t('simple.reset')}
          </button>
          <div className="flex gap-2">
            {stepIndex > 0 ? <Button variant="secondary" onClick={() => setStep(stepIndex - 1)}>{t('common.back')}</Button> : null}
            <Button onClick={next}>{stepIndex === 2 ? t('common.preview') : t('simple.next')}</Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function FieldCard({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="border border-[#d1d5db] bg-white">
      <div className="border-b border-[#e5e7eb] bg-[#f3f4f6] px-3 py-2 text-sm font-semibold text-[#111827]">{label}</div>
      {children}
    </div>
  );
}
