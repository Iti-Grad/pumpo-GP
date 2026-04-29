import { createContext, useContext, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
  const { t, i18n } = useTranslation();
  const [lang, setLangState] = useState(i18n.language || 'en');

  useEffect(() => {
    const currentLang = i18n.language || 'en';
    setLangState(currentLang);

    // Update document direction and lang attribute
    const dir = currentLang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.dir = dir;
    document.documentElement.lang = currentLang;
  }, [i18n.language]);

  const setLang = (newLang) => {
    i18n.changeLanguage(newLang);
  };

  const values = {
    t,
    lang,
    setLang,
    isRTL: lang === 'ar'
  };

  return (
    <LanguageContext.Provider value={values}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
