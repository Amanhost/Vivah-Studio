import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { LANGUAGES } from '@/types/language';
import { useI18n } from '@/hooks/useI18n';
import { useBiodataStore } from '@/store/useBiodataStore';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';

const NAV = [
  ['/', 'nav.home'],
  ['/templates', 'nav.templates'],
  ['/pricing', 'nav.pricing'],
  ['/drafts', 'nav.drafts'],
  ['/faq', 'nav.faq'],
] as const;

export function SiteLayout() {
  const { t, language, setLanguage } = useI18n();
  const location = useLocation();
  const studio = location.pathname === '/editor' || location.pathname === '/customize' || location.pathname === '/preview';
  const [open, setOpen] = useState(false);
  const [account, setAccount] = useState(false);
  const toasts = useBiodataStore((state) => state.toasts);
  const dismiss = useBiodataStore((state) => state.dismissToast);

  async function copyLink() {
    const url = window.location.origin;
    try {
      await navigator.clipboard.writeText(url);
      useBiodataStore.getState().toast(t('social.copied'), 'success');
    } catch {
      useBiodataStore.getState().toast(url, 'info');
    }
  }

  return (
    <div className={studio ? 'flex h-[100dvh] flex-col overflow-hidden' : 'flex min-h-[100dvh] flex-col'}>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2">
        {t('common.preview')}
      </a>
      <header className="no-print sticky top-0 z-30 border-b border-ink/10 bg-[#f4efe8]/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-3 py-3 sm:gap-4 sm:px-4">
          <Link to="/" className="min-w-0 truncate font-display text-lg text-wine sm:text-xl">
            {t('app.name')}
          </Link>
          <nav className="ml-4 hidden items-center gap-4 text-sm md:flex">
            {NAV.map(([to, key]) => (
              <NavLink key={to} to={to} className={({ isActive }) => (isActive ? 'text-wine' : 'text-ink/70 hover:text-ink')}>
                {t(key)}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <label className="sr-only" htmlFor="language">
              {t('common.language')}
            </label>
            <select
              id="language"
              className="max-w-[6.5rem] rounded-full border border-ink/15 bg-white px-2 py-2 text-xs sm:max-w-none sm:px-3 sm:text-sm"
              value={language}
              aria-label={t('common.language')}
              onChange={(event) => setLanguage(event.target.value as typeof language)}
            >
              {LANGUAGES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.native}
                </option>
              ))}
            </select>
            <Button className="hidden sm:inline-flex" onClick={() => setAccount(true)} variant="ghost">
              {t('nav.account')}
            </Button>
            <Link to="/create" className="hidden rounded-full bg-wine px-4 py-2 text-sm font-medium text-white sm:inline-flex">
              {t('nav.create')}
            </Link>
            <button type="button" className="rounded-full p-2 md:hidden" aria-label={open ? t('a11y.closeMenu') : t('a11y.menu')} onClick={() => setOpen((value) => !value)}>
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
        {open ? (
          <div className="space-y-2 border-t border-ink/10 px-4 py-3 md:hidden">
            {NAV.map(([to, key]) => (
              <NavLink key={to} to={to} className="block py-1" onClick={() => setOpen(false)}>
                {t(key)}
              </NavLink>
            ))}
            <Link to="/create" onClick={() => setOpen(false)} className="block py-1 text-wine">
              {t('nav.create')}
            </Link>
          </div>
        ) : null}
      </header>
      <main id="main" className={studio ? 'flex min-h-0 flex-1 flex-col' : 'flex-1'}>
        <Outlet />
      </main>
      {studio ? null : (
      <footer className="no-print border-t border-ink/10 bg-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3">
          <div>
            <p className="font-display text-2xl text-wine">{t('app.name')}</p>
            <p className="mt-2 text-sm leading-6 text-ink/70">{t('footer.blurb')}</p>
          </div>
          <div>
            <p className="text-sm font-semibold">{t('footer.product')}</p>
            <div className="mt-2 flex flex-col gap-1 text-sm text-ink/70">
              <Link to="/about">{t('nav.about')}</Link>
              <Link to="/contact">{t('nav.contact')}</Link>
              <Link to="/templates">{t('nav.templates')}</Link>
              <Link to="/pricing">{t('nav.pricing')}</Link>
              <Link to="/faq">{t('nav.faq')}</Link>
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold">{t('footer.legal')}</p>
            <div className="mt-2 flex flex-col gap-1 text-sm text-ink/70">
              <Link to="/privacy">{t('nav.privacy')}</Link>
              <Link to="/terms">{t('nav.terms')}</Link>
              <button type="button" className="text-left" onClick={() => void copyLink()}>
                {t('social.copy')}
              </button>
            </div>
          </div>
        </div>
      </footer>
      )}
      {account ? (
        <Modal title={t('account.title')} onClose={() => setAccount(false)}>
          <p className="text-sm leading-6 text-ink/75">{t('account.body')}</p>
          <Button className="mt-4" onClick={() => setAccount(false)}>
            {t('account.close')}
          </Button>
        </Modal>
      ) : null}
      <div className="no-print fixed bottom-4 right-4 z-50 flex w-80 max-w-[calc(100%-2rem)] flex-col gap-2">
        {toasts.map((toast) => (
          <button
            key={toast.id}
            type="button"
            onClick={() => dismiss(toast.id)}
            className={`rounded-2xl px-4 py-3 text-left text-sm shadow-card ${toast.tone === 'error' ? 'bg-red-700 text-white' : 'bg-ink text-white'}`}
          >
            {toast.message}
          </button>
        ))}
      </div>
    </div>
  );
}
