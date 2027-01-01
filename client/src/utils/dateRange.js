// Days are "YYYY-MM-DD" text in the coach's time zone, the same as on the server
const cairoDay = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' });

export const dayOf = (date) => cairoDay.format(new Date(date));
export const today = () => dayOf(Date.now());

export const PRESETS = ['7d', '30d', '3m', '6m'];
export const DEFAULT_PRESET = '30d';
const MAX_DAYS = 3 * 366;

const isDay = (text) => /^\d{4}-\d{2}-\d{2}$/.test(text ?? '') && !Number.isNaN(Date.parse(text)) && new Date(text).toISOString().startsWith(text);

/** Both ends are included: the last 7 days are today and the 6 days before it. */
export const presetRange = (preset, endsOn = today()) => {
  const date = new Date(endsOn);
  const count = parseInt(preset, 10);
  if (preset.endsWith('m')) {
    const dayOfMonth = date.getUTCDate();
    date.setUTCDate(1);
    date.setUTCMonth(date.getUTCMonth() - count);
    const lastDay = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
    date.setUTCDate(Math.min(dayOfMonth, lastDay)); // 31 May minus 3 months is the end of February
  } else {
    date.setUTCDate(date.getUTCDate() - count);
  }
  date.setUTCDate(date.getUTCDate() + 1);
  return { from: date.toISOString().slice(0, 10), to: endsOn };
};

/** Why these two days cannot be used, as the end of a translation key, or null when they can. */
export const rangeProblem = (from, to) => {
  if (!isDay(from) || !isDay(to)) return 'missing';
  if (from > to) return 'order';
  if ((Date.parse(to) - Date.parse(from)) / 864e5 >= MAX_DAYS) return 'too_long';
  return null;
};

/** Reads the range from the page address. Anything unusable becomes the last 30 days. */
export const readRange = (params, endsOn) => {
  const [from, to] = [params.get('from'), params.get('to')];
  if (!rangeProblem(from, to)) return { preset: 'custom', from, to };
  const preset = PRESETS.includes(params.get('range')) ? params.get('range') : DEFAULT_PRESET;
  return { preset, ...presetRange(preset, endsOn) };
};

/** e.g. "5 Jan", or "5 Jan 2027" with the year, for a "YYYY-MM-DD" day */
export const formatDay = (day, lang, withYear = true) =>
  new Date(day).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB', {
    day: 'numeric', month: 'short', timeZone: 'UTC', ...(withYear && { year: 'numeric' }),
  });
