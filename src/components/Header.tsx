import { UI_LANGUAGES, type UiLanguage } from '../lib/civic';
import { UI_COPY } from '../lib/i18n';

interface HeaderProps {
  uiLang: UiLanguage;
  onChangeLang: (lang: UiLanguage) => void;
  activeView: 'home' | 'workflow' | 'dashboard';
  onNavigate: (view: 'home' | 'dashboard') => void;
  onScrollToHowItWorks: () => void;
}

export function Header({
  uiLang,
  onChangeLang,
  activeView,
  onNavigate,
  onScrollToHowItWorks,
}: HeaderProps) {
  const copy = UI_COPY[uiLang];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-300/70 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2.5 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex min-h-[44px] shrink-0 items-center gap-2.5 rounded-xl px-1 text-left transition-opacity hover:opacity-85"
          aria-label="NammaVoice Home"
        >
          <span
            aria-hidden="true"
            className="inline-block h-5 w-5 shrink-0 rounded-full"
            style={{
              background: 'linear-gradient(135deg, #D9A75C 0%, #B47B32 100%)',
            }}
          />
          <span className="whitespace-nowrap text-xl font-extrabold tracking-tight text-[#0F172A]">
            NammaVoice
          </span>
        </button>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-4 lg:flex"
        >
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className={`whitespace-nowrap shrink-0 text-sm font-semibold xl:text-base transition-colors ${
              activeView === 'home' || activeView === 'workflow'
                ? 'text-[#1D4ED8] underline decoration-2 underline-offset-8'
                : 'text-[#334155] hover:text-[#0F172A]'
            }`}
          >
            {copy.navReport}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className={`whitespace-nowrap shrink-0 text-sm font-semibold xl:text-base transition-colors ${
              activeView === 'dashboard'
                ? 'text-[#1D4ED8] underline decoration-2 underline-offset-8'
                : 'text-[#334155] hover:text-[#0F172A]'
            }`}
          >
            {copy.navTrack}
          </button>
          <button
            type="button"
            onClick={() => {
              onNavigate('home');
              setTimeout(onScrollToHowItWorks, 60);
            }}
            className="whitespace-nowrap shrink-0 text-sm font-semibold xl:text-base text-[#334155] transition-colors hover:text-[#0F172A]"
          >
            {copy.navHow}
          </button>
        </nav>

        <div
          role="group"
          aria-label="UI Language Toggle"
          className="flex flex-wrap items-center gap-0.5 rounded-2xl border-2 border-[#CBD5E1] bg-white p-1 sm:rounded-full"
        >
          {UI_LANGUAGES.map((lang) => {
            const active = uiLang === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => onChangeLang(lang.code)}
                aria-pressed={active}
                className={`min-h-[36px] whitespace-nowrap rounded-full px-2 text-xs font-bold transition-colors sm:px-2.5 sm:text-sm ${
                  active
                    ? 'bg-[#0F172A] text-white'
                    : 'text-[#0F172A] hover:bg-slate-100'
                }`}
              >
                {lang.label}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
