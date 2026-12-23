// Sector appendix: one template for every sector (page 1 performance, page 2 companies and drivers), then method notes and sources.
module.exports = function (L, D, X, TXT) {
  const { pres, K, content, text, card, ct, opts, TH, TD, zebra, table, source, box, go, url } = L;
  const { bn, pc, pp, sg, SN, n0 } = X;
  const SA = "Appendix: sector pages", P4 = ["FY2022", "FY2023", "FY2024", "FY2025"], PA = P4.concat(["9M2025", "9M2026"]);
  L.section(SA);
  L.divider("d5", "A", "Appendix: sector pages", "Two pages for each sector on one template: performance, then companies and drivers", SA);

  // ---------------------------------------------------------------- index
  const EX = { energy: "Aramco, Bahri, Petro Rabigh", materials: "SABIC, Ma'aden, Luberef", capitalgoods: "Riyadh Cables, Bawan, Astra", commercial: "Maharah, Almawarid, Catrion", transportation: "flynas, SAL, Budget Saudi", durables: "L'azurde, Thob Al Aseel", services: "Americana, Seera, Jabal Omar",
    media: "MBC Group, SRMG, Al Arabia", retail: "Aldrees, Jarir, eXtra", staples: "Othaim, Nahdi, BinDawood", food: "Savola, Almarai, NADEC", household: "Almajed Oud", health: "Al Habib, Mouwasat, Dallah", pharma: "Jamjoom, SPIMACO, Avalon", banks: "Al Rajhi, SNB, Riyad Bank",
    finserv: "Tadawul Group, Derayah", insurance: "Tawuniya, Bupa Arabia, Rasan", software: "Elm, solutions, MIS", telecom: "stc, Mobily, Zain KSA", utilities: "Saudi Electricity, ACWA Power", reits: "Bonyan, Riyad REIT, Al Rajhi REIT", realestate: "Dar Al Arkan, Masar, Retal" };
  let s = content("a_index", "Sector index: 22 sectors, 273 companies and funds", SA, "Sector index");
  const half = [X.order.slice(0, 11), X.order.slice(11)];
  half.forEach((ks, i) => table(s, zebra([[TH("Sector (click to open)", "left"), TH("Companies"), TH("Examples", "left"), TH("Net profit\nFY2025, SAR m")], ...ks.map((k) => [{ text: [go("s_" + k, SN[k])], options: { fontSize: 10.5, valign: "middle", margin: [0.03, 0.06, 0.03, 0.06] } }, TD(String(D.companies[k].length), { align: "center", fontSize: 11 }), TD(EX[k], { fontSize: 10 }), TD(n0(X.npTot(k, "FY2025")), { align: "center", fontSize: 11, color: X.npTot(k, "FY2025") < 0 ? K.goldD : K.ink })])]), 0.45 + i * 6.28, 1.35, 6.12, [2.38, 0.78, 1.94, 1.02], [0.42].concat(Array(11).fill(0.4))));
  text(s, [{ text: "Notes:  ", options: { bold: true, color: K.navy } }, go("a_calc1", "Calculation of the headline figures"), { text: "   ·   " }, go("a_comp", "Companies and years left out"), { text: "   ·   " }, go("a_def", "Definitions"), { text: "   ·   " }, go("a_src1", "Sources and links")], 0.45, 6.33, 12.4, 0.28, { fontSize: 11 });
  source(s, "Source: 22 sector workbooks. Sectors follow the Saudi Exchange classification at 30 September 2026, applied to every year. The insurance figure covers 26 companies: 25 insurers and Rasan.");

  // ---------------------------------------------------------------- KPI rows
  const get = (k, lab, sh) => { const t = sh ? D.sectors[k][sh].all : X.sec[k].all; const key = Object.keys(t).find((a) => a.startsWith(lab)); if (!key) throw new Error(k + ": " + lab); return t[key]; };
  const f = { m: (v) => n0(v), p: (v) => pp(v), x: (v) => X.mult(v), b: (v) => (typeof v === "number" ? String(Math.round(v)) : "–") };
  const row = (n, src, fmt) => [n, ...PA.map((p) => { const v = src[p]; return typeof v === "number" ? f[fmt](v) : v == null || v === "" ? "–" : String(v); })];
  const idxRow = (k) => { const x = D.idx[k]; return ["Sector index, change in period", ...["2022", "2023", "2024", "2025"].map((y) => (x.chg[y] == null ? "–" : pc(x.chg[y]))), "–", x.ytd == null ? "–" : pc(x.ytd)]; };
  const kpis = {
    banks: () => [row("Total operating income", get("banks", "Total operating income"), "m"), row("Net profit", get("banks", "Net profit"), "m"), row("Costs / income", get("banks", "Cost-to-income"), "p"), row("Return on ordinary equity*", get("banks", "ROE on"), "p"), row("Margin on average assets*", get("banks", "NSCI"), "p"), row("Cost of risk*, basis points", get("banks", "Cost of risk"), "b"), row("Loans / customer deposits", get("banks", "Loans /"), "p")],
    insurance: () => { const I = "Insurers_Group"; return [row("Insurance revenue", get("insurance", "Insurance revenue", I), "m"), row("Insurance service result", get("insurance", "Insurance service result", I), "m"), row("Net investment income", get("insurance", "Net investment income", I), "m"), row("Net profit", get("insurance", "Net profit", I), "m"), row("Combined ratio", get("insurance", "Combined ratio", I), "p"), row("Return on equity*", get("insurance", "Return on equity", I), "p"), row("Equity / total assets", get("insurance", "Equity / total", I), "p")]; },
    finserv: () => [row("Capital markets: revenue", get("finserv", "Revenue", "CapitalMarkets_Group"), "m"), row("Capital markets: net profit", get("finserv", "Net profit", "CapitalMarkets_Group"), "m"), row("Finance companies: income", get("finserv", "Total operating income", "FinanceCompanies_Group"), "m"), row("Finance companies: credit losses", get("finserv", "Expected credit", "FinanceCompanies_Group"), "m"), row("Finance companies: net profit", get("finserv", "Net profit", "FinanceCompanies_Group"), "m"), row("Investment holdings: net profit", get("finserv", "Net profit", "InvestmentHoldings_Group"), "m"), row("Net profit, all ten", X.finNP, "m")],
    reits: () => [row("Revenue", get("reits", "Revenue"), "m"), row("Finance costs", get("reits", "Finance costs"), "m"), row("Net profit", get("reits", "Net profit"), "m"), row("Funds from operations (FFO)", get("reits", "Funds from operations"), "m"), row("Finance costs / revenue", get("reits", "Finance costs / revenue"), "p"), row("Distributions / FFO", get("reits", "Distributions / FFO (calculated)"), "p"), row("Borrowings / total assets", get("reits", "Borrowings / total assets (book)"), "p")],
  };
  const stdRows = (k) => { const t = X.sec[k]; return [row("Revenue", t.rev, "m"), row("EBITDA margin, excl. one-offs", t.em, "p"), row("Net profit", t.ni, "m"), row("Net margin", t.nm, "p"), row("Return on equity*", t.roe, "p"), row("Free cash flow", t.fcf, "m"), row("Net debt (minus = net cash)", t.nd, "m"), row("Net debt / EBITDA*", Object.fromEntries(PA.map((p) => [p, t.nd[p] < 0 && typeof t.lev[p] === "number" ? "net cash" : t.lev[p]])), "x")]; };
  const HD = (k) => (k === "reits" ? ["FY2022", "FY2023", "FY2024", "FY2025", "H1 2025", "H1 2026"] : ["FY2022", "FY2023", "FY2024", "FY2025", "9M 2025", "9M 2026"]);
  const C6 = [K.steel, K.steel, K.steel, K.steel, K.gold, K.gold];
  const big = (v) => Math.max(...PA.map((p) => Math.abs(v[p] || 0))) >= 100000;
  const chart = (s, ttl, src, k, x, y, w, h) => { const B = big(src); ct(s, x, y, w, ttl, B ? "SAR bn" : "SAR m"); const sc = B ? 1000 : 1;
    s.addChart(pres.charts.BAR, [{ name: ttl, labels: HD(k), values: PA.map((p) => +((src[p] || 0) / sc).toFixed(B ? 1 : 0)) }], opts(x - 0.1, y + 0.24, w + 0.1, h, { dataLabelFormatCode: B ? "#,##0;−#,##0" : "#,##0;−#,##0", dataLabelFontSize: 10, chartColors: C6, altText: `Column chart: ${ttl}, ${SN[k]}, FY2022 to FY2025 and ${k === "reits" ? "first half" : "nine months"} 2025 and 2026` })); };
  const lab4 = { banks: "Total operating income", insurance: "Insurance revenue", reits: "Revenue" };

  const back = (s, k, other) => { const wide = (id) => Object.values(L.usage).filter((v) => v.includes(id)).length, all = (L.usage[k] || []).filter((id) => !/^[st]_/.test(id)); // the four most specific slides, in deck order
    const u = all.slice().sort((a, b) => wide(a) - wide(b)).slice(0, 4).sort((a, b) => L.page(a) - L.page(b)); const runs = [{ text: "Back to the story:  ", options: { bold: true, color: K.navy } }];
    u.forEach((id, i, A) => { runs.push(go(id, L.shortOf(id))); if (i < A.length - 1) runs.push({ text: "   ·   ", options: { color: K.muted } }); });
    text(s, runs, 0.45, 6.36, 9.6, 0.26, { fontSize: 10.5, valign: "middle", objectName: "links back to the story" });
    const r = [go("a_index", "All sectors")]; if (other) r.push({ text: "   ·   ", options: { color: K.muted } }, go(other[0], other[1], { bold: true })); text(s, r, 10.05, 6.36, 2.8, 0.26, { fontSize: 10.5, align: "right", valign: "middle", objectName: "sector navigation" }); };

  X.order.forEach((k) => {
    const t = TXT[k], one = k === "household";
    // ------------------------------------------------------------ page 1: performance
    s = content("s_" + k, t.a, SA, SN[k]);
    const np = k === "finserv" ? X.finNP : k === "insurance" ? D.sectors.insurance.Insurers_Group.ni : X.sec[k].ni;
    if (k === "finserv") { const cm = get("finserv", "Revenue", "CapitalMarkets_Group"), fc = get("finserv", "Total operating income", "FinanceCompanies_Group"); ct(s, 0.45, 1.3, 5.6, "Income of capital markets and finance companies", "SAR m");
      s.addChart(pres.charts.BAR, [["Capital markets revenue", cm, K.steel], ["Finance companies' income", fc, K.gold]].map(([n, v]) => ({ name: n, labels: HD(k), values: PA.map((p) => Math.round(v[p])) })), opts(0.35, 1.54, 5.7, 2.2, { dataLabelFormatCode: "#,##0", dataLabelFontSize: 8.5, showLegend: true, legendPos: "b", chartColors: [K.steel, K.gold], altText: "Columns: income of capital markets and finance companies" })); }
    else chart(s, lab4[k] || "Revenue", k === "insurance" ? D.sectors.insurance.Insurers_Group.rev : X.sec[k].rev, k, 0.45, 1.3, 5.6, 2.2);
    chart(s, "Net profit", np, k, 0.45, 3.82, 5.6, 2.2);
    const rows = (kpis[k] ? kpis[k]() : stdRows(k)).concat([idxRow(k)]);
    table(s, zebra([[TH("SAR m unless stated", "left"), ...HD(k).map((h, i) => TH(h, "center", i > 3 ? { fill: { color: K.goldD } } : {}))], ...rows.map((r) => r.map((c, j) => TD(c, { align: j ? "center" : "left", bold: j === 0 || /^Net profit/.test(r[0]), color: j && /^−/.test(c) ? K.goldD : K.ink, fontSize: 10 })))]), 6.3, 1.35, 6.55, [2.35, 0.7, 0.7, 0.7, 0.7, 0.7, 0.7], [0.27].concat(Array(rows.length).fill(0.262)));
    const ty = 1.35 + 0.27 + rows.length * 0.262 + 0.12;
    card(s, 6.3, ty, 6.55, 6.28 - ty, "What happened", t.pts, { fs: L.fit([t.pts], 6.55, 6.28 - ty, 0, 12).fs, ps: 4 });
    back(s, k, one ? null : ["t_" + k, "Companies and drivers ›"]);
    source(s, `Source: ${SN[k]} sector workbook; Argaam and Al Rajhi Capital for the index (9M 2026 = change since end-2025). ${t.basis}${rows.some((r) => /\*/.test(r[0])) ? (k === "reits" ? "" : " *Nine months scaled to a year.") : ""}`);
    s.addNotes(`Blue columns are full years; gold columns are ${k === "reits" ? "half-years" : "nine-month periods"}. ${t.basis}`);
    if (one) return;
    // ------------------------------------------------------------ page 2: companies and drivers
    s = content("t_" + k, t.b, SA, SN[k] + ": companies");
    const all = D.companies[k].filter((c) => !(k === "insurance" && c.t === "8313")), show = all.slice(0, 10), rest = all.slice(10);
    const m9 = (c, w) => c[w]["9M2025"] != null && c[w]["9M2026"] != null;
    const nil = (c, w) => (w === "rev" && c.t === "2030" ? 0 : null); // SARCO reported no revenue before its July 2026 acquisition
    const cells = (c, w) => [c[w].FY2022 ?? nil(c, w), c[w].FY2025 ?? nil(c, w), c[w]["9M2025"], c[w]["9M2026"]];
    const num = (v, o = {}) => TD(v == null ? "–" : n0(v), Object.assign({ align: "center", color: v < 0 ? K.goldD : K.ink }, o));
    const sumR = (w) => ["FY2022", "FY2025"].map((p) => { const a = rest.map((c) => c[w][p]).filter((v) => v != null); return a.length ? a.reduce((x, y) => x + y, 0) : null; }).concat(["9M2025", "9M2026"].map((p) => { const a = rest.filter((c) => m9(c, w)).map((c) => c[w][p]); return a.length ? a.reduce((x, y) => x + y, 0) : null; }));
    const body = show.map((c) => [TD(X.short(c), { bold: true }), ...cells(c, "rev").map((v) => num(v)), ...cells(c, "ni").map((v) => num(v))]);
    if (rest.length) body.push([TD(`Other ${rest.length} companies`.replace("companies", k === "reits" ? "funds" : "companies"), { italic: true }), ...sumR("rev").map((v) => num(v)), ...sumR("ni").map((v) => num(v))]);
    const tr = k === "finserv" ? null : k === "insurance" ? D.sectors.insurance.Insurers_Group.rev : X.sec[k].rev, PP = ["FY2022", "FY2025", "9M2025", "9M2026"];
    X.check(k, show, rest, tr, np, sumR);
    const TF = { fill: { color: K.total }, bold: true };
    body.push([TD(k === "insurance" ? "25 insurers" : "Sector total", TF), ...PP.map((p) => (tr ? num(tr[p], TF) : TD("–", Object.assign({ align: "center" }, TF)))), ...PP.map((p) => num(np[p], TF))]);
    const h9 = HD(k);
    const rl = k === "banks" ? "Total operating income, SAR m" : k === "finserv" ? "Income†, SAR m" : k === "insurance" ? "Insurance revenue, SAR m" : "Revenue, SAR m";
    const few = all.length <= 5, rh = few ? 0.3 : Math.min(0.4, 4.0 / (body.length + 2));
    table(s, [[{ text: k === "reits" ? "Fund" : "Company", options: Object.assign({}, TH("", "left").options, { rowspan: 2 }) }, { text: rl, options: Object.assign({}, TH("").options, { colspan: 4 }) }, { text: "Net profit, SAR m", options: Object.assign({}, TH("").options, { colspan: 4 }) }], [...[...["FY2022", "FY2025"], h9[4], h9[5]], ...["FY2022", "FY2025"], h9[4], h9[5]].map((h, i) => TH(h, "center", i % 4 > 1 ? { fill: { color: K.goldD } } : {}))].concat(zebra([[], ...body]).slice(1)), 0.45, 1.35, 7.5, [2.06, 0.68, 0.68, 0.68, 0.68, 0.68, 0.68, 0.68, 0.68], rh);
    const by = 1.35 + rh * (body.length + 2) + 0.16;
    // breadth strip
    const br = X.breadth(k), hb = few ? 0.62 : Math.min(1.0, 6.28 - by);
    if (hb < 0.55) throw new Error("no room for the breadth strip: " + k); { box(s, 0.45, by, 7.5, hb, K.zebra); text(s, [{ text: (k === "reits" ? "Funds" : "Companies") + " with higher profit" + (k === "insurance" ? " (with Rasan)" : "") + ":  ", options: { bold: true, color: K.navy } }, { text: br.map(([p, a, n]) => `${p} ${a} of ${n}`).join("   ·   "), options: { breakLine: true } }, { text: "In loss:  ", options: { bold: true, color: K.navy } }, { text: X.losses(k).map(([p, a, n]) => `${p} ${a} of ${n}`).join("   ·   ") }], 0.63, by + 0.04, 7.15, hb - 0.08, { fontSize: 10.5, valign: "middle", paraSpaceAfter: 4 }); }
    if (few) { const cy = by + hb + 0.12, d = (c, a, b) => (c.ni[a] == null || c.ni[b] == null ? 0 : Math.round(c.ni[b] - c.ni[a])); ct(s, 0.45, cy, 7.5, "Change in net profit by company", "SAR m; no bar = not comparable");
      s.addChart(pres.charts.BAR, [["FY2022 to FY2025", "FY2022", "FY2025", K.steel], ["9M 2025 to 9M 2026", "9M2025", "9M2026", K.gold]].map(([n, a, b]) => ({ name: n, labels: show.map(X.short), values: show.map((c) => d(c, a, b)) })), opts(0.35, cy + 0.24, 7.6, 6.3 - cy - 0.24, { dataLabelFormatCode: "+#,##0;−#,##0;", showLegend: true, legendPos: "r", chartColors: [K.steel, K.gold], altText: `Columns: change in net profit of each ${SN[k]} company` })); }
    const cards = L.fit([t.drv, t.ytd, t.open], 4.7, 4.93, 0.1), H = cards.h;
    [["What drove results, FY2022 to FY2025", t.drv, K.card], [k === "reits" ? "H1 2026 against H1 2025" : "9M 2026 against 9M 2025", t.ytd, K.negF], ["What to watch", t.open, K.card]].forEach(([h, b, f], i) => card(s, 8.15, 1.35 + H.slice(0, i).reduce((x, y) => x + y + 0.1, 0), 4.7, H[i], h, b, { fs: cards.fs, ps: 3, fill: f }));
    back(s, k, ["s_" + k, "‹ Sector performance"]);
    const ras = k === "insurance" ? (() => { const r = D.companies.insurance.find((c) => c.t === "8313"); return ` Rasan, the platform, is not in the total: revenue SAR ${n0(r.rev.FY2025)}m and profit SAR ${n0(r.ni.FY2025)}m in FY2025.`; })() : "";
    source(s, `Source: ${SN[k]} sector workbook. Largest companies by FY2025 income${rest.length ? "; the rest are added up" : ""}. “–” = not comparable or not reported.${k === "finserv" ? " †Revenue for the exchange, Derayah and holdings; operating income for finance companies." : ""}${ras} Nine-month “other” figures cover companies with both periods.`.replace("Nine-month “other” figures cover companies with both periods.", rest.length ? (k === "reits" ? "" : "Nine-month “other” figures cover companies with both periods.") : ""));
    s.addNotes("Sector totals come from the workbook's sector sheet. A company marked with a dash is left out of the total for that period.");
  });

  // ---------------------------------------------------------------- notes
  const SN2 = "Appendix: basis and sources";
  L.section(SN2);
  const NP = D.np, c25 = D.contrib["FY2022>FY2025"], c9 = D.contrib["9M2025>9M2026"], q = Object.fromEntries(D.q.map((r) => [r.q, r]));
  const three = c9.up.slice(0, 3).reduce((a, r) => a + r.d, 0);
  const ar = c25.down[0].d, sb = c25.down[1].d;
  const v = D.value_year;
  const CALC = [
    ["TASI −7.5% since end-2021", "10,440.64 ÷ 11,282 − 1", "CMA Table 11; Argaam", "b_index"],
    ["Trading down 53% from its peak quarter", `Average day SAR ${n0(q["2026Q3"].adtv)}m in Q3 2026 ÷ SAR ${n0(q["2024Q1"].adtv)}m in Q1 2024 − 1`, "CMA Table 11", "b_trade"],
    ["Foreign investors 41% of trades", "Average of purchases and sales by foreign investors ÷ total value traded, January to September 2026", "CMA Table 27", "b_inv"],
    ["Market value −9%, earnings +30%, P/E −30%", `SAR 9.125tn ÷ 10.009tn; earnings = market value ÷ P/E: SAR ${n0(9.125 / 14.47 * 1e6 / 1000)}bn ÷ SAR ${n0(10.009 / 20.56 * 1e6 / 1000)}bn; 14.47x ÷ 20.56x`, "CMA Table 11", "b_val"],
    ["Seven of 21 sector indices above end-2021", "End-2025 level × (1 + change in 9M 2026) ÷ end-2021 level", "Argaam; Al Rajhi Capital", "b_lead"],
    ["Total profit −35%, FY2022 to FY2025", `SAR ${bn(NP.all.FY2025.v)}bn (${NP.all.FY2025.n} companies) ÷ SAR ${bn(NP.all.FY2022.v)}bn (${NP.all.FY2022.n} companies) − 1; same companies: ${pc(c25.total / X.base(c25))}`, "Sector workbooks", "r_total"],
    ["Aramco and SABIC explain more than the whole fall", `(${bn(ar)} − ${bn(-sb)}) ÷ ${bn(c25.total)} = ${pp((ar + sb) / c25.total)}, SAR bn, ${c25.n} companies`, "Sector workbooks", "r_bridge"],
    ["All other companies +16%", `SAR ${bn(NP.exAramcoSabic.FY2025.v)}bn ÷ SAR ${bn(NP.exAramcoSabic.FY2022.v)}bn − 1 (${NP.exAramcoSabic.FY2025.n} and ${NP.exAramcoSabic.FY2022.n} companies)`, "Sector workbooks", "r_total"]];
  const CALC2 = [
    ["Bank profit +48%", `SAR ${bn(NP.banks.FY2025.v)}bn ÷ SAR ${bn(NP.banks.FY2022.v)}bn − 1, ten banks`, "Banks workbook", "r_bank"],
    ["52% to 65% of companies earned more", ["FY2022>FY2023", "FY2023>FY2024", "FY2024>FY2025", "9M2025>9M2026"].map((k) => `${D.contrib[k].rising} of ${D.contrib[k].n}`).join("; "), "Sector workbooks", "r_breadth"],
    ["Ten companies earn 86% of profits", `Ten largest profits ÷ sum of all profits before deducting losses (SAR ${bn(D.conc.FY2025.pos)}bn), FY2025`, "Sector workbooks", "r_conc"],
    ["9M 2026 profit +30%", `SAR ${bn(NP.all["9M2026"].v)}bn ÷ SAR ${bn(NP.all["9M2025"].v)}bn − 1, ${c9.n} companies with both periods`, "Sector workbooks", "r_9m"],
    ["Three energy companies gave 97% of the rise", `Aramco, Petro Rabigh and Bahri: SAR ${bn(three)}bn ÷ SAR ${bn(c9.total)}bn`, "Energy workbook", "r_9m"],
    ["Without energy and SABIC −0.8%", `SAR ${bn(NP.exEnergySabic["9M2026"].v)}bn ÷ SAR ${bn(NP.exEnergySabic["9M2025"].v)}bn − 1, ${NP.exEnergySabic["9M2026"].n} companies`, "Sector workbooks", "r_9mx"],
    ["Net debt up 62% to end-2025", `SAR ${bn(X.nf("nd", "FY2025"))}bn ÷ SAR ${bn(X.nf("nd", "FY2022"))}bn − 1, 17 sectors without energy and financials`, "Sector workbooks", "r_debt"],
    ["18 of 21 sectors: price and profit moved together", "Sign of the matched profit change FY2022 to FY2025 against the sign of the index change end-2022 to end-2025", "Workbooks; Argaam", "r_match"],
    ["TASI −5.3% since 30 September", "9,889.85 on 22 December 2026 ÷ 10,440.64 − 1", "Arab News; CMA", "after"]];
  [["a_calc1", "How the headline figures were calculated (1 of 2): market and full-year results", CALC], ["a_calc2", "How the headline figures were calculated (2 of 2): breadth, 9M 2026 and debt", CALC2]].forEach(([id, ttl, rows]) => {
    s = content(id, ttl, SN2, id === "a_calc1" ? "Calculation basis" : "Calculation basis (2)");
    table(s, zebra([[TH("Headline", "left"), TH("How it is calculated", "left"), TH("Source", "left"), TH("Slide")], ...rows.map((r) => [TD(r[0], { bold: true, fontSize: 11.5 }), TD(r[1], { fontSize: 11 }), TD(r[2], { fontSize: 11 }), { text: [go(r[3], String(L.page(r[3])))], options: { fontSize: 11.5, align: "center", valign: "middle" } }])]), 0.45, 1.35, 12.4, [3.7, 5.9, 2.0, 0.8], [0.32].concat(Array(rows.length).fill(0.5)));
    text(s, [go(id === "a_calc1" ? "a_calc2" : "a_calc1", id === "a_calc1" ? "Next: breadth, 9M 2026 and debt ›" : "‹ Market and full-year results")], 0.45, 6.33, 12.4, 0.28, { fontSize: 11 });
    source(s, "Net profit = net profit attributable to shareholders, REITs excluded. SAR bn are rounded; percentages use unrounded figures.");
  });

  s = content("a_comp", "Companies and years left out of the comparisons, and why", SN2, "Companies and years left out");
  const CP = [["Food", "SADAFCO", "FY2022, FY2023", "Changed its year-end, so the years do not match"], ["Food", "Entaj", "FY2022", "No comparable accounts"], ["Discretionary Retail", "Cenomi Retail", "FY2022", "Nine-month financial year"], ["Discretionary Retail", "Abo Moati", "Both 9M periods", "Year ends in March"], ["Real Estate", "Cenomi Centers, Makkah Construction", "FY2022", "Changed year-end"], ["Consumer Services", "NCLE", "FY2024 and both 9M", "Changed year-end; July year"], ["Consumer Services", "Ataa Educational", "Both 9M periods", "July year-end"], ["Capital Goods", "Consolidated Gruenenfelder Saady", "FY2022 and both 9M", "March year-end; no FY2022 accounts"],
    ["Materials", "East Pipes, Al Yamamah Steel", "Both 9M periods", "Years end in March and September"], ["Materials", "Nama Chemicals", "FY2025 and 9M 2026", "Not yet published"], ["Media", "Tihama", "Both 9M periods", "Year ends in March"], ["Telecom", "GO Telecom", "Both 9M periods", "Year ends in March"], ["Insurance", "UCA", "Both 9M periods", "No 9M 2026 results"], ["REITs", "All 19 funds", "9M", "Half-year accounts only, so H1 2026 is compared with H1 2025"]];
  table(s, zebra([[TH("Sector", "left"), TH("Company", "left"), TH("Period left out", "left"), TH("Reason", "left")], ...CP.map((r) => r.map((c, j) => TD(c, { fontSize: 10.5, bold: j === 1 })))]), 0.45, 1.35, 12.4, [2.2, 3.4, 3.1, 3.7], [0.3].concat(Array(CP.length).fill(0.302)));
  source(s, "Source: Coverage sheets of the sector workbooks. A company left out of one period still appears in the others. Growth rates and counts of companies use only companies with both periods.");

  s = content("a_def", "Definitions used on every page", SN2, "Definitions");
  const DF = [["Net profit", "Profit attributable to shareholders, after zakat, tax and minority interests"], ["EBITDA", "We calculate it for every company: operating profit plus depreciation and amortisation"], ["Excluding one-offs", "Without the gains and losses listed in the workbook's one-off register, such as disposals and impairments"], ["Free cash flow", "Operating cash flow less capital spending, before lease payments"], ["Net debt", "Borrowings and lease liabilities less cash and short-term deposits; minus means net cash"], ["Return on equity", "Attributable profit over average equity; nine months are scaled to a year"], ["Combined ratio", "Insurers' claims and costs over insurance revenue; above 100% means a loss on insurance"], ["Cost of risk", "Credit losses on loans over average loans, in basis points (100 = 1%)"], ["Funds from operations", "REIT profit before depreciation and property revaluation"], ["P/E and P/B", "Market value over the last four quarters' earnings, and over equity"], ["FY, 9M, H1", "Financial year; January to September; January to June"], ["TASI", "Tadawul All Share Index: main market, weighted by free float, price only"]];
  table(s, zebra([[TH("Term", "left"), TH("Meaning in this deck", "left")], ...DF.map((r) => [TD(r[0], { bold: true, fontSize: 11.5 }), TD(r[1], { fontSize: 11.5 })])]), 0.45, 1.35, 12.4, [2.8, 9.6], [0.3].concat(Array(DF.length).fill(0.385)));
  source(s, "Full definitions, including bank and insurance measures, are in the Definitions sheet of each workbook.");

  const A = "https://www.argaam.com/en/article/articledetail/id/", R = "https://alrajhi-capital.sa/-/media/Feature/AlRajhiCapital/ResearchListing/Daily-Reports/2026/";
  const DR = (id, t = "folders") => (t === "folders" ? "https://drive.google.com/drive/folders/" + id : "https://drive.google.com/file/d/" + id);
  const SRC1 = [["Company results", [["Sector Analysis folder: 22 final sector workbooks", DR("1lHZCI6boTtN5TxeF48Y-bTfADbPkCOv5"), "Built from filings on the Saudi Exchange, to 30 September 2026"]]],
    ["Official market data", [["CMA quarterly statistical bulletin, Q3 2026, and two CMA datasets (equities, offerings)", DR("1s1V9EWcHp4Xas4445cZwHbOLZ_fvtYUc"), "Tables 1, 2, 11, 13, 25 and 27; in the Market Wide folder"], ["Saudi Central Bank, repo rate decision", "https://www.sama.gov.sa/en-US/MediaCenter/News/Pages/news-1180.aspx", "9 December 2026"], ["Saudi Central Bank, inflation report", DR("1s1V9EWcHp4Xas4445cZwHbOLZ_fvtYUc"), "Third quarter 2026; background only"]]],
    ["Index history", [["Argaam, TASI in 2022", A + "1612302", "31 December 2022"], ["Argaam, TASI in 2023", A + "1695044", "31 December 2023"], ["Argaam, TASI in 2024", A + "1779543", "31 December 2024"], ["Argaam, TASI in 2025", A + "1869729", "1 January 2026"], ["Argaam, TASI in Q3 2026", A + "1940536", "1 October 2026"], ["Al Rajhi Capital, daily report", R + "OCT/DMR-English---01-Oct-2026.pdf", "1 October 2026; sector indices at 30 September"], ["Alkhair Capital, 9M 2026 market report", DR("1s1V9EWcHp4Xas4445cZwHbOLZ_fvtYUc"), "5 October 2026; month-end closes"]]]];
  const SRC2 = [["Since 30 September", [["Al Rajhi Capital, daily report", R + "nov/DMR-English---1-Nov-2026.pdf", "1 November 2026"], ["Arab News, market close", "https://www.arabnews.com/business/closing-bell-tasi-edges-down-to-near-9890-as-trading-activity-exceeds-574m-3017406", "22 December 2026"], ["Arab News, market close", "https://www.arabnews.com/finance/closing-bell-saudi-arabias-tasi-climbs-to-highest-level-in-8-sessions-3014758", "1 December 2026"], ["Arab News, market close", "https://www.arabnews.com/finance/closing-bell-saudi-main-index-slips-to-close-at-9937-3013739", "23 November 2026"], ["Argaam, market value and foreign ownership", A + "1958246", "November 2026"], ["Jadwa Investment, chartbook", DR("1s1V9EWcHp4Xas4445cZwHbOLZ_fvtYUc"), "5 November 2026; listed in the source guide"]]],
    ["Views on 2027", [["Ministry of Finance, budget statement FY2027", "https://www.mof.gov.sa/documents/d/group-328541/bud-2027-eng-final?download=true", "24 November 2026; official projection"], ["IMF, World Economic Outlook, as reported", "https://vision2030.ai/analysis/saudi-imf-october-2026-contraction-2027-rebound/", "October 2026; forecast, read through a secondary report"], ["S&P Global Ratings, through Argaam", A + "1960185", "10 December 2026; forecast"], ["SNB Capital, fund manager survey Q4 2026, through Argaam and Zawya", DR("1s1V9EWcHp4Xas4445cZwHbOLZ_fvtYUc"), "15 December 2026; survey, links in the source guide"], ["Northern Trust and Nomura Asset Management views, Arab News", DR("1s1V9EWcHp4Xas4445cZwHbOLZ_fvtYUc"), "21 December 2026; opinions, links in the source guide"], ["Redwheel, Gulf equities", DR("1s1V9EWcHp4Xas4445cZwHbOLZ_fvtYUc"), "11 December 2026, data to 30 November; opinion"]]],
    ["Market rules", [["Opening to all foreign investors (Latham & Watkins)", "https://www.lw.com/en/insights/saudi-cma-broadens-main-market-access-for-foreign-investors", "In force 1 February 2026; ownership limits unchanged"]]],
    ["Not used", [["Saudi Exchange reports, AlJazira Capital, Riyad Capital, DBS", null, "Named in the source guide, but the websites refused automated access"]]]];
  [["a_src1", "Sources (1 of 2): company results, official data and index history", SRC1], ["a_src2", "Sources (2 of 2): later market data, 2027 views and market rules", SRC2]].forEach(([id, ttl, g]) => {
    s = content(id, ttl, SN2, "Sources"); const rows = [[TH("Used for", "left"), TH("Source (click to open)", "left"), TH("Date and note", "left")]];
    g.forEach(([h, it]) => it.forEach((r, i) => rows.push([TD(i ? "" : h, { bold: true, fontSize: 11 }), { text: r[1] ? [url(r[1], r[0])] : [{ text: r[0] }], options: { fontSize: 11, valign: "middle", margin: [0.03, 0.06, 0.03, 0.06] } }, TD(r[2], { fontSize: 11 })])));
    table(s, zebra(rows), 0.45, 1.35, 12.4, [2.0, 5.9, 4.5], [0.3].concat(Array(rows.length - 1).fill(Math.min(0.4, 4.55 / (rows.length - 1)))));
    text(s, [go(id === "a_src1" ? "a_src2" : "a_src1", id === "a_src1" ? "Next: later market data and 2027 views ›" : "‹ Company results and official data")], 0.45, 6.33, 12.4, 0.28, { fontSize: 11 });
    source(s, "Drive links open the project folders and need access to them. Argaam and Al Rajhi Capital figures stand in for the Saudi Exchange's own index files, which could not be opened automatically.");
  });
};
