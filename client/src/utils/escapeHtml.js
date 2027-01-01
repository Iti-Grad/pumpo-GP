const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/**
 * Template tag for building printable pages: every inserted value is shown as text,
 * so a name like "<script>" can never run. Wrap ready-made HTML in `raw()`.
 */
export const raw = (html) => ({ __html: html });

const render = (value) => {
  if (Array.isArray(value)) return value.map(render).join('');
  if (value && typeof value === 'object' && '__html' in value) return value.__html;
  return String(value ?? '').replace(/[&<>"']/g, (char) => ENTITIES[char]);
};

export const html = (strings, ...values) =>
  raw(strings.reduce((out, text, i) => out + render(values[i - 1]) + text));
