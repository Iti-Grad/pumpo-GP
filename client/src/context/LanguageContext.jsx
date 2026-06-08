import { createContext, useContext, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

const LanguageContext = createContext();

const normalizeLang = (langValue) => {
  if (!langValue) return 'en';
  return langValue.toLowerCase().startsWith('ar') ? 'ar' : 'en';
};

export const LanguageProvider = ({ children }) => {
  const { t, i18n } = useTranslation();
  const [lang, setLangState] = useState(normalizeLang(i18n.language));

  useEffect(() => {
    const currentLang = normalizeLang(i18n.language);
    setLangState(currentLang);

    // Update document direction and lang attribute
    const dir = currentLang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.dir = dir;
    document.documentElement.lang = currentLang;
  }, [i18n.language]);

  const setLang = async (newLang) => {
    const normalized = normalizeLang(newLang);
    await i18n.changeLanguage(normalized);
    setLangState(normalized);
    localStorage.setItem('i18nextLng', normalized);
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
