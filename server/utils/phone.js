/**
 * The number as WhatsApp links need it: digits only, with the country code.
 * Egyptian mobile numbers may be written without it (01012345678).
 * @returns {string|null} null when it cannot be a phone number
 */
export const toWhatsAppNumber = (value) => {
    let digits = String(value ?? "")
        .replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 0x0660)
        .replace(/\D/g, "")
        .replace(/^00/, "");
    if (/^01\d{9}$/.test(digits)) digits = `2${digits}`;
    return /^[1-9]\d{9,14}$/.test(digits) ? digits : null;
};
