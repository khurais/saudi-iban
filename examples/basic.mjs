import { parseSaudiIban, buildSaudiIban } from "../src/index.js";
console.log(parseSaudiIban("SA03 8000 0000 6080 1016 7519"));
console.log(buildSaudiIban("10", "123456789"));
