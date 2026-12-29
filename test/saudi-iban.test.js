import { test } from "node:test";
import assert from "node:assert/strict";
import {
  validateSaudiIban, isValidSaudiIban, formatSaudiIban, bankCode,
  bankOf, parseSaudiIban, computeCheckDigits, buildSaudiIban, normalizeIban,
} from "../src/index.js";

const EXAMPLE = "SA0380000000608010167519"; // SAMA published example, Al Rajhi

test("official example is valid", () => {
  assert.equal(isValidSaudiIban(EXAMPLE), true);
  assert.equal(isValidSaudiIban("SA03 8000 0000 6080 1016 7519"), true);
});

test("arabic-indic digits accepted", () => {
  assert.equal(isValidSaudiIban("SA٠٣٨٠٠٠٠٠٠٠٦٠٨٠١٠١٦٧٥١٩"), true);
});

test("rejects wrong length, country, characters, checksum", () => {
  assert.equal(validateSaudiIban("SA038000000060801016751").reason, "length");
  assert.equal(validateSaudiIban("AE0380000000608010167519").reason, "country");
  assert.equal(validateSaudiIban("SA03800000006080101675AB").reason, "characters");
  assert.equal(validateSaudiIban("SA0480000000608010167519").reason, "checksum");
  assert.equal(validateSaudiIban(123).valid, false);
});

test("format groups in fours", () => {
  assert.equal(formatSaudiIban(EXAMPLE), "SA03 8000 0000 6080 1016 7519");
});

test("bank code and bank lookup", () => {
  assert.equal(bankCode(EXAMPLE), "80");
  assert.equal(bankOf(EXAMPLE).en, "Al Rajhi Bank");
  assert.equal(bankOf(EXAMPLE).ar, "مصرف الراجحي");
  assert.equal(bankOf("SA0000000000000000000000"), null); // unknown code 00
  assert.equal(bankCode("nonsense"), null);
});

test("parse parts", () => {
  const p = parseSaudiIban(EXAMPLE);
  assert.equal(p.checkDigits, "03");
  assert.equal(p.accountNumber, "000000608010167519");
  assert.equal(parseSaudiIban("SA0480000000608010167519"), null);
});

test("check digits and build round-trip", () => {
  assert.equal(computeCheckDigits("80000000608010167519"), "03");
  assert.equal(buildSaudiIban("80", "608010167519"), EXAMPLE);
  const built = buildSaudiIban("10", "123456789");
  assert.equal(isValidSaudiIban(built), true);
  assert.equal(bankOf(built).en, "Saudi National Bank (SNB)");
  assert.throws(() => buildSaudiIban("8a", "1"), RangeError);
  assert.throws(() => computeCheckDigits("123"), RangeError);
});

test("normalize strips spaces dashes and uppercases", () => {
  assert.equal(normalizeIban("sa03-8000 0000"), "SA0380000000");
});
