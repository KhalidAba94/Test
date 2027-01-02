// Layouts and drawing helpers for the Saudi market deck. House style: navy cover and dividers, Georgia italic action titles, Calibri body.
const pptxgen = require("pptxgenjs");
const THEME = {
  name: "Saudi market review", headFontFace: "Georgia", bodyFontFace: "Calibri",
  colors: { dk1: "1F2937", lt1: "FFFFFF", dk2: "14213D", lt2: "F3F4F6", accent1: "2A5B8F", accent2: "C0843A", accent3: "2F9E8A",
            accent4: "7C5CA8", accent5: "6B7280", accent6: "D9C29C", hlink: "2A5B8F", folHlink: "2A5B8F" },
};
const K = { navy: "14213D", ink: "1F2937", steel: "2A5B8F", steelL: "A8B3C4", gold: "C0843A", goldL: "D9C29C", goldD: "9A6420", teal: "2F9E8A", purple: "7C5CA8",
            card: "F3F4F6", zebra: "F9FAFB", total: "E9EEF5", line: "E5E7EB", muted: "6B7280", foot: "9CA3AF", pale: "C9CED8", posF: "E4ECF5", negF: "F6EADB", white: "FFFFFF" };
const FOOTER = "Saudi stock market since 2022  |  Results to 30 September 2026, prices to 31 December 2026  |  January 2027";
const CM = [0.03, 0.06, 0.03, 0.06];
const F = "+mn-lt";

module.exports = function make(map, usage) {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE";
  pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
  pres.title = "The Saudi stock market since 2022";
  pres.author = "Sector analysis";
  const L = { pres, K, THEME, n: 0, ids: [], map, usage, shorts: {} };

  pres.defineSlideMaster({ title: "COVER", background: { color: K.navy }, objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 1.55, w: 9.6, h: 1.9, fontSize: 40, italic: true, color: K.white, valign: "bottom", align: "left", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.6, y: 3.7, w: 8.8, h: 1.0, fontSize: 16, color: K.goldL, valign: "top", align: "left", margin: 0 }, text: "" } } ] });
  pres.defineSlideMaster({ title: "DIVIDER", background: { color: K.navy }, slideNumber: { x: 12.45, y: 7.02, w: 0.45, h: 0.25, fontSize: 9, color: K.steelL, align: "right" }, objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 3.3, w: 11.5, h: 0.8, fontSize: 34, italic: true, color: K.white, valign: "top", align: "left", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.6, y: 4.25, w: 10.5, h: 0.9, fontSize: 15, color: K.pale, valign: "top", align: "left", margin: 0 }, text: "" } } ] });
  pres.defineSlideMaster({ title: "CONTENT", background: { color: K.white }, margin: [0.3, 0.45, 0.6, 0.45], slideNumber: { x: 12.45, y: 7.06, w: 0.45, h: 0.25, fontSize: 9, color: K.muted, align: "right" }, objects: [
    { text: { text: FOOTER, options: { x: 0.45, y: 7.06, w: 8.5, h: 0.25, fontSize: 8.5, color: K.muted, margin: 0 } } },
    { placeholder: { options: { name: "title", type: "title", x: 0.45, y: 0.3, w: 12.4, h: 0.92, fontSize: 24, italic: true, color: K.navy, valign: "top", align: "left", margin: 0 }, text: "" } } ] });

  L.page = (id) => map[id] || 1;
  L.go = (id, text, o = {}) => ({ text, options: Object.assign({ hyperlink: { slide: L.page(id), tooltip: "Go to slide " + L.page(id) }, color: K.steel }, o) });
  L.url = (u, text, o = {}) => ({ text, options: Object.assign({ hyperlink: { url: u }, color: K.steel }, o) });
  L.text = (s, t, x, y, w, h, o = {}) => s.addText(t, Object.assign({ x, y, w, h, fontSize: 12, color: K.ink, valign: "top", margin: 0, isTextBox: true }, o));
  function add(master, id, title, section, short) {
    L.n += 1; L.ids.push(id); L.newMap[id] = L.n; L.shorts[id] = short || title;
    const s = pres.addSlide({ masterName: master, sectionTitle: section });
    s.addText(title, { placeholder: "title" }); L.cur = id;
    return s;
  }
  L.newMap = {};
  L.section = (t) => pres.addSection({ title: t });
  L.cover = (id, title, sec) => add("COVER", id, title, sec);
  L.divider = (id, num, title, sub, sec) => {
    const s = add("DIVIDER", id, title, sec, title);
    L.text(s, num, 0.6, 2.2, 3, 1.0, { fontFace: "Georgia", fontSize: 58, color: K.gold, objectName: "section number" });
    s.addText(sub, { placeholder: "body" });
    return s;
  };
  // fixed axis limits leave room for the labels at the end of the bars, in every viewer
  const headroom = (s) => { const add0 = s.addChart.bind(s); s.addChart = (type, data, o) => {
    if (type === pres.charts.BAR && o.valAxisMaxVal === undefined && o.barGrouping !== "percentStacked") {
      const st = o.barGrouping === "stacked", n = data[0].values.length, pos = [], neg = [];
      for (let i = 0; i < n; i++) { const v = data.map((d) => d.values[i] || 0); pos.push(st ? v.filter((x) => x > 0).reduce((a, b) => a + b, 0) : Math.max(0, ...v)); neg.push(st ? v.filter((x) => x < 0).reduce((a, b) => a + b, 0) : Math.min(0, ...v)); }
      const hi = Math.max(...pos), lo = Math.min(...neg), r = (hi - lo) * (st ? 0.03 : o.barDir === "bar" ? 0.08 : 0.3 / Math.max(1.3, o.h - 0.4));
      o.valAxisMaxVal = hi > 0 ? hi + r : r / 2; o.valAxisMinVal = lo < 0 ? lo - r : 0;
    }
    return add0(type, data, o); }; };
  L.content = (id, title, sec, short) => {
    const s = add("CONTENT", id, title, sec, short); headroom(s);
    L.text(s, [L.go("contents", "Contents")], 11.55, 7.06, 0.8, 0.25, { fontSize: 9, align: "right", valign: "middle", objectName: "link to contents" });
    return s;
  };
  L.source = (s, t) => L.text(s, t, 0.45, 6.64, 12.4, 0.36, { fontSize: 8.5, color: K.muted, valign: "bottom", objectName: "source" });
  // row of links to the sector pages; the use is recorded so that each sector page can link back
  L.links = (s, keys, names, lead = "Sector detail:  ") => {
    const runs = [{ text: lead, options: { bold: true, color: K.navy } }];
    keys.forEach((k, i) => { (usage[k] = usage[k] || []); if (!usage[k].includes(L.cur)) usage[k].push(L.cur); runs.push(L.go("s_" + k, names[k])); if (i < keys.length - 1) runs.push({ text: "   ·   ", options: { color: K.muted } }); });
    L.text(s, runs, 0.45, 6.36, 12.4, 0.26, { fontSize: 10.5, valign: "middle", objectName: "sector links" });
  };
  L.use = (k) => { (usage[k] = usage[k] || []); if (!usage[k].includes(L.cur)) usage[k].push(L.cur); };
  L.box = (s, x, y, w, h, fill = K.card, name = "card") => s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, fill: { color: fill }, line: { color: fill, width: 0 }, rectRadius: 0.05, objectName: name });
  L.num = (s, x, y, n, d = 0.38) => { s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: K.navy }, line: { color: K.navy }, objectName: "number circle" });
    L.text(s, String(n), x, y, d, d, { fontSize: 12, bold: true, color: K.white, align: "center", valign: "middle" }); };
  L.bul = (items, o = {}) => items.map((b, i) => ({ text: b, options: Object.assign({ bullet: { indent: 11 }, breakLine: i < items.length - 1 }, o) }));
  L.card = (s, x, y, w, h, head, body, o = {}) => {
    L.box(s, x, y, w, h, o.fill || K.card);
    L.text(s, head, x + 0.2, y + 0.13, w - 0.4, 0.32, { fontSize: o.hs || 13, bold: true, color: K.navy, valign: "middle" });
    const runs = Array.isArray(body) ? (typeof body[0] === "string" ? L.bul(body) : body) : body;
    L.text(s, runs, x + 0.2, y + 0.5, w - 0.4, h - 0.6, { fontSize: o.fs || 11.5, paraSpaceAfter: o.ps || 4 });
  };
  // lines a text takes at a given width, wrapped word by word with Calibri's own letter widths
  const CW = {" ": 0.226, "!": 0.326, "\"": 0.401, "#": 0.498, "$": 0.507, "%": 0.715, "&": 0.682, "'": 0.221, "(": 0.303, ")": 0.303, "*": 0.498, "+": 0.498, ",": 0.25, "-": 0.306, ".": 0.252, "/": 0.386, "0": 0.507, "1": 0.507, "2": 0.507, "3": 0.507, "4": 0.507, "5": 0.507, "6": 0.507, "7": 0.507, "8": 0.507, "9": 0.507, ":": 0.268, ";": 0.268, "<": 0.498, "=": 0.498, ">": 0.498, "?": 0.463, "@": 0.894, "A": 0.579, "B": 0.544, "C": 0.533, "D": 0.615, "E": 0.488, "F": 0.459, "G": 0.631, "H": 0.623, "I": 0.252, "J": 0.319, "K": 0.52, "L": 0.42, "M": 0.855, "N": 0.646, "O": 0.662, "P": 0.517, "Q": 0.673, "R": 0.543, "S": 0.459, "T": 0.487, "U": 0.642, "V": 0.567, "W": 0.89, "X": 0.519, "Y": 0.487, "Z": 0.468, "[": 0.307, "\\": 0.386, "]": 0.307, "^": 0.498, "_": 0.498, "`": 0.291, "a": 0.479, "b": 0.525, "c": 0.423, "d": 0.525, "e": 0.498, "f": 0.305, "g": 0.471, "h": 0.525, "i": 0.229, "j": 0.239, "k": 0.455, "l": 0.229, "m": 0.799, "n": 0.525, "o": 0.527, "p": 0.525, "q": 0.525, "r": 0.349, "s": 0.391, "t": 0.335, "u": 0.525, "v": 0.452, "w": 0.715, "x": 0.433, "y": 0.453, "z": 0.395, "{": 0.314, "|": 0.46, "}": 0.314, "~": 0.498, "−": 0.498, "–": 0.498, "’": 0.25, "‘": 0.25, "“": 0.418, "”": 0.418, "×": 0.498, "÷": 0.498, "·": 0.252};
  const tw = (t) => [...t].reduce((a, c) => a + (CW[c] || 0.55), 0);
  L.lines = (t, wIn, fs) => { const max = wIn * 72 / fs * 0.985; let n = 1, x = 0; for (const word of String(t).split(" ")) { const k = tw(word); if (x && x + 0.226 + k > max) { n++; x = k; } else x += (x ? 0.226 : 0) + k; } return n; };
  // height a card needs for its bullets, and the largest type size at which a stack of cards fits
  L.need = (items, w, fs, ps = 3) => 0.66 + items.reduce((a, t) => a + L.lines(t, w - 0.58, fs) * fs * 1.22 / 72 + ps / 72, 0);
  L.fit = (lists, w, H, gap, max = 11.5) => { for (let fs = max; fs >= 9.5; fs -= 0.5) { const n = lists.map((l) => L.need(l, w, fs)), t = n.reduce((a, b) => a + b, 0) + gap * (lists.length - 1); if (t <= H) return { fs, h: n.map((v) => v + (H - t) / lists.length) }; } throw new Error("cards do not fit: " + lists[0][0]); };
  L.kpi = (s, x, y, w, h, big, label, sub, col = K.navy) => {
    L.box(s, x, y, w, h);
    L.text(s, big, x + 0.18, y + 0.12, w - 0.3, 0.5, { fontSize: 25, bold: true, color: col, valign: "middle" });
    L.text(s, [{ text: label, options: { bold: true, breakLine: !!sub } }].concat(sub ? [{ text: sub, options: { color: K.muted } }] : []), x + 0.18, y + 0.64, w - 0.3, h - 0.7, { fontSize: 10.5 });
  };
  L.bar = (s, y, t, h = 0.46) => { s.addShape(pres.shapes.RECTANGLE, { x: 0.45, y, w: 12.4, h, fill: { color: K.navy }, line: { color: K.navy }, objectName: "key message" });
    L.text(s, t, 0.65, y, 12.0, h, { fontSize: 12.5, bold: true, color: K.white, valign: "middle" }); };
  L.ct = (s, x, y, w, t, sub) => L.text(s, [{ text: t, options: { bold: true, color: K.navy } }].concat(sub ? [{ text: "  " + sub, options: { color: K.muted, fontSize: 9.5 } }] : []), x, y, w, 0.28, { fontSize: 11.5, valign: "middle", objectName: "chart title" });
  L.opts = (x, y, w, h, o = {}) => Object.assign({ x, y, w, h, barDir: "col", barGrouping: "clustered", showValue: true, dataLabelPosition: "outEnd", dataLabelFontSize: 9.5, dataLabelFontFace: F, dataLabelColor: K.ink,
    dataLabelFormatCode: "#,##0.0", catAxisLabelFontSize: 10, catAxisLabelFontFace: F, catAxisLabelColor: K.ink, catAxisLabelPos: "low", catAxisLineShow: false, valAxisHidden: true, valAxisLabelFontSize: 9, valAxisLabelFontFace: F, valAxisLabelColor: K.muted,
    valGridLine: { style: "none" }, catGridLine: { style: "none" }, showLegend: false, legendPos: "t", legendFontSize: 10, legendFontFace: F, legendColor: K.ink, barGapWidthPct: 45, chartColors: [K.steel] }, o);
  L.TH = (t, al = "center", o = {}) => ({ text: t, options: Object.assign({ bold: true, color: K.white, fill: { color: K.navy }, fontSize: 9.5, align: al, valign: "middle", margin: CM }, o) });
  L.TD = (t, o = {}) => ({ text: t, options: Object.assign({ fontSize: 9.5, color: K.ink, valign: "middle", margin: CM }, o) });
  L.zebra = (rows, st = 1) => { rows.forEach((r, i) => { if (i >= st) r.forEach((c) => { if (!c.options.fill) c.options.fill = { color: (i - st) % 2 ? K.zebra : K.white }; }); }); return rows; };
  L.table = (s, rows, x, y, w, colW, rowH, o = {}) => s.addTable(rows, Object.assign({ x, y, w, colW, rowH, border: { type: "solid", pt: 0.5, color: K.line }, objectName: "table" }, o));
  return L;
};
module.exports.THEME = THEME; module.exports.K = K;
