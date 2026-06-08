'use client';

import { useTranslation } from '@/context/TranslationContext';

interface Props {
  isDark?: boolean;
}

export default function LanguageSwitch({ isDark }: Props) {
  const { lang, setLang } = useTranslation();

  return (
    <div className="flex items-center gap-1.5" data-no-translate="true">
      <button
        onClick={() => setLang('tr')}
        className="text-xs tracking-[0.15em] font-medium transition-all duration-200 px-1"
        style={{
          color: lang === 'tr' ? 'var(--theme-primary)' : isDark ? 'rgba(255,255,255,0.45)' : 'rgba(10,10,10,0.35)',
          fontWeight: lang === 'tr' ? 600 : 400,
          borderBottom: lang === 'tr' ? '1px solid var(--theme-primary)' : '1px solid transparent',
        }}
      >
        TR
      </button>
      <span
        className="text-xs"
        style={{ color: isDark ? 'rgba(255,255,255,0.2)' : 'rgba(10,10,10,0.2)' }}
      >
        /
      </span>
      <button
        onClick={() => setLang('en')}
        className="text-xs tracking-[0.15em] font-medium transition-all duration-200 px-1"
        style={{
          color: lang === 'en' ? 'var(--theme-primary)' : isDark ? 'rgba(255,255,255,0.45)' : 'rgba(10,10,10,0.35)',
          fontWeight: lang === 'en' ? 600 : 400,
          borderBottom: lang === 'en' ? '1px solid var(--theme-primary)' : '1px solid transparent',
        }}
      >
        EN
      </button>
    </div>
  );
}
