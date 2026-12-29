// saudi-iban — validate, format and identify Saudi IBANs. Zero dependencies.
// A Saudi IBAN is 24 characters: SA + 2 check digits + 2-digit bank code + 18-digit account.

export const BANKS = {
  "01": { en: "Saudi Central Bank (SAMA)", ar: "البنك المركزي السعودي" },
  "05": { en: "Alinma Bank", ar: "مصرف الإنماء" },
  "10": { en: "Saudi National Bank (SNB)", ar: "البنك الأهلي السعودي" },
  "15": { en: "Bank AlBilad", ar: "بنك البلاد" },
  "20": { en: "Riyad Bank", ar: "بنك الرياض" },
  "30": { en: "Arab National Bank (ANB)", ar: "البنك العربي الوطني" },
  "40": { en: "Samba Financial Group (legacy, merged into SNB)", ar: "مجموعة سامبا المالية (سابقاً، اندمجت في الأهلي)" },
  "45": { en: "Saudi Awwal Bank (SAB)", ar: "البنك السعودي الأول" },
  "50": { en: "Alawwal Bank (legacy, merged into SAB)", ar: "البنك الأول (سابقاً، اندمج في السعودي الأول)" },
  "55": { en: "Banque Saudi Fransi (BSF)", ar: "البنك السعودي الفرنسي" },
  "60": { en: "Bank AlJazira", ar: "بنك الجزيرة" },
  "65": { en: "The Saudi Investment Bank (SAIB)", ar: "البنك السعودي للاستثمار" },
  "80": { en: "Al Rajhi Bank", ar: "مصرف الراجحي" },
  "81": { en: "Deutsche Bank (Saudi branch)", ar: "دويتشه بنك (فرع السعودية)" },
  "90": { en: "Gulf International Bank (GIB)", ar: "بنك الخليج الدولي" },
  "95": { en: "Emirates NBD (Saudi branch)", ar: "بنك الإمارات دبي الوطني (فرع السعودية)" },
  "98": { en: "BNP Paribas (Saudi branch)", ar: "بي إن بي باريبا (فرع السعودية)" },
};

/** Remove spaces/dashes and uppercase. Accepts Arabic-Indic digits too. */
export function normalizeIban(input) {
  if (typeof input !== "string") throw new TypeError("IBAN must be a string");
  return input
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[\s-]/g, "")
    .toUpperCase();
}

function mod97(numeric) {
  let rem = 0;
  for (const ch of numeric) rem = (rem * 10 + (ch.charCodeAt(0) - 48)) % 97;
  return rem;
}

/** ISO 13616 mod-97 check. S=28, A=10. */
function checksumOk(iban) {
  const rearranged = iban.slice(4) + iban.slice(0, 4);
  let numeric = "";
  for (const ch of rearranged) {
    numeric += ch >= "A" && ch <= "Z" ? String(ch.charCodeAt(0) - 55) : ch;
  }
  return mod97(numeric) === 1;
}

/**
 * Validate a Saudi IBAN.
 * Returns { valid, reason } — reason is null when valid, else one of
 * "length" | "country" | "characters" | "checksum".
 * Note: a valid structure does not prove the account exists.
 */
export function validateSaudiIban(input) {
  let iban;
  try { iban = normalizeIban(input); } catch { return { valid: false, reason: "characters" }; }
  if (iban.length !== 24) return { valid: false, reason: "length" };
  if (!iban.startsWith("SA")) return { valid: false, reason: "country" };
  if (!/^SA\d{22}$/.test(iban)) return { valid: false, reason: "characters" };
  if (!checksumOk(iban)) return { valid: false, reason: "checksum" };
  return { valid: true, reason: null };
}

export function isValidSaudiIban(input) {
  return validateSaudiIban(input).valid;
}

/** Group in fours: SA03 8000 0000 6080 1016 7519 */
export function formatSaudiIban(input) {
  const iban = normalizeIban(input);
  return iban.replace(/(.{4})/g, "$1 ").trim();
}

/** Two-digit bank code (characters 5-6), or null if shape is wrong. */
export function bankCode(input) {
  const iban = normalizeIban(input);
  return /^SA\d{22}$/.test(iban) ? iban.slice(4, 6) : null;
}

/** Bank { code, en, ar } or null when the code is not in the known table. */
export function bankOf(input) {
  const code = bankCode(input);
  if (!code || !BANKS[code]) return null;
  return { code, ...BANKS[code] };
}

/** Parse into parts, or null when invalid. */
export function parseSaudiIban(input) {
  const { valid } = validateSaudiIban(input);
  if (!valid) return null;
  const iban = normalizeIban(input);
  return {
    iban,
    formatted: formatSaudiIban(iban),
    checkDigits: iban.slice(2, 4),
    bankCode: iban.slice(4, 6),
    bank: bankOf(iban),
    accountNumber: iban.slice(6),
  };
}

/** Compute the two check digits for a 20-digit BBAN (bank code + account). */
export function computeCheckDigits(bban) {
  const clean = String(bban).replace(/[\s-]/g, "");
  if (!/^\d{20}$/.test(clean)) throw new RangeError("BBAN must be exactly 20 digits");
  // SA -> 2810, check digits placeholder 00
  const rem = mod97(clean + "281000");
  return String(98 - rem).padStart(2, "0");
}

/** Build a full Saudi IBAN from bank code + account number (padded to 18). */
export function buildSaudiIban(bank, account) {
  const b = String(bank).padStart(2, "0");
  const a = String(account).replace(/[\s-]/g, "").padStart(18, "0");
  if (!/^\d{2}$/.test(b) || !/^\d{18}$/.test(a)) {
    throw new RangeError("bank code must be 2 digits and account at most 18 digits");
  }
  const bban = b + a;
  return "SA" + computeCheckDigits(bban) + bban;
}
