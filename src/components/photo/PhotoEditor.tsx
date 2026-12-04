import { Button } from '@/components/ui/Button';
import { PhotoPreview } from '@/components/photo/PhotoPreview';
import { useI18n } from '@/hooks/useI18n';
import type { usePhotoCrop } from '@/hooks/usePhotoCrop';
import { defaultPhotoCrop, type PhotoShape } from '@/types/photo.types';
import type { PhotoFrame, PhotoPosition, PhotoSize } from '@/types/theme';
import { useBiodataStore } from '@/store/useBiodataStore';
import { getTemplate } from '@/templates/registry';
import { resolveTheme } from '@/utils/theme';

const SHAPES: PhotoShape[] = ['square', 'rectangle', 'circle', 'rounded'];
const FRAMES: Array<PhotoFrame | ''> = ['', 'none', 'thin', 'decorative'];
const POSITIONS: PhotoPosition[] = ['left', 'center', 'right', 'header', 'sidebar'];
const SIZES: PhotoSize[] = ['sm', 'md', 'lg'];

export function PhotoEditor({ cropper }: { cropper: ReturnType<typeof usePhotoCrop> }) {
  const { t } = useI18n();
  const photo = useBiodataStore((state) => state.biodata.personal.photo);
  const original = useBiodataStore((state) => state.biodata.personal.photoOriginal);
  const details = useBiodataStore((state) => state.biodata.personal.photoCrop);
  const setPersonal = useBiodataStore((state) => state.setPersonal);
  const templateId = useBiodataStore((state) => state.templateId);
  const overrides = useBiodataStore((state) => state.themeOverrides);
  const setTheme = useBiodataStore((state) => state.setTheme);
  const toast = useBiodataStore((state) => state.toast);
  const theme = resolveTheme(getTemplate(templateId).defaultTheme, overrides);

  if (!original && !photo) return null;

  const crop = details ?? defaultPhotoCrop();

  function remove() {
    setPersonal({ photo: null, photoOriginal: null, photoCrop: defaultPhotoCrop() });
    toast(t('photo.removed'), 'success');
  }

  return (
    <div className="space-y-4 border border-ink/10 bg-white p-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-semibold text-ink">{t('photo.editor')}</h3>
        <p className="text-xs text-ink/55">{t('photo.kept')}</p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <PhotoPreview src={original} label={t('photo.original')} />
        <PhotoPreview src={photo} label={t('photo.cropped')} shape={theme.photoShape === 'circle' ? 'circle' : 'rectangle'} />
      </div>
      <dl className="grid grid-cols-2 gap-2 text-xs text-ink/70">
        <div>
          <dt>{t('photo.aspect')}</dt>
          <dd className="font-medium text-ink">{crop.aspect}</dd>
        </div>
        <div>
          <dt>{t('photo.dimensions')}</dt>
          <dd className="font-medium text-ink">
            {crop.croppedWidth && crop.croppedHeight ? `${crop.croppedWidth} × ${crop.croppedHeight}` : '—'}
          </dd>
        </div>
      </dl>
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={cropper.begin}>
          {t('photo.recrop')}
        </Button>
        <Button variant="ghost" onClick={remove}>
          {t('common.remove')}
        </Button>
      </div>
      <Choice label={t('photo.shape')} value={theme.photoShape ?? ''} onChange={(photoShape) => setTheme({ photoShape: (photoShape || undefined) as PhotoShape | undefined })} options={[['', t('photo.shape.template')], ...SHAPES.map((item) => [item, t(`photo.shape.${item}`)] as [string, string])]} />
      <Choice label={t('photo.frame')} value={theme.photoFrame ?? ''} onChange={(photoFrame) => setTheme({ photoFrame: (photoFrame || undefined) as PhotoFrame | undefined })} options={FRAMES.map((item) => [item, t(item ? `photo.frame.${item}` : 'photo.shape.template')])} />
      <Choice label={t('design.photoPosition')} value={theme.photoPosition} onChange={(photoPosition) => setTheme({ photoPosition: photoPosition as PhotoPosition })} options={POSITIONS.map((item) => [item, t(`design.pos.${item}`)])} />
      <Choice label={t('design.photoSize')} value={theme.photoSize} onChange={(photoSize) => setTheme({ photoSize: photoSize as PhotoSize })} options={SIZES.map((item) => [item, t(`design.size.${item}`)])} />
      <label className="flex min-h-11 items-center gap-2 text-sm">
        <input type="checkbox" checked={Boolean(theme.photoShadow)} onChange={(event) => setTheme({ photoShadow: event.target.checked })} />
        {t('photo.shadow')}
      </label>
      <label className="flex min-h-11 items-center gap-2 text-sm">
        <input type="checkbox" checked={theme.showPhoto} onChange={(event) => setTheme({ showPhoto: event.target.checked })} />
        {t('design.showPhoto')}
      </label>
    </div>
  );
}

function Choice({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: Array<[string, string]>;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block text-sm">
      {label}
      <select className="mt-1 min-h-11 w-full border border-ink/15 bg-white px-3 py-2" value={value} aria-label={label} onChange={(event) => onChange(event.target.value)}>
        {options.map(([option, text]) => (
          <option key={option || 'template'} value={option}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );
}
