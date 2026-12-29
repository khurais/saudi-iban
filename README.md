# saudi-iban

Validate, format and identify Saudi IBANs. Zero dependencies, Node and browser.

[العربية](README.ar.md)

A Saudi IBAN is 24 characters: `SA` + 2 check digits + 2-digit bank code + 18-digit account.

```js
import { isValidSaudiIban, parseSaudiIban, buildSaudiIban } from "saudi-iban";

isValidSaudiIban("SA03 8000 0000 6080 1016 7519"); // true
parseSaudiIban("SA0380000000608010167519").bank;   // { code:"80", en:"Al Rajhi Bank", ar:"مصرف الراجحي" }
buildSaudiIban("10", "123456789");                  // full IBAN with check digits
```

Arabic-Indic digits (٠١٢٣) are accepted. Validation is structural (ISO 13616
mod-97); it does not prove the account exists — only the bank can confirm that.
Bank names cover the main Saudi banks and legacy merged codes; unknown codes
return `null` rather than a guess.

## Test
`npm test`

MIT © Ahmed Saif Al Din
