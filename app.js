"use strict";
/* CIN / LLPIN checker — pure logic (also used by tests) + browser UI.
   Honesty rule: this checks FORMAT only. It never proves a company exists. */

const STATES = {
  AN:"Andaman & Nicobar Islands", AP:"Andhra Pradesh", AR:"Arunachal Pradesh",
  AS:"Assam", BR:"Bihar", CH:"Chandigarh", CT:"Chhattisgarh", DL:"Delhi",
  DN:"Dadra & Nagar Haveli", DD:"Daman & Diu", GA:"Goa", GJ:"Gujarat",
  HR:"Haryana", HP:"Himachal Pradesh", JK:"Jammu & Kashmir", JH:"Jharkhand",
  KA:"Karnataka", KL:"Kerala", LA:"Ladakh", LD:"Lakshadweep",
  MP:"Madhya Pradesh", MH:"Maharashtra", MN:"Manipur", ML:"Meghalaya",
  MZ:"Mizoram", NL:"Nagaland", OD:"Odisha", PY:"Puducherry", PB:"Punjab",
  RJ:"Rajasthan", SK:"Sikkim", TN:"Tamil Nadu", TS:"Telangana",
  TR:"Tripura", UP:"Uttar Pradesh", UT:"Uttarakhand", WB:"West Bengal"
};
/* Older / alternate Registrar codes that still appear on real CINs. */
const LEGACY_STATES = {
  OR:{name:"Odisha", note:"OR is the older code for Odisha (from its former name Orissa). Newer CINs use OD. An OR code is normal on an older company — it is not a mistake."},
  UA:{name:"Uttarakhand", note:"UA is the old code for Uttarakhand (from its former name Uttaranchal). Newer CINs use UT (UR was also used for a period)."},
  UR:{name:"Uttarakhand", note:"UR was used for Uttarakhand for a period; newer CINs use UT. Both point to the same state."},
  TG:{name:"Telangana", note:"TG and TS have both been used for Telangana in different periods. Either can appear on a real CIN; quote it exactly as printed on the certificate."},
  CG:{name:"Chhattisgarh", note:"CG is sometimes written for Chhattisgarh, but CINs normally use CT. Double-check this character against the original document."},
  PN:{name:"Maharashtra (Pune Registrar)", note:"PN appears on some Maharashtra CINs registered with the Pune Registrar of Companies."},
  TZ:{name:"Tamil Nadu (Coimbatore Registrar)", note:"TZ appears on some Tamil Nadu CINs registered with the Coimbatore Registrar of Companies."},
  DC:{name:"Delhi (Delhi-II Registrar)", note:"DC is a newer Registrar code for part of Delhi (from 2026); older Delhi CINs use DL."},
  MR:{name:"Maharashtra (Mumbai-II Registrar)", note:"MR is a newer Registrar code for part of Maharashtra (from 2026); older CINs use MH."},
  ME:{name:"Maharashtra (Nagpur Registrar)", note:"ME is a newer Registrar code for the Nagpur region of Maharashtra (from 2026)."},
  UW:{name:"Uttar Pradesh (UP-II Registrar)", note:"UW is a newer Registrar code for part of Uttar Pradesh (from 2026); older CINs use UP."},
  WR:{name:"West Bengal (Kolkata-II Registrar)", note:"WR is a newer Registrar code for part of West Bengal (from 2026); older CINs use WB."}
};
const COMPANY_TYPES = {
  PTC:"Private limited company — shares are not traded on a stock exchange. This is the most common type.",
  PLC:"Public limited company — it may offer shares to the public (it is not automatically listed; see the first letter).",
  OPC:"One Person Company — a private company with a single member.",
  NPL:"Not-for-profit company (Section 8, formerly Section 25) — set up for charitable or similar purposes; profits are not paid out as dividends.",
  GOI:"Company owned by the Government of India (Central Government).",
  SGC:"Company owned by a State Government.",
  FTC:"Subsidiary of a foreign company, registered in India as a private limited company.",
  FLC:"Financial lease company, registered as a public limited company.",
  GAP:"General association, public — an association-type company (older/special registrations).",
  GAT:"General association, private — an association-type company (older/special registrations).",
  ULL:"Public company with unlimited liability — shareholders' liability is not limited. Rare.",
  ULT:"Private company with unlimited liability — shareholders' liability is not limited. Rare.",
  PLN:"Public Nidhi company — a mutual-benefit finance company for its members."
};
/* NIC 2008 divisions, keyed by first two digits. */
const NIC_DIVISIONS = {
  "01":"Agriculture, hunting and related services","02":"Forestry and logging","03":"Fishing and aquaculture",
  "05":"Mining of coal and lignite","06":"Extraction of crude petroleum and natural gas","07":"Mining of metal ores",
  "08":"Other mining and quarrying","09":"Mining support services",
  "10":"Manufacture of food products","11":"Manufacture of beverages","12":"Manufacture of tobacco products",
  "13":"Manufacture of textiles","14":"Manufacture of wearing apparel","15":"Manufacture of leather products",
  "16":"Manufacture of wood products","17":"Manufacture of paper and paper products","18":"Printing and recorded media",
  "19":"Manufacture of coke and refined petroleum","20":"Manufacture of chemicals and chemical products",
  "21":"Manufacture of pharmaceuticals","22":"Manufacture of rubber and plastics","23":"Manufacture of other non-metallic mineral products",
  "24":"Manufacture of basic metals","25":"Manufacture of fabricated metal products","26":"Manufacture of computer, electronic and optical products",
  "27":"Manufacture of electrical equipment","28":"Manufacture of machinery and equipment","29":"Manufacture of motor vehicles",
  "30":"Manufacture of other transport equipment","31":"Manufacture of furniture","32":"Other manufacturing",
  "33":"Repair and installation of machinery",
  "35":"Electricity, gas, steam and air-conditioning supply",
  "36":"Water collection, treatment and supply","37":"Sewerage","38":"Waste collection and disposal","39":"Remediation activities",
  "41":"Construction of buildings","42":"Civil engineering","43":"Specialised construction activities",
  "45":"Wholesale and retail trade and repair of motor vehicles","46":"Wholesale trade","47":"Retail trade",
  "49":"Land transport and pipelines","50":"Water transport","51":"Air transport","52":"Warehousing and transport support","53":"Postal and courier activities",
  "55":"Accommodation (hotels etc.)","56":"Food and beverage service activities",
  "58":"Publishing activities","59":"Motion picture, video, TV and music","60":"Programming and broadcasting",
  "61":"Telecommunications","62":"Computer programming, consultancy and related activities (IT/software)",
  "63":"Information service activities (data processing, hosting, portals)",
  "64":"Financial service activities","65":"Insurance and pension funding","66":"Activities auxiliary to financial services",
  "68":"Real estate activities",
  "69":"Legal and accounting activities","70":"Head offices; management consultancy","71":"Architecture and engineering; technical testing",
  "72":"Scientific research and development","73":"Advertising and market research","74":"Other professional, scientific and technical activities",
  "75":"Veterinary activities",
  "77":"Rental and leasing activities","78":"Employment activities","79":"Travel agency and tour operator activities",
  "80":"Security and investigation activities","81":"Services to buildings and landscape","82":"Office administrative and business support",
  "84":"Public administration and defence","85":"Education","86":"Human health activities",
  "87":"Residential care activities","88":"Social work activities",
  "90":"Creative, arts and entertainment","91":"Libraries, archives and museums","92":"Gambling and betting","93":"Sports and recreation",
  "94":"Activities of membership organisations","95":"Repair of computers and personal goods","96":"Other personal service activities",
  "97":"Households as employers of domestic staff","98":"Undifferentiated goods/services of households","99":"Extraterritorial organisations"
};
const NIC_SPECIFIC = {
  "62013":"Computer programming, consultancy and related activities — the code most Indian IT/software companies carry.",
  "62011":"Writing and testing of computer software.",
  "62012":"Web-page design / software consultancy type activity.",
  "62020":"Computer consultancy and computer facilities management.",
  "62099":"Other information technology and computer service activities.",
  "63111":"Data processing, hosting and related activities.",
  "63112":"Web portals.",
  "70200":"Management consultancy activities.",
  "68200":"Real estate activities on a fee or contract basis.",
  "74999":"Other professional, scientific and technical activities n.e.c.",
  "82990":"Other business support service activities n.e.c.",
  "85499":"Other education n.e.c.",
  "86100":"Hospital activities.",
  "17110":"Textiles (cotton textile manufacturing) — this is an older NIC code; older companies keep the code they were registered with, so it does not match today's NIC 2008 list where textiles is division 13."
};

function normalize(raw){
  return String(raw == null ? "" : raw).toUpperCase().replace(/[\s\-]/g, "");
}

function checkInput(raw, opts){
  const nowYear = (opts && opts.currentYear) || new Date().getFullYear();
  const original = String(raw == null ? "" : raw);
  const cleaned = normalize(original);
  const result = { input: original, normalized: cleaned, kind: null,
    verdict: "invalid", parts: [], errors: [], warnings: [], summary: "" };
  const err = (title, detail, next) => result.errors.push({title, detail, next});
  const warn = (title, detail) => result.warnings.push({title, detail});

  if (!cleaned){
    err("Nothing entered", "The box is empty.", "Paste a CIN (21 characters) or an LLPIN (like AAB-1234) and try again.");
    result.summary = "Nothing to check yet.";
    return result;
  }
  if (/[^A-Z0-9]/.test(cleaned)){
    const bad = [...new Set(cleaned.replace(/[A-Z0-9]/g, ""))].join(" ");
    err("Unexpected character(s): " + bad,
      "A CIN or LLPIN contains only letters A–Z and digits 0–9 (spaces and hyphens are fine — we remove them).",
      "Remove the character(s) above. If you copied from a PDF or invoice, re-copy carefully — symbols like / or . often sneak in.");
    result.summary = "This contains characters that never appear in a CIN or LLPIN.";
    return result;
  }

  /* ---- LLPIN: 3 letters + 4 digits (hyphen optional) ---- */
  if (/^[A-Z]{3}[0-9]{4}$/.test(cleaned)){
    result.kind = "LLPIN"; result.verdict = "valid";
    result.parts = [
      {key:"letters", value:cleaned.slice(0,3), label:"LLP series letters",
       explain:"The first three letters are the series allotted to the LLP. They do not encode the state or industry the way a CIN does."},
      {key:"number", value:cleaned.slice(3), label:"LLP registration number",
       explain:"The four digits are the LLP's registration number within that series."}
    ];
    result.summary = "This is an LLPIN — the ID of a Limited Liability Partnership (LLP), not a company CIN. Its format looks right.";
    return result;
  }
  if (cleaned.length <= 8 && /^[A-Z0-9]+$/.test(cleaned) && !/^[LU]/.test(cleaned) || (cleaned.length < 21 && /^[A-Z]{3}/.test(cleaned) && cleaned.length <= 10)){
    // Looks like an attempted LLPIN but malformed
    if (cleaned.length !== 7 || !/^[A-Z]{3}[0-9]{4}$/.test(cleaned)){
      result.kind = "LLPIN?";
      err("This looks like an LLPIN, but the format is off",
        "An LLPIN is exactly 3 letters followed by 4 digits, e.g. AAB-1234 (the hyphen is optional). You entered " + cleaned.length + " character(s): " + cleaned + ".",
        "Check each character: positions 1–3 must be letters, positions 4–7 must be digits. If it is actually a company CIN, it should be 21 characters long.");
      result.summary = "Not a valid LLPIN format, and too short to be a CIN.";
      return result;
    }
  }

  /* ---- CIN ---- */
  result.kind = "CIN";
  if (cleaned.length !== 21){
    const diff = 21 - cleaned.length;
    err(cleaned.length < 21 ? "Too short — " + cleaned.length + " characters, a CIN has 21"
                             : "Too long — " + cleaned.length + " characters, a CIN has 21",
      cleaned.length < 21
        ? "You are missing " + diff + " character(s). A CIN is always exactly 21 characters: 1 letter + 5 digits + 2 letters + 4 digits + 3 letters + 6 digits."
        : "You have " + (-diff) + " extra character(s). A CIN is always exactly 21 characters: 1 letter + 5 digits + 2 letters + 4 digits + 3 letters + 6 digits.",
      cleaned.length < 21
        ? "A character was probably dropped while copying — the last block (registration number) is a common place to lose a leading zero. Compare against the original document character by character."
        : "Check you have not pasted two numbers together, or included a word like 'CIN:' at the start.");
    result.summary = "Wrong length, so this cannot be a CIN as entered.";
    return result;
  }

  const seg = {
    listing: cleaned.slice(0,1), industry: cleaned.slice(1,6), state: cleaned.slice(6,8),
    year: cleaned.slice(8,12), type: cleaned.slice(12,15), reg: cleaned.slice(15,21)
  };
  const pos = (i) => "position " + (i+1);
  // Character-class checks, position-specific
  const expect = [
    [0,"letter (L or U)"],[1,"digit"],[2,"digit"],[3,"digit"],[4,"digit"],[5,"digit"],
    [6,"letter"],[7,"letter"],[8,"digit"],[9,"digit"],[10,"digit"],[11,"digit"],
    [12,"letter"],[13,"letter"],[14,"letter"],
    [15,"digit"],[16,"digit"],[17,"digit"],[18,"digit"],[19,"digit"],[20,"digit"]
  ];
  for (const [i, what] of expect){
    const ch = cleaned[i];
    const isDigit = /[0-9]/.test(ch);
    if (what === "digit" && !isDigit)
      err("Wrong character at " + pos(i) + ": '" + ch + "'",
        "Position " + (i+1) + " of a CIN is always a digit, but you have the letter '" + ch + "'.",
        "Look at the original: a common mix-up is the letter O typed instead of zero (0), or I instead of 1.");
    if (what.startsWith("letter") && isDigit)
      err("Wrong character at " + pos(i) + ": '" + ch + "'",
        "Position " + (i+1) + " of a CIN is always a " + what + ", but you have the digit '" + ch + "'.",
        "Look at the original: a common mix-up is zero (0) typed instead of the letter O, or 1 instead of I.");
  }
  if (result.errors.length){
    result.summary = "The characters are in the wrong places for a CIN — see exactly which positions below.";
    return result;
  }

  // Listing status
  if (seg.listing === "L" || seg.listing === "U"){
    result.parts.push({key:"listing", value:seg.listing, label:"Listing status",
      explain: seg.listing === "L"
        ? "L = Listed: the company's shares are listed on a stock exchange."
        : "U = Unlisted: the company's shares are not listed on a stock exchange. Most companies are unlisted — this says nothing bad about the company."});
  } else {
    err("First character '" + seg.listing + "' is not L or U",
      "A CIN always starts with L (listed on a stock exchange) or U (unlisted). '" + seg.listing + "' is never used here.",
      "Check the first character in the original document. If it really is '" + seg.listing + "', this is probably not a CIN at all.");
  }

  // Industry
  const div = seg.industry.slice(0,2);
  if (NIC_SPECIFIC[seg.industry]){
    result.parts.push({key:"industry", value:seg.industry, label:"Industry code (NIC)",
      explain: NIC_SPECIFIC[seg.industry] + " This is the main business activity recorded at registration; a company may do other things too."});
  } else if (NIC_DIVISIONS[div]){
    result.parts.push({key:"industry", value:seg.industry, label:"Industry code (NIC)",
      explain: "First two digits " + div + " = " + NIC_DIVISIONS[div] + ". The full 5-digit code " + seg.industry +
        " is a finer sub-category we don't have in our table, so we can only confirm the broad industry. It is the main activity recorded at registration."});
    warn("Industry code " + seg.industry + " not in our detailed table",
      "The broad industry (division " + div + ") is real, but we cannot name the exact sub-category. That does not make the CIN invalid.");
  } else {
    err("Industry code " + seg.industry + " does not match any known NIC division",
      "Positions 2–6 are the industry (NIC) code. Its first two digits, '" + div + "', are not a recognised industry division.",
      "Re-check these five digits against the original — one wrong digit here is a common copying error.");
    result.parts.push({key:"industry", value:seg.industry, label:"Industry code (NIC)", explain:"Not recognised — see the problem below."});
  }

  // State
  if (STATES[seg.state]){
    result.parts.push({key:"state", value:seg.state, label:"State of registration",
      explain: seg.state + " = " + STATES[seg.state] + ". This is where the company's registered office is (the Registrar of Companies that registered it) — the business may operate elsewhere."});
  } else if (LEGACY_STATES[seg.state]){
    const L = LEGACY_STATES[seg.state];
    result.parts.push({key:"state", value:seg.state, label:"State of registration",
      explain: seg.state + " = " + L.name + ". " + L.note});
    warn("Older/alternate state code " + seg.state, L.note);
  } else {
    err("State code '" + seg.state + "' is not a real state code",
      "Positions 7–8 should be the two-letter code of an Indian state or UT (for example MH = Maharashtra, DL = Delhi, KA = Karnataka, TS/TG = Telangana). '" + seg.state + "' is not one of them.",
      "Check these two letters in the original document. If the company is real, this part was most likely copied wrongly.");
    result.parts.push({key:"state", value:seg.state, label:"State of registration", explain:"Unknown code — see the problem below."});
  }

  // Year
  const year = parseInt(seg.year, 10);
  if (year > nowYear){
    err("Registration year " + seg.year + " is in the future",
      "Positions 9–12 are the year the company was incorporated. " + seg.year + " has not happened yet (we are in " + nowYear + "), so no company can be registered in that year.",
      "Check the year digits — for example 2099 is often a typing error for 2019 or 2009.");
    result.parts.push({key:"year", value:seg.year, label:"Year of incorporation", explain:"In the future — see the problem below."});
  } else if (year < 1850){
    err("Registration year " + seg.year + " is implausibly old",
      "Companies in India have been registered under company law since the 1850s, so a year of " + seg.year + " cannot be an incorporation year.",
      "Re-check the four year digits in the original.");
    result.parts.push({key:"year", value:seg.year, label:"Year of incorporation", explain:"Implausible — see the problem below."});
  } else {
    result.parts.push({key:"year", value:seg.year, label:"Year of incorporation",
      explain:"The company was incorporated (registered) in " + seg.year + ", so it is about " + (nowYear - year) + " year(s) old. Age alone does not prove a company is active or trustworthy."});
    if (year < 1956) warn("Very old incorporation year", seg.year + " predates the Companies Act, 1956. A handful of very old companies exist, but double-check the year if this is meant to be a young company.");
  }

  // Company type
  if (COMPANY_TYPES[seg.type]){
    result.parts.push({key:"type", value:seg.type, label:"Company type",
      explain: seg.type + " = " + COMPANY_TYPES[seg.type]});
    if (seg.listing === "L" && (seg.type === "PTC" || seg.type === "OPC" || seg.type === "FTC" || seg.type === "ULT"))
      warn("Listed, but type is private", "The CIN starts with L (listed) but " + seg.type + " is a private-company type. Private companies are not normally listed — one of these two parts may be copied wrongly.");
    if (seg.listing === "U" && seg.type === "PLC")
      result.parts[result.parts.length-1].explain += " Note: a public limited company can still be unlisted (U) — that is common and not a contradiction.";
  } else {
    err("Company-type code '" + seg.type + "' is not recognised",
      "Positions 13–15 say what kind of company it is. Real codes include PTC (private limited), PLC (public limited), OPC (one person company) and NPL (not-for-profit). '" + seg.type + "' is not one of the known codes.",
      "Check these three letters in the original. PTC vs PCT is a common slip.");
    result.parts.push({key:"type", value:seg.type, label:"Company type", explain:"Unknown code — see the problem below."});
  }

  // Registration number
  if (seg.reg === "000000"){
    err("Registration number is 000000",
      "The last six digits are the company's registration number with its Registrar. 000000 is not allotted to any company.",
      "Check the last six digits — this looks like a placeholder or a copying error.");
  }
  result.parts.push({key:"reg", value:seg.reg, label:"Registration number",
    explain:"Registration number " + seg.reg + " with the Registrar of Companies for that state. Leading zeros are part of the number — keep them when you quote the CIN."});

  if (original !== cleaned && cleaned.length === 21)
    warn("We cleaned up your input", "You entered it with different casing/spacing/hyphens. The standard form is: " + cleaned + ". Quote it exactly like this.");

  result.verdict = result.errors.length ? "invalid" : "valid";
  result.summary = result.errors.length
    ? "This CIN has " + result.errors.length + " problem(s) — pinpointed below."
    : "The format of this CIN looks right, and every part means something real. That is not the same as proving the company exists — see below.";
  return result;
}

if (typeof module !== "undefined" && module.exports){
  module.exports = { checkInput, normalize, STATES, LEGACY_STATES, COMPANY_TYPES, NIC_DIVISIONS, NIC_SPECIFIC };
}

/* ---------------- Browser UI ---------------- */
if (typeof document !== "undefined"){
  const $ = (s) => document.querySelector(s);
  const COLORS = {listing:"#7c3aed", industry:"#0369a1", state:"#047857", year:"#b45309", type:"#be185d", reg:"#334155", letters:"#7c3aed", number:"#334155"};
  function esc(s){ return String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }

  function render(r){
    const box = $("#result");
    const ok = r.verdict === "valid";
    let h = "";
    h += '<div class="verdict ' + (ok ? "ok" : "bad") + '" role="status">'
       + '<strong>' + (ok ? "✓ Format looks right" : "✕ Something is wrong") + "</strong>"
       + "<p>" + esc(r.summary) + "</p>"
       + (r.normalized ? '<p class="mono">Checked as: <code>' + esc(r.normalized) + "</code></p>" : "")
       + "</div>";
    if (r.parts.length){
      h += '<div class="segments" aria-label="Breakdown of the number">';
      for (const p of r.parts)
        h += '<span class="seg" style="--c:' + (COLORS[p.key] || "#334155") + '"><b>' + esc(p.value) + "</b><small>" + esc(p.label) + "</small></span>";
      h += "</div><ul class='parts'>";
      for (const p of r.parts)
        h += '<li><span class="dot" style="background:' + (COLORS[p.key] || "#334155") + '"></span><div><strong>'
           + esc(p.value) + " — " + esc(p.label) + "</strong><p>" + esc(p.explain) + "</p></div></li>";
      h += "</ul>";
    }
    for (const e of r.errors)
      h += '<div class="issue error"><strong>Problem: ' + esc(e.title) + "</strong><p>" + esc(e.detail)
         + '</p><p class="next"><b>What to do:</b> ' + esc(e.next) + "</p></div>";
    for (const w of r.warnings)
      h += '<div class="issue warn"><strong>Note: ' + esc(w.title) + "</strong><p>" + esc(w.detail) + "</p></div>";
    h += '<div class="honesty"><strong>What this check can and cannot tell you</strong>'
       + "<p>A correct format only means the number is <em>shaped</em> like a real CIN/LLPIN. Anyone can type a well-shaped number that belongs to no company, or to a different company. "
       + "This page does <b>not</b> check the MCA register and cannot confirm that a company exists, is active, or who its directors are.</p>"
       + '<p><b>To verify officially:</b> go to the Ministry of Corporate Affairs portal, '
       + '<a href="https://www.mca.gov.in" target="_blank" rel="noopener">mca.gov.in</a>, and use '
       + "<b>\"View Company / LLP Master Data\"</b> — search by the CIN/LLPIN or by the company name, and check that the name, status and incorporation date match what you were told.</p></div>";
    box.innerHTML = h;
    box.hidden = false;
  }

  document.addEventListener("DOMContentLoaded", () => {
    const form = $("#check-form"), input = $("#cin-input");
    form.addEventListener("submit", (e) => { e.preventDefault(); render(checkInput(input.value)); });
    document.querySelectorAll("[data-example]").forEach(btn => {
      btn.addEventListener("click", () => { input.value = btn.dataset.example; render(checkInput(input.value)); input.focus(); });
    });
  });
}
