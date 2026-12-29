export interface Bank { code: string; en: string; ar: string }
export interface ParsedIban {
  iban: string; formatted: string; checkDigits: string;
  bankCode: string; bank: Bank | null; accountNumber: string;
}
export const BANKS: Record<string, { en: string; ar: string }>;
export function normalizeIban(input: string): string;
export function validateSaudiIban(input: string): { valid: boolean; reason: string | null };
export function isValidSaudiIban(input: string): boolean;
export function formatSaudiIban(input: string): string;
export function bankCode(input: string): string | null;
export function bankOf(input: string): Bank | null;
export function parseSaudiIban(input: string): ParsedIban | null;
export function computeCheckDigits(bban: string): string;
export function buildSaudiIban(bank: string, account: string): string;
