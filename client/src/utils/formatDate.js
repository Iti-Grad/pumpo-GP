/** e.g. "5 Jan 2027", or the same in Arabic. A missing date becomes a dash. */
export const formatDate = (value, lang = 'en') =>
  value
    ? new Date(value).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
    : '—';
