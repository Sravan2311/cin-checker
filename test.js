"use strict";
const { checkInput } = require("./app.js");
const cases = [
  ["U62013MH2023PTC411571", "valid", "CIN"],
  ["L17110MH1973PLC019786", "valid", "CIN"],
  ["u62013 mh 2023 ptc 411571", "valid", "CIN"],
  ["U62013MH2023PTC41157", "invalid", "CIN"],       // 20 chars, too short
  ["U62013XX2023PTC411571", "invalid", "CIN"],      // unknown state XX
  ["AAB-1234", "valid", "LLPIN"],
  ["U62013MH2099PTC411571", "invalid", "CIN"],      // future year
  // extra edge cases
  ["AAB1234", "valid", "LLPIN"],                    // LLPIN without hyphen
  ["U62013UA2023PTC411571", "valid", "CIN"],        // legacy Uttarakhand UA
  ["U62013OR2023PTC411571", "valid", "CIN"],        // legacy Odisha OR
  ["U62013MH2023XXX411571", "invalid", "CIN"],      // unknown company type
  ["U6201AMH2023PTC411571", "invalid", "CIN"],      // letter where digit belongs
  ["162013MH2023PTC411571", "invalid", "CIN"],      // digit where letter belongs
  ["X62013MH2023PTC411571", "invalid", "CIN"],      // bad listing letter
  ["U99999MH2023PTC411571", "valid", "CIN"],        // division 99 known, specific unknown -> warning only
  ["U04000MH2023PTC411571", "invalid", "CIN"],      // division 04 unknown
  ["", "invalid", null]
];
let pass = 0, fail = 0;
for (const [input, wantVerdict, wantKind] of cases){
  const r = checkInput(input, { currentYear: 2026 });
  const ok = r.verdict === wantVerdict && (wantKind === null || r.kind === wantKind);
  console.log((ok ? "PASS" : "FAIL") + "  " + JSON.stringify(input) +
    " -> " + r.verdict + " (" + r.kind + ")" +
    (r.errors.length ? "  errors: " + r.errors.map(e => e.title).join("; ") : "") +
    (r.warnings.length ? "  warnings: " + r.warnings.map(w => w.title).join("; ") : ""));
  if (ok) pass++; else { fail++; console.log("     expected " + wantVerdict + " (" + wantKind + ")"); }
}
console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
