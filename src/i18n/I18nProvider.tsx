import { createContext, useState, useCallback, type ReactNode } from 'react';
import type { Lang } from './types';
import { translations } from './translations';

export interface I18nContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: string) => string | Record<string, string> | string[];
}

export const I18nContext = createContext<I18nContextValue>({
  lang: 'de',
  setLang: () => {},
  t: (key: string) => key,
});

function getValue(obj: unknown, path: string): unknown {
  const parts = path.split('.');
  let current: unknown = obj;
  for (const part of parts) {
    if (current == null || typeof current !== 'object') return undefined;
    current = (current as Record<string, unknown>)[part];
  }
  return current;
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    const saved = typeof localStorage !== 'undefined' ? localStorage.getItem('shotblock-lang') : null;
    return (saved as Lang) ?? 'de';
  });

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('shotblock-lang', next);
    }
  }, []);

  const t = useCallback(
    (key: string): string | Record<string, string> | string[] => {
      const dict = translations[lang] ?? translations.de;
      const val = getValue(dict, `common.${key}`);
      if (val === undefined) return key;
      return val as string | Record<string, string> | string[];
    },
    [lang],
  );

  return (
    <I18nContext.Provider value={{ lang, setLang, t }}>
      {children}
    </I18nContext.Provider>
  );
}
