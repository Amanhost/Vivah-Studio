import { useState } from 'react';
import { ChevronDown, ChevronUp, Plus, RotateCcw } from 'lucide-react';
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

  const shown = sheet.fieldOrder.filter((key) => fieldDef(key)?.step === step || sheet.customFields.some((field) => field.id === key && field.step === step));
  const available = SIMPLE_FIELDS.filter((field) => field.step === step && !sheet.fieldOrder.includes(field.key));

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

  function toggleIncluded(key: string, included: boolean) {
    const omitted = new Set(sheet.omittedFields);
    if (included) omitted.delete(key);
    else omitted.add(key);
    setSheet({ omittedFields: [...omitted] });
  }

  function addKnown(field: FieldDef) {
    if (sheet.fieldOrder.includes(field.key)) return;
    setSheet({ fieldOrder: [...sheet.fieldOrder, field.key] });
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

  return (
    <div className="space-y-4">
      <ol className="grid grid-cols-3 gap-2">
        {STEPS.map((item, index) => (
          <li key={item}>
            <button
              type="button"
              className={`w-full rounded-full px-2 py-2 text-xs sm:text-sm ${index === stepIndex ? 'bg-wine text-white' : 'bg-white text-ink/70'}`}
              onClick={() => setStep(index)}
            >
              {index + 1}. {t(`simple.step.${item}`)}
            </button>
          </li>
        ))}
      </ol>

      {step === 'basic' ? (
        <div className="space-y-3 rounded-3xl bg-white p-4">
          <p className="text-sm font-medium">{t('simple.language')}</p>
          <div className="flex flex-wrap gap-2">
            {LANGUAGES.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`rounded-full border px-3 py-1 text-sm ${language === item.id ? 'border-wine bg-wine text-white' : 'border-ink/15 bg-white'}`}
                onClick={() => setLanguage(item.id as Language)}
              >
                {item.native}
              </button>
            ))}
          </div>
          <label className="block text-sm font-medium">
            {t('simple.title')}
            <input className="mt-1 w-full rounded-2xl border border-ink/15 px-3 py-2" value={draftName === UNTITLED_DRAFT ? '' : draftName} placeholder={t('common.untitled')} onChange={(event) => setDraftName(event.target.value)} />
          </label>
          <label className="block text-sm font-medium">
            {t('simple.godName')}
            <input className="mt-1 w-full rounded-2xl border border-ink/15 px-3 py-2" value={sheet.godName} placeholder="|| Shree Ganeshay Namah ||" onChange={(event) => setSheet({ godName: event.target.value })} />
          </label>
          <PhotoField />
        </div>
      ) : null}

      <div className="space-y-3">
        {shown.map((key) => {
          const known = fieldDef(key);
          const custom = sheet.customFields.find((field) => field.id === key);
          const label = known ? t(known.label) : custom?.label ?? key;
          const included = !sheet.omittedFields.includes(key);
          const value = readField(biodata, key);
          return (
            <div key={key} className="rounded-3xl bg-white p-3">
              <div className="mb-2 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-sm font-medium">{label}{known?.required ? ' *' : ''}</span>
                <span className="flex items-center gap-2 text-xs text-ink/70">
                  <label className="flex items-center gap-1">
                    <input type="checkbox" checked={included} onChange={(event) => toggleIncluded(key, event.target.checked)} />
                    {t('simple.include')}
                  </label>
                  <button type="button" aria-label={t('design.moveUp')} onClick={() => move(key, -1)}><ChevronUp size={16} /></button>
                  <button type="button" aria-label={t('design.moveDown')} onClick={() => move(key, 1)}><ChevronDown size={16} /></button>
                </span>
              </div>
              {known?.input === 'select' && known.options ? (
                <select className="w-full rounded-2xl border border-ink/15 px-3 py-2 text-sm" value={value} aria-label={label} onChange={(event) => write(key, event.target.value)}>
                  <option value="">{t('ph.select')}</option>
                  {known.options === 'rashi' || known.options === 'nakshatra'
                    ? OPTION_LIST[known.options].map((option) => <option key={option} value={option}>{t(`${known.options}.${option}`)}</option>)
                    : known.options === 'complexion' || known.options === 'gender' || known.options === 'marital' || known.options === 'diet' || known.options === 'manglik'
                      ? OPTION_LIST[known.options].map((option) => <option key={option} value={option}>{t(`option.${known.options === 'marital' ? 'marital' : known.options}.${option}`)}</option>)
                      : null}
                </select>
              ) : known?.input === 'textarea' || (!known && custom) ? (
                <textarea className="min-h-20 w-full rounded-2xl border border-ink/15 px-3 py-2 text-sm" value={value} aria-label={label} onChange={(event) => write(key, event.target.value)} />
              ) : (
                <input className="w-full rounded-2xl border border-ink/15 px-3 py-2 text-sm" type={known?.input === 'date' ? 'date' : 'text'} value={value} aria-label={label} onChange={(event) => write(key, event.target.value)} />
              )}
              {known?.required && nameError ? <p className="mt-1 text-xs text-red-700">{nameError}</p> : null}
            </div>
          );
        })}
      </div>

      {adding ? (
        <div className="flex gap-2">
          <input className="flex-1 rounded-2xl border border-ink/15 px-3 py-2 text-sm" value={customLabel} placeholder={t('simple.customLabel')} aria-label={t('simple.customLabel')} onChange={(event) => setCustomLabel(event.target.value)} />
          <Button onClick={addCustom}>{t('simple.add')}</Button>
        </div>
      ) : (
        <Button variant="secondary" onClick={() => setAdding(true)}>
          <Plus size={16} aria-hidden /> {t('simple.add')}
        </Button>
      )}

      {available.length ? (
        <div>
          <p className="text-sm text-ink/60">{t('simple.more')}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {available.map((field) => (
              <button key={field.key} type="button" className="rounded-full border border-wine/30 px-3 py-1 text-sm text-wine" onClick={() => addKnown(field)}>
                + {t(field.label)}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <div className="flex items-center justify-between gap-2">
        <button type="button" className="inline-flex items-center gap-1 text-sm text-ink/70" onClick={() => clearForm()}>
          <RotateCcw size={14} aria-hidden /> {t('simple.reset')}
        </button>
        <div className="flex gap-2">
          {stepIndex > 0 ? <Button variant="secondary" onClick={() => setStep(stepIndex - 1)}>{t('common.back')}</Button> : null}
          <Button onClick={next}>{stepIndex === 2 ? t('common.preview') : t('simple.next')}</Button>
        </div>
      </div>
    </div>
  );
}
