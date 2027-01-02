// Section 4: company by company. Share prices, results and what investors pay, for every company except the REITs.
module.exports = function (L, D, X, H) {
  const { pres, K, content, text, card, kpi, ct, opts, TH, TD, zebra, table, links, source, box, go, bar } = L;
  const { bn, pc, pp, sg, nm, n0, SN } = X, C = D.co, R = C.rows, { SRC_WB } = H;
  const S = "4 Company by company", SRC_PX = "Argaam share prices and share counts";
  const T = Object.fromEntries(R.map((r) => [r.t, r])), ALL = R.filter((r) => r.s !== "reits");
  const thin = [0.01, 0.05, 0.01, 0.05], c = (t, o = {}) => TD(t, Object.assign({ align: "center", fontSize: 9.5, margin: thin }, o)), l = (t, o = {}) => c(t, Object.assign({ align: "left" }, o));
  const x1 = (v) => (v == null ? "loss" : v > 199 ? ">199x" : v.toFixed(1) + "x"), x2 = (v) => (v == null ? "–" : v.toFixed(2) + "x"), med = (a) => { const b = a.slice().sort((p, q) => p - q), m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };
  const page = (r) => (r.s === "household" ? "s_" : "t_") + r.s, co = (r, o = {}) => ({ text: [go(page(r), X.tiny(r), { bold: true })], options: Object.assign({ fontSize: 9.5, margin: [0.01, 0.04, 0.01, 0.06], valign: "middle" }, o) });
  const ch = (v, d = 0, o = {}) => c(v == null ? "–" : pc(v, d), Object.assign({ bold: true, color: v == null ? K.muted : v < 0 ? K.goldD : K.steel }, o));
  const star = (r, i) => { const e = r.ni[i ? 5 : 1]; return e != null && Math.abs(r.one[i] / e) >= 0.2 ? "*" : ""; };
  const ni = (r, i, o = {}) => { const v = r.ni[i ? 5 : 1]; return c(v == null ? "–" : n0(v) + star(r, i), Object.assign({ color: v < 0 ? K.goldD : K.ink }, o)); };
  const pe = (r, i, o = {}) => c(r.ni[i] == null || r.mv[i] == null ? "–" : x1(r.pe[i]), Object.assign({ color: r.pe[i] == null ? K.muted : K.ink }, o));
  const gr = (r) => (r.ni[1] > 0 && r.ni[5] != null ? r.ni[5] / r.ni[1] - 1 : null);
  const grt = (r) => { const g = gr(r); return g == null ? (r.ni[1] == null || r.ni[5] == null ? "–" : r.ni[5] > 0 ? "to profit" : "loss") : r.ni[5] <= 0 ? "to loss" : g > 2 ? (g + 1).toFixed(1) + "x" : pc(g, 0); };
  const ONE = "*One-off items in the workbook are at least a fifth of the figure.", WIN = "Prices to 31 December 2026; results: FY2022 and the 12 months to September 2026.";
  const need = (ok, m) => { if (!ok) throw new Error("company section: " + m); };
  const fits = (t, w, fs, n) => need(L.lines(t, w - 0.12, fs) <= n, "too long: " + t);
  const DT = ["End-2022", "End-2023", "End-2024", "End-2025", "End-2026"], PR = ["2022", "2023", "2024", "2025", "2026"], ds = C.dist, lk = C.link;
  let s;
  L.section(S);
  L.divider("d6", "04", "Company by company", "Which shares and results did best and worst, how far results explain share prices, and what investors pay for each company", S);

  // ------------------------------------------------------------------ averages and spread
  s = content("c_dist", `The typical share lost ${pp(-ds.med, 0)} since end-2022; ${ds.dbl} big winners held the simple average at ${pc(ds.mean, 0)}`, S, "The typical share");
  ct(s, 0.45, 1.3, 6.2, "Companies by change in share price", `end-2022 to end-2026, ${ds.n} companies`);
  const BL = ["Down over 50%", "Down 25–50%", "Down 0–25%", "Up 0–25%", "Up 25–50%", "Up 50–100%", "More than doubled"];
  s.addChart(pres.charts.BAR, [{ name: "Companies", labels: BL, values: ds.bands }], opts(0.35, 1.55, 6.3, 3.35, { dataLabelFormatCode: "0", dataLabelFontSize: 11, barGapWidthPct: 22, chartColors: BL.map((b) => (/^Down/.test(b) ? K.gold : K.steel)), altText: "Columns: number of companies by change in share price since end-2022" }));
  ct(s, 6.9, 1.3, 5.95, "Average change by period", "companies listed at the start of each period");
  table(s, zebra([[TH("Period", "left"), TH("Companies"), TH("Typical\n(median)"), TH("Simple\naverage"), TH("Shares\nthat rose"), TH("Best"), TH("Worst")],
    ...C.yr.map((y, i) => [TD(PR[i], { bold: true, fontSize: 10.5 }), c(String(y.n), { fontSize: 10.5 }), ch(y.med, 0, { fontSize: 10.5 }), ch(y.mean, 0, { fontSize: 10.5 }), c(`${y.up} (${pp(y.up / y.n, 0)})`, { fontSize: 10.5 }), c(pc(y.best, 0), { fontSize: 10.5 }), c(pc(y.worst, 0), { fontSize: 10.5 })]),
    [TD("Since end-2022", { bold: true, fontSize: 10.5, fill: { color: K.total } }), ...[c(String(ds.n)), ch(ds.med), ch(ds.mean), c(`${ds.up} (${pp(ds.up / ds.n, 0)})`), c(pc(Math.max(...ALL.map((r) => r.p22 ?? -1)), 0)), c(pc(Math.min(...ALL.map((r) => r.p22 ?? 9)), 0))].map((x) => { Object.assign(x.options, { fontSize: 10.5, bold: true, fill: { color: K.total } }); return x; })]]),
    6.9, 1.62, 5.95, [1.3, 0.8, 0.75, 0.75, 0.95, 0.7, 0.7], [0.42].concat(Array(6).fill(0.34)));
  text(s, `Half of all companies ended between ${pc(ds.q1, 0)} and ${pc(ds.q3, 0)}. Only ${pp(ds.up / ds.n, 0)} rose. 2023 was the one period in which most shares gained; in 2025 nine in ten fell, and in 2026 eight in ten.`, 6.9, 4.2, 5.95, 0.62, { fontSize: 11.5 });
  need(C.yr.every((y, i) => (y.up / y.n > 0.5) === (i === 1)) && Math.round((1 - C.yr[3].up / C.yr[3].n) * 10) === 9 && Math.round((1 - C.yr[4].up / C.yr[4].n) * 10) === 8, "period text");
  [[pc(ds.med, 0), "typical share", `half did better, half worse; ${ds.up} of ${ds.n} rose`, K.goldD], [pc(ds.mean, 0), "simple average", `${pc(ds.mean_wo, 0)} without the ${ds.dbl} shares that more than doubled`, K.steel], [pc(ds.vw, 0), "weighted by market value", `${pc(ds.vwx, 0)} without Aramco`, K.goldD], [String(ds.half), "shares lost more than half", `${ds.dbl} more than doubled`, K.goldD]]
    .forEach(([b, a, u, k], i) => kpi(s, 0.45 + i * 3.14, 5.05, 2.98, 1.2, b, a, u, k));
  links(s, ["materials", "capitalgoods", "insurance", "food"], SN);
  source(s, `Source: ${SRC_PX}. Price change only, without dividends, adjusted for splits, bonus shares and rights issues. REITs left out: ${ds.nall} companies, of which ${ds.n} were listed at end-2022. The window starts at end-2022, the first date with a full year of profit to set against the price.`);
  s.addNotes("Simple average gives every company the same weight. The value-weighted figure uses market value at end-2022. Median = the company in the middle of the ranking.");

  // ------------------------------------------------------------------ the typical company's results
  const ty = C.typ.y, z0 = ty[0], z4 = ty[4], dpe = z4.pe / z0.pe - 1;
  need(Math.abs(z4.ni / z0.ni - 1) < 0.02 && dpe < -0.25 && dpe > -0.3, "typical title");
  s = content("c_typ", "The typical company earns what it did in 2022, and investors pay over a quarter less for those earnings", S, "The typical company's results");
  const YL = ["FY2022", "FY2023", "FY2024", "FY2025", "12m Sep 26"];
  ct(s, 0.45, 1.3, 4.1, "Net profit of the typical company", "median, SAR m");
  s.addChart(pres.charts.BAR, [{ name: "Median net profit", labels: YL, values: ty.map((y) => +y.ni.toFixed(1)) }], opts(0.35, 1.55, 4.2, 2.35, { dataLabelFormatCode: "0", dataLabelFontSize: 10.5, chartColors: [K.steel], altText: "Columns: median net profit by period" }));
  ct(s, 4.75, 1.3, 4.1, "P/E of the typical profitable company", "median, end of period");
  s.addChart(pres.charts.BAR, [{ name: "Median P/E", labels: DT, values: ty.map((y) => +y.pe.toFixed(1)) }], opts(4.65, 1.55, 4.2, 2.35, { dataLabelFormatCode: "0.0\"x\"", dataLabelFontSize: 10.5, chartColors: [K.gold], altText: "Columns: median price-earnings ratio by date" }));
  const tr = (n, f, o = {}) => [TD(n, { bold: true, fontSize: 10.5, margin: thin }), ...ty.map((y) => c(f(y), Object.assign({ fontSize: 10.5 }, o)))];
  table(s, zebra([[TH(`Same ${C.typ.n} companies in every period`, "left"), ...YL.map((t) => TH(t))], tr("Sales growth, typical company", (y) => (y.rev == null ? "–" : pc(y.rev, 1))), tr("Companies that raised profit", (y) => (y.up == null ? "–" : `${y.up} of ${C.typ.n}`)), tr("Companies in loss", (y) => String(y.loss)), tr("Net margin, typical company†", (y) => pp(y.nm)), tr("Return on equity, typical company", (y) => pp(y.roe)), tr("Price-to-book (P/B), typical company", (y) => x2(y.pb)), tr("Average profit without Aramco and SABIC, SAR m", (y) => n0(Math.round(y.meanx)))]),
    0.45, 4.05, 8.4, [3.4, 1.0, 1.0, 1.0, 1.0, 1.0], [0.3].concat(Array(7).fill(0.275)));
  card(s, 9.05, 1.35, 3.8, 4.93, "What the averages say", [
    `Sales kept growing, but more slowly: ${pc(ty[1].rev, 1)} in FY2023 and ${pc(z4.rev, 1)} in the last 12 months`,
    `Margins gave it back. The typical net margin went from ${pp(z0.nm)} to ${pp(z4.nm)}`,
    `The median profit is SAR ${z4.ni.toFixed(0)}m, against SAR ${z0.ni.toFixed(0)}m in FY2022`,
    `The average tells another story: without Aramco and SABIC it rose ${pp(z4.meanx / z0.meanx - 1, 0)}, because banks and a few large companies grew`,
    `About a quarter of companies lose money in most years: ${z0.loss} of ${C.typ.n} in FY2022 and ${z4.loss} now`,
    `So the fall in the typical share price is mostly a lower P/E: ${x1(z0.pe)} then, ${x1(z4.pe)} now`], { fs: 12, ps: 8 });
  links(s, ["banks", "materials", "food", "staples", "health"], SN);
  source(s, `Source: ${SRC_WB}; ${SRC_PX}. ${C.typ.n} companies with a share price, sales and profit at every date, REITs left out. Medians are taken separately for each line. P/E uses profitable companies only; the last column sets the price of 31 December 2026 against those 12 months. †${C.typ.nnf} companies without financials. Growth in the last column is 12 months to September 2026 against FY2025.`);
  s.addNotes("The set is constant, so new listings do not change the averages. The median P/E is of the companies that made a profit at each date.");

  // ------------------------------------------------------------------ best and worst shares
  const Q = ALL.filter((r) => r.p22 != null).sort((a, b) => b.p22 - a.p22), TOP = Q.slice(0, 15), BOT = Q.slice(-15).reverse();
  const WHY = { 1303: "Transformer demand; gross margin up from 22% to 38%", 7040: "Carries other operators' international calls; new capital in 2024", 1321: "Large pipeline projects; gross margin up from 11% to 28%", 2320: "More towers and steel structures; gross margin 12% to 24%", 2200: "From a loss to profit on Saudi Aramco pipe orders",
    2370: "Sales up 22% a year; UAE business back in profit", 2110: "Earns from its 50% of Midal Cables; own business loses money", 7200: "Data-centre projects lift sales, not profit; P/E did the rest", 1320: "Added pipe maker GPC; gross margin up from 14% to 25%", 8200: "Reinsurance result up every year; provision release in 2026", 8230: "Savings products grew; health back in profit in 2026",
    4142: "Cable demand; gross margin up from 9% to 16%", 2230: "Medicine distribution grew; lower charges for bad debts", 2300: "New paper machines and exports", 4030: "Tanker rates soared in the conflict; profit up tenfold", 8010: "Revenue almost doubled; strong medical result", 1212: "Pharmaceuticals grew; debt cut by four-fifths",
    2001: "Sales fell every year; acquisitions written off", 1201: "Plants closed; auditor flags going-concern doubt", 6014: "Sales per restaurant fell; P/E went from 31x to 21x", 4210: "Less advertising and printing; costly content rights", 6050: "Fish farming, wholesale and retail all stopped", 8260: "Motor claims above premiums; solvency ratio 2.9%", 3050: "Weak cement margins; new Jazan line built with debt",
    2310: "Lower prices, dearer feedstock, plant write-downs", 6012: "Lost catering and Hajj contracts; equity wiped out", 2350: "Sold below cost in every period", 4270: "Goodwill written off; auditor flags going-concern doubt", 6002: "Fewer restaurants, lower sales in each", 3060: "Dearer fuel; low-margin clinker exports", 2360: "Clay pipe sales halved; large plant write-downs", 4220: "A loss in every year; SAR 835m of debt due in April 2027", 8170: "Large losses since FY2025; solvency 40% below the minimum", 3090: "Sales down 27% in 9M 2026; one of two lines not in full use", 4001: "FY2022 held SAR 719m of disposal gains; now thin margins", 2281: "Expansion paid for with debt; interest costs tripled" };
  const cw = [1.72, 1.62, 0.72, 0.85, 0.78, 0.74, 0.8, 0.62, 0.62, 3.93];
  const rank = (id, title, short, rows, msg, lk0, note) => {
    s = content(id, title, S, short);
    table(s, zebra([[TH("Company", "left"), TH("Sector", "left"), TH("Value\nSAR bn"), TH("Price since\nend-2022"), TH("Price since\nend-2021"), TH("Profit\nFY2022"), TH("Profit last\n12 months"), TH("P/E\n2022"), TH("P/E\nnow"), TH("What is behind it", "left")],
      ...rows.map((r) => { const w = WHY[r.t]; need(w, "no reason for " + r.t); fits(w, cw[9], 9.5, 1); fits(X.tiny(r), cw[0], 9.7, 1); return [co(r), l(X.SS[r.s]), c(r.mv[5].toFixed(1)), ch(r.p22, 0, { fill: { color: r.p22 > 0 ? K.posF : K.negF } }), ch(r.p21), ni(r, 0), ni(r, 1), pe(r, 1), pe(r, 5), l(w)]; })]),
      0.45, 1.35, 12.4, cw, [0.4].concat(Array(15).fill(0.267)));
    bar(s, 5.86, msg, 0.42); links(s, lk0, SN);
    source(s, `Source: ${SRC_PX}; ${SRC_WB}. Price change without dividends. SAR m unless stated. ${WIN} “loss” = no P/E because the company lost money. ${ONE} ${note}`); };
  const EQ = ["1303", "1321", "2320", "2200", "2370", "2110", "1320", "4142"], upT = TOP.filter((r) => r.ni[5] > r.ni[1]).length, lossB = BOT.filter((r) => r.ni[5] < 0).length;
  need(TOP.filter((r) => EQ.includes(r.t)).length === 8 && upT === 14 && lossB === 11, `top ${upT} bottom ${lossB}`);
  const pt = TOP.filter((r) => r.pe[1] && r.pe[5]), lower = pt.filter((r) => r.pe[5] < r.pe[1]).length;
  rank("c_top", "Eight of the fifteen best shares make pipes, cables, towers or transformers", "The fifteen best shares", TOP, `Profit did most of the work: ${upT} of the 15 earn more than in 2022, and ${lower} of the ${pt.length} with a P/E at both dates now have a lower one.`, ["capitalgoods", "materials", "insurance", "health", "energy", "telecom", "software"], "Saudi Cable has no meaningful price-to-book because its equity is negative.");
  s.addNotes("These fifteen are the only shares listed at end-2022 that more than doubled. Two changed their capital in the period, so their earlier prices are adjusted: Saudi Cable (rights issue, fourth quarter of 2026) and GO Telecom.");
  const nMat = BOT.filter((r) => r.s === "materials").length, nFood = BOT.filter((r) => ["services", "food"].includes(r.s)).length;
  rank("c_bot", `Eleven of the fifteen worst shares belong to companies that now lose money`, "The fifteen worst shares", BOT, `${nm(nMat, true)} of the 15 are materials companies and ${nm(nFood)} run restaurants. All ${nm(BOT.filter((r) => r.ni[1] > 0).length)} that made a profit in FY2022 now earn less or lose money.`, ["materials", "services", "media", "staples", "insurance", "realestate"], "");
  need(BOT.filter((r) => r.ni[1] > 0).every((r) => r.ni[5] < r.ni[1]) && BOT.filter((r) => ["services", "food"].includes(r.s)).every((r) => r.s === "services") && TOP.every((r) => r.p22 > 1) && Q[15].p22 <= 1, "bottom text");
  s.addNotes("The loss at Emaar Economic City is smaller than in FY2022, but it still loses money.");

  // ------------------------------------------------------------------ best and worst results
  const G = ALL.filter((r) => r.p22 != null && r.ni[1] >= 50 && r.ni[5] != null).sort((a, b) => gr(b) - gr(a)), GU = G.slice(0, 12), GD = G.slice(-12).reverse();
  need(GU.filter((r) => r.p22 > 0).length === 11 && GU.find((r) => r.p22 < 0).t === "4009" && GD.every((r) => r.p22 < 0), "growth title");
  s = content("c_res", "Eleven of the twelve fastest profit growers rose in price; all twelve with the steepest profit falls lost value", S, "Best and worst results");
  [["Fastest growth in profit", GU, 0.45], ["Steepest fall in profit", GD, 6.73]].forEach(([h, rows, x]) => { ct(s, x, 1.3, 6.12, h, "FY2022 to the last 12 months, SAR m");
    table(s, zebra([[TH("Company", "left"), TH("FY2022"), TH("Last 12\nmonths"), TH("Change"), TH("Share\nprice"), TH("P/E\n2022"), TH("P/E\nnow")], ...rows.map((r) => [co(r), ni(r, 0), ni(r, 1), c(grt(r), { bold: true, color: gr(r) < 0 ? K.goldD : K.steel }), ch(r.p22, 0, { fill: { color: r.p22 > 0 ? K.posF : K.negF } }), pe(r, 1), pe(r, 5)])]), x, 1.6, 6.12, [1.92, 0.75, 0.8, 0.75, 0.7, 0.6, 0.6], [0.4].concat(Array(12).fill(0.262))); });
  const cheaper = GU.filter((r) => r.pe[5] < r.pe[1]).length;
  card(s, 0.45, 5.28, 6.12, 1.02, "Growth was rewarded, but at a lower price per riyal of profit", `${nm(cheaper, true)} of the 12 have a lower P/E than at end-2022. Saudi German Health fell although its profit quadrupled. Al Akaria's profit is almost all a one-off gain.`, { fs: 11 });
  card(s, 6.73, 5.28, 6.12, 1.02, "Most of the falls are petrochemicals, cement and media", `${nm(GD.filter((r) => r.s === "materials").length, true)} of the 12 are materials companies. SABIC's loss includes the cost of leaving businesses.`, { fs: 11 });
  links(s, ["capitalgoods", "health", "insurance", "materials", "media", "finserv"], SN);
  source(s, `Source: ${SRC_WB}; ${SRC_PX}. Companies with at least SAR 50m of profit in FY2022 (${G.length}), so that small starting figures do not lead the list. Change above three times is shown as a multiple of FY2022 profit. ${ONE} Impairments are not counted as one-off items.`);
  s.addNotes("Ranked by the change in 12-month profit to September 2026 against FY2022.");

  // ------------------------------------------------------------------ share price by profit outcome
  const O = [["doubled", "Profit doubled or more"], ["to profit", "From loss to profit"], ["up 25-100", "Profit up 25–100%"], ["up 0-25", "Profit up 0–25%"], ["down 0-50", "Profit down 0–50%"], ["down 50+", "Profit down over 50%"], ["to loss", "From profit to loss"], ["loss both", "Loss in both"]];
  s = content("c_link", `Few shares rose without better profit: where profit fell, only ${lk.pd.up} of ${lk.pd.n} shares rose`, S, "Share prices against results");
  const OL = O.map(([k, n]) => `${n} (${lk.b[k].n})`), oc = O.map(([k]) => lk.b[k]);
  ct(s, 0.45, 1.3, 5.2, "Typical change in share price", "median, end-2022 to end-2026");
  s.addChart(pres.charts.BAR, [{ name: "Typical change", labels: OL, values: oc.map((b) => +(b.med * 100).toFixed(1)) }], opts(0.35, 1.52, 5.3, 4.75, { barDir: "bar", valAxisMinVal: -62, valAxisMaxVal: 95, catAxisOrientation: "maxMin", catAxisLabelFontSize: 10.5, dataLabelFormatCode: "+0\"%\";−0\"%\"", dataLabelFontSize: 10.5, barGapWidthPct: 35, chartColors: oc.map((b) => (b.med < 0 ? K.gold : K.steel)), altText: "Bars: median share price change by what happened to profit" }));
  ct(s, 5.85, 1.3, 3.0, "Shares that rose", "% of the group");
  s.addChart(pres.charts.BAR, [{ name: "Shares that rose", labels: O.map((a) => a[1]), values: oc.map((b) => Math.round(b.up / b.n * 100)) }], opts(5.85, 1.52, 2.9, 4.75, { barDir: "bar", catAxisOrientation: "maxMin", catAxisHidden: true, dataLabelFormatCode: "0\"%\"", dataLabelFontSize: 10.5, barGapWidthPct: 35, chartColors: [K.steelL], altText: "Bars: share of companies whose price rose, by what happened to profit" }));
  kpi(s, 9.0, 1.35, 1.86, 1.42, `${lk.pu.up} of ${lk.pu.n}`, "rose", "where profit improved", K.steel); kpi(s, 10.99, 1.35, 1.86, 1.42, `${lk.pd.up} of ${lk.pd.n}`, "rose", "where profit got worse", K.goldD);
  table(s, zebra([[TH("Link with the share price*", "left"), TH("Strength")], [TD("Change in profit", { bold: true, fontSize: 10.5 }), c(lk.c_profit.toFixed(2).replace("-", "−"), { fontSize: 10.5 })], [TD("Growth in sales", { bold: true, fontSize: 10.5 }), c(lk.c_rev.toFixed(2).replace("-", "−"), { fontSize: 10.5 })], [TD("P/E at the start", { bold: true, fontSize: 10.5 }), c(lk.c_pe.toFixed(2).replace("-", "−"), { fontSize: 10.5 })]]), 9.0, 2.9, 3.85, [2.85, 1.0], 0.28);
  card(s, 9.0, 4.15, 3.85, 2.13, "Reading it", ["A company needed to double its profit, or leave losses behind, for its share to rise more often than not", `Even with better profit the typical share lost ${pp(-lk.pu.med, 0)}, as P/Es fell`, "The P/E at the start said little over the whole window (slide " + L.page("c_start") + " looks at each period)"], { fs: 11, ps: 3 });
  need(oc[0].up / oc[0].n > 0.5 && oc[1].up / oc[1].n > 0.5 && oc.slice(2).every((b) => b.up / b.n < 0.5) && lk.pu.med < 0, "outcome text");
  links(s, ["capitalgoods", "materials", "health", "insurance", "food"], SN);
  source(s, `Source: ${SRC_PX}; ${SRC_WB}. ${WIN} ${lk.n} of ${ds.n} companies; ${ds.n - lk.n} lack a comparable year. Number of companies in brackets. “Improved” includes smaller losses. *Rank correlation across companies: 1 = same order, 0 = no link. Profit change is measured against market value at end-2022.`);
  s.addNotes(`Without a comparable FY2022 or 12-month figure: ${lk.missing.join(", ")}. Correlation is a link, not proof of cause.`);

  // ------------------------------------------------------------------ timing
  const tm = C.time, FL = ["Largest falls in profit", "Smaller falls", "Little change", "Smaller rises", "Largest rises"], sh = (v) => (v > 0.02 ? K.posF : v < -0.02 ? K.negF : K.white);
  need(tm.every((t) => t.same[4] - t.same[0] > 0.2 && t.c > 0.25) && tm.slice(0, 3).every((t) => t.cn < 0.25 && t.cn < t.c), "timing");
  s = content("c_time", "Prices moved with profit in the same period; a period later the link was weaker", S, "When prices react to results");
  ct(s, 0.45, 1.3, 7.6, "Typical share price change by change in profit", "median; companies in five equal groups");
  const hc = (t, k) => ({ text: t, options: Object.assign({}, TH("").options, { colspan: k }) });
  table(s, [[{ text: "Change in profit, year on year", options: Object.assign({}, TH("", "left").options, { rowspan: 2 }) }, hc("In the same period", 4), hc("In the following period", 3)], [...["2023", "2024", "2025", "2026"], ...["2024", "2025", "2026"]].map((t, i) => TH(t, "center", i > 3 ? { fill: { color: K.goldD } } : {}))]
    .concat(FL.map((n, i) => [TD(n, { bold: true, fontSize: 11 }), ...tm.map((t) => ch(t.same[i], 0, { fontSize: 11, fill: { color: sh(t.same[i]) } })), ...tm.slice(0, 3).map((t) => ch(t.next[i], 0, { fontSize: 11, fill: { color: sh(t.next[i]) } }))]), [[TD("Gap, top less bottom group", { bold: true, fontSize: 10.5, fill: { color: K.total } }), ...tm.map((t) => c(sg((t.same[4] - t.same[0]) * 100, 0) + " pts", { bold: true, fontSize: 10.5, fill: { color: K.total } })), ...tm.slice(0, 3).map((t) => c(sg((t.next[4] - t.next[0]) * 100, 0) + " pts", { bold: true, fontSize: 10.5, fill: { color: K.total } }))],
      [TD("Strength of the link*", { bold: true, fontSize: 10.5, fill: { color: K.total } }), ...tm.map((t) => c(t.c.toFixed(2), { bold: true, fontSize: 10.5, fill: { color: K.total } })), ...tm.slice(0, 3).map((t) => c(t.cn.toFixed(2), { bold: true, fontSize: 10.5, fill: { color: K.total } }))]]), 0.45, 1.62, 8.0, [2.4, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8], [0.3, 0.3].concat(Array(5).fill(0.42), [0.34, 0.34]));
  text(s, `Example: the fifth of companies whose profit rose most in 2023 gained ${pp(tm[0].same[4], 0)} that year; the fifth whose profit fell most lost ${pp(-tm[0].same[0], 0)}. In 2024 the same two groups went ${pc(tm[0].next[4], 0)} and ${pc(tm[0].next[0], 0)}.`, 0.45, 5.15, 8.0, 0.5, { fontSize: 11.5 });
  bar(s, 5.82, "In every period the group with the largest rise in profit did best, even in 2025 and 2026, when all five groups fell.", 0.44);
  need(tm.every((t) => Math.max(...t.same) === t.same[4]) && tm[2].same.every((v) => v < 0) && tm[3].same.every((v) => v < 0), "timing bar");
  card(s, 8.7, 1.35, 4.15, 4.3, "What this means", ["Prices seem to react while profit is being earned. By the time full-year figures are public, much of the move has happened",
    `The gap in the same period was ${Math.min(...tm.map((t) => Math.round((t.same[4] - t.same[0]) * 100)))} to ${Math.max(...tm.map((t) => Math.round((t.same[4] - t.same[0]) * 100)))} points between the best and worst groups`, `In the following period it was ${Math.min(...tm.slice(0, 3).map((t) => Math.round((t.next[4] - t.next[0]) * 100)))} to ${Math.max(...tm.slice(0, 3).map((t) => Math.round((t.next[4] - t.next[0]) * 100)))} points, and smallest in 2026`, "The market's direction mattered more than either: in 2025 even the best group lost 15%, and in 2023 nearly every group gained"], { fs: 12.5, ps: 9 });
  need(Math.round(tm[2].same[4] * 100) === -15 && tm[0].same.filter((v) => v > 0).length === 4, "timing text");
  links(s, ["banks", "materials", "capitalgoods", "software"], SN);
  source(s, `Source: ${SRC_PX}; ${SRC_WB}. ${tm.map((t) => t.n).join(", ")} companies. Profit change is measured against market value at the start of the period; for 2026 the profit change is the 12 months to September 2026 against FY2025, and the price change is the full year. *Rank correlation: 1 = same order, 0 = no link. Full-year results are published by the end of March, so part of the following period includes the announcement.`);
  s.addNotes("Groups are rebuilt each year from all companies listed at the start of the period, REITs left out.".replace("rebuilt", "formed again"));

  // ------------------------------------------------------------------ where price and profit disagree
  const A1 = ALL.filter((r) => r.p22 < 0 && r.p22 != null && r.ni[1] >= 30 && r.ni[5] != null && gr(r) >= 0.4).sort((a, b) => b.mv[5] - a.mv[5]), A2 = ALL.filter((r) => r.p22 >= 0.1 && r.mv[5] >= 1 && r.ni[1] > 0 && r.ni[5] != null && r.ni[5] < r.ni[1]).sort((a, b) => b.mv[5] - a.mv[5]);
  const mp = C.pe[4].med, below = A1.filter((r) => r.pe[5] < mp).length, up2 = A2.filter((r) => r.pe[5] > r.pe[1]).length;
  need(A1.length === 19 && A2.length === 6 && A1.every((r) => r.pe[5] < r.pe[1]) && up2 === 5, `gap ${A1.length} ${A2.length} ${up2}`);
  s = content("c_gap", `${nm(A1.length, true)} companies earn at least 40% more than in 2022, yet their shares fell`, S, "Where price and profit disagree");
  const gt = (x, y, w, cw1, rows, rh) => table(s, zebra([[TH("Company", "left"), TH("Value\nSAR bn"), TH("Profit\nchange"), TH("Share\nprice"), TH("P/E\n2022"), TH("P/E\nnow")], ...rows.map((r) => [co(r, { fontSize: 10 }), c(r.mv[5].toFixed(1), { fontSize: 10 }), c(grt(r) + star(r, 1), { bold: true, fontSize: 10, color: gr(r) < 0 ? K.goldD : K.steel }), ch(r.p22, 0, { fontSize: 10 }), pe(r, 1, { fontSize: 10 }), pe(r, 5, { fontSize: 10, bold: true })])]), x, y, w, cw1, [0.4].concat(Array(rows.length).fill(rh)));
  ct(s, 0.45, 1.3, 6.1, "Profit up, share down", "profit up 40% or more since FY2022"); gt(0.45, 1.6, 6.1, [2.2, 0.8, 0.85, 0.8, 0.7, 0.75], A1, 0.226);
  ct(s, 6.75, 1.3, 6.1, "Profit down, share up", "price up 10% or more, value at least SAR 1bn"); gt(6.75, 1.6, 6.1, [2.2, 0.8, 0.85, 0.8, 0.7, 0.75], A2, 0.272);
  card(s, 6.75, 4.05, 6.1, 2.23, "How to read the two lists", [`On the left the P/E fell in every case, and ${below} of ${A1.length} now trade below the typical company's ${x1(mp)} (slide ${L.page("c_pe")}). Six are banks and three are cement makers, two sectors whose margins are under pressure`,
    "Dallah's and Yamama's profits include large gains on sales", `On the right the P/E rose in ${up2} of ${A2.length}: the price looks past current profit, to mines, data centres or asset values`, "A low P/E is a question to answer, not proof that a share is cheap"], { fs: 11, ps: 3 });
  need(A1.filter((r) => r.s === "banks").length === 6 && A1.filter((r) => r.s === "materials").length === 3 && ["4004", "3020"].every((t) => star(T[t], 1)), "gap card");
  text(s, "Largest companies first. Rankings by value, not by size of the gap.", 6.75, 3.68, 6.1, 0.28, { fontSize: 10, color: K.muted });
  links(s, ["banks", "materials", "health", "software", "finserv"], SN);
  source(s, `Source: ${SRC_WB}; ${SRC_PX}. ${WIN} Left: at least SAR 30m of profit in FY2022. ${ONE} Kingdom Holding's FY2022 profit included a SAR 5.9bn gain on part of its Four Seasons stake. Savola's figures reflect its 2024 share issue and the handover of Almarai to its shareholders.`);
  s.addNotes("This lists differences between price and reported profit. It is not a view on what any share is worth.");

  // ------------------------------------------------------------------ the largest companies
  const BG = R.filter((r) => r.p22 != null && r.ni[1] != null && r.ni[5] != null).sort((a, b) => b.mv[5] - a.mv[5]).slice(0, 25), eps = (r) => (r.ni[1] > 0 && r.ni[5] > 0 ? r.ni[5] / r.sh[5] / (r.ni[1] / r.sh[1]) - 1 : null);
  const BK = BG.filter((r) => r.s === "banks"), both = BG.filter((r) => eps(r) != null), fell = both.filter((r) => r.pe[5] < r.pe[1]).length;
  need(BK.every((r) => eps(r) > 0.3 && r.pe[5] < r.pe[1]), "banks in the largest 25");
  s = content("c_big", `Among the 25 largest companies, bank profits per share rose ${pp(Math.min(...BK.map(eps)), 0)} to ${pp(Math.max(...BK.map(eps)), 0)} and every bank's P/E fell`, S, "The 25 largest companies");
  const big = (rows, x) => table(s, zebra([[TH("Company", "left"), TH("Value\nSAR bn"), TH("Share\nprice"), TH("Profit per\nshare"), TH("P/E\nchange"), TH("P/E\n2022"), TH("P/E\nnow")], ...rows.map((r) => { const e = eps(r), d = e == null ? null : r.pe[5] / r.pe[1] - 1; return [co(r), c(n0(+r.mv[5].toFixed(r.mv[5] < 100 ? 1 : 0))), ch(r.p22), c(e == null ? (r.ni[5] <= 0 ? "to loss" : "to profit") : e > 2 ? (e + 1).toFixed(1) + "x" : pc(e, 0), { bold: true, color: e == null ? K.muted : e < 0 ? K.goldD : K.steel, fill: { color: e == null ? K.white : e > 0 ? K.posF : K.negF } }), c(d == null ? "–" : pc(d, 0), { bold: true, color: d == null ? K.muted : d < 0 ? K.goldD : K.steel, fill: { color: d == null ? K.white : d > 0 ? K.posF : K.negF } }), pe(r, 1), pe(r, 5)]; })]), x, 1.35, 6.12, [1.92, 0.75, 0.7, 0.8, 0.75, 0.6, 0.6], [0.4].concat(Array(rows.length).fill(0.262)));
  big(BG.slice(0, 13), 0.45); big(BG.slice(13), 6.73);
  card(s, 0.45, 5.28, 6.12, 1.02, "Share price = profit per share × P/E", `P/E fell at ${fell} of the ${both.length} companies with a profit at both dates: profit per share did better than the share price.`, { fs: 11 });
  card(s, 6.73, 5.28, 6.12, 1.02, "Higher P/E on lower profit", `${both.filter((r) => r.pe[5] > r.pe[1] && eps(r) < 0).map((r) => X.tiny(r)).join(", ").replace(/, ([^,]*)$/, " and $1")}: price fell less than profit, or rose.`, { fs: 11 });
  links(s, ["banks", "energy", "materials", "telecom", "utilities"], SN);
  source(s, `Source: ${SRC_PX}; ${SRC_WB}. The 25 most valuable companies that were listed at end-2022 with results for both periods. ${WIN} Profit per share uses shares at each date, so new shares lower it. Banks after Tier 1 sukuk, Saudi Electricity after its perpetual instrument.`);
  s.addNotes("Price change is adjusted for splits and rights issues. (1 + change in profit per share) × (1 + change in P/E) = 1 + price change.");

  // ------------------------------------------------------------------ spread of P/E and P/B
  const PB = C.pe, u15 = PB.map((y) => (y.b[1] + y.b[2]) / y.n), lw = PB.map((y) => y.low / y.npb);
  need(Math.round(u15[4] * 100) === 37 && Math.round(lw[4] * 1000) === 245, "P/E spread title " + u15[4] + " " + lw[4]);
  s = content("c_pe", `More than a third of companies trade below 15 times earnings, against ${pp(u15[0], 0)} at end-2022, and almost one in four below book value`, S, "How P/Es are spread");
  ct(s, 0.45, 1.3, 7.3, "Companies by P/E", "% of companies with results at each date");
  const BD = [["Loss-making", (b) => b[0], K.muted], ["Below 15x", (b) => b[1] + b[2], K.steel], ["15x to 30x", (b) => b[3] + b[4], K.teal], ["Above 30x", (b) => b[5] + b[6], K.gold]];
  s.addChart(pres.charts.BAR, BD.map(([n, f]) => ({ name: n, labels: DT, values: PB.map((y) => +(f(y.b) / y.n * 100).toFixed(1)) })), opts(0.35, 1.55, 7.4, 3.0, { barGrouping: "percentStacked", dataLabelPosition: "ctr", dataLabelColor: K.white, dataLabelFormatCode: "0", dataLabelFontSize: 10.5, showLegend: true, legendPos: "b", barGapWidthPct: 40, chartColors: BD.map((b) => b[2]), altText: "Stacked columns: share of companies by price-earnings band at each date" }));
  ct(s, 7.95, 1.3, 4.9, "Companies priced below book value", "% of companies");
  s.addChart(pres.charts.BAR, [{ name: "Below book value", labels: DT, values: lw.map((v) => +(v * 100).toFixed(1)) }], opts(7.85, 1.55, 5.0, 3.0, { dataLabelFormatCode: "0\"%\"", dataLabelFontSize: 10.5, chartColors: [K.gold], altText: "Columns: share of companies with a price-to-book ratio below one" }));
  table(s, zebra([[TH("At each date", "left"), ...DT.map((t) => TH(t))], ...[["Companies with results", (y) => String(y.n)], ["P/E of the typical profitable company", (y) => x1(y.med)], ["Middle half of profitable companies", (y) => `${y.q[0].toFixed(0)}x to ${y.q[2].toFixed(0)}x`], ["P/B of the typical company", (y) => x2(y.medpb)]].map(([n, f]) => [TD(n, { bold: true, fontSize: 10.5, margin: thin }), ...PB.map((y) => c(f(y), { fontSize: 10.5 }))])]), 0.45, 4.7, 7.3, [2.8, 0.9, 0.9, 0.9, 0.9, 0.9], [0.29].concat(Array(4).fill(0.27)));
  const LB = ALL.filter((r) => r.pb[5] && r.pb[5] < 1), lbs = (k) => LB.filter((r) => r.s === k).length;
  card(s, 7.95, 4.7, 4.9, 1.6, `Who trades below book: ${LB.length} companies`, [`${lbs("materials")} are materials companies and ${lbs("insurance")} insurers; ${LB.filter((r) => r.ni[5] < 0).length} lose money`, `Typical return on equity is only ${pp(med(LB.map((r) => r.roe[5])))}`, "Large ones: Saudi Electricity, Saudi Awwal Bank and Kingdom Holding"], { fs: 11, ps: 3 });
  need(PB[4].low === LB.length && LB.sort((a, b) => b.mv[5] - a.mv[5]).slice(0, 3).map((r) => r.t).join() === "5110,1060,4280", "below book");
  links(s, ["materials", "insurance", "banks", "realestate", "finserv"], SN);
  source(s, `Source: ${SRC_PX}; ${SRC_WB}. All companies listed at each date, so the set grows from ${PB[0].n} to ${PB[4].n}; REITs left out. P/E on profit of the year or last 12 months. P/B counts companies with positive equity (${PB[0].npb} to ${PB[4].npb}).`);
  s.addNotes(`Exact counts by band at each date (loss, below 10x, 10–15x, 15–20x, 20–30x, 30–50x, 50x and above): ${PB.map((y, i) => DT[i] + ": " + y.b.join(", ")).join("; ")}.`);

  // ------------------------------------------------------------------ did cheap shares do better
  const SV = C.start;
  need(SV.slice(1).every((v) => v.g[0] > v.g[1] && v.g[1] > v.g[2]) && SV[0].g[0] < SV[0].g[2] && SV.every((v) => Math.abs(v.c) < 0.3), "start");
  s = content("c_start", "Since 2024 the shares with the lowest P/Es have held up best, but the P/E alone explained little", S, "Did cheap shares do better?");
  ct(s, 0.45, 1.3, 8.0, "Typical share price change by P/E at the start of the period", "median, %");
  const SL = [["Loss-making", (v) => v.loss, K.steelL], ["Lowest third by P/E", (v) => v.g[0], K.steel], ["Middle third", (v) => v.g[1], K.teal], ["Highest third by P/E", (v) => v.g[2], K.gold]];
  s.addChart(pres.charts.BAR, SL.map(([n, f, k]) => ({ name: n, labels: PR.slice(1), values: SV.map((v) => +(f(v) * 100).toFixed(1)) })), opts(0.35, 1.55, 8.1, 3.3, { dataLabelFormatCode: "+0;−0;0", dataLabelFontSize: 10, showLegend: true, legendPos: "b", barGapWidthPct: 45, chartColors: SL.map((a) => a[2]), altText: "Clustered columns: median share price change by starting price-earnings ratio" }));
  table(s, zebra([[TH("At the start of the period", "left"), ...PR.slice(1).map((t) => TH(t))], ...[["Lowest third: P/E up to", (v) => x1(v.cut[0])], ["Highest third: P/E above", (v) => x1(v.cut[1])], ["Companies (of which loss-making)", (v) => `${v.n} (${v.nloss})`], ["Link between P/E and the price change*", (v) => v.c.toFixed(2).replace("-", "−")]].map(([n, f]) => [TD(n, { bold: true, fontSize: 10.5, margin: thin }), ...SV.map((v) => c(f(v), { fontSize: 10.5 }))])]), 0.45, 4.95, 8.0, [3.2, 1.2, 1.2, 1.2, 1.2], [0.28].concat(Array(4).fill(0.262)));
  const gp = (v) => Math.round(v.g[0] * 100) - Math.round(v.g[2] * 100);
  card(s, 8.7, 1.35, 4.15, 4.93, "What this means", [`In 2023, when almost everything rose, the dearest third led by ${-gp(SV[0])} points`, `Since then the cheapest third has done better each time: by ${gp(SV[1])} points in 2024, ${gp(SV[2])} in 2025 and ${gp(SV[3])} in 2026`,
    "The gap is small next to the spread between single shares. A low P/E cushioned the fall; it did not prevent it", "Loss-making shares gained most in 2023 with the dearest third, and fell most in 2025 and 2026", "Four periods are too few for a rule. One reading: with high rates and thin trading, investors paid less for distant growth"], { fs: 12, ps: 8 });
  need(SV[0].loss >= SV[0].g[2] && SV[2].loss < Math.min(...SV[2].g) && SV[3].loss < Math.min(...SV[3].g), "loss makers");
  links(s, ["banks", "software", "health", "capitalgoods"], SN);
  source(s, `Source: ${SRC_PX}; ${SRC_WB}. P/E = market value at the start of the period ÷ profit of the year just ended. Profitable companies in three equal groups, formed again for each period. REITs left out. *Rank correlation: −1 = the lower the P/E, the better the price change; 0 = no link.`);
  s.addNotes("The full-year profit used for the starting P/E was published in the first quarter of the following period, so this is a description, not a tradable rule.");

  // ------------------------------------------------------------------ price-to-book by return on equity
  const RB = C.roe, RN = ["Loss", "0–5%", "5–10%", "10–15%", "15–20%", "20–30%", "Over 30%"], ED = [-1e9, 0, 0.05, 0.1, 0.15, 0.2, 0.3], bnd = (r) => { let i = 0; ED.forEach((e, j) => { if (r.roe[5] >= e) i = j; }); return RB[i].pb[1]; };
  need(RB.every((b) => b.pb[1] < b.pb[0]), "return bands");
  s = content("c_roe", "Investors still pay more for higher returns, but less than in 2022 at every level", S, "What investors pay for returns");
  ct(s, 0.45, 1.3, 6.2, "Price-to-book of the typical company by return on equity", "x");
  s.addChart(pres.charts.BAR, [["End-2022", 0, K.steelL], ["End-2026", 1, K.steel]].map(([n, i]) => ({ name: n, labels: RN, values: RB.map((b) => +b.pb[i].toFixed(2)) })), opts(0.35, 1.55, 6.3, 3.0, { dataLabelFormatCode: "0.00", dataLabelFontSize: 9, showLegend: true, legendPos: "b", barGapWidthPct: 40, chartColors: [K.steelL, K.steel], altText: "Clustered columns: median price-to-book ratio by level of return on equity, end-2022 and end-2026" }));
  table(s, zebra([[TH("Return on equity", "left"), ...RN.map((t) => TH(t))], [TD("Companies, 2022", { bold: true, fontSize: 10, margin: thin }), ...RB.map((b) => c(String(b.n[0]), { fontSize: 10 }))], [TD("Companies, 2026", { bold: true, fontSize: 10, margin: thin }), ...RB.map((b) => c(String(b.n[1]), { fontSize: 10 }))], [TD("P/E, 2022", { bold: true, fontSize: 10, margin: thin }), ...RB.map((b) => c(b.pe[0] == null ? "–" : x1(b.pe[0]), { fontSize: 10 }))], [TD("P/E, 2026", { bold: true, fontSize: 10, margin: thin }), ...RB.map((b) => c(b.pe[1] == null ? "–" : x1(b.pe[1]), { fontSize: 10 }))]]), 0.45, 4.7, 6.2, [1.44].concat(Array(7).fill(0.68)), [0.28].concat(Array(4).fill(0.27)));
  const LG = ALL.filter((r) => r.mv[5] >= 5 && r.pb[5] && r.roe[5] != null && r.roe[5] >= 0).sort((a, b) => b.pb[5] / bnd(b) - a.pb[5] / bnd(a)), HI = LG.slice(0, 8), LO = LG.slice(-8).reverse();
  const HW = { 7200: "Data-centre growth priced in", 1111: "Trading income has fallen", 6015: "Pays out nearly all its profit", 2082: "Heavy investment in new plants", 4013: "New hospitals opening", 4100: "Makkah mall and hotels", 1303: "Transformer orders", 1211: "Gold and aluminium growth", 8313: "Revenue up 64% in 9M 2026", 7203: "Profit 2.6 times its 2022 level" };
  const LW = { 4030: "Freight windfall may not last", 2380: "Four years of losses before 2026", 4321: "Net debt SAR 17bn; thin cash", 1010: "Margin under pressure", 5110: "Return set by regulation", 7030: "High debt; low return", 4020: "Profit is a one-off gain", 4300: "Net debt rising", 4280: "Profit far below asset values", 4004: "Almost half the profit is a one-off", 1020: "Lowest return of the ten banks" };
  const ot = (h, sub, rows, y, why) => { ct(s, 6.9, y, 5.95, h, sub); table(s, zebra([[TH("Company", "left"), TH("Return on\nequity"), TH("P/B"), TH("Typical P/B at\nthat return"), TH("Point to weigh", "left")], ...rows.map((r) => { need(why[r.t], "no note for " + r.t + " " + r.n); fits(why[r.t], 2.05, 9.5, 1); return [co(r), c(pp(r.roe[5], 0)), c(x2(r.pb[5]), { bold: true }), c(x2(bnd(r))), l(why[r.t])]; })]), 6.9, y + 0.28, 5.95, [1.55, 0.7, 0.65, 0.95, 2.1], [0.36].concat(Array(rows.length).fill(0.222))); };
  ot("Priced well above their level of return", "value above SAR 5bn", HI, 1.3, HW); ot("Priced well below it", "", LO, 3.84, LW);
  links(s, ["banks", "materials", "utilities", "realestate", "software"], SN);
  source(s, `Source: ${SRC_PX}; ${SRC_WB}. Prices of 31 December 2026. Return on equity = profit of the 12 months to September 2026 ÷ equity of that date. Medians of all companies with positive equity, REITs left out. The two lists rank P/B against the median of the same return band, for profitable companies worth at least SAR 5bn. The notes on the right summarise the sector workbooks.`);
  s.addNotes("The bands compare companies with similar returns; they do not allow for growth, debt or risk, which also justify a higher or lower price.");

  // ------------------------------------------------------------------ highest and lowest P/E
  const PX = ALL.filter((r) => r.mv[5] >= 5 && r.ni[5] != null), PP = PX.filter((r) => r.pe[5]).sort((a, b) => b.pe[5] - a.pe[5]), PH = PP.slice(0, 10), PL = PP.slice(-10).reverse();
  const PW = { 4310: "Still building; one land sale made the profit", 7200: "Data-centre sales up, margin down", 4018: "Swap losses; two hospitals being built", 2082: "Heavy investment; profit comes later", 2250: "Petrochemical joint ventures earn little", 1810: "Recovering from a loss in 2024",
    1111: "Trading fell while spending rose", 4017: "New units lose money; staff costs outgrew sales", 2290: "Profit recovering from a very low 2025", 2083: "Fuel costs rose faster than sales",
    4030: "Tanker rates soared in the conflict", 2380: "Refining windfall after four years of losses", 4321: "Net debt SAR 17bn; high interest cost", 1010: "Lending margin falling; loans outgrow deposits", 4020: "Almost all of the profit is a one-off gain", 4004: "Almost half of the profit is a one-off gain", 2050: "Almarai stake handed to shareholders; debt cut", 4280: "Profit is small against its asset values", 1211: "Priced for growth in gold and aluminium", 1080: "Bank; profit lower than in 2024" };
  PL.forEach((r) => { if (r.s === "banks" && !PW[r.t]) PW[r.t] = `Bank; profit up ${pp(gr(r), 0)} since 2022, share ${pc(r.p22, 0)}`; });
  const nb = PL.filter((r) => r.s === "banks").length; need(nb === 4, "banks among the lowest: " + nb);
  s = content("c_ext", "The highest P/Es mark thin or delayed profits; the lowest mark banks and windfalls", S, "Highest and lowest P/Es");
  [["Ten highest P/Es", PH, 0.45], ["Ten lowest P/Es", PL, 6.73]].forEach(([h, rows, x]) => { ct(s, x, 1.3, 6.12, h, "profitable companies worth at least SAR 5bn, 31 December 2026");
    table(s, zebra([[TH("Company", "left"), TH("Value\nSAR bn"), TH("P/E"), TH("P/B"), TH("What sits behind it", "left")], ...rows.map((r) => { need(PW[r.t], "no P/E note for " + r.t + " " + r.n); fits(PW[r.t], 2.75, 9.5, 1); return [co(r), c(r.mv[5].toFixed(1)), c(x1(r.pe[5]) + star(r, 1), { bold: true }), c(x2(r.pb[5])), l(PW[r.t])]; })]), x, 1.6, 6.12, [1.6, 0.62, 0.6, 0.55, 2.75], [0.4].concat(Array(10).fill(0.325))); });
  card(s, 0.45, 5.35, 6.12, 0.95, "A high P/E is often a low E", `Return on equity is below 10% at ${nm(PH.filter((r) => r.roe[5] < 0.1).length)} of the ten. The price rests on profit still to come.`, { fs: 11 });
  card(s, 6.73, 5.35, 6.12, 0.95, "A low P/E can be a high E that will not repeat", `${nm(nb, true)} are banks. Bahri, Petro Rabigh, Al Akaria and Dallah earned far more than in a normal year.`, { fs: 11 });
  links(s, ["banks", "energy", "health", "realestate", "software"], SN);
  source(s, `Source: ${SRC_PX}; ${SRC_WB}. ${PP.length} profitable companies worth at least SAR 5bn; ${PX.length - PP.length} more lose money and have no P/E. Profit of the 12 months to September 2026. ${ONE}`);
  s.addNotes("Petro Rabigh and Bahri earned most of their 12-month profit in 2026, when the regional conflict raised refining margins and tanker rates.");

  // ------------------------------------------------------------------ sector by sector
  const SE = C.sec, ks = X.order.filter((k) => SE[k].np >= 3), neg = ks.filter((k) => SE[k].med < 0).length, posK = ks.filter((k) => SE[k].med > 0);
  need(posK.join() === "telecom" && ks.length === 20 && SE.utilities.med > -0.01, "sectors with a rising typical share: " + posK);
  s = content("c_sec", "The typical share rose in only one of 20 sectors, telecom; utilities came out level", S, "Best, typical and worst by sector");
  const sc = (k) => { L.use(k); return { text: [go("s_" + k, SN[k])], options: { fontSize: 9.5, margin: [0.01, 0.04, 0.01, 0.06], valign: "middle" } }; };
  const nmx = (t, v) => { const r = T[t]; return r ? [co(r, { fontSize: 9.5 }), ch(r.p22)] : [c("–"), c("–")]; };
  const SR = X.order.map((k) => { const z = SE[k], one = z.np < 2; return [sc(k), c(`${z.np} of ${z.n}`), ...(z.np ? nmx(z.best) : [c("listed 2024", { color: K.muted }), c("–")]), ch(z.med, 0, { fill: { color: z.med == null ? K.white : z.med > 0.02 ? K.posF : z.med < -0.02 ? K.negF : K.white } }), ...(one ? [c("only one"), c("–")] : nmx(z.worst)), c(z.np ? `${z.up} of ${z.np}` : "–"), c(z.nz ? `${z.pu} of ${z.nz}` : "–"), c(z.pe == null ? "loss" : x1(z.pe)), c(x2(z.pb)), c(pp(z.roe, 0))]; });
  SR[X.order.indexOf("household")][5] = c("–");
  table(s, zebra([[TH("Sector (click for detail)", "left"), TH("Companies\ncompared"), TH("Best share", "left"), TH("Change"), TH("Typical\nshare"), TH("Weakest share", "left"), TH("Change"), TH("Shares\nup"), TH("Profit\nup"), TH("Typical\nP/E now"), TH("Typical\nP/B now"), TH("Typical\nROE")], ...SR]), 0.45, 1.3, 12.4, [2.35, 0.82, 1.75, 0.72, 0.72, 1.75, 0.68, 0.72, 0.78, 0.72, 0.72, 0.67], [0.36].concat(Array(22).fill(0.2)));
  bar(s, 6.12, `The gap inside a sector is wide: in ${ks.filter((k) => T[SE[k].best].p22 - T[SE[k].worst].p22 > 1).length} of ${ks.length} sectors with three or more shares, the best and the worst are more than 100 points apart.`, 0.34);
  text(s, [go("a_co1", "All 273 companies and funds: price, profit, P/E, P/B, return and dividend yield ›")], 0.45, 6.47, 12.4, 0.2, { fontSize: 10.5, valign: "middle", objectName: "link to company tables" });
  source(s, `Source: ${SRC_PX}; ${SRC_WB}. Share price change end-2022 to end-2026, companies listed at both dates. Profit up: 12 months to September 2026 against FY2022. Typical = median; P/E of profitable companies. Headline: sectors with three or more shares; pharma has one. ROE = 12-month profit ÷ closing equity. REITs on H1 results.`);
  s.addNotes("Pharma has one company listed at both dates (SPIMACO). Household & Personal Products has one company, listed in 2024.");
};
