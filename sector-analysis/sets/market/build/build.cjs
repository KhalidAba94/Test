// Usage: NODE_PATH=<dir with pptxgenjs> node build.cjs <deck.json> <out.pptx>
// Builds the deck twice: the first pass fixes the slide numbers and records which main slides point to each sector, the second writes the links.
const fs = require("fs");
const SKILL = process.env.PPTX_TOOLS; // folder that holds scripts/apply_theme.js
const { applyTheme } = require(SKILL + "/scripts/apply_theme.js");
const make = require("./lib.cjs"), main = require("./main_slides.cjs"), appendix = require("./appendix.cjs"), TXT = require("./appendix_text.cjs");
const [, , DATA, OUT] = process.argv;
const D = JSON.parse(fs.readFileSync(DATA, "utf8"));
const neg = (t, v) => (v < 0 && /[1-9]/.test(t) ? "−" : "") + t, grp = (v, d) => Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
const bn = (v, d = 1) => neg(grp(v / 1000, d), v), pp = (v, d = 1) => (typeof v !== "number" ? "–" : neg(grp(v * 100, d), v) + "%");
const pc = (v, d = 1) => (typeof v !== "number" ? "–" : (() => { const t = grp(v * 100, d); return (/[1-9]/.test(t) ? (v < 0 ? "−" : "+") : "") + t + "%"; })());
const sg = (v, d = 1) => { const t = grp(v, d); return (/[1-9]/.test(t) ? (v < 0 ? "−" : "+") : "") + t; };
const n0 = (v) => (typeof v !== "number" ? "–" : neg(grp(v, Math.abs(v) < 10 && v !== 0 ? 1 : 0), v));
const mult = (v) => (typeof v !== "number" ? "–" : neg(grp(v, 1), v) + "x");
const W = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty".split(" ");
const nm = (n, cap) => { const t = W[n] || String(n); return cap ? t[0].toUpperCase() + t.slice(1) : t; };
const SN = { energy: "Energy", materials: "Materials", capitalgoods: "Capital Goods", commercial: "Commercial & Professional Services", transportation: "Transportation", durables: "Consumer Durables & Apparel", services: "Consumer Services", media: "Media & Entertainment", retail: "Discretionary Retail", staples: "Staples Retail",
  food: "Food & Beverages", household: "Household & Personal Products", health: "Health Care", pharma: "Pharma", banks: "Banks", finserv: "Financial Services", insurance: "Insurance", software: "Software & Services", telecom: "Telecom", utilities: "Utilities", reits: "REITs", realestate: "Real Estate" };
const NAME = { 1321: "East Pipes", 4014: "Scientific & Medical Equipment", 4147: "CGS (Gruenenfelder Saady)", 4021: "Canadian Medical (CMCER)", 4143: "Talco", 1324: "Al Rashed and Sons", 2222: "Saudi Aramco", 4030: "Bahri", 2030: "SARCO", 2010: "SABIC", 1211: "Ma'aden", 2020: "SABIC Agri-Nutrients", 2350: "Saudi Kayan", 2223: "Luberef", 2310: "Sipchem", 2240: "ABI (formerly Zamil)", 2290: "Yansab", 2330: "Advanced", 2060: "Tasnee", 2320: "Al-Babtain Power", 1303: "Electrical Industries", 2370: "MESC", 4146: "Gas Arabian Services", 1214: "Shaker", 2160: "Amiantit", 1212: "Astra Industrial", 4142: "Riyadh Cables",
  1834: "SMASCO", 4270: "SPPC", 1831: "Maharah", 1833: "Almawarid", 6004: "Catrion", 1835: "Tamkeen", 1832: "Sadr Logistics", 4260: "Budget Saudi", 4040: "SAPTCO", 4263: "SAL", 2190: "SISCO", 4261: "Theeb", 4265: "Cherry", 4031: "Saudi Ground Services", 4262: "Lumi", 4011: "L'azurde", 2340: "Artex", 2130: "SIDC", 1213: "Naseej",
  1830: "Leejam Sports", 4290: "Al Khaleej Training", 4291: "NCLE", 6015: "Americana", 1810: "Seera", 6017: "Jahez", 4250: "Jabal Omar", 4090: "Taiba", 6002: "Herfy", 4210: "SRMG", 4071: "Al Arabia", 4070: "Tihama", 4200: "Aldrees", 4050: "SASCO", 4003: "eXtra", 4240: "Cenomi Retail", 4008: "SACO", 4194: "Build Station", 4190: "Jarir", 4192: "Al Saif Gallery", 4193: "Nice One",
  4001: "Othaim Markets", 4163: "Al-Dawaa", 4006: "Farm Superstores", 4061: "Anaam", 4160: "Thimar", 4164: "Nahdi", 4161: "BinDawood", 4162: "Almunajem Foods", 2050: "Savola", 2270: "SADAFCO", 2287: "Entaj", 4013: "Al Habib", 4002: "Mouwasat", 4009: "Saudi German Health", 4017: "Fakeeh Care", 4005: "National Medical Care", 4019: "SMC", 2230: "Saudi Chemical", 4004: "Dallah", 4018: "Almoosa", 4007: "Al Hammadi",
  2070: "SPIMACO", 4015: "Jamjoom Pharma", 4016: "Avalon Pharma", 1180: "Saudi National Bank", 1050: "Banque Saudi Fransi", 1030: "Saudi Investment Bank", 1060: "Saudi Awwal Bank", 1080: "Arab National Bank", 1020: "Bank Aljazira", 1302: "Bawan", 2040: "Saudi Ceramic", 1120: "Al Rajhi Bank", 4012: "Thob Al Aseel", 4083: "Tas'heel", 2120: "SAIC", 1111: "Saudi Tadawul Group", 7202: "solutions by stc", 7200: "MIS", 7204: "2P", 7205: "DBS", 7211: "Azm", 7201: "Arab Sea", 7040: "GO Telecom", 7010: "stc", 7020: "Mobily",
  5110: "Saudi Electricity", 2083: "Marafiq", 2080: "GASCO", 2081: "Alkhorayef Water", 4300: "Dar Al Arkan", 4325: "Masar (Umm Al Qura)", 4020: "Al Akaria", 4326: "Almajdiah", 4220: "Emaar Economic City", 4322: "Retal", 4327: "Al Ramz", 4328: "Ladun", 4230: "Red Sea", 4100: "Makkah Construction", 8230: "Al Rajhi Takaful", 8020: "Malath", 8170: "Al-Etihad", 8210: "Bupa Arabia", 6070: "Al-Jouf Agricultural" };
const X = { bn, pp, pc, sg, n0, mult, nm, SN, order: Object.keys(SN) };
X.short = (r) => NAME[r.t] || r.n;
// shorter still, for narrow columns
const TINY = { 1304: "Al Yamamah Steel", 1320: "Saudi Steel Pipe (SSP)", 1323: "United Carton (UCIC)", 3080: "Eastern Province Cement", 3040: "Qassim Cement", 1202: "MEPCO", 1322: "AMAK", 2200: "Arabian Pipes", 3050: "Southern Prov. Cement", 2300: "Saudi Paper", 1301: "United Wire (Aslak)", 1210: "Basic Chemical (BCI)", 3004: "Northern Region Cement",
  2001: "Chemanol", 1201: "Takween", 3007: "Zahrat Al Waha (Oasis)", 3005: "Umm Al-Qura Cement", 2180: "FIPCO", 2220: "Maadaniyah", 2150: "Zoujaj Glass", 2360: "Saudi Clay Pipes (SVCP)", 2090: "National Gypsum", 2250: "SIIG", 4110: "BATIC", 4148: "Alwasail Industrial", 4145: "Obeikan Glass", 4141: "Al Omran", 4140: "SIECO", 6019: "Al Masar Al Shamil", 6013: "Development Works Food",
  4170: "Tourism Enterprise (Shams)", 4180: "Fitaihi Holding", 6060: "Al-Sharqiyah Dev.", 2100: "Wafrah", 6090: "Jazadco", 6040: "TADCO", 6020: "GACO", 4082: "Morabaha Marina", 4130: "Saudi Darb", 4349: "Alinma Hospitality REIT", 4332: "Jadwa REIT Al Haramain", 4150: "Arriyadh Development", 4310: "Knowledge Economic City", 4014: "SMED", 4147: "CGS", 4021: "Canadian Medical", 1111: "Tadawul Group", 1211: "Ma'aden", 4100: "Makkah Constr. (MCDC)", 8260: "Gulf General (GGI)", 6050: "Saudi Fisheries" };
X.tiny = (r) => TINY[r.t] || X.short(r); X.SS = Object.assign({}, SN, { commercial: "Commercial Services", durables: "Consumer Durables", household: "Household Products", software: "Software", media: "Media" });
X.sec = Object.fromEntries(Object.entries(D.sectors).map(([k, v]) => [k, Object.values(v)[0]]));
X.base = (c) => c.base;
X.sec.materials.ni["9M2025"] = D.np_sector.materials["9M2025"].v;   // same 46 companies as 9M 2026 (Nama has no 2026 results)
// growth a year on the companies that reported both years
X.cagr = (k) => { const L = D.companies[k].filter((c) => c.rev.FY2022 != null && c.rev.FY2025 != null), t = (p) => L.reduce((a, c) => a + c.rev[p], 0); return Math.pow(t("FY2025") / t("FY2022"), 1 / 3) - 1; };
X.turn = (a, b) => (a <= 0 ? "loss" : b < 0 ? "to loss" : b / a > 10.99 ? Math.round(b / a) + "x" : pc(b / a - 1, 0));
const NFS = X.order.filter((k) => !["energy", "banks", "insurance", "finserv", "reits"].includes(k));
X.nf = (m, p) => NFS.reduce((a, k) => a + (typeof X.sec[k][m][p] === "number" ? X.sec[k][m][p] : 0), 0);
X.finNP = Object.fromEntries(["FY2022", "FY2023", "FY2024", "FY2025", "9M2025", "9M2026"].map((p) => [p, D.np_sector.finserv[p].v]));
X.npTot = (k, p) => (k === "reits" ? X.sec.reits.ni[p] : D.np_sector[k][p].v);
const pair = (k, a, b) => D.companies[k].filter((c) => c.ni[a] != null && c.ni[b] != null);
X.g9 = (k) => { const L = pair(k, "9M2025", "9M2026"), a = L.reduce((x, c) => x + c.ni["9M2025"], 0), b = L.reduce((x, c) => x + c.ni["9M2026"], 0); return a > 0 ? b / a - 1 : null; };
X.g9t = (k) => { const g = X.g9(k); return g == null ? "loss" : X.turn(1, 1 + g); };
const H = (k) => (k === "reits" ? "H1 2026" : "9M 2026");
X.breadth = (k) => [["FY2023", "FY2022", "FY2023"], ["FY2024", "FY2023", "FY2024"], ["FY2025", "FY2024", "FY2025"], [H(k), "9M2025", "9M2026"]].map(([n, a, b]) => { const L = pair(k, a, b); return [n, L.filter((c) => c.ni[b] > c.ni[a]).length, L.length]; });
X.losses = (k) => [["FY2022", "FY2022"], ["FY2025", "FY2025"], [H(k), "9M2026"]].map(([n, p]) => { const L = D.companies[k].filter((c) => c.ni[p] != null); return [n, L.filter((c) => c.ni[p] < 0).length, L.length]; });
const issues = [];
X.check = (k, show, rest, tr, np, sumR) => { const PP = ["FY2022", "FY2025", "9M2025", "9M2026"]; [["rev", tr], ["ni", np]].forEach(([w, tot]) => { if (!tot) return; const o = sumR(w); PP.forEach((p, i) => {
  const s = show.reduce((a, c) => a + (c[w][p] != null && (i < 2 || (c[w]["9M2025"] != null && c[w]["9M2026"] != null)) ? c[w][p] : 0), 0) + (o[i] || 0); if (Math.abs(s - tot[p]) > Math.max(1.5, 0.002 * Math.abs(tot[p]))) issues.push(`${k} ${w} ${p}: companies ${s.toFixed(1)} against total ${(+tot[p]).toFixed(1)}`); }); }); };
function run(map, usage, shorts) {
  const rec = {}, L = make(map, rec); L.usage = usage; L.shortOf = (id) => shorts[id] || id;
  // ------------------------------------------------------------ cover and contents
  const { pres, K, text, go, table, TH, TD } = L;
  L.section("Summary");
  let s = L.cover("cover", "The Saudi stock market since 2022", "Summary");
  text(s, "MARKET AND COMPANY RESULTS REVIEW", 0.6, 1.0, 8, 0.3, { fontSize: 12, bold: true, color: K.gold, charSpacing: 1 });
  s.addText("What moved the index, what drove company profits, and what to watch in 2027", { placeholder: "body" });
  text(s, "January 2027", 0.6, 4.95, 8, 0.3, { fontSize: 13, color: K.white });
  text(s, "Company results: FY2022 to FY2025, and nine months 2026 against nine months 2025. Share prices, indices and market values: to the close of 31 December 2026.", 0.6, 5.3, 9.0, 0.6, { fontSize: 12, color: K.pale });
  s.addNotes("Built from the 22 final sector workbooks, CMA statistics and dated research. Links in blue jump between the story and the sector pages.");
  s = L.content("contents", "Contents: the story in six parts, with the sector detail behind it", "Summary", "Contents");
  const rows = [["", "Start here", [["exec", "Executive summary"], ["m1", "How the work was done"], ["m2", "How the figures were checked"]]],
    ["01", "The big picture", [["b_index", 0], ["b_years", 0], ["b_trade", 0], ["b_inv", 0], ["b_lead", 0], ["b_heat", 0]]],
    ["02", "Valuation, market value and new listings", [["b_val", 0], ["v_ratios", 0], ["v_pe", 0], ["v_cross", 0], ["v_react", 0], ["v_split", 0], ["v_rerate", 0], ["v_mcap", 0], ["v_lfl", 0], ["v_who", 0], ["b_ipo", 0], ["v_ipo", 0], ["v_nve", 0], ["v_fin", 0]]],
    ["03", "What drove company results", [["r_total", 0], ["r_bridge", 0], ["r_oil", 0], ["r_pet", 0], ["r_bank", 0], ["r_dom", 0], ["r_one", 0], ["r_breadth", 0], ["r_conc", 0], ["r_9m", 0], ["r_9mx", 0], ["r_debt", 0], ["r_match", 0]]],
    ["04", "Company by company", [["c_dist", 0], ["c_typ", 0], ["c_top", 0], ["c_bot", 0], ["c_res", 0], ["c_link", 0], ["c_time", 0], ["c_gap", 0], ["c_big", 0], ["c_pe", 0], ["c_start", 0], ["c_roe", 0], ["c_ext", 0], ["c_sec", 0]]],
    ["05", "The fourth quarter of 2026", [["after", 0], ["q_sec", 0]]],
    ["06", "Outlook for 2027", [["o_levers", 0], ["o_views", 0], ["o_sens", 0], ["o_watch", 0]]],
    ["A", "Appendix", [["a_index", "Sector index: 22 sectors"], ["a_co1", "All companies: price, profit and ratios"], ["a_val", 0], ["a_new1", "Companies listed since 2022"], ["a_calc1", "Calculation basis"], ["a_comp", 0], ["a_def", 0], ["a_src1", "Sources"]]]];
  const hs = [0.36, 0.44, 0.98, 0.8, 0.98, 0.34, 0.44, 0.44];
  let y = 1.35;
  rows.forEach(([n, h, it], i) => { L.box(s, 0.45, y, 12.4, hs[i], i % 2 ? K.zebra : K.card); if (n) text(s, n, 0.65, y, 0.7, hs[i], { fontFace: "Georgia", fontSize: 18, color: K.gold, valign: "middle" });
    text(s, h, 1.4, y, 2.7, hs[i], { fontSize: 13, bold: true, color: K.navy, valign: "middle" });
    text(s, it.flatMap(([id, t], j) => [go(id, `${t || shorts[id] || id} (${L.page(id)})`)].concat(j < it.length - 1 ? [{ text: "   ·   ", options: { color: K.muted } }] : [])), 4.1, y, 8.6, hs[i], { fontSize: 10.5, valign: "middle" }); y += hs[i] + 0.045; });
  L.source(s, "Blue text is a link. Every main slide links to the sector pages behind it, and every sector page links back. “Contents” at the foot of each slide returns here.");
  s.addNotes("Numbers in brackets are slide numbers.");
  main(L, D, X); appendix(L, D, X, TXT);
  return { L, rec };
}
// The library repeats paragraph settings before every text run and writes one chart axis element out of order; put both right.
const LPOS = { "Capital Goods": "r", Telecom: "l", "Staples Retail": "l", Pharma: "l", "Health Care": "l", Insurance: "l", Transport: "r", "Real Estate": "r", Utilities: "l", REITs: "b", "Financial Services": "l", Food: "b", Materials: "t", Durables: "l", Commercial: "r" };
async function tidy(f) {
  const JSZip = require("jszip"), z = await JSZip.loadAsync(fs.readFileSync(f)), P = /<a:pPr\b[^>]*?(?:\/>|>[\s\S]*?<\/a:pPr>)/g;
  for (const n of Object.keys(z.files)) {
    if (/^ppt\/slides\/slide\d+\.xml$/.test(n)) z.file(n, (await z.file(n).async("string")).replace(/<a:p>[\s\S]*?<\/a:p>/g, (p) => { let first = true; return p.replace(P, (m, at) => { const keep = first && at === 5; first = false; return keep ? m : ""; }); }));
    if (/^ppt\/charts\/chart\d+\.xml$/.test(n)) z.file(n, (await z.file(n).async("string")).replace(/(<c:noMultiLvlLbl val="\d"\/>)\s*(<c:tickLblSkip val="[^"]*"\/>)/g, "$2$1"));
  }
  // place each label of the return-on-equity chart where it does not touch its neighbours, and keep the value axis at the left edge
  for (const n of Object.keys(z.files)) if (/^ppt\/charts\/chart\d+\.xml$/.test(n)) { let x = await z.file(n).async("string"); if (!x.includes("<c:scatterChart>")) continue;
    x = x.replace(/<c:dLbl>[\s\S]*?<\/c:dLbl>/g, (m) => { const t = (m.match(/<a:t>([^<]*)<\/a:t>/) || [])[1], p = LPOS[(t || "").replace(/&amp;/g, "&")]; return p ? m.replace(/<c:dLblPos val="\w+"\/>/, `<c:dLblPos val="${p}"/>`) : m; });
    z.file(n, x.replace(/(<c:axPos val="l"\/>[\s\S]*?)<c:tickLblPos val="nextTo"\/>/, "$1<c:tickLblPos val=\"low\"/>")); }
  fs.writeFileSync(f, await z.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }));
}
(async () => {
  const p1 = run({}, {}, {}); issues.length = 0;
  const p2 = run(p1.L.newMap, p1.rec, p1.L.shorts);
  if (JSON.stringify(p1.L.newMap) !== JSON.stringify(p2.L.newMap)) throw new Error("slide numbers moved between passes");
  await p2.L.pres.writeFile({ fileName: OUT }); await tidy(OUT); await applyTheme(OUT, make.THEME);
  fs.writeFileSync(OUT.replace(/\.pptx$/, "_map.json"), JSON.stringify({ map: p2.L.newMap, usage: p1.rec }, null, 1));
  console.log(p2.L.n + " slides"); console.log(issues.length ? issues.join("\n") : "company tables tie to the sector totals");
})().catch((e) => { console.error(e); process.exit(1); });
