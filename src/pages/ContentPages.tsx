import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { TemplatePicker } from '@/components/templates/TemplatePicker';
import { Button } from '@/components/ui/Button';
import { FieldLabel, TextArea, TextInput } from '@/components/ui/Fields';
import { useI18n } from '@/hooks/useI18n';
import { usePageTitle } from '@/hooks/usePageTitle';
import { useBiodataStore } from '@/store/useBiodataStore';

export function TemplatesPage() {
  const { t } = useI18n();
  usePageTitle(t('templates.pageTitle'));
  const navigate = useNavigate();
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-display text-4xl">{t('templates.pageTitle')}</h1>
      <p className="mt-2 max-w-2xl text-ink/70">{t('templates.pageSubtitle')}</p>
      <div className="mt-8">
        <TemplatePicker onUse={() => navigate('/editor')} />
      </div>
    </div>
  );
}

export function CreatePage() {
  const navigate = useNavigate();
  const { t } = useI18n();
  usePageTitle(t('nav.create'));
  useEffect(() => {
    useBiodataStore.getState().startNew();
    navigate('/editor', { replace: true });
  }, [navigate]);
  return <p className="p-10">{t('common.loading')}</p>;
}

function Article({ title, keys }: { title: string; keys: string[] }) {
  const { t } = useI18n();
  usePageTitle(title);
  return (
    <article className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="font-display text-4xl">{title}</h1>
      <div className="mt-6 space-y-4 text-base leading-7 text-ink/80">
        {keys.map((key) => (
          <p key={key}>{t(key)}</p>
        ))}
      </div>
    </article>
  );
}

export function AboutPage() {
  const { t } = useI18n();
  return <Article title={t('about.title')} keys={['about.p1', 'about.p2', 'about.p3']} />;
}

export function PrivacyPage() {
  const { t } = useI18n();
  return <Article title={t('privacy.title')} keys={['privacy.p1', 'privacy.p2', 'privacy.p3', 'privacy.p4']} />;
}

export function TermsPage() {
  const { t } = useI18n();
  return <Article title={t('terms.title')} keys={['terms.p1', 'terms.p2', 'terms.p3', 'terms.p4', 'terms.p5']} />;
}

export function FaqPage() {
  const { t } = useI18n();
  usePageTitle(t('faq.pageTitle'));
  return (
    <article className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="font-display text-4xl">{t('faq.pageTitle')}</h1>
      <div className="mt-6 space-y-6">
        {([1, 2, 3, 4, 5, 6, 7, 8, 9] as const).map((item) => (
          <section key={item}>
            <h2 className="font-display text-2xl">{t(`faq.q${item}`)}</h2>
            <p className="mt-2 text-ink/75">{t(`faq.a${item}`)}</p>
          </section>
        ))}
      </div>
    </article>
  );
}

export function ContactPage() {
  const { t } = useI18n();
  usePageTitle(t('contact.title'));
  const [note, setNote] = useState('');
  const toast = useBiodataStore((state) => state.toast);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get('name') || '').trim();
    const email = String(data.get('email') || '').trim();
    const message = String(data.get('message') || '').trim();
    if (name.length < 2 || !email.includes('@') || message.length < 5) {
      setNote(t('contact.missing'));
      return;
    }
    const body = `${message}\n\n${name}\n${email}`;
    const href = `mailto:?subject=${encodeURIComponent(`${t('app.name')} — ${name}`)}&body=${encodeURIComponent(body)}`;
    const opened = window.open(href, '_self');
    if (!opened) {
      void navigator.clipboard.writeText(body).then(
        () => toast(t('contact.copied'), 'info'),
        () => toast(body, 'info'),
      );
    } else {
      toast(t('contact.success'), 'success');
    }
    setNote(t('contact.success'));
  }

  return (
    <article className="mx-auto max-w-xl px-4 py-12">
      <h1 className="font-display text-4xl">{t('contact.title')}</h1>
      <p className="mt-3 text-ink/70">{t('contact.subtitle')}</p>
      <form className="mt-6 space-y-4" onSubmit={onSubmit}>
        <FieldLabel label={t('contact.name')}>
          <TextInput name="name" autoComplete="name" />
        </FieldLabel>
        <FieldLabel label={t('contact.email')}>
          <TextInput name="email" type="email" autoComplete="email" />
        </FieldLabel>
        <FieldLabel label={t('contact.message')}>
          <TextArea name="message" />
        </FieldLabel>
        {note ? <p className="text-sm text-ink/70">{note}</p> : null}
        <Button type="submit">{t('contact.send')}</Button>
      </form>
    </article>
  );
}

export function NotFoundPage() {
  const { t } = useI18n();
  usePageTitle(t('notFound.title'));
  return (
    <div className="mx-auto max-w-xl px-4 py-20">
      <h1 className="font-display text-4xl">{t('notFound.title')}</h1>
      <p className="mt-3 text-ink/70">{t('notFound.body')}</p>
      <Link to="/" className="mt-6 inline-flex text-wine">
        {t('nav.home')}
      </Link>
    </div>
  );
}
