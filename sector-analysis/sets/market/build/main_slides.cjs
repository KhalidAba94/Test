// Main deck: method, summary, big picture, company results, fourth quarter of 2026, 2027 outlook.
// Dates: market figures to the close of 31 December 2026 (Argaam), CMA series to the third quarter of 2026, company results to 30 September 2026.
module.exports = function (L, D, X) {
  const { pres, K, content, text, card, kpi, bar, ct, opts, TH, TD, zebra, table, links, source, box, num, go, url } = L;
  const { bn, pc, pp, sg, nm, SN } = X;
  const NP = D.np, P4 = ["FY2022", "FY2023", "FY2024", "FY2025"], P9 = ["9M2025", "9M2026"], PL = ["FY2022", "FY2023", "FY2024", "FY2025", "9M 2025", "9M 2026"], PA = P4.concat(P9);
  const q = Object.fromEntries(D.q.map((r) => [r.q, r]));
  const ch = (a, b) => b / a - 1, YE = D.ye, CL = YE.tasi, CLT = "9,782";
  const SRC_WB = "22 sector workbooks (company filings on the Saudi Exchange)";
  const c25 = D.contrib["FY2022>FY2025"], c9 = D.contrib["9M2025>9M2026"];

  // ------------------------------------------------------------------ method
  let s = content("m1", "How the work was done: every company's filings, 22 sector workbooks, then one market view", "Summary", "How the work was done");
  const steps = [
    ["1", "Gather", ["Annual and interim financial statements that companies filed on the Saudi Exchange, FY2022 to 30 September 2026", "Official market data: Capital Market Authority (CMA) quarterly bulletin and its two datasets, Saudi Central Bank, Ministry of Finance", "Research and market reports: Al Rajhi Capital, Alkhair Capital, Jadwa Investment, SNB Capital, Redwheel, Argaam"]],
    ["2", "Analyse by sector", ["One Excel workbook for each of the 22 Saudi Exchange sectors", "Same measures and definitions for every company: revenue, EBITDA, profit, cash flow, debt", "One-off items listed one by one, so underlying results can be read apart from them"]],
    ["3", "Compare fairly", ["Full years FY2022 to FY2025; then nine months (9M) 2026 against 9M 2025", "Growth uses the same companies in both periods", "Short or shifted financial years are left out and listed in the appendix"]],
    ["4", "Tell the market story", ["Index and trading from official data; market values from share prices and share counts", "Company results from the workbooks, added across sectors", "Each company's share price set against its own results, from end-2022", "Prices and index levels run to 31 December 2026, set against results to September, the latest published", "The fourth quarter and 2027 views have their own slides"]]];
  steps.forEach(([n, h, b], i) => { const x = 0.45 + i * 3.14; box(s, x, 1.4, 2.98, 3.62); num(s, x + 0.18, 1.55, n); text(s, h, x + 0.68, 1.55, 2.2, 0.38, { fontSize: 14, bold: true, color: K.navy, valign: "middle" });
    text(s, L.bul(b), x + 0.18, 2.1, 2.64, 2.85, { fontSize: 11.5, paraSpaceAfter: 5 }); });
  [["273", "listed companies and funds", "254 companies and 19 REITs, in 22 sectors"], ["48,604", "figures in the workbooks", "45,616 from filings, 2,988 calculated"], ["2,566", "one-off items recorded", "each with its amount, page and reason"], ["4¾ years", "covered", "FY2022 to FY2025, 9M 2025 and 9M 2026"]]
    .forEach(([b, l, u], i) => kpi(s, 0.45 + i * 3.14, 5.17, 2.98, 1.12, b, l, u, K.steel));
  source(s, "Source: the 22 final sector workbooks in the Sector Analysis folder and the Market Wide source guide. REIT = real estate investment trust. EBITDA = profit before interest, tax, depreciation and amortisation.");
  s.addNotes("The workbooks used are the latest final version of each sector. The Outdated folder was not used. REITs publish half-year accounts, so their 2026 comparison is H1 2026 against H1 2025.");

  s = content("m2", "How the figures were checked, and what the checks do not cover", "Summary", "How the figures were checked");
  card(s, 0.45, 1.35, 6.05, 2.72, "What was checked", [
    "Analysts compared the core figures of every company and period with the audited or reviewed statements, page by page",
    "Every disclosed figure was then searched for automatically on the filing page it cites, and calculated figures were recomputed",
    "Sector totals are live formulas, tested against a separate calculation",
    "For this deck, totals were recalculated from the workbooks and compared with the CMA's own market profit (right). Market values, built company by company, are within 0.2% of the published total at every date"], { fs: 11.5 });
  card(s, 0.45, 4.17, 6.05, 2.12, "What to keep in mind", [
    "Not every figure was re-checked by a second person. The depth of checking differs by sector and is stated in each workbook",
    "Totals add up listed companies as reported. A listed subsidiary also counts inside its listed parent, as SABIC does inside Aramco",
    "TASI is a price index: it leaves out dividends"], { fs: 11.5 });
  ct(s, 6.75, 1.35, 6.1, "Total net profit: our workbooks against the CMA", "SAR bn");
  const rec = P4.map((p) => { const y = p.slice(2), a = NP.all[p].v / 1000, b = D.cma13[y] / 1000; return [TD(p, { bold: true }), TD(bn(a * 1000), { align: "center" }), TD(bn(b * 1000), { align: "center" }), TD(sg((a / b - 1) * 100, 1) + "%", { align: "center" }), TD(String(NP.all[p].n), { align: "center" })]; });
  table(s, zebra([[TH("Year", "left"), TH("Workbooks"), TH("CMA Table 13"), TH("Difference"), TH("Companies")], ...rec]), 6.75, 1.67, 6.1, [1.3, 1.2, 1.3, 1.2, 1.1], 0.3);
  text(s, "The two sources agree within 1% every year. The rest comes from different company lists and from years that are not comparable.", 6.75, 3.28, 6.1, 0.42, { fontSize: 11, color: K.muted });
  ct(s, 6.75, 3.78, 6.1, "How sources are kept apart in this deck");
  table(s, zebra([[TH("Kind", "left"), TH("Used for", "left"), TH("Where", "left")],
    [TD("Official market data", { bold: true }), TD("CMA: trading, value, investors, to Q3 2026"), TD("Sections 1 and 2")],
    [TD("Year-end prices and index", { bold: true }), TD("Argaam, close of 31 December 2026"), TD("Sections 1, 2, 4 and 5")],
    [TD("Reported company results", { bold: true }), TD("Company filings, to 30 September 2026"), TD("Sections 3, 4, appendix")],
    [TD("Fourth quarter on its own", { bold: true }), TD("October to December 2026"), TD("Section 5")],
    [TD("Projections, surveys, opinions", { bold: true }), TD("2027 only, each dated and labelled"), TD("Section 6")]]), 6.75, 4.08, 6.1, [1.9, 2.75, 1.45], 0.31);
  text(s, [L.go("a_comp", "Companies left out"), { text: "   ·   " }, L.go("a_calc1", "Headline calculations"), { text: "   ·   " }, L.go("a_val", "Market value and ratios"), { text: "   ·   " }, L.go("a_src1", "Sources")], 6.75, 6.02, 6.1, 0.27, { fontSize: 10.5 });
  source(s, "Source: workbooks (how-to-read sheets); CMA quarterly statistical bulletin, Table 13 (net income of main-market companies). Both exclude REITs.");
  s.addNotes("CMA totals are the sum published for each year in Table 13. Workbook totals are attributable profit of all companies with a comparable full year, excluding REITs.");

  // ------------------------------------------------------------------ executive summary
  s = content("exec", "Executive summary: the market fell while two companies erased profit growth everywhere else", "Summary", "Executive summary");
  box(s, 0.45, 1.33, 3.35, 5.25);
  text(s, "The exercise", 0.65, 1.45, 2.95, 0.34, { fontSize: 14, bold: true, color: K.navy, valign: "middle" });
  text(s, [["Question. ", "What moved the Saudi stock market since 2022, and did company profits follow?"], ["Coverage. ", "273 companies and funds in 22 sectors, from Aramco, SABIC and Al Rajhi Bank to Almarai, Jarir and flynas."],
    ["Period. ", "FY2022 to FY2025, then 9M 2026 against 9M 2025."], ["Basis. ", "Company filings, official market data and dated research. Core figures were traced to filings; not every figure had a second check."],
    ["Dates. ", "Prices and index to the close of 31 December 2026; results to 30 September 2026. Views on 2027 are kept apart."]].flatMap(([a, b], i, A) => [{ text: a, options: { bold: true, color: K.navy } }, { text: b, options: { breakLine: i < A.length - 1 } }]), 0.65, 1.88, 2.95, 3.6, { fontSize: 12, paraSpaceAfter: 8 });
  text(s, [{ text: "Go to a sector:  ", options: { bold: true, color: K.navy } }, ...["energy", "materials", "banks", "insurance", "media", "utilities"].flatMap((k) => [go("s_" + k, SN[k]), { text: " · ", options: { color: K.muted } }]), go("a_index", "all 22")], 0.65, 5.62, 2.95, 0.85, { fontSize: 11, valign: "bottom" });
  const m45 = Math.abs(c25.down[0].d + c25.down[1].d);
  const three = c9.up.slice(0, 3).reduce((a, r) => a + r.d, 0) / c9.total;
  const VR = D.val.react.short, VA = D.val.mk.exAS, VB = D.val.bridge[5]; if (Math.abs(VB.new / -(VB.aramco + VB.other) - 0.27) > 0.02) throw new Error("summary: share covered by new listings");
  const CO = D.co; if (Math.round(CO.dist.med * 100) !== -26) throw new Error("summary: typical share");
  const F6 = [
    ["The index is below where it ended 2021", `TASI closed 2026 at ${CLT}, ${pp(-ch(11282, CL))} below end-2021 and ${pp(-ch(13820, CL), 0)} below its May 2022 peak. It lost 12.8% in 2025 and ${pp(-ch(10490.69, CL))} in 2026.`, "b_index"],
    ["The market is cheaper, quieter and more foreign", `The official price-earnings ratio fell from 20.6x at end-2021 to 14.5x in September 2026. Daily trading in the last quarter was ${pp(-ch(q["2024Q1"].adtv, YE.adtv_q4), 0)} below its early-2024 peak. Foreign investors make ${pp(D.inv["2026"].share["Foreign investors"], 0)} of trades, up from 8% in 2021.`, "b_val"],
    ["Prices followed the multiple, not reported earnings", `TASI and its P/E moved the same way in ${VR.same_pe} of ${VR.n} quarters. Without Aramco and SABIC, P/E fell from ${VA.pe[2].toFixed(0)}x at end-2023 to ${VA.pe[5].toFixed(0)}x now, while return on equity rose from ${pp(VA.roe[2])} to ${pp(VA.roe[5])}.`, "v_react"],
    ["Existing companies lost value; new listings covered about a quarter of it", `Since end-2021 existing companies lost SAR ${bn(-(VB.aramco + VB.other) * 1000, 0)}bn and ${D.val.cap.nnew} newcomers added SAR ${bn(VB.new * 1000, 0)}bn. Only ${D.val.ipo.all.up} of ${D.val.ipo.all.n} new offers trade above their offer price.`, "v_lfl"],
    ["Profit fell 35% from FY2022 to FY2025, and two companies explain all of it", `Aramco and SABIC earned SAR ${bn(m45, 0)}bn less. All other companies together earned ${pp(ch(NP.exAramcoSabic.FY2022.v, NP.exAramcoSabic.FY2025.v), 0)} more.`, "r_bridge"],
    ["Growth elsewhere was real, but led by banks", `Bank profit rose ${pp(ch(NP.banks.FY2022.v, NP.banks.FY2025.v), 0)} to SAR ${bn(NP.banks.FY2025.v)}bn. Between 52% and 65% of companies raised profit in each period, and ten companies earned ${pp(D.conc.FY2025.top10, 0)} of all profits in FY2025.`, "r_breadth"],
    ["9M 2026 profit rose 30%, almost all from energy", `Aramco, Bahri and Petro Rabigh gave ${pp(three, 0)} of the rise. Without energy and SABIC, profit slipped ${pp(-ch(NP.exEnergySabic["9M2025"].v, NP.exEnergySabic["9M2026"].v), 1)}.`, "r_9m"],
    ["The typical share fell 26% since end-2022, and few rose without better profit", `${CO.dist.up} of ${CO.dist.n} shares rose. Where profit improved, ${CO.link.pu.up} of ${CO.link.pu.n} did; where it got worse, ${CO.link.pd.up} of ${CO.link.pd.n}. At the typical company, P/E went from ${CO.typ.y[0].pe.toFixed(1)}x to ${CO.typ.y[4].pe.toFixed(1)}x on unchanged profit.`, "c_dist"],
    ["2027 turns on oil flows and the regional conflict, then rates and foreign ownership", "Official and IMF projections show growth returning as oil output recovers. Fund managers are cautious on the first half and more positive on the full year.", "o_levers"]];
  F6.forEach(([h, b, id], i) => { const y = 1.33 + i * 0.585; box(s, 3.95, y, 8.9, 0.555, i % 2 ? K.zebra : K.card); num(s, 4.06, y + 0.1, i + 1, 0.35);
    text(s, [{ text: h, options: { bold: true, color: K.navy, fontSize: 11.5, breakLine: true } }, { text: b, options: { fontSize: 10 } }], 4.55, y + 0.01, 7.45, 0.535, { valign: "middle" });
    text(s, [go(id, "Slide " + L.page(id) + " ›")], 11.98, y + 0.01, 0.78, 0.535, { fontSize: 10.5, align: "right", valign: "middle" }); });
  source(s, "Source: " + SRC_WB + "; CMA quarterly bulletin; Argaam (closing prices of 31 December 2026); outlook sources on their slide. The calculation behind each figure is in the appendix.");
  s.addNotes("Profit is net profit attributable to shareholders, added across companies, REITs excluded. 9M figures use companies that reported both nine-month periods.");

  // ------------------------------------------------------------------ 1. big picture
  L.section("1 The big picture");
  const S1 = "1 The big picture";
  L.divider("d1", "01", "The big picture", "The index, trading and investors, and the sectors that led and lagged", S1);

  s = content("b_index", "TASI rose to 13,820 in May 2022, recovered twice, and ended 2026 at 9,782, below where 2021 closed", S1, "TASI since 2022");
  ct(s, 0.45, 1.3, 8.9, "TASI, month-end close", "index points, December 2021 to December 2026");
  s.addChart(pres.charts.LINE, [{ name: "TASI", labels: D.monthly.map((r) => r[0]), values: D.monthly.map((r) => r[1]) }], opts(0.35, 1.55, 9.0, 3.55, { showValue: false, valAxisHidden: false, valAxisMinVal: 9000, valAxisMaxVal: 14000, valAxisMajorUnit: 1000, valAxisLabelFormatCode: "#,##0", valGridLine: { color: K.line, size: 0.5 }, lineSize: 2.25, lineDataSymbol: "none", catAxisLabelFrequency: 12, catAxisLabelFontSize: 10, altText: "Line chart of TASI month-end closes from December 2021 to December 2026" }));
  const YR = [["End-2021", 11282, null], ["End-2022", 10478, ch(11282, 10478)], ["End-2023", 11967, ch(10478, 11967)], ["End-2024", 12037, ch(11967, 12037)], ["End-2025", 10491, ch(12037, 10491)], ["End-2026", 9782, ch(10490.69, CL)]];
  table(s, [YR.map((r) => TH(r[0])), YR.map((r) => TD(r[1].toLocaleString("en-US"), { align: "center", bold: true, fontSize: 13 })), YR.map((r) => TD(r[2] == null ? "start" : pc(r[2]), { align: "center", color: r[2] == null ? K.muted : r[2] < 0 ? K.goldD : K.steel }))], 0.45, 5.2, 8.9, Array(6).fill(8.9 / 6), 0.32);
  kpi(s, 9.6, 1.35, 3.25, 1.5, pc(ch(11282, CL)), "since end-2021", "11,282 to 9,782 points, close of 31 December 2026", K.goldD);
  kpi(s, 9.6, 2.98, 3.25, 1.5, pc(ch(13820, CL)), "from the May 2022 peak", "highest close: 13,820 on 8 May 2022", K.goldD);
  kpi(s, 9.6, 4.61, 3.25, 1.55, pc(ch(10490.69, CL)), "in 2026", "after −12.8% in 2025; high 11,589 on 15 April, low 9,439 on 25 October", K.goldD);
  source(s, "Source: Argaam (month-end and year-end closes, year-end reviews); Alkhair Capital (January to September 2026). TASI is a price index and leaves out dividends. The peak is a daily close, above every month-end shown.");
  s.addNotes("Change since end-2021 = 9,781.99 / 11,282 − 1. Change from peak = 9,781.99 / 13,820 − 1. Change in 2026 = 9,781.99 / 10,490.69 − 1. High and low of 2026 are daily closes.");

  s = content("b_years", "Each year had a different driver: oil and rates, recovery, thin gains, then trade and war", S1, "What shaped each year");
  const yr = [["2022", "2022Q4", 11282, "The energy boom took TASI to its peak in May. Then came recession fears, oil swinging between USD 139 and 75 a barrel, and seven rate rises. First yearly loss since 2015."],
    ["2023", "2023Q4", 10478, "Rates rose four more times to 6.0% and Saudi Arabia cut oil output, yet 20 of 21 sector indices rose. Highest year-end close since 2005."],
    ["2024", "2024Q4", 11967, "The first quarter was the busiest for trading in the whole period. Aramco sold a further 0.64% of its shares. Three rate cuts came late in the year."],
    ["2025", "2025Q4", 12037, "US trade tariffs and weaker oil (USD 58 to 83). Aramco and SABIC earned less. Only the telecom index rose. The CMA consulted on opening the market to all foreign investors."],
    ["2026", "2026Q3", 10490.69, "US-Iran war, disrupted shipping through the Strait of Hormuz and oil above USD 100. The index rose 7.2% in the first quarter, then fell in each of the next three. Rates rose in September and December."]];
  table(s, zebra([[TH("Period", "left"), TH("TASI at end"), TH("Change"), TH("Shares traded\n(SAR bn)"), TH("P/E at end"), TH("Total profit\n(SAR bn)"), TH("What shaped the market", "left")],
    ...yr.map(([y, k, base, t], i) => { const end = i === 4 ? CL : q[k].tasi, c = ch(base, end); return [TD(y, { bold: true, fontSize: 13, color: K.navy }), TD(Math.round(end).toLocaleString("en-US"), { align: "center", fontSize: 12 }),
      TD(pc(c), { align: "center", bold: true, fontSize: 12, color: c < 0 ? K.goldD : K.steel, fill: { color: c < -0.02 ? K.negF : c > 0.02 ? K.posF : K.white } }),
      TD((i < 4 ? Math.round(D.value_year[y] / 1000) : Math.round(YE.value / 1e4) * 10).toLocaleString("en-US"), { align: "center", fontSize: 12 }), TD(q[k].pe.toFixed(1) + "x" + (i === 4 ? "\n(Sep)" : ""), { align: "center", fontSize: 12 }),
      TD(i < 4 ? bn(NP.all["FY" + y].v, 0) : bn(NP.all["9M2026"].v, 0) + "\n(9M)", { align: "center", fontSize: 12 }), TD(t, { fontSize: 11 })]; })]), 0.45, 1.4, 12.4, [1.0, 1.0, 0.9, 1.15, 0.95, 1.1, 6.3], [0.5, 0.82, 0.82, 0.82, 0.82, 0.82]);
  text(s, "The events are those named in year-end market reviews. They are context and do not prove what moved the index.", 0.45, 6.1, 12.4, 0.24, { fontSize: 10.5, italic: true, color: K.muted });
  links(s, ["energy", "materials", "telecom"], SN);
  source(s, "Source: CMA bulletin, Table 11; Argaam year-end reviews 2022 to 2026 (index and shares traded for 2026); " + SRC_WB + " for profit, REITs excluded. P/E = CMA ratio of the main market. For 2026, (Sep) = 30 September, the last one published, and (9M) = nine months, as full-year results are not out.");
  s.addNotes("Total profit is attributable net profit of all companies in the workbooks. 2026 value traded: average of SAR 4.49bn a day over 249 sessions. TASI by quarter in 2026: +7.2%, −4.0%, −3.3%, −6.3%.");

  s = content("b_trade", "Trading peaked in early 2024 and has since fallen by more than 60%, even as more shares became available", S1, "Trading activity");
  ct(s, 0.45, 1.3, 7.6, "Average daily value traded, by quarter", "SAR bn, main market");
  s.addChart(pres.charts.BAR, [{ name: "Average daily value traded", labels: D.q.map((r) => r.q.slice(4) + " " + r.q.slice(2, 4)).concat("Q4 26*"), values: D.q.map((r) => +(r.adtv / 1000).toFixed(2)).concat(YE.adtv_q4 / 1000) }], opts(0.35, 1.55, 7.75, 3.4, { chartColors: D.q.map(() => K.steel).concat(K.gold), dataLabelFontSize: 8.5, catAxisLabelFontSize: 8.5, barGapWidthPct: 35, altText: "Column chart of average daily value traded by quarter" }));
  const vy = ["2022", "2023", "2024", "2025", "2026"], vel = vy.map((y) => { const r = D.q.filter((z) => z.q.startsWith(y)); const v = (y === "2026" ? YE.value : D.value_year[y]) / 1e6; return v / (r.reduce((a, z) => a + z.ffcap, 0) / r.length); });
  ct(s, 8.35, 1.3, 4.5, "Value traded against tradable shares", "% of free-float market value");
  s.addChart(pres.charts.BAR, [{ name: "Value traded as a share of free-float market value", labels: ["2022", "2023", "2024", "2025", "2026*"], values: vel.map((x) => +(x * 100).toFixed(1)) }], opts(8.25, 1.55, 4.65, 3.4, { dataLabelFormatCode: "0\"%\"", chartColors: [K.steel, K.steel, K.steel, K.steel, K.gold], altText: "Column chart of value traded as a share of free-float market value" }));
  card(s, 0.45, 5.08, 6.12, 1.2, "Less is traded each day", `Daily trading averaged SAR ${(YE.adtv / 1000).toFixed(2)}bn in 2026, ${pp(-ch(YE.adtv_y["2025"], YE.adtv))} less than in 2025 and the lowest since 2019. It thinned to SAR ${(YE.adtv_q4 / 1000).toFixed(1)}bn in the fourth quarter, ${pp(-ch(q["2024Q1"].adtv, YE.adtv_q4), 0)} below the first quarter of 2024.`);
  card(s, 6.73, 5.08, 6.12, 1.2, "More shares can be traded", `Free-float market value rose from SAR ${q["2021Q4"].ffcap.toFixed(1)}tn at end-2021 to SAR ${q["2026Q3"].ffcap.toFixed(1)}tn in September 2026, with new listings and Aramco share sales. Set against it, trading fell from ${pp(vel[0], 0)} in 2022 to ${pp(vel[4], 0)} in 2026.`);
  links(s, ["finserv", "banks"], SN);
  source(s, "Source: CMA bulletin, Table 11 (main market); *Argaam for the fourth quarter and full year 2026. Free float = shares available to trade. Ratio: we calculate it as the year's value traded over the average of its quarter-end free-float values; 2026 uses the three quarters published so far.");
  s.addNotes("Q1 2024 8,998m, Q3 2026 4,272m and Q4 2026 about 3,370m a day. 42 sessions of 2026 traded less than SAR 3bn, 28 of them in the fourth quarter; 14 did in 2025. The session of 27 December, at SAR 1.4bn, was the quietest in more than 16 years.");

  s = content("b_inv", "Foreign investors now make 41% of trades, up from 8% in 2021, as individuals trade less", S1, "Who trades");
  const YI = ["2021", "2022", "2023", "2024", "2025", "2026"], YL = ["2021", "2022", "2023", "2024", "2025", "9M 2026"], G = ["Saudi individuals", "Foreign investors", "Saudi institutions", "GCC investors"];
  ct(s, 0.45, 1.3, 7.2, "Share of trading by investor group", "% of value bought and sold");
  s.addChart(pres.charts.BAR, G.map((g) => ({ name: g, labels: YL, values: YI.map((y) => +(D.inv[y].share[g] * 100).toFixed(1)) })), opts(0.35, 1.55, 7.35, 3.5, { barGrouping: "percentStacked", dataLabelPosition: "ctr", dataLabelColor: K.white, dataLabelFormatCode: "[>=4]0;;", dataLabelFontSize: 10, showLegend: true, legendPos: "b", chartColors: [K.steel, K.gold, K.teal, K.purple], altText: "Stacked columns: share of trading by investor group" }));
  ct(s, 7.95, 1.3, 4.9, "Net buying by foreign investors", "SAR bn, purchases less sales");
  s.addChart(pres.charts.BAR, [{ name: "Foreign investors, net buying", labels: YL, values: YI.map((y) => +(D.inv[y].net["Foreign investors"] / 1000).toFixed(1)) }], opts(7.85, 1.55, 5.0, 3.5, { chartColors: [K.gold], altText: "Column chart of net foreign buying" }));
  const cum = YI.slice(1).reduce((a, y) => a + D.inv[y].net["Foreign investors"], 0);
  card(s, 0.45, 5.15, 6.12, 1.13, "Individuals still matter most, but less each year", `Saudi individuals made ${pp(D.inv["2021"].share["Saudi individuals"], 0)} of trades in 2021 and ${pp(D.inv["2026"].share["Saudi individuals"], 0)} in 9M 2026. They sold SAR ${bn(-D.inv["2026"].net["Saudi individuals"])}bn more than they bought in 9M 2026.`);
  card(s, 6.73, 5.15, 6.12, 1.13, "Foreigners bought every year, then sold in Q3 2026", `They bought SAR ${bn(cum, 0)}bn net from 2022 to September 2026, but were net sellers of SAR 6.0bn in the third quarter of 2026. Foreign institutions hold 3.9% of the market (2.5% at end-2021).`);
  links(s, ["finserv", "banks"], SN);
  source(s, "Source: CMA bulletin, Tables 25 and 27 (main market; third quarter of 2026 from the Q3 bulletin). Share = average of each group's purchases and sales. GCC = other Gulf states. The CMA had not yet published the fourth quarter. The market opened to all foreign investors on 1 February 2026.");
  s.addNotes("Foreign includes swaps, residents, qualified institutions, strategic partners and other non-residents. Net buying is not the same as ownership: it leaves out price changes, transfers and new listings.");

  const IX = Object.entries(D.idx).filter(([k, v]) => v.cum != null).sort((a, b) => b[1].cum - a[1].cum);
  const nUp = IX.filter(([k, v]) => k !== "TASI" && v.cum > 0).length;
  s = content("b_lead", `${nm(nUp, true)} of 21 sector indices are above their end-2021 level; software and capital goods led`, S1, "Sector leaders and laggards");
  ct(s, 0.45, 1.28, 7.9, "Change in sector index, end-2021 to end-2026", "%");
  s.addChart(pres.charts.BAR, [{ name: "Change since end-2021", labels: IX.map(([k]) => (k === "TASI" ? "TASI" : SN[k])), values: IX.map(([k, v]) => +(v.cum * 100).toFixed(1)) }], opts(0.35, 1.5, 8.1, 4.85, { barDir: "bar", catAxisOrientation: "maxMin", catAxisLabelFontSize: 9.5, dataLabelFormatCode: "+0;−0;0", barGapWidthPct: 30, chartColors: IX.map(([k, v]) => (k === "TASI" ? K.navy : v.cum > 0 ? K.steel : K.gold)), altText: "Bar chart: change in each sector index since end-2021" }));
  card(s, 8.6, 1.35, 4.25, 1.68, "Leaders had profit growth behind them", "Software and services grew with government digital work. Capital goods makers sold into the power-grid build-out and nearly quadrupled profit, though their index lost 26% in 2026. Insurers also earned more.", { fs: 11.5 });
  card(s, 8.6, 3.13, 4.25, 1.55, "Laggards lost profit or investors", "Media lost its advertising, staples retailers their margins and durables makers money. REIT profits fell as finance costs doubled.", { fs: 11.5 });
  card(s, 8.6, 4.78, 4.25, 1.5, "Banks fell less than the market", `The bank index lost ${pp(-D.idx.banks.cum)} and TASI ${pp(-D.idx.TASI.cum)}. Bank profit rose 48% over FY2022 to FY2025, so banks became much cheaper.`, { fs: 11.5 });
  links(s, ["capitalgoods", "software", "insurance", "media", "staples", "durables", "reits", "banks"], SN);
  source(s, "Source: Argaam year-end index levels, end-2021 to end-2026. Household & Personal Products has no index before 2024 and is not shown.");
  s.addNotes("Cumulative change = level at 31 December 2026 / level at end-2021 − 1.");

  const cntY = (y) => Object.entries(D.idx).filter(([k, v]) => k !== "TASI" && v.chg[y] > 0).length;
  s = content("b_heat", "Leadership kept changing: 2023 lifted almost every sector, 2025 and 2026 pulled almost all of them down", S1, "Sector map by year");
  const shade = (v) => (v == null ? K.white : v > 0.02 ? K.posF : v < -0.02 ? K.negF : K.white), tcol = (v) => (v == null ? K.muted : v > 0.02 ? K.steel : v < -0.02 ? K.goldD : K.ink);
  const hc = (v, t) => TD(t == null ? (v == null ? "–" : pc(v, 0)) : t, { align: "center", fontSize: 9, bold: v != null && Math.abs(v) > 0.02, color: tcol(v), fill: { color: shade(v) }, margin: [0.01, 0.04, 0.01, 0.04] });
  const HR = X.order.map((k) => { const x = D.idx[k], m = D.matrix[k]; L.use(k);
    return [{ text: [go("s_" + k, SN[k])], options: { fontSize: 9.5, margin: [0.01, 0.04, 0.01, 0.06], valign: "middle" } }, ...["2022", "2023", "2024", "2025", "2026"].map((y) => hc(x.chg[y])), hc(x.cum),
      hc(m.a > 0 ? m.np / m.a : null, X.turn(m.a, m.b)), hc(X.g9(k), X.g9t(k))]; });
  const T = D.idx.TASI; HR.push([TD("TASI / all companies", { bold: true, fill: { color: K.total }, margin: [0.01, 0.04, 0.01, 0.06] }), ...[T.chg["2022"], T.chg["2023"], T.chg["2024"], T.chg["2025"], T.chg["2026"], T.cum, c25.total / X.base(c25), c9.total / X.base(c9)].map((v, i) => TD(pc(v, i > 5 ? 0 : 1), { align: "center", bold: true, fontSize: 9, fill: { color: K.total }, margin: [0.01, 0.04, 0.01, 0.04] }))]);
  table(s, [[TH("Sector (click for detail)", "left", { fontSize: 9 }), ...["2022", "2023", "2024", "2025", "2026", "Since\nend-2021", "FY2022 to\nFY2025", "9M 2026 on\n9M 2025"].map((t) => TH(t, "center", { fontSize: 9 }))], ...HR], 0.45, 1.48, 9.2, [2.7, 0.72, 0.72, 0.72, 0.72, 0.82, 0.85, 0.95, 1.0], [0.36].concat(Array(HR.length).fill(0.2)));
  text(s, "Change in sector index", 3.15, 1.22, 4.5, 0.24, { fontSize: 10, bold: true, color: K.navy, align: "center" }); text(s, "Change in profit*", 7.7, 1.22, 1.95, 0.24, { fontSize: 10, bold: true, color: K.navy, align: "center" });
  card(s, 9.85, 1.48, 3.0, 4.75, "How to read it", [{ text: `Sectors that rose: ${cntY("2022")} of 21 in 2022, ${cntY("2023")} of 21 in 2023, ${cntY("2024")} of 21 in 2024, ${cntY("2025")} of 22 in 2025 and ${cntY("2026")} of 22 in 2026.`, options: { breakLine: true } },
    { text: "Software, health care and utilities rose even in 2022. Telecom alone rose in 2025; energy, insurance and, barely, household products rose in 2026.", options: { breakLine: true } }, { text: "Utilities and capital goods had the best 2024, then fell: utilities by 47% in 2025, capital goods by 26% in 2026.", options: { breakLine: true } },
    { text: "Blue = up more than 2%, gold = down more than 2%.", options: { color: K.muted } }], { fs: 11.5, ps: 9 });
  source(s, "Source: Argaam (year-end index levels to 31 December 2026); " + SRC_WB + ". *Attributable profit of companies that reported both periods; “To loss” = a profit became a loss; “loss” = the starting period was a loss; “11x” = eleven times the starting profit. REITs: H1 2026 on H1 2025. Household & Personal Products: index since 2024 only.");
  s.addNotes("Click a sector name to open its appendix pages. Profit changes use matched companies, so they can differ from the simple change in the sector totals.");

  // ------------------------------------------------------------------ 2. valuation, market value, new listings
  require("./valuation_slides.cjs")(L, D, X, { q, ch, SRC_WB });

  // ------------------------------------------------------------------ 3. company results
  const S2 = "3 What drove company results";
  L.section(S2);
  L.divider("d2", "03", "What drove company results", "FY2022 to FY2025, then nine months 2026 against nine months 2025", S2);

  s = content("r_total", "Total profit fell by a third in three years; outside Aramco it held up better", S2, "Total profit");
  ct(s, 0.45, 1.3, 6.1, "Net profit of all companies", "SAR bn");
  s.addChart(pres.charts.BAR, [{ name: "Aramco", labels: PL, values: PA.map((p) => +(NP.aramco[p].v / 1000).toFixed(1)) }, { name: "All other companies", labels: PL, values: PA.map((p) => +(NP.exAramco[p].v / 1000).toFixed(1)) }], opts(0.35, 1.55, 6.3, 3.45, { barGrouping: "stacked", dataLabelPosition: "ctr", dataLabelColor: K.white, dataLabelFormatCode: "#,##0", showLegend: true, legendPos: "b", chartColors: [K.steel, K.gold], altText: "Stacked columns: profit of Aramco and of all other companies" }));
  ct(s, 6.85, 1.3, 6.0, "All companies except Aramco", "SAR bn");
  s.addChart(pres.charts.BAR, [["Banks", "banks", K.gold], ["SABIC", "sabic", K.purple], ["Other companies", "other", K.teal]].map(([n, k]) => ({ name: n, labels: PL, values: PA.map((p) => +(NP[k][p].v / 1000).toFixed(1)) })), opts(6.75, 1.55, 6.15, 3.45, { barGrouping: "stacked", dataLabelPosition: "ctr", dataLabelColor: K.white, dataLabelFormatCode: "[>=6]#,##0;[<=-6]−#,##0;", showLegend: true, legendPos: "b", chartColors: [K.gold, K.purple, K.teal], altText: "Stacked columns: profit of banks, SABIC and other companies" }));
  const g = (k, a, b) => ch(NP[k][a].v, NP[k][b].v);
  table(s, zebra([[TH("Net profit, SAR bn", "left"), ...PL.map((t) => TH(t)), TH("FY2022–25"), TH("9M 2026")], ...[["All companies", "all"], ["Without Aramco", "exAramco"], ["Without Aramco and SABIC", "exAramcoSabic"]].map(([n, k]) => [TD(n, { bold: true }), ...PA.map((p) => TD(bn(NP[k][p].v), { align: "center" })), ...[g(k, "FY2022", "FY2025"), g(k, "9M2025", "9M2026")].map((v) => TD(pc(v), { align: "center", bold: true, color: tcol(v), fill: { color: shade(v) } }))])]), 0.45, 5.1, 12.4, [2.8, 1.2, 1.2, 1.2, 1.2, 1.2, 1.2, 1.2, 1.2], 0.29);
  links(s, ["energy", "materials", "banks"], SN);
  source(s, `Source: ${SRC_WB}. Attributable profit, REITs excluded. Companies: ${NP.all.FY2022.n} in FY2022, ${NP.all.FY2025.n} in FY2023 to FY2025, ${NP.all["9M2026"].n} in both 9M periods. Changes here compare totals; the next slide compares the same companies.`);
  s.addNotes("The 9M columns hold only companies that reported both nine-month periods.");

  const sec = (c, k) => c.by_sector[k].d, tk = (c, n) => c.down.concat(c.up).find((r) => r.t === n).d;
  const blocks = (c, defs) => { let used = 0; const out = defs.map(([n, f]) => { const v = f(); used += v; return [n, v]; }); out.push(["All other sectors", c.total - used]); return out.sort((a, b) => a[1] - b[1]); };
  s = content("r_bridge", "Aramco and SABIC explain more than the whole fall in profit from FY2022 to FY2025", S2, "Profit bridge FY2022 to FY2025");
  const B1 = blocks(c25, [["Aramco", () => tk(c25, "2222")], ["SABIC", () => tk(c25, "2010")], ["Other materials", () => sec(c25, "materials") - tk(c25, "2010")], ["Financial services", () => sec(c25, "finserv")], ["Utilities", () => sec(c25, "utilities")], ["Other energy", () => sec(c25, "energy") - tk(c25, "2222")],
    ["Banks", () => sec(c25, "banks")], ["Telecom", () => sec(c25, "telecom")], ["Real estate", () => sec(c25, "realestate")], ["Consumer services", () => sec(c25, "services")], ["Capital goods", () => sec(c25, "capitalgoods")], ["Health care", () => sec(c25, "health")], ["Insurance", () => sec(c25, "insurance")]]);
  ct(s, 0.45, 1.3, 7.7, "Change in net profit, FY2022 to FY2025", "SAR bn, same companies");
  s.addChart(pres.charts.BAR, [{ name: "Change in net profit", labels: B1.map((r) => r[0]), values: B1.map((r) => +(r[1] / 1000).toFixed(1)) }], opts(0.35, 1.52, 7.9, 4.75, { barDir: "bar", catAxisOrientation: "maxMin", dataLabelFormatCode: "+0.0;−0.0", barGapWidthPct: 32, chartColors: B1.map((r) => (r[1] < 0 ? K.gold : K.steel)), altText: "Bar chart: change in net profit by block from FY2022 to FY2025" }));
  const b0 = X.base(c25);
  [["FY2022", b0], ["Change", c25.total], ["FY2025", b0 + c25.total]].forEach(([t, v], i) => kpi(s, 8.45 + i * 1.5, 1.35, 1.4, 1.15, i === 1 ? sg(v / 1000, 0) : bn(v, 0), t, "SAR bn", i === 1 ? K.goldD : K.navy));
  card(s, 8.45, 2.62, 4.4, 1.75, "Two companies", `Aramco earned SAR ${bn(-tk(c25, "2222"), 0)}bn less as crude revenue fell 34%. SABIC went from a profit of SAR 16.5bn to a loss of SAR 25.8bn, mainly on businesses it is selling. Together that is ${pp((tk(c25, "2222") + tk(c25, "2010")) / c25.total, 0)} of the total fall.`, { fs: 11.5 });
  card(s, 8.45, 4.47, 4.4, 1.8, "One steady engine", `Banks added SAR ${bn(sec(c25, "banks"), 0)}bn, more than all other rising sectors together (SAR ${bn(Object.entries(c25.by_sector).filter(([k, v]) => k !== "banks" && v.d > 0).reduce((a, [, v]) => a + v.d, 0), 0)}bn). ${c25.rising} of ${c25.n} companies earned more in FY2025 than in FY2022.`, { fs: 11.5 });
  links(s, ["energy", "materials", "banks", "telecom", "finserv", "utilities"], SN);
  source(s, `Source: ${SRC_WB}. ${c25.n} companies with comparable results in both years; REITs excluded. Aramco owns 70% of SABIC, so part of SABIC's fall is also inside Aramco's. Financial services: one gain of SAR 5.9bn at Kingdom Holding in FY2022.`);
  s.addNotes("Other sectors rising or falling by smaller amounts are in 'All other sectors'.");

  const E = X.sec.energy;
  s = content("r_oil", "Aramco's profit followed oil down, and its investment turned net cash into net debt", S2, "Oil and Aramco");
  ct(s, 0.45, 1.3, 4.0, "Aramco net profit", "SAR bn");
  const colors6 = [K.steel, K.steel, K.steel, K.steel, K.gold, K.gold];
  s.addChart(pres.charts.BAR, [{ name: "Aramco net profit", labels: PL, values: PA.map((p) => +(NP.aramco[p].v / 1000).toFixed(0)) }], opts(0.35, 1.55, 4.15, 3.1, { dataLabelFormatCode: "#,##0", chartColors: colors6, catAxisLabelFontSize: 9, altText: "Column chart of Aramco net profit" }));
  ct(s, 4.6, 1.3, 4.0, "Energy sector capital spending", "SAR bn");
  s.addChart(pres.charts.BAR, [{ name: "Capital spending", labels: PL, values: PA.map((p) => +(E.capex[p] / 1000).toFixed(0)) }], opts(4.5, 1.55, 4.15, 3.1, { dataLabelFormatCode: "#,##0", chartColors: colors6, catAxisLabelFontSize: 9, altText: "Column chart of energy sector capital spending" }));
  ct(s, 8.75, 1.3, 4.1, "Energy sector net debt", "SAR bn, period end");
  s.addChart(pres.charts.BAR, [{ name: "Net debt (minus = net cash)", labels: PL, values: PA.map((p) => +(E.nd[p] / 1000).toFixed(0)) }], opts(8.65, 1.55, 4.25, 3.1, { dataLabelFormatCode: "#,##0;−#,##0", chartColors: colors6, catAxisLabelFontSize: 9, altText: "Column chart of energy sector net debt" }));
  card(s, 0.45, 4.78, 4.05, 1.5, "FY2022 to FY2025: price", "Crude revenue fell 34%, from SAR 1,077bn to SAR 706bn, and the state's price-equalisation payments fell 57%. The filings do not split price from volume.");
  card(s, 4.62, 4.78, 4.05, 1.5, "9M 2026: less oil, dearer oil", "The Strait of Hormuz closure cut liquids output by 15.2%, but Aramco's realised crude price rose 29.2%. Profit rose 36.1%, or 22.0% on Aramco's own adjusted basis.");
  card(s, 8.79, 4.78, 4.05, 1.5, "Balance sheet: still light", "The sector went from net cash of SAR 20.5bn at end-2022 to net debt of SAR 246bn at 30 September 2026, about 0.2 times yearly EBITDA.");
  links(s, ["energy"], SN);
  source(s, "Source: Energy sector workbook (Aramco annual and interim statements, 2022 to 9M 2026). 9M 2026 profit includes a SAR 25.9bn gain on Aramco's sale of its stake in PRefChem, Malaysia. EBITDA of nine months is scaled to a year.");
  s.addNotes("Aramco is 93.9% of 9M 2026 sector revenue and 95.7% of sector profit.");

  s = content("r_pet", "Petrochemicals lost most of their margin, and SABIC paid to leave loss-making businesses", S2, "Petrochemicals and SABIC");
  const MT = X.sec.materials, oth = PA.map((p) => MT.ni[p] - NP.sabic[p].v);
  ct(s, 0.45, 1.3, 6.1, "Net profit of the materials sector", "SAR bn");
  s.addChart(pres.charts.BAR, [{ name: "SABIC", labels: PL, values: PA.map((p) => +(NP.sabic[p].v / 1000).toFixed(1)) }, { name: "Other materials companies", labels: PL, values: oth.map((v) => +(v / 1000).toFixed(1)) }], opts(0.35, 1.55, 6.3, 3.1, { barGrouping: "clustered", dataLabelFormatCode: "#,##0.0;−#,##0.0", showLegend: true, legendPos: "b", chartColors: [K.purple, K.teal], altText: "Columns: net profit of SABIC and of other materials companies" }));
  ct(s, 6.85, 1.3, 6.0, "Profit of the largest materials companies", "SAR m");
  const mrow = (t) => { const r = D.companies.materials.find((z) => z.t === t); return [TD(X.short(r), { bold: true }), ...PA.map((p) => TD(X.n0(r.ni[p]), { align: "center", color: r.ni[p] < 0 ? K.goldD : K.ink }))]; };
  table(s, zebra([[TH("Company", "left"), ...PL.map((t) => TH(t))], ...["2010", "1211", "2020", "2310", "2350", "2060", "2223"].map(mrow)]), 6.85, 1.65, 6.0, [1.8, 0.7, 0.7, 0.7, 0.7, 0.7, 0.7], 0.36);
  card(s, 0.45, 4.78, 4.05, 1.5, "Prices fell, feedstock did not", "The 13 petrochemical companies' EBITDA margin without one-offs fell from 23.5% to 15.4% between FY2022 and FY2025.");
  card(s, 4.62, 4.78, 4.05, 1.5, "SABIC cut its losses", "The FY2025 loss of SAR 25.8bn is mostly on European Petrochemicals and Engineering Thermoplastics, which it is selling. In 9M 2026 the loss was SAR 0.3bn.");
  card(s, 8.79, 4.78, 4.05, 1.5, "Mining went the other way", "Ma'aden's profit rose from SAR 1.6bn in FY2023 to SAR 7.3bn in FY2025 with gold and aluminium, and was SAR 5.5bn in 9M 2026.");
  links(s, ["materials"], SN);
  source(s, "Source: Materials sector workbook. Full years cover 48 to 49 companies; 9M columns cover the companies in the sector's 9M totals. SABIC consolidates SABIC Agri-Nutrients, Yansab and Saudi Kayan, so their results count twice in the total.");
  s.addNotes("SABIC attributable result: 16,530 (FY2022), −2,772, 1,539, −25,779 (FY2025); −4,841 (9M 2025), −320 (9M 2026), SAR m.");

  const BK = X.sec.banks.all;
  s = content("r_bank", "Banks were the steady engine: all ten earned more, on lending volume and lower costs", S2, "Banks");
  ct(s, 0.45, 1.3, 5.2, "Net profit of the ten banks", "SAR bn");
  s.addChart(pres.charts.BAR, [{ name: "Net profit", labels: PL, values: PA.map((p) => +(NP.banks[p].v / 1000).toFixed(1)) }], opts(0.35, 1.55, 5.35, 3.1, { chartColors: colors6, dataLabelFontSize: 10.5, altText: "Column chart of net profit of the ten banks" }));
  ct(s, 5.95, 1.3, 6.9, "Key ratios");
  const br = [["Total operating income (SAR bn)", (p) => bn(BK["Total operating income"][p])], ["Costs / income", (p) => pp(BK["Cost-to-income (pre-impairment)"][p])], ["Return on ordinary equity*", (p) => pp(BK["ROE on ordinary equity (YTD annualised)"][p])], ["Margin on average assets*", (p) => pp(BK["NSCI / average assets (margin proxy; YTD annualised)"][p])], ["Credit losses on loans* (basis points)", (p) => String(Math.round(BK["Cost of risk, bp (ECL on loans; YTD annualised)"][p]))], ["Loans / customer deposits", (p) => pp(BK["Loans / customer deposits (period-end)"][p])]];
  table(s, zebra([[TH("", "left"), ...PL.map((t) => TH(t))], ...br.map(([n, f]) => [TD(n, { bold: true, fontSize: 10.5 }), ...PA.map((p) => TD(f(p), { align: "center", fontSize: 10.5 }))])]), 5.95, 1.65, 6.9, [2.52, 0.73, 0.73, 0.73, 0.73, 0.73, 0.73], 0.42);
  card(s, 0.45, 4.78, 4.05, 1.5, "Volume, not margin", "Net financing income gave 70% of the SAR 39.5bn rise in income. Lending grew 12.3% a year while the margin on assets slipped.");
  card(s, 4.62, 4.78, 4.05, 1.5, "Funding is the limit", "Loans passed customer deposits in 2024 and reached 107.0% of them. Banks filled the gap with capital: Tier 1 sukuk rose from SAR 53.6bn to SAR 145.7bn.");
  card(s, 8.79, 4.78, 4.05, 1.5, "Growth has slowed", "In 9M 2026 profit rose 6.8%, half the earlier pace, and more than half of the rise came from Al Rajhi Bank. Loans grew 6.4% in twelve months.");
  links(s, ["banks", "finserv", "insurance"], SN);
  source(s, "Source: Banks sector workbook (ten banks, every period). *Nine-month figures are scaled to a year. Margin = net financing income over average assets.");
  s.addNotes("Bank profit 62,522 (FY2022) to 92,521 (FY2025), +48.0%.");

  s = content("r_dom", "All 15 domestic sectors grew sales, but seven lost margin", S2, "Domestic sectors");
  const dom = ["software", "capitalgoods", "transportation", "health", "retail", "utilities", "commercial", "pharma", "services", "media", "staples", "telecom", "food", "durables", "realestate"];
  const dr = dom.map((k) => { const t = X.sec[k]; const cg = X.cagr(k); return { k, cg, m0: t.em.FY2022, m1: t.em.FY2025, a: D.matrix[k].a, b: D.matrix[k].b, y: ch(t.rev["9M2025"], t.rev["9M2026"]), m9a: t.em["9M2025"], m9b: t.em["9M2026"], np: D.matrix[k] }; }).sort((a, b) => b.cg - a.cg);
  const ptc = (d) => TD(sg(d * 100, 1), { align: "center", bold: true, color: d > 0.005 ? K.steel : d < -0.005 ? K.goldD : K.ink, fill: { color: d > 0.005 ? K.posF : d < -0.005 ? K.negF : K.white } });
  table(s, zebra([[TH("Sector", "left"), TH("Revenue growth\na year, FY22–25"), TH("EBITDA margin*\nFY2022"), TH("EBITDA margin*\nFY2025"), TH("Change\n(points)"), TH("Net profit\nFY2022, SAR m"), TH("Net profit\nFY2025, SAR m"), TH("Revenue\n9M 2026"), TH("Margin change\n9M 2026 (points)")],
    ...dr.map((r) => { L.use(r.k); return [{ text: [go("s_" + r.k, SN[r.k])], options: { fontSize: 10, valign: "middle", margin: [0.02, 0.04, 0.02, 0.06] } }, TD(pc(r.cg), { align: "center", bold: true }), TD(pp(r.m0), { align: "center" }), TD(pp(r.m1), { align: "center" }), ptc(r.m1 - r.m0), TD(X.n0(r.a), { align: "center" }), TD(X.n0(r.b), { align: "center", bold: true, color: r.b < r.a ? K.goldD : K.steel }), TD(pc(r.y), { align: "center" }), ptc(r.m9b - r.m9a)]; })]), 0.45, 1.35, 9.4, [2.1, 1.0, 0.95, 0.95, 0.8, 0.95, 0.95, 0.75, 0.95], [0.42].concat(Array(dr.length).fill(0.295)));
  const up = dr.filter((r) => r.m1 - r.m0 > 0.005).length, dn = dr.filter((r) => r.m1 - r.m0 < -0.005).length;
  card(s, 10.0, 1.35, 2.85, 1.52, "Sales", `All ${dr.length} sectors grew revenue; ${nm(dr.filter((r) => r.cg > 0.1).length)} grew by more than 10% a year.`, { fs: 11.5 });
  card(s, 10.0, 2.97, 2.85, 1.72, "Margins", `Margins rose in ${nm(up)} sectors and fell in ${nm(dn)}. Media and utilities lost the most; pharma and real estate gained the most.`, { fs: 11.5 });
  card(s, 10.0, 4.79, 2.85, 1.42, "9M 2026", `Margins fell in ${nm(dr.filter((r) => r.m9b - r.m9a < -0.005).length)} of ${dr.length} sectors. Media and transportation lost the most.`, { fs: 11.5 });
  source(s, "Source: sector workbooks. *EBITDA excluding identified one-off items, over revenue. Revenue growth and net profit use the companies that reported both FY2022 and FY2025, so they can differ from the sector totals. Changes within ±0.5 points are not coloured. Click a sector for detail.");
  s.addNotes("Revenue growth a year is the compound rate between FY2022 and FY2025 for companies that reported both years.");

  s = content("r_one", "A handful of one-off items explain the odd years, so single-year growth can mislead", S2, "One-off items");
  const OO = [["energy", "Aramco", "9M 2026", 25902, "Gain on selling its stake in PRefChem, Malaysia"], ["telecom", "stc", "FY2024", 12885, "Gain on selling 51% of TAWAL, its towers company"], ["food", "Savola", "FY2024", 11555, "Gain when it distributed its Almarai shares"], ["finserv", "Kingdom Holding", "FY2022", 5874, "Gain on selling half of its Four Seasons stake"],
    ["utilities", "Saudi Electricity", "FY2024", -5687, "Settlement of past fuel costs"], ["services", "Jabal Omar", "FY2025", 2320, "Gains on selling land in Makkah"], ["materials", "Tasnee", "FY2025", 2029, "Gain when lenders waived debt"], ["telecom", "stc", "FY2024", -2577, "Cost of its early-retirement programme"], ["transportation", "flynas", "FY2025", -982, "Share award to management before listing"], ["realestate", "Al Akaria", "9M 2026", 640, "Non-cash gain on its stake in Riyadh Holding"], ["media", "MBC Group", "9M 2026", -576, "Fall in the market value of its Al Arabia stake"], ["health", "Dallah", "9M 2026", 366, "Gain on selling its Al-Faqih hospital stake"]];
  table(s, zebra([[TH("Company", "left"), TH("Period"), TH("SAR m"), TH("What it was", "left"), TH("Sector (click)", "left")], ...OO.map((r) => { L.use(r[0]); return [TD(r[1], { bold: true, fontSize: 11 }), TD(r[2], { align: "center", fontSize: 11 }), TD(sg(r[3], 0), { align: "center", bold: true, fontSize: 11, color: r[3] < 0 ? K.goldD : K.steel }), TD(r[4], { fontSize: 11 }), { text: [go("s_" + r[0], SN[r[0]])], options: { fontSize: 11, valign: "middle", margin: [0.03, 0.06, 0.03, 0.06] } }]; })]), 0.45, 1.35, 8.4, [1.6, 0.85, 0.95, 3.3, 1.7], [0.32].concat(Array(OO.length).fill(0.372)));
  card(s, 9.05, 1.35, 3.8, 1.62, "FY2024 looked better than it was", "Without the gains at stc and Savola, FY2024 profit outside Aramco would not have peaked where it did.", { fs: 11.5 });
  card(s, 9.05, 3.07, 3.8, 1.52, "FY2025 then looked worse", `stc and Savola alone took SAR ${bn(-(tk(D.contrib["FY2024>FY2025"], "7010") + tk(D.contrib["FY2024>FY2025"], "2050")), 0)}bn off profit in FY2025 as the gains dropped out.`, { fs: 11.5 });
  card(s, 9.05, 4.69, 3.8, 1.52, "What we do about it", "Margins in this deck leave out identified one-off items. Net profit is shown as reported, with the large items named.", { fs: 11.5 });
  source(s, "Source: One-off registers of the sector workbooks (2,566 items, each with its page). Amounts are before tax and minority shares, except stc's TAWAL gain and Savola's gain, as reported. The banks workbook does not list one-off items.");
  s.addNotes("These are the largest items by sector that change the reading of a year. The full registers are in the workbooks.");

  s = content("r_breadth", "More companies grew profit than not in every period, but the lead has narrowed", S2, "Breadth");
  const CK = [["FY2023", "FY2022>FY2023"], ["FY2024", "FY2023>FY2024"], ["FY2025", "FY2024>FY2025"], ["9M 2026", "9M2025>9M2026"]].map(([n, k]) => [n, D.contrib[k]]);
  ct(s, 0.45, 1.3, 4.0, "Companies with higher profit", "% of companies");
  s.addChart(pres.charts.BAR, [{ name: "Companies with higher profit", labels: CK.map((r) => r[0]), values: CK.map(([n, c]) => +(100 * c.rising / c.n).toFixed(0)) }], opts(0.35, 1.55, 4.15, 2.75, { dataLabelFormatCode: "0\"%\"", dataLabelFontSize: 11, valAxisMinVal: 0, valAxisMaxVal: 80, chartColors: [K.steel, K.steel, K.steel, K.gold], altText: "Column chart: share of companies with higher profit" }));
  ct(s, 4.6, 1.3, 3.6, "Companies with a loss", "number");
  s.addChart(pres.charts.BAR, [{ name: "Companies with a loss", labels: ["FY2022", "FY2023", "FY2024", "FY2025", "9M 2026"], values: [...P4, "9M2026"].map((p) => D.conc[p].losses) }], opts(4.5, 1.55, 3.8, 2.75, { dataLabelFormatCode: "0", dataLabelFontSize: 11, valAxisMinVal: 0, chartColors: [K.steel, K.steel, K.steel, K.steel, K.gold], altText: "Column chart: number of loss-making companies" }));
  card(s, 0.45, 4.42, 7.75, 1.86, "What it means", [`${CK.map(([n, c]) => `${c.rising} of ${c.n}`).join(", ")}: the count of companies with higher profit in FY2023, FY2024, FY2025 and 9M 2026.`, `Loss-makers rose from ${D.conc.FY2023.losses} in FY2023 to ${D.conc.FY2025.losses} in FY2025, about one company in four.`, "Every bank, telecom and pharma company earned more in FY2025 than in FY2022. In materials and durables, fewer than half did."], { fs: 11.5 });
  ct(s, 8.45, 1.3, 4.4, "Companies with higher profit, by sector");
  const bs = X.order.filter((k) => k !== "reits").map((k) => [k, c25.by_sector[k], c9.by_sector[k]]).sort((a, b) => b[1].rising / b[1].n - a[1].rising / a[1].n);
  table(s, zebra([[TH("Sector (click for detail)", "left", { fontSize: 9 }), TH("FY2022 to FY2025", "center", { fontSize: 9 }), TH("9M 2026", "center", { fontSize: 9 })], ...bs.map(([k, a, b]) => { L.use(k); const f = (r) => TD(`${r.rising} of ${r.n}`, { align: "center", fontSize: 9, color: r.rising / r.n >= 0.5 ? K.steel : K.goldD, margin: [0.01, 0.04, 0.01, 0.04] }); return [{ text: [go("s_" + k, SN[k])], options: { fontSize: 9, valign: "middle", margin: [0.01, 0.04, 0.01, 0.06] } }, f(a), f(b)]; })]), 8.45, 1.6, 4.4, [2.2, 1.2, 1.0], [0.24].concat(Array(bs.length).fill(0.212)));
  source(s, `Source: ${SRC_WB}. Same companies in both periods; a smaller loss counts as higher profit. REITs excluded. Gold = fewer than half of the sector's companies.`);
  s.addNotes("Loss counts use every company with a comparable result in that period, so they can differ slightly from the matched pairs.");

  s = content("r_conc", "Ten companies earn almost nine-tenths of all profit, and that has barely changed", S2, "Concentration");
  ct(s, 0.45, 1.3, 6.0, "Share of profit earned by the ten largest earners", "% of the profits of profitable companies");
  s.addChart(pres.charts.BAR, [{ name: "All companies", labels: PL, values: PA.map((p) => +(D.conc[p].top10 * 100).toFixed(0)) }, { name: "Without Aramco", labels: PL, values: PA.map((p) => +(D.conc[p].top10x * 100).toFixed(0)) }], opts(0.35, 1.55, 6.2, 3.3, { dataLabelFormatCode: "0\"%\"", dataLabelFontSize: 10.5, showLegend: true, legendPos: "b", valAxisMinVal: 0, chartColors: [K.steel, K.gold], altText: "Columns: share of profit earned by the ten largest earners" }));
  card(s, 0.45, 4.98, 6.0, 1.3, "Why it matters", "The index and the profit total say little about the typical company. In FY2025 the middle company earned SAR " + Math.round(D.conc.FY2025.median) + "m, against SAR 348bn at Aramco.");
  ct(s, 6.75, 1.3, 6.1, "The ten largest earners in FY2025", "SAR bn");
  const big = D.top10;
  table(s, zebra([[TH("Company", "left"), TH("FY2022"), TH("FY2025"), TH("Share of profits"), TH("9M 2026 on\n9M 2025")], ...big.map((r) => { L.use(r.s); return [TD(X.short(r), { bold: true, fontSize: 11 }), TD(bn(r.a), { align: "center", fontSize: 11 }), TD(bn(r.b), { align: "center", fontSize: 11, bold: true }), TD(pp(r.b / D.conc.FY2025.pos), { align: "center", fontSize: 11 }), TD(pc(r.y9 / r.x9 - 1), { align: "center", fontSize: 11, color: tcol(r.y9 / r.x9 - 1), bold: true })]; }),
    [TD("Ten largest", { bold: true, fontSize: 11, fill: { color: K.total } }), TD(bn(big.reduce((a, r) => a + r.a, 0)), { align: "center", fontSize: 11, bold: true, fill: { color: K.total } }), TD(bn(big.reduce((a, r) => a + r.b, 0)), { align: "center", fontSize: 11, bold: true, fill: { color: K.total } }), TD(pp(D.conc.FY2025.top10), { align: "center", fontSize: 11, bold: true, fill: { color: K.total } }), TD(pc(big.reduce((a, r) => a + r.y9, 0) / big.reduce((a, r) => a + r.x9, 0) - 1), { align: "center", fontSize: 11, bold: true, fill: { color: K.total } })]]), 6.75, 1.62, 6.1, [2.3, 0.85, 0.85, 1.05, 1.05], [0.4].concat(Array(11).fill(0.355)));
  links(s, ["energy", "banks", "telecom", "utilities", "materials"], SN);
  source(s, `Source: ${SRC_WB}. REITs excluded. The share is of the profits of companies in profit (SAR ${bn(D.conc.FY2025.pos, 0)}bn in FY2025); losses of SAR ${bn(-D.conc.FY2025.neg, 0)}bn are not deducted. The ten largest are picked again in each period for the chart.`);
  s.addNotes("Middle company = median attributable profit of 253 companies in FY2025.");

  s = content("r_9m", "Profit rose 30% in the first nine months of 2026, and three energy companies gave 97% of it", S2, "9M 2026: the headline");
  const B2 = blocks(c9, [["Aramco", () => tk(c9, "2222")], ["Petro Rabigh", () => tk(c9, "2380")], ["Bahri", () => tk(c9, "4030")], ["SABIC", () => tk(c9, "2010")], ["Banks", () => sec(c9, "banks")], ["Other materials", () => sec(c9, "materials") - tk(c9, "2010")], ["Media", () => sec(c9, "media")], ["Food", () => sec(c9, "food")], ["Consumer services", () => sec(c9, "services")], ["Financial services", () => sec(c9, "finserv")]]).sort((a, b) => b[1] - a[1]);
  ct(s, 0.45, 1.3, 7.7, "Change in net profit, 9M 2026 on 9M 2025", "SAR bn, same companies");
  s.addChart(pres.charts.BAR, [{ name: "Change in net profit", labels: B2.map((r) => r[0]), values: B2.map((r) => +(r[1] / 1000).toFixed(1)) }], opts(0.35, 1.52, 7.9, 4.75, { barDir: "bar", catAxisOrientation: "maxMin", dataLabelFormatCode: "+0.0;−0.0", barGapWidthPct: 32, chartColors: B2.map((r) => (r[1] < 0 ? K.gold : K.steel)), altText: "Bar chart: change in net profit by block, nine months 2026" }));
  const b9 = X.base(c9);
  [["9M 2025", b9], ["Change", c9.total], ["9M 2026", b9 + c9.total]].forEach(([t, v], i) => kpi(s, 8.45 + i * 1.5, 1.35, 1.4, 1.15, i === 1 ? sg(v / 1000, 0) : bn(v, 0), t, "SAR bn", i === 1 ? K.steel : K.navy));
  card(s, 8.45, 2.62, 4.4, 1.82, "The conflict raised energy profits", "Crude prices, refining margins and tanker rates all jumped after the Strait of Hormuz closed. Petro Rabigh went from a loss of SAR 3.3bn to a profit of SAR 6.7bn, and Bahri from SAR 1.5bn to SAR 10.0bn.", { fs: 11.5 });
  card(s, 8.45, 4.54, 4.4, 1.73, "Part of it is a one-off", `Aramco's figure holds a SAR 25.9bn gain on a disposal. Leaving out that one item, total profit would have risen by about ${pp((c9.total - 25902) / b9, 0)} instead of ${pp(c9.total / b9, 0)}.`, { fs: 11.5 });
  links(s, ["energy", "materials", "banks", "media", "food", "services"], SN);
  source(s, `Source: ${SRC_WB}. ${c9.n} companies that reported both nine-month periods; REITs excluded. The effect of the disposal is a simple deduction of the reported gain, before any tax.`);
  s.addNotes("Aramco +100,452; Petro Rabigh +9,995; Bahri +8,528 of +122,193 (SAR m).");

  s = content("r_9mx", "Beneath the energy windfall, profit was flat: banks and insurers up, consumer names down", S2, "9M 2026: beneath the headline");
  const xs = Object.entries(c9.by_sector).filter(([k]) => k !== "energy").map(([k, r]) => [k, k === "materials" ? r.d - tk(c9, "2010") : r.d]).sort((a, b) => b[1] - a[1]);
  ct(s, 0.45, 1.3, 7.3, "Change in net profit by sector, without energy and SABIC", "SAR m");
  s.addChart(pres.charts.BAR, [{ name: "Change in net profit", labels: xs.map(([k]) => (k === "materials" ? "Materials without SABIC" : SN[k])), values: xs.map((r) => Math.round(r[1])) }], opts(0.35, 1.5, 7.5, 4.8, { barDir: "bar", catAxisOrientation: "maxMin", catAxisLabelFontSize: 9.5, dataLabelFormatCode: "+#,##0;−#,##0;0", barGapWidthPct: 30, chartColors: xs.map((r) => (r[1] < 0 ? K.gold : K.steel)), altText: "Bar chart: change in net profit by sector without energy and SABIC" }));
  table(s, zebra([[TH("Net profit, SAR bn", "left"), TH("9M 2025"), TH("9M 2026"), TH("Change")], ...[["All companies", "all"], ["Without energy", "exEnergy"], ["Without energy and SABIC", "exEnergySabic"]].map(([n, k]) => { const v = g(k, "9M2025", "9M2026"); return [TD(n, { bold: true, fontSize: 11 }), TD(bn(NP[k]["9M2025"].v), { align: "center", fontSize: 11 }), TD(bn(NP[k]["9M2026"].v), { align: "center", fontSize: 11 }), TD(pc(v), { align: "center", bold: true, fontSize: 11, color: tcol(v) })]; })]), 8.0, 1.4, 4.85, [2.2, 0.9, 0.9, 0.85], 0.36);
  card(s, 8.0, 3.0, 4.85, 1.6, "Who gained", ["Banks added SAR 4.7bn, more than half of it at Al Rajhi", "Insurers recovered as motor losses shrank", "Utilities and software grew"], { fs: 11.5 });
  card(s, 8.0, 4.7, 4.85, 1.58, "Who lost", ["Media swung to a SAR 1.0bn loss as advertising fell", "Food fell on Ayyan's loss; services on fewer land sales", "Petrochemicals other than SABIC earned less"], { fs: 11.5 });
  links(s, ["banks", "insurance", "utilities", "software", "media", "food", "services", "materials"], SN);
  source(s, `Source: ${SRC_WB}; ${NP.exEnergySabic["9M2026"].n} companies without energy and SABIC.`);
  s.addNotes("Energy includes Aramco, Petro Rabigh, Bahri, ADES, Arabian Drilling and SARCO.");

  const NF = X.nf;
  s = content("r_debt", "Companies invested twice as much on weaker cash flow, so net debt rose by almost two-thirds", S2, "Investment and debt");
  ct(s, 0.45, 1.3, 6.1, "Operating cash flow and capital spending", "SAR bn, without energy and financials");
  s.addChart(pres.charts.BAR, [{ name: "Operating cash flow", labels: P4, values: P4.map((p) => +(NF("cfo", p) / 1000).toFixed(0)) }, { name: "Capital spending", labels: P4, values: P4.map((p) => +(NF("capex", p) / 1000).toFixed(0)) }], opts(0.35, 1.55, 6.3, 3.1, { dataLabelFormatCode: "#,##0", dataLabelFontSize: 10.5, showLegend: true, legendPos: "b", chartColors: [K.teal, K.gold], altText: "Columns: operating cash flow and capital spending without energy and financials" }));
  ct(s, 6.85, 1.3, 6.0, "Net debt at period end", "SAR bn, without energy and financials");
  const NDP = [...P4, "9M2026"], ut = (p) => X.sec.utilities.nd[p];
  s.addChart(pres.charts.BAR, [{ name: "Utilities", labels: ["2022", "2023", "2024", "2025", "Sep 2026*"], values: NDP.map((p) => +(ut(p) / 1000).toFixed(0)) }, { name: "Other sectors", labels: ["2022", "2023", "2024", "2025", "Sep 2026*"], values: NDP.map((p) => +((NF("nd", p) - ut(p)) / 1000).toFixed(0)) }], opts(6.75, 1.55, 6.15, 3.1, { barGrouping: "stacked", dataLabelPosition: "ctr", dataLabelColor: K.white, dataLabelFormatCode: "#,##0", dataLabelFontSize: 10.5, showLegend: true, legendPos: "b", chartColors: [K.purple, K.steel], altText: "Stacked columns: net debt of utilities and other sectors" }));
  const nd0 = NF("nd", "FY2022"), nd1 = NF("nd", "FY2025");
  card(s, 0.45, 4.78, 4.05, 1.5, "The power grid leads", `Utilities took ${pp((ut("FY2025") - ut("FY2022")) / (nd1 - nd0), 0)} of the rise in net debt to FY2025. Their capital spending almost tripled to SAR 94bn, and net debt was 5.4 times yearly EBITDA at 30 September 2026.`);
  card(s, 4.62, 4.78, 4.05, 1.5, "Others built and bought too", "Telecom, health care, retail and staples chains all carry more net debt than in FY2022. Real estate's free cash flow was negative in every period.");
  card(s, 8.79, 4.78, 4.05, 1.5, "Why it matters now", "Many loans carry a floating rate. The policy rate rose twice from September 2026, so debt will cost more in 2027 if rates stay there.");
  links(s, ["utilities", "telecom", "health", "staples", "retail", "realestate", "reits"], SN);
  source(s, `Source: sector workbooks (17 sectors; energy, banks, insurance, financial services and REITs left out). Net debt rose ${pp(ch(nd0, nd1), 0)} from end-2022 to end-2025. *September 2026 leaves out software, which has no comparable figure; it had net cash of SAR 1.1bn at end-2025.`);
  s.addNotes(`Capital spending ${bn(NF("capex", "FY2022"), 0)} to ${bn(NF("capex", "FY2025"), 0)}; operating cash flow ${bn(NF("cfo", "FY2022"), 0)} to ${bn(NF("cfo", "FY2025"), 0)} (SAR bn). SABIC's listed subsidiaries count twice.`);

  s = content("r_match", "Sector prices followed sector profits for three years, but far less in 2026", S2, "Prices against profits");
  const Q4 = { uu: [], ud: [], du: [], dd: [] };
  X.order.forEach((k) => { const m = D.matrix[k]; if (m.idx == null) return; Q4[(m.np > 0 ? "u" : "d") + (m.idx > 0 ? "u" : "d")].push(k); });
  const agree = Q4.uu.length + Q4.dd.length;
  const QB = [["uu", "Profit up, share prices up", K.posF, 0.45, 1.65], ["ud", "Profit up, share prices down", K.card, 4.6, 1.65], ["du", "Profit down, share prices up", K.card, 0.45, 4.35], ["dd", "Profit down, share prices down", K.negF, 4.6, 4.35]];
  text(s, "FY2022 to FY2025 profit against end-2022 to end-2025 sector index", 0.45, 1.3, 8.2, 0.28, { fontSize: 11.5, bold: true, color: K.navy });
  QB.forEach(([k, h, f, x, y]) => { const hh = k === "uu" || k === "ud" ? 2.6 : 1.95; box(s, x, y, 4.05, hh, f); text(s, `${h}: ${Q4[k].length}`, x + 0.18, y + 0.1, 3.7, 0.3, { fontSize: 12.5, bold: true, color: K.navy });
    text(s, Q4[k].sort((a, b) => D.matrix[b].idx - D.matrix[a].idx).flatMap((c, i, A) => { L.use(c); return [go("s_" + c, SN[c], { bold: true }), { text: `  index ${pc(D.matrix[c].idx, 0)}`, options: { color: K.ink, breakLine: i < A.length - 1 } }]; }), x + 0.18, y + 0.44, 3.7, hh - 0.5, { fontSize: 10, paraSpaceAfter: 0.5 }); });
  const yd = X.order.filter((k) => D.matrix[k].idx9 != null), ag9 = yd.filter((k) => (D.matrix[k].np9 > 0) === (D.matrix[k].idx9 > 0)).length, div9 = yd.filter((k) => D.matrix[k].np9 > 0 && D.matrix[k].idx9 < 0).length, div26 = X.order.filter((k) => D.matrix[k].np9 > 0 && D.matrix[k].idx26 < 0).length;
  kpi(s, 8.95, 1.35, 3.9, 1.25, `${agree} of 21`, "sectors: price and profit moved the same way", "over the three years to FY2025", K.steel);
  kpi(s, 8.95, 2.72, 3.9, 1.25, `${ag9} of 21`, "in 9M 2026, index to 30 September", `${nm(div9, true)} sectors earned more and still fell; ${nm(div26)} by year-end`, K.goldD);
  card(s, 8.95, 4.09, 3.9, 2.21, "Reading it", ["Results explained direction, not size: bank profit rose 48%, the bank index 6% (slide " + L.page("v_rerate") + ")", "In 2026 most prices fell whatever companies earned, as conflict, higher rates and thin trading came together", "This is a comparison of directions, not a test of cause. Slide " + L.page("c_link") + " does it company by company"], { fs: 11 });
  source(s, `Source: ${SRC_WB}; Argaam and Al Rajhi Capital for index levels. Profit of companies that reported both periods (REITs: 9M column uses H1 2026). Household & Personal Products has no index before 2024.`);
  s.addNotes("Matched profit is used for direction, so a company that joins a sector does not count as growth.");

  require("./company_slides.cjs")(L, D, X, { q, ch, SRC_WB });

  // ------------------------------------------------------------------ fourth quarter of 2026
  const S3 = "5 The fourth quarter of 2026", Q = D.q4, VS = D.val.mk.exAS, chg = (k) => Q[k][1] - Q[k][0], othQ = chg("rest") - chg("banks"), C26 = D.co.rows.filter((c) => c.s !== "reits" && c.yr[4] != null).sort((a, b) => b.yr[4] - a.yr[4]);
  if (!(Q.total[1] > Q.total[0] && chg("rest") < 0)) throw new Error("fourth quarter title");
  L.section(S3);
  s = content("after", `TASI lost ${pp(-D.idx.TASI.q4)} in the fourth quarter; the market's total value still rose, because Aramco gained`, S3, "The fourth quarter of 2026");
  box(s, 0.45, 1.27, 12.4, 0.36, K.negF, "label band"); text(s, "Market figures after the company results cut-off of 30 September. Results for FY2026 are due by the end of March 2027.", 0.65, 1.27, 12.0, 0.36, { fontSize: 11.5, bold: true, color: K.goldD, valign: "middle" });
  ct(s, 0.45, 1.75, 3.1, "TASI, month-end close", "points");
  const AF = D.monthly.slice(-4); s.addChart(pres.charts.BAR, [{ name: "TASI", labels: AF.map((r) => r[0].replace(" ", " 20").replace("Sep 2026", "30 Sep").replace("Oct 2026", "29 Oct").replace("Nov 2026", "30 Nov").replace("Dec 2026", "31 Dec")), values: AF.map((r) => Math.round(r[1])) }], opts(0.35, 2.0, 3.2, 2.75, { dataLabelFormatCode: "#,##0", dataLabelFontSize: 11, valAxisMinVal: 0, chartColors: [K.steel, K.gold, K.gold, K.gold], altText: "Column chart of TASI at 30 September, 29 October, 30 November and 31 December 2026" }));
  ct(s, 3.75, 1.75, 3.1, "Change in market value", "SAR bn, Q4");
  const MV4 = [["Aramco", chg("aramco")], ["Banks", chg("banks")], ["All others", othQ], ["Total", chg("total")]];
  s.addChart(pres.charts.BAR, [{ name: "Change in market value", labels: MV4.map((r) => r[0]), values: MV4.map((r) => Math.round(r[1])) }], opts(3.65, 2.0, 3.2, 2.75, { dataLabelFormatCode: "+#,##0;−#,##0;0", dataLabelFontSize: 11, chartColors: MV4.map((r, i) => (i === 3 ? K.navy : r[1] < 0 ? K.gold : K.steel)), altText: "Column chart: change in market value in the fourth quarter for Aramco, banks, all other companies and the total" }));
  table(s, zebra([[TH("Measure", "left"), TH("30 September"), TH("31 December")],
    ["TASI since end-2025", pc(D.idx.TASI.ytd9), pc(D.idx.TASI.chg["2026"])], ["Average daily trading in the quarter (SAR bn)", (q["2026Q3"].adtv / 1000).toFixed(1), (YE.adtv_q4 / 1000).toFixed(1)], ["Market value (SAR tn)", (Q.total[0] / 1000).toFixed(2), (Q.total[1] / 1000).toFixed(2)], ["Market value without Aramco (SAR tn)", (Q.rest[0] / 1000).toFixed(2), (Q.rest[1] / 1000).toFixed(2)],
    ["P/E without Aramco and SABIC", D.q4.pe_exAS.toFixed(1) + "x", VS.pe[5].toFixed(1) + "x"], ["Repo rate", "4.50%", YE.repo.toFixed(2) + "%"], ["Three-month interbank rate (SAIBOR)*", YE.saibor.sep.toFixed(2) + "%", YE.saibor.dec.toFixed(2) + "%"], ["Brent crude (USD a barrel)*", String(YE.brent.sep), String(YE.brent.dec30)]].map((r, i) => (i ? r.map((t, j) => TD(t, { bold: j !== 1, align: j ? "center" : "left", fontSize: 11 })) : r))), 7.05, 1.75, 5.8, [3.4, 1.2, 1.2], [0.32].concat(Array(8).fill(0.332)));
  card(s, 0.45, 4.9, 4.05, 1.38, "Almost everything else fell", `${Q.down} of ${Q.n} companies lost value in the quarter and the typical share fell ${pp(-Q.med, 0)}. Aramco rose ${pp(Q.px_aramco)}. It is about 70% of market value but a much smaller part of TASI.`);
  card(s, 4.62, 4.9, 4.05, 1.38, "Dearer money, thin trading", "The Saudi Central Bank raised its repo rate again on 9 December, to 4.75%. Two-thirds of the year's 42 sessions below SAR 3bn came in this quarter.");
  card(s, 8.79, 4.9, 4.06, 1.38, "Oil: down, then a late jump", "Brent reached about USD 118 at the end of October and was USD 87 on 30 December. It rose to about USD 90 on the last day, after the Saudi close, on reports of possible US strikes on Iran.");
  links(s, ["energy", "banks", "insurance", "capitalgoods"], SN);
  source(s, "Source: Argaam (index, trading, prices and market values, 31 December 2026); CMA bulletin (30 September); Saudi Central Bank notice (9 December 2026); Al Rajhi Capital daily reports (1 October and 31 December 2026) for SAIBOR and Brent; press reports for Brent on 31 December. *Latest reading: 30 December. Market value: our company-by-company total, equal to Argaam's.");
  s.addNotes(`Aramco ${sg(chg("aramco"), 0)}bn, banks ${sg(chg("banks"), 0)}bn, all others ${sg(othQ, 0)}bn, total ${sg(chg("total"), 0)}bn. TASI weights companies by free float, so a rise in Aramco adds much more to market value than to the index.`);

  const q4k = X.order.filter((k) => D.idx[k].q4 != null), upQ = q4k.filter((k) => D.idx[k].q4 > 0.002), flat = q4k.filter((k) => Math.abs(D.idx[k].q4) <= 0.002), up26 = X.order.filter((k) => D.idx[k].chg["2026"] > 0);
  if (upQ.join() !== "energy,household,utilities" || flat.join() !== "insurance,software" || up26.join() !== "energy,household,insurance") throw new Error("sector close " + upQ + "|" + flat + "|" + up26);
  s = content("q_sec", "Three of 22 sector indices rose in 2026; energy, utilities and household products gained in the fourth quarter", S3, "2026 by sector and share");
  const hx = (v) => TD(v == null ? "–" : pc(v), { align: "center", fontSize: 9.5, bold: v != null && Math.abs(v) > 0.02, color: tcol(v), fill: { color: shade(v) }, margin: [0.01, 0.04, 0.01, 0.04] }), i26 = X.order.slice().sort((a, b) => D.idx[b].chg["2026"] - D.idx[a].chg["2026"]);
  ct(s, 0.45, 1.28, 6.6, "Sector indices in 2026", "change, ranked by the full year");
  table(s, [[TH("Sector (click for detail)", "left", { fontSize: 9.5 }), TH("To 30\nSeptember", "center", { fontSize: 9.5 }), TH("Fourth\nquarter", "center", { fontSize: 9.5 }), TH("Full year\n2026", "center", { fontSize: 9.5 }), TH("Level at\nend-2026", "center", { fontSize: 9.5 })], ...i26.map((k) => { const x = D.idx[k]; L.use(k); return [{ text: [go("s_" + k, SN[k])], options: { fontSize: 9.5, margin: [0.01, 0.04, 0.01, 0.06], valign: "middle" } }, hx(x.ytd9), hx(x.q4), hx(x.chg["2026"]), TD(Math.round(x.lev[5]).toLocaleString("en-US"), { align: "center", fontSize: 9.5, margin: [0.01, 0.04, 0.01, 0.04] })]; }),
    [TD("TASI", { bold: true, fontSize: 9.5, fill: { color: K.total }, margin: [0.01, 0.04, 0.01, 0.06] }), ...[pc(D.idx.TASI.ytd9), pc(D.idx.TASI.q4), pc(D.idx.TASI.chg["2026"]), CLT].map((t) => TD(t, { align: "center", bold: true, fontSize: 9.5, fill: { color: K.total }, margin: [0.01, 0.04, 0.01, 0.04] }))]], 0.45, 1.56, 6.6, [2.9, 0.95, 0.9, 0.95, 0.9], [0.36].concat(Array(23).fill(0.198)));
  const five = (h, sub, L5, x) => { ct(s, x, 1.28, 2.75, h, sub); table(s, zebra([[TH("Share", "left"), TH("2026"), TH("Q4")], ...L5.map((c) => { const z = D.q4.px[c.t]; L.use(c.s); return [{ text: [go((c.s === "household" ? "s_" : "t_") + c.s, c.t === "4310" ? "Knowledge Econ. City" : X.tiny(c), { bold: true })], options: { fontSize: 10, margin: [0.01, 0.04, 0.01, 0.06], valign: "middle" } }, TD(pc(c.yr[4], 0), { align: "center", bold: true, fontSize: 10, color: tcol(c.yr[4]) }), TD(pc(z, 0), { align: "center", fontSize: 10, color: tcol(z) })]; })]), x, 1.56, 2.75, [1.55, 0.6, 0.6], [0.3].concat(Array(L5.length).fill(0.29))); };
  five("Best shares of 2026", "price change", C26.slice(0, 8), 7.3); five("Weakest shares", "price change", C26.slice(-8).reverse(), 10.1);
  card(s, 7.3, 4.35, 5.55, 1.95, "A broad fall, worst among small companies", [`${Q.y_down20} of ${Q.y_n} companies lost at least 20% in 2026 and ${Q.y_down40} lost at least 40%; ${Q.y_up} rose`, "Small companies fell 22%, mid-sized ones 5.9% and large ones 5.4%", "All 19 REITs fell, by 1% to 32%", "Advertising, recruitment and car rental shares took the sector indices at the bottom of the table down"], { fs: 11, ps: 3 });
  source(s, `Source: Argaam (sector index levels and share prices, 31 December 2026); Al Rajhi Capital (sector changes to 30 September); Asharq Al-Awsat, 30 December 2026 (company size groups). The fourth quarter is calculated from the two, so it is exact to about 0.1 points. Companies: those listed at end-2025, REITs left out. Price change without dividends. Household & Personal Products is one company, so its quarter is that company's share price.`);
  s.addNotes(`Argaam's own count, which also includes companies listed during 2026: 252 companies, 201 down and 51 up, 128 with a loss of at least 20%. Argaam's list of best shares also shows Saudi Vitrified Clay Pipes at +64%. That figure does not appear to allow for the company's capital reduction in 2026; on our adjusted prices the share fell by about half.`);

  // ------------------------------------------------------------------ 4. outlook
  const S4 = "6 Outlook for 2027";
  L.section(S4);
  L.divider("d4", "06", "Outlook for 2027", "Views and scenarios. These slides are kept apart from the reported results above", S4);
  s = content("o_levers", "2027 depends on three things: what companies earn, how much trades, and what investors pay", S4, "Three things that decide 2027");
  const rowH = 1.52, LV = [["Earnings", "Total 9M 2026 profit rose 30%, but was flat outside energy and SABIC", ["Oil output recovers: official and IMF projections see growth of 10.9% and 7.9% in 2027", "SABIC is selling its loss-making businesses", "Insurance prices and grid spending still support results"], ["Energy profit falls back if prices drop faster than volumes return", "Higher rates raise finance costs for utilities, REITs, developers", "Advertising and consumer demand stay weak"]],
    ["Liquidity", "SAR 3.4bn a day in the fourth quarter of 2026, little more than a third of the early-2024 peak", ["A higher foreign ownership limit: 70% of surveyed fund managers call it the main trigger", "All foreign investors can now buy directly (since 1 February 2026)", "Index weights could rise if limits change"], ["No decision on the 49% limit has been announced", "Foreign investors were net sellers in Q3 2026", "Three-month interbank rate near 5.9% competes with shares"]],
    ["Valuation", `P/E of ${VS.pe[5].toFixed(1)}x without Aramco and SABIC, against ${Math.min(...VS.pe.slice(1, 5)).toFixed(1)}x to ${Math.max(...VS.pe.slice(1, 5)).toFixed(1)}x at the four year-ends before`, ["Lower regional risk, if the conflict stays quiet after November's easing", "44% of surveyed managers say the market is undervalued", "Rates could peak in 2027"], ["Renewed conflict or closed sea lanes", "78% of surveyed managers expect one or two more rate rises", "A low P/E needs stable earnings; 26% of managers expect lower"]]];
  table(s, [[TH("", "left"), TH("Where it stands", "left", { fontSize: 11 }), TH("What could drive it up", "left", { fontSize: 11 }), TH("What might get in the way", "left", { fontSize: 11 })],
    ...LV.map(([h, w, u, d]) => [TD(h, { bold: true, fontSize: 15, color: K.navy, fill: { color: K.card } }), TD(w, { fontSize: 11.5 }), { text: L.bul(u), options: { fontSize: 11.5, valign: "middle", margin: [0.05, 0.08, 0.05, 0.08], fill: { color: K.posF } } }, { text: L.bul(d), options: { fontSize: 11.5, valign: "middle", margin: [0.05, 0.08, 0.05, 0.08], fill: { color: K.negF } } }])], 0.45, 1.35, 12.4, [1.4, 2.6, 4.3, 4.1], [0.34, rowH, rowH, rowH]);
  links(s, ["energy", "banks", "utilities", "reits", "insurance", "media", "finserv"], SN);
  source(s, "Source: Ministry of Finance budget statement FY2027 (24 November 2026); IMF World Economic Outlook, October 2026 (as reported); SNB Capital fund manager survey, Q4 2026 (15 December 2026); CMA; Argaam (fourth-quarter trading and year-end prices); Redwheel; Al Rajhi Capital; our reading of the sector workbooks.");
  s.addNotes("Survey answers show expectations and positioning. They are not flows and not a house forecast. Three-month SAIBOR was 5.54% on 30 September and 5.87% on 30 December 2026 (Al Rajhi Capital). The CMA P/E of the whole market was 14.5x on 30 September, the last one published.");

  s = content("o_views", "Forecasters see growth returning in 2027; investors expect it to show mainly in the second half", S4, "Dated views on 2027");
  const TAG = { "Official projection": K.steel, Forecast: K.teal, Survey: K.purple, "Investment opinion": K.goldD };
  const VW = [["Official projection", "Ministry of Finance, budget statement", "24 Nov 2026", "Real GDP −2.1% in 2026 and +10.9% in 2027. Budget deficit narrows from SAR 245bn to SAR 191bn (3.6% of GDP). Inflation 2.3%.", "Names geopolitics, sea lanes and long high rates as risks"],
    ["Forecast", "IMF, World Economic Outlook", "Oct 2026", "Saudi growth −3.3% in 2026 and +7.9% in 2027.", "Read through secondary reports"],
    ["Forecast", "S&P Global Ratings", "10 Dec 2026", "Saudi growth +7.3% in 2027 and +3.8% in 2028.", "Its base case has disruption lasting through 2027"],
    ["Survey", "SNB Capital, fund managers, Q4 2026", "15 Dec 2026", "50% positive on TASI in 2027 and 42% neutral. For the first half 62% are neutral and 31% negative. 41% expect stable earnings and 26% lower.", "Best sector: insurance (52%). Worst: petrochemicals (26%), banks (22%)"],
    ["Survey", "SNB Capital, oil and trading", "15 Dec 2026", "59% expect oil at USD 75 to 84.9. 56% expect flat daily trading and 28% higher.", "70% say foreign ownership limits are the main trigger for trading"],
    ["Investment opinion", "Northern Trust, in Arab News", "21 Dec 2026", "Shares trade near 13x earnings against 18x in the long run. Sees a rebound in the second half if tensions ease.", "Conditional on the conflict"],
    ["Investment opinion", "Redwheel, Gulf equities", "11 Dec 2026", "Gulf shares at 12.3x forward earnings against an average of 14x. Recovery depends on easing hostilities.", "Data to 30 November; covers the Gulf, not a TASI forecast"]];
  table(s, zebra([[TH("Kind", "left"), TH("Who", "left"), TH("Date"), TH("What it says", "left"), TH("Read it with this in mind", "left")], ...VW.map((r) => [TD(r[0], { bold: true, fontSize: 11, color: TAG[r[0]] }), TD(r[1], { fontSize: 11 }), TD(r[2], { fontSize: 11, align: "center" }), TD(r[3], { fontSize: 11 }), TD(r[4], { fontSize: 11, color: K.muted })])]), 0.45, 1.35, 12.4, [1.5, 2.3, 1.05, 4.75, 2.8], [0.32].concat(Array(VW.length).fill(0.615)));
  text(s, "We found no index target for 2027 published by a brokerage in the sources we could open.", 0.45, 6.1, 12.4, 0.24, { fontSize: 10.5, italic: true, color: K.muted });
  links(s, ["energy", "materials", "insurance", "banks"], SN);
  source(s, "Source: as named in the table; links are in the appendix. These are other parties' views, not our forecasts, and they use different dates, coverage and assumptions.");
  s.addNotes("IMF figures were read through secondary reports. S&P through an Argaam article. SNB survey through Argaam and Zawya.");

  s = content("o_sens", "Earnings and the multiple each matter: small moves in both change the index a lot", S4, "What different outcomes would mean");
  const PE = [-0.15, -0.1, 0, 0.1, 0.2], EG = [-0.1, 0, 0.1, 0.2], p0 = VS.pe[5];
  if (Math.abs(VS.pe[4] / p0 - 1.2) > 0.01) throw new Error("sensitivity anchor");
  ct(s, 0.45, 1.32, 8.1, "TASI level for each mix of earnings and P/E", `arithmetic from the close of 31 December 2026: ${CLT} points`);
  const cell = (pe, e) => CL * (1 + pe) * (1 + e);
  table(s, [[TH("Change in earnings", "left", { fontSize: 11 }), ...PE.map((p) => TH((p ? "P/E " + pc(p, 0) : "P/E unchanged") + "\n(" + (p0 * (1 + p)).toFixed(1) + "x*)", "center", { fontSize: 11 }))], ...EG.map((e) => [TD(e === 0 ? "No change" : pc(e, 0), { bold: true, fontSize: 12, fill: { color: K.card } }), ...PE.map((p) => { const v = cell(p, e), c = v / CL - 1; return { text: [{ text: (Math.round(v / 50) * 50).toLocaleString("en-US"), options: { fontSize: 14, bold: true, color: K.ink, breakLine: true } }, { text: pc(c, 0), options: { fontSize: 10, color: tcol(c) } }], options: { align: "center", valign: "middle", margin: CMx, fill: { color: shade(c) } } }; })])], 0.45, 1.68, 8.1, [1.85, 1.25, 1.25, 1.25, 1.25, 1.25], [0.46, 0.7, 0.7, 0.7, 0.7]);
  card(s, 0.45, 5.08, 8.1, 1.2, "How to use it", `Pick a view on earnings and a view on the multiple, and read the level. The grid does not say which mix is likely. For scale: a P/E 20% higher is where the market without Aramco and SABIC stood at end-2025 (${VS.pe[4].toFixed(1)}x). It was ${VS.pe[2].toFixed(1)}x at end-2023.`, { fs: 11.5 });
  const near = (pe, e) => (Math.round(cell(pe, e) / 50) * 50).toLocaleString("en-US");
  card(s, 8.75, 1.35, 4.1, 1.55, "Lower for longer", `Energy earnings fall back, rates stay high and the multiple drops another 15%: with earnings down 10% the arithmetic gives about ${near(-0.15, -0.1)}.`, { fs: 11.5, fill: K.negF });
  card(s, 8.75, 3.0, 4.1, 1.55, "Muddling through", `Flat earnings at today's multiple leave the index near ${near(0, 0)}, where 2026 ended.`, { fs: 11.5 });
  card(s, 8.75, 4.65, 4.1, 1.63, "Recovery and opening", `Oil volumes return, earnings grow 10% and a higher ownership limit lifts the multiple by 10%: about ${near(0.1, 0.1)}.`, { fs: 11.5, fill: K.posF });
  source(s, `Source: we calculate from the TASI close of 31 December 2026 (Argaam). Level = ${CLT} × (1 + change in P/E) × (1 + change in earnings), rounded to 50. *The same change applied to the P/E of the market without Aramco and SABIC, ${p0.toFixed(1)}x. Illustration only, not a forecast. It assumes the whole index moves by the same proportion.`);
  s.addNotes("The grid uses changes, not levels, because the whole-market P/E is dominated by Aramco, whose weight in TASI is much smaller. An energy earnings change alone would move TASI by less than the grid suggests.");

  s = content("o_watch", "What to watch in 2027, and where the detail sits", S4, "What to watch in 2027");
  const WT = [["Oil exports and the Strait of Hormuz", "Decides Aramco, Bahri and Petro Rabigh, and with them total profit", ["energy"], "All year"], ["Foreign ownership limit (49%)", "The review could bring new money and index weight; no decision yet", ["banks", "finserv"], "No date set"], ["Policy rate, now 4.75%", "Raises costs for floating-rate borrowers and tests bank margins", ["utilities", "reits", "realestate", "banks"], "Each rate decision"],
    ["New capital rules for insurers", "Risk-based capital starts; five insurers were below the solvency minimum", ["insurance"], "2027; UCA appeal on 3 February"], ["Bank funding", "Loans stand at 107% of deposits, so lending growth depends on new funding", ["banks"], "Quarterly results"], ["Saudi Electricity's build-out", "SAR 195bn of commitments, and debt rising faster than profit", ["utilities"], "Quarterly results"],
    ["SABIC and petrochemical margins", "Whether losses end once the disposals close", ["materials"], "Results from Q4 2026"], ["Advertising recovery", "MBC and Al Arabia need it to return to profit", ["media"], "From March 2027, a year after the slump"], ["Contract and debt dates", "Ground services contract ends; Emaar Economic City repays SAR 835m", ["transportation", "realestate"], "March and April 2027"]];
  table(s, zebra([[TH("Watch", "left"), TH("Why it matters", "left"), TH("Sector detail (click)", "left"), TH("When", "left")], ...WT.map((r) => [TD(r[0], { bold: true, fontSize: 11.5 }), TD(r[1], { fontSize: 11.5 }), { text: r[2].flatMap((k, i, A) => { L.use(k); return [go("s_" + k, SN[k])].concat(i < A.length - 1 ? [{ text: ", " }] : []); }), options: { fontSize: 11.5, valign: "middle", margin: [0.03, 0.06, 0.03, 0.06] } }, TD(r[3], { fontSize: 11.5 })])]), 0.45, 1.35, 12.4, [3.0, 4.9, 2.4, 2.1], [0.32].concat(Array(WT.length).fill(0.51)));
  source(s, "Source: sector workbooks (watch points in the filings to 30 September 2026); CMA; Saudi Central Bank; Ministry of Finance. The list is our selection.");
  s.addNotes("Insurance: UCA is under a liquidation order and its appeal is to be heard on 3 February 2027. Saudi Ground Services loses a major customer contract from March 2027. Emaar Economic City has SAR 835m due in April 2027.");
};
const CMx = [0.03, 0.05, 0.03, 0.05];
