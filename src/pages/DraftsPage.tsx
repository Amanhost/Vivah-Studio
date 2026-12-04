import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { biodataRepository } from '@/services/repository';
import type { DraftSummary } from '@/types/draft';
import { useI18n } from '@/hooks/useI18n';
import { usePageTitle } from '@/hooks/usePageTitle';
import { useBiodataStore } from '@/store/useBiodataStore';
import { UNTITLED_DRAFT } from '@/constants/storage';
import { uid } from '@/utils/uid';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { TextInput } from '@/components/ui/Fields';
import { getTemplate, templateTitle } from '@/templates/registry';

export function DraftsPage() {
  const { t } = useI18n();
  usePageTitle(t('drafts.title'));
  const navigate = useNavigate();
  const [drafts, setDrafts] = useState<DraftSummary[]>([]);
  const [ready, setReady] = useState(false);
  const [rename, setRename] = useState<DraftSummary | null>(null);
  const [remove, setRemove] = useState<DraftSummary | null>(null);
  const [name, setName] = useState('');
  const toast = useBiodataStore((state) => state.toast);

  async function refresh() {
    try {
      setDrafts(await biodataRepository.list());
    } finally {
      setReady(true);
    }
  }

  useEffect(() => {
    void refresh();
  }, []);

  function label(draft: DraftSummary) {
    return draft.name === UNTITLED_DRAFT ? t('common.untitled') : draft.name;
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-4xl">{t('drafts.title')}</h1>
          <p className="mt-2 text-ink/70">{t('drafts.subtitle')}</p>
        </div>
        <Button onClick={() => navigate('/create')}>{t('drafts.new')}</Button>
      </div>
      {!ready ? <p className="mt-10 text-sm text-ink/70">{t('common.loading')}</p> : null}
      {ready && drafts.length === 0 ? <p className="mt-10 rounded-3xl bg-white p-8 text-ink/70">{t('drafts.empty')}</p> : null}
      <ul className="mt-6 space-y-3">
        {drafts.map((draft) => (
          <li key={draft.id} className="rounded-3xl bg-white p-4 shadow-card">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl">{label(draft)}</h2>
                <p className="text-sm text-ink/60">
                  {draft.fullName || t('preview.yourName')} · {templateTitle(getTemplate(draft.templateId), t)}
                </p>
                <p className="text-xs text-ink/50">
                  {t('drafts.updated')} {new Date(draft.updatedAt).toLocaleString()}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  onClick={async () => {
                    const full = await biodataRepository.get(draft.id);
                    if (!full) return;
                    useBiodataStore.getState().applyDraft(full);
                    navigate('/editor');
                  }}
                >
                  {t('common.edit')}
                </Button>
                <Button
                  variant="secondary"
                  onClick={async () => {
                    const full = await biodataRepository.get(draft.id);
                    if (!full) return;
                    useBiodataStore.getState().applyDraft(full);
                    navigate('/editor?action=download');
                  }}
                >
                  {t('common.download')}
                </Button>
                <Button
                  variant="secondary"
                  onClick={async () => {
                    const full = await biodataRepository.get(draft.id);
                    if (!full) return;
                    const copy = structuredClone(full);
                    copy.id = uid();
                    copy.name = `${label(draft)} ${t('common.copy')}`;
                    copy.createdAt = new Date().toISOString();
                    copy.updatedAt = copy.createdAt;
                    await biodataRepository.save(copy);
                    toast(t('toast.duplicated'), 'success');
                    await refresh();
                  }}
                >
                  {t('common.duplicate')}
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => {
                    setRename(draft);
                    setName(label(draft));
                  }}
                >
                  {t('common.rename')}
                </Button>
                <Button variant="ghost" onClick={() => setRemove(draft)}>
                  {t('common.delete')}
                </Button>
              </div>
            </div>
          </li>
        ))}
      </ul>
      {rename ? (
        <Modal title={t('drafts.renameTitle')} onClose={() => setRename(null)}>
          <TextInput value={name} aria-label={t('field.draftName')} onChange={(event) => setName(event.target.value)} />
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setRename(null)}>{t('common.cancel')}</Button>
            <Button
              onClick={async () => {
                const full = await biodataRepository.get(rename.id);
                if (!full) return;
                full.name = name.trim() || UNTITLED_DRAFT;
                full.updatedAt = new Date().toISOString();
                await biodataRepository.save(full);
                if (useBiodataStore.getState().draftId === full.id) {
                  useBiodataStore.setState({ draftName: full.name });
                }
                setRename(null);
                await refresh();
              }}
            >
              {t('common.save')}
            </Button>
          </div>
        </Modal>
      ) : null}
      {remove ? (
        <Modal title={t('drafts.deleteTitle')} onClose={() => setRemove(null)}>
          <p className="text-sm leading-6">{t('drafts.deleteBody')}</p>
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setRemove(null)}>{t('common.cancel')}</Button>
            <Button
              variant="danger"
              onClick={async () => {
                await biodataRepository.remove(remove.id);
                if (useBiodataStore.getState().draftId === remove.id) useBiodataStore.getState().startNew();
                setRemove(null);
                toast(t('toast.deleted'), 'success');
                await refresh();
              }}
            >
              {t('common.delete')}
            </Button>
          </div>
        </Modal>
      ) : null}
    </div>
  );
}
