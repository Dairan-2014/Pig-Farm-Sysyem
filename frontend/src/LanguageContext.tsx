import { createContext, type ReactNode } from 'react';

interface LanguageContextType {
  t: (key: string) => string;
  language: string;
  toggleLanguage: () => void;
}

export const LanguageContext = createContext<LanguageContextType>({
  t: (key) => key,
  language: 'en',
  toggleLanguage: () => {},
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  // Force it to always return the English key
  const t = (key: string) => {
    return key; 
  };

  return (
    <LanguageContext.Provider value={{ t, language: 'en', toggleLanguage: () => {} }}>
      {children}
    </LanguageContext.Provider>
  );
}