/**
 * A link that opens a WhatsApp chat with the message already written, or null without a usable number.
 * Egyptian mobile numbers may be written without the country code. Same rules as server/utils/phone.js.
 */
export const whatsappLink = (phone, message = '') => {
  let digits = String(phone ?? '')
    .replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 0x0660)
    .replace(/\D/g, '')
    .replace(/^00/, '');
  if (/^01\d{9}$/.test(digits)) digits = `2${digits}`;
  if (!/^[1-9]\d{9,14}$/.test(digits)) return null;
  return `https://wa.me/${digits}${message ? `?text=${encodeURIComponent(message)}` : ''}`;
};
