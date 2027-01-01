/** Calendar days as "YYYY-MM-DD" text, as they are in the coach's time zone. */
export const TIME_ZONE = "Africa/Cairo";
const HOUR = 60 * 60 * 1000;

const formatter = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" });

export const dayOf = (date) => formatter.format(date);
export const today = () => dayOf(new Date());
export const isDay = (text) => /^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(Date.parse(text)) && new Date(text).toISOString().startsWith(text);

export const addDays = (day, count) => {
    const date = new Date(day); // midnight UTC, so the clock change never skips a day
    date.setUTCDate(date.getUTCDate() + count);
    return date.toISOString().slice(0, 10);
};
export const countDays = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / (24 * HOUR)) + 1;
export const weekdayOf = (day) => new Date(day).toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" });
/** The Monday of that week */
export const weekOf = (day) => addDays(day, -((new Date(day).getUTCDay() + 6) % 7));

/** The moment a day begins. Cairo is two hours ahead of UTC, or three in summer. */
const startOf = (day) => {
    const summer = new Date(Date.parse(day) - 3 * HOUR);
    return dayOf(summer) === day ? summer : new Date(Date.parse(day) - 2 * HOUR);
};

/** A database filter for both days and everything between them. Without days it lets everything through. */
export const between = (field, { from, to } = {}) =>
    from && to ? { [field]: { $gte: startOf(from), $lt: startOf(addDays(to, 1)) } } : {};
