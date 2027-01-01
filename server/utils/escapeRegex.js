/** Makes typed text safe inside a database search pattern, so "(" or "+" match themselves. */
export const escapeRegex = (text) => String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
