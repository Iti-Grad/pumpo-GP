/** e.g. "EGP 600", or the same in Arabic */
export const formatMoney = (amount, lang = 'en', currency = 'EGP') =>
  new Intl.NumberFormat(lang === 'ar' ? 'ar-EG' : 'en-EG', {
    style: 'currency', currency, minimumFractionDigits: 0, maximumFractionDigits: 2,
  }).format(Number(amount) || 0);
