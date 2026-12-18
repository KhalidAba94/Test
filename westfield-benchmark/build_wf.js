// Westfield opening benchmark, restructured for the SEVEN AlHamra go-to-market. Grey-background format kept from the source deck.
const pptxgen = require('pptxgenjs');
const { applyTheme } = require('/root/.claude/skills/synced/d460f705-4699-4d5b-b495-db252a0657e2_c6ac2004-2be6-4e40-9791-76746721773d/pptx/scripts/apply_theme.js');
const A = __dirname + '/assets/';
const OUT = process.argv[2] || 'Westfield_Benchmark_Learnings_for_SEVEN_AlHamra.pptx';

const K = { bg: 'F2F3F4', blue: '205AA8', navy: '1A4373', teal: '1A9FB4', ink: '1F2733', body: '4A5361', muted: '6B7482', line: 'C9D3DE',
  band: 'E4F0F5', white: 'FFFFFF', alt: 'EAF1F7', gold: 'E9A23B', goldBg: 'FFF4E0', green: '1E7F55', red: 'B23A3A', coverL: 'FAFAFA' };
const THEME = { name: 'SEVEN Benchmark', headFontFace: 'Arial', bodyFontFace: 'Arial',
  colors: { dk1: K.ink, lt1: K.white, dk2: K.navy, lt2: K.bg, accent1: K.blue, accent2: K.teal, accent3: K.gold, accent4: K.navy, accent5: K.green, accent6: K.red, hlink: K.blue, folHlink: K.navy } };

const pres = new pptxgen();
pres.layout = 'LAYOUT_WIDE';
pres.theme = { headFontFace: 'Arial', bodyFontFace: 'Arial' };
pres.title = 'Westfield Saudi Arabia opening benchmark: learnings for SEVEN AlHamra';
pres.subject = 'Go-to-market benchmark for SEVEN Marketing, 18 December 2026';
const X0 = 0.65, W = 12.03;
const shadow = () => ({ type: 'outer', blur: 4, offset: 1.5, angle: 90, color: '000000', opacity: 0.14 });

pres.defineSlideMaster({
  title: 'CONTENT', background: { color: K.bg },
  objects: [
    { image: { path: A + 'logo_mark.png', x: 0.12, y: 0.06, w: 0.36, h: 0.46 } },
    { line: { x: 9.6, y: 0.33, w: 3.33, h: 0, line: { color: K.blue, width: 0.75 } } },
    { text: { text: 'WESTFIELD BENCHMARK  |  LEARNINGS FOR SEVEN ALHAMRA  |  18 DEC 2026', options: { x: 7.4, y: 0.1, w: 5.53, h: 0.22, fontSize: 8, bold: true, color: K.blue, align: 'right', margin: 0 } } },
    { line: { x: 0.5, y: 6.97, w: 12.33, h: 0, line: { color: 'D5DAE0', width: 0.75 } } },
    { placeholder: { options: { name: 'eyebrow', type: 'body', x: X0, y: 0.22, w: 7.0, h: 0.28, fontSize: 11, bold: true, color: K.teal, margin: 0, valign: 'top' }, text: '' } },
    { placeholder: { options: { name: 'title', type: 'title', x: X0, y: 0.5, w: W, h: 0.62, fontSize: 24, bold: true, color: K.blue, margin: 0, valign: 'top', align: 'left' }, text: '' } },
    { placeholder: { options: { name: 'sub', type: 'body', x: X0, y: 1.16, w: W, h: 0.36, fontSize: 13, color: K.muted, margin: 0, valign: 'top' }, text: '' } },
    { placeholder: { options: { name: 'source', type: 'body', x: 1.2, y: 7.02, w: 10.9, h: 0.36, fontSize: 8, color: K.muted, margin: 0, align: 'center', valign: 'top' }, text: '' } },
  ],
  slideNumber: { x: 12.4, y: 7.04, w: 0.5, h: 0.25, fontSize: 9, color: K.muted, align: 'right' },
});
pres.defineSlideMaster({ title: 'COVER', background: { color: K.coverL }, objects: [] });

let section = null;
function slide(sec, eyebrow, title, sub, source, notes) {
  if (sec && sec !== section) { pres.addSection({ title: sec }); section = sec; }
  const s = pres.addSlide({ masterName: 'CONTENT', sectionTitle: section });
  s.addText(eyebrow.toUpperCase(), { placeholder: 'eyebrow' });
  s.addText(title, { placeholder: 'title' });
  if (sub) s.addText(sub, { placeholder: 'sub' });
  if (source) s.addText(source, { placeholder: 'source' });
  if (notes) s.addNotes(notes);
  return s;
}
const T = (s, text, o) => s.addText(text, Object.assign({ isTextBox: true, margin: 0, valign: 'top', fontSize: 13, color: K.ink, fontFace: 'Arial' }, o));
function rect(s, x, y, w, h, fill, o = {}) {
  s.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill: { color: fill }, line: { color: o.line || fill, width: o.lw || 0.5 }, shadow: o.shadow === false ? undefined : shadow(), objectName: o.name || 'panel' });
}
function card(s, x, y, w, h, title, body, o = {}) {
  rect(s, x, y, w, h, o.fill || K.white, { name: 'card' });
  if (o.accent !== false) s.addShape(pres.shapes.RECTANGLE, { x, y, w, h: 0.06, fill: { color: o.accentColor || K.blue }, line: { color: o.accentColor || K.blue, width: 0 }, objectName: 'card accent' });
  let yy = y + 0.2;
  if (o.kicker) { T(s, o.kicker, { x: x + 0.2, y: yy, w: w - 0.4, h: 0.25, fontSize: 10, bold: true, color: K.teal }); yy += 0.28; }
  if (title) { T(s, title, { x: x + 0.2, y: yy, w: w - 0.4, h: o.titleH || 0.36, fontSize: o.titleSize || 15, bold: true, color: K.navy }); yy += (o.titleH || 0.36) + 0.06; }
  if (o.big) { T(s, o.big, { x: x + 0.2, y: yy, w: w - 0.4, h: 0.62, fontSize: 32, bold: true, color: o.bigColor || K.blue }); yy += 0.66; }
  const paras = Array.isArray(body) ? body : [body];
  T(s, paras.map((p, i) => typeof p === 'string' ? { text: p, options: { breakLine: i < paras.length - 1, paraSpaceAfter: 6 } } : Object.assign({}, p, { options: Object.assign({ breakLine: i < paras.length - 1, paraSpaceAfter: 6 }, p.options || {}) })),
    { x: x + 0.2, y: yy, w: w - 0.4, h: y + h - yy - 0.12, fontSize: o.bodySize || 12, color: o.bodyColor || K.body });
}
function band(s, label, text, o = {}) {
  const y = o.y || 6.28, h = o.h || 0.52;
  const so = o.so;
  rect(s, 0.5, y, 12.33, h, so ? K.goldBg : K.band, { name: so ? 'so-what band' : 'note band' });
  if (so) s.addShape(pres.shapes.RECTANGLE, { x: 0.5, y, w: 0.07, h, fill: { color: K.gold }, line: { color: K.gold, width: 0 }, objectName: 'so-what marker' });
  T(s, label, { x: 0.68, y, w: 1.9, h, fontSize: 10, bold: true, color: so ? '8A5A10' : K.navy, valign: 'middle' });
  T(s, text, { x: 2.6, y, w: 10.1, h, fontSize: o.size || 12.5, color: K.ink, valign: 'middle' });
}
const SO = (s, text, o = {}) => band(s, 'FOR SEVEN ALHAMRA', text, Object.assign({ so: true }, o));
function table(s, rows, o) {
  const hdr = o.hdr || K.blue;
  const data = rows.map((r, i) => r.map((c, j) => {
    const cell = typeof c === 'object' ? c : { text: String(c) };
    const opt = Object.assign({ fontSize: o.fontSize || 11.5, color: K.ink, valign: 'middle', fontFace: 'Arial', margin: [4, 6, 4, 6],
      fill: { color: i % 2 === 0 ? K.alt : K.white }, border: [{ type: 'none' }, { pt: 0.75, color: 'FFFFFF' }, { pt: 0.75, color: 'FFFFFF' }, { type: 'none' }] }, cell.options || {});
    if (i === 0) Object.assign(opt, { bold: true, color: K.white, fill: { color: hdr }, fontSize: (o.fontSize || 11.5) });
    else if (j === 0 && o.firstBold !== false) Object.assign(opt, { bold: true, color: K.navy });
    if (i > 0 && o.hlCol === j) opt.fill = { color: K.goldBg };
    return { text: cell.text, options: opt };
  }));
  s.addTable(data, { x: o.x, y: o.y, w: o.w, colW: o.colW, rowH: o.rowH || 0.4, autoPage: false });
}
function shot(s, file, x, y, w, h, alt, cap) {
  rect(s, x, y, w, h, K.white, { name: 'screenshot frame' });
  const ih = cap ? h - 0.62 : h - 0.16;
  s.addImage({ path: A + file, x: x + 0.08, y: y + 0.08, w: w - 0.16, h: ih, sizing: { type: 'contain', w: w - 0.16, h: ih }, altText: alt });
  if (cap) {
    T(s, cap[0], { x: x + 0.12, y: y + h - 0.5, w: w - 0.24, h: 0.24, fontSize: 11, bold: true, color: K.blue });
    if (cap[1]) T(s, cap[1], { x: x + 0.12, y: y + h - 0.27, w: w - 0.24, h: 0.22, fontSize: 9, color: K.muted });
  }
}
function numbered(s, items, x, y, w, gap) {
  items.forEach((it, i) => {
    const yy = y + i * gap;
    s.addShape(pres.shapes.OVAL, { x, y: yy, w: 0.34, h: 0.34, fill: { color: K.teal }, line: { color: K.teal }, shadow: shadow(), objectName: 'step number' });
    T(s, String(i + 1), { x, y: yy, w: 0.34, h: 0.34, fontSize: 11, bold: true, color: K.white, align: 'center', valign: 'middle' });
    T(s, it[0], { x: x + 0.5, y: yy - 0.02, w: w - 0.5, h: 0.32, fontSize: 15, bold: true, color: K.blue });
    T(s, it[1], { x: x + 0.5, y: yy + 0.34, w: w - 0.5, h: gap - 0.42, fontSize: 12.5, color: K.body });
  });
}

// ───────────────────────── 1 Cover
{
  pres.addSection({ title: 'Introduction' }); section = 'Introduction';
  const s = pres.addSlide({ masterName: 'COVER', sectionTitle: section });
  s.addImage({ path: A + 'cover_art.jpg', x: 6.35, y: 0, w: 6.98, h: 7.5, sizing: { type: 'cover', w: 6.98, h: 7.5 }, altText: 'SEVEN brand graphic of blue angled lines' });
  s.addImage({ path: A + 'logo_full.png', x: 0.55, y: 0.35, w: 2.85, h: 1.98, altText: 'Saudi Entertainment Ventures logo' });
  T(s, 'Westfield Saudi Arabia', { x: 0.55, y: 2.75, w: 5.8, h: 0.7, fontSize: 34, color: K.blue });
  T(s, 'Opening benchmark: learnings for\nthe SEVEN AlHamra go-to-market', { x: 0.55, y: 3.45, w: 5.8, h: 0.95, fontSize: 20, bold: true, color: K.blue });
  T(s, 'For SEVEN Marketing', { x: 0.55, y: 4.75, w: 5.6, h: 0.35, fontSize: 15, bold: true, color: K.teal });
  T(s, 'Jeddah celebrations · Riyadh preview · Qiddiya launches\n18 December 2026', { x: 0.55, y: 5.2, w: 5.7, h: 0.6, fontSize: 11.5, color: K.muted });
  s.addNotes('This version restructures the 18 Dec Westfield benchmark around one question: what should SEVEN AlHamra take from it? It adds research on SEVEN AlHamra’s own position, Westfield Riyadh’s status and location, the Qiddiya sister launches, the Riyadh calendar, and a fresh scan of the Westfield city accounts (Instagram captions, TikTok, Snapchat) on 18 Dec.');
}
// ───────────────────────── 2 Executive summary
{
  const s = slide(null, 'Executive summary', 'Westfield offers AlHamra a ready playbook, and a few cautions',
    'Jeddah showed how a dated, partner-amplified launch builds momentum. Riyadh showed what happens while a date is still moving.',
    'Sources: Westfield benchmark (Meta Ad Library, city accounts, event pages, Saudi Exchange filing); Qiddiya press releases; SEVEN / Scene tracker, 3 Dec 2026. Details on each slide.',
    'Read the left column as what Westfield did, the right column as the opportunity for AlHamra. The tone is deliberately constructive: most of these are practices SEVEN already uses in part (booking links on X, people-led TikTok, dated events like the Kawaken festival). The benchmark confirms them and adds the sequencing discipline of a single dated launch.');
  const rows = [
    ['A fixed date carried the campaign', 'Jeddah announced 10–19 Dec on 3 Dec, then ran paid (8 Dec), a countdown co-post (9 Dec), a map-pin kickoff (10 Dec) and daily recaps.', 'Lock the date before it goes public, then run a planned arc: announce, count down, arrive, recap.'],
    ['Partners multiplied reach', 'Cenomi co-posts, tenants, creators (one disclosed paid) and press each carried the visit details.', 'Line up co-posts with Hasbro, Warner Bros. Discovery, Qiddiya and sister parks before announcing.'],
    ['Practical details shaped the experience', 'Event page and social gave different start dates and hours. Comments asked about dates, tenants, hours and prayer rooms; no replies were visible.', 'One source of truth for date, hours, prices and facilities, and a reply desk from the first teaser.'],
    ['A moving date became the conversation', 'Riyadh’s target moved from 2025 to September 2026, then Q4. Posts said “coming soon” while the site said “preview”.', 'Sell the experience until the date is certain, and keep every channel on the same status.'],
    ['The group already has a proven playbook', 'Six Flags Qiddiya City announced its date, launch prices and booking 46 days before opening. Aquarabia soft-opened at Eid, with preview tickets for Six Flags guests.', 'Open AlHamra with booking live at the announcement and cross-promotion across Qiddiya destinations.'],
  ];
  const y0 = 1.68, rh = 0.84;
  T(s, 'WHAT WESTFIELD SHOWED', { x: X0, y: y0 - 0.02, w: 7.2, h: 0.22, fontSize: 9.5, bold: true, color: K.muted });
  T(s, 'SO WHAT FOR SEVEN ALHAMRA', { x: 8.25, y: y0 - 0.02, w: 4.4, h: 0.22, fontSize: 9.5, bold: true, color: '8A5A10' });
  rows.forEach((r, i) => {
    const y = y0 + 0.26 + i * (rh + 0.06);
    rect(s, X0, y, 7.45, rh, K.white, { name: 'learning row' });
    s.addShape(pres.shapes.OVAL, { x: X0 + 0.14, y: y + 0.22, w: 0.36, h: 0.36, fill: { color: K.teal }, line: { color: K.teal }, objectName: 'learning number' });
    T(s, String(i + 1), { x: X0 + 0.14, y: y + 0.22, w: 0.36, h: 0.36, fontSize: 11, bold: true, color: K.white, align: 'center', valign: 'middle' });
    T(s, r[0], { x: X0 + 0.65, y: y + 0.08, w: 6.65, h: 0.28, fontSize: 13, bold: true, color: K.blue });
    T(s, r[1], { x: X0 + 0.65, y: y + 0.36, w: 6.65, h: rh - 0.4, fontSize: 10.5, color: K.body });
    rect(s, 8.25, y, 4.43, rh, K.goldBg, { name: 'so-what cell' });
    s.addShape(pres.shapes.RECTANGLE, { x: 8.25, y, w: 0.06, h: rh, fill: { color: K.gold }, line: { color: K.gold, width: 0 }, objectName: 'so-what marker' });
    T(s, r[2], { x: 8.42, y: y + 0.08, w: 4.15, h: rh - 0.14, fontSize: 11, color: K.ink, valign: 'middle' });
  });
  band(s, 'STARTING POINT', 'SEVEN enters with an owned audience Westfield had to build: 85.5K Instagram followers, against 17K for Westfield Riyadh.', { y: 6.42, h: 0.46 });
}
// ───────────────────────── 3 At a glance
{
  const s = slide(null, 'Context', 'Two Riyadh openings: different propositions, different sides of the city',
    'SEVEN AlHamra and Westfield Riyadh are both preparing to open. They compete less for location than for the same families’ attention.',
    'Sources: SEVEN announcement (AlHamra location); PIF (Transformers); Arab News, 19 Dec 2025 (zones, attractions, cost, H2 2026 target); Cenomi filing on Saudi Exchange, 17 Dec 2026 (Westfield Riyadh); Westfield benchmark appendix; SEVEN tracker, 3 Dec; account scan, 18 Dec.',
    'Location: SEVEN AlHamra is on the Eastern Ring Road at King Abdullah Road (Exit 10), east Riyadh, per SEVEN’s own announcement. Westfield Riyadh is on King Khalid Road in west Riyadh. Cenomi’s 17 Dec filing confirms occupancy and Civil Defense certificates, not a grand-opening date. AlHamra’s opening date is not publicly confirmed: SEVEN targeted H2 2026 in Dec 2025 (Arab News’ own introduction said mid-2026), and a Sep 2026 SEVEN interview did not commit to dates. Entertainment line-ups are the announced mix; not all are trading.');
  table(s, [
    ['', 'SEVEN AlHamra', 'Westfield Riyadh', 'Westfield Jeddah'],
    ['Where', 'East Riyadh: Eastern Ring Road at King Abdullah Road (Exit 10)', 'West Riyadh: King Khalid Road', 'North Jeddah: Al Basateen'],
    ['Proposition', 'Entertainment-led: 10 zones incl. a world-first Transformers indoor entertainment centre (Hasbro), Warner Bros. Discovery adventures, indoor surf, indoor skydiving, Formula E karting simulators', 'Retail-led: 300+ stores, 60+ luxury, 80+ dining. Announced entertainment*: Mattel Playland, Sportzlab, Billy Beez, Muvi', 'Retail-led: 300+ stores, 90+ luxury; 73 restaurants and cafés reported across three zones, phased opening. Announced entertainment*: AlJawhara, Play-O-City, Muvi, Billy Beez'],
    ['Scale', '168,000 sqm of activity space (as reported); estimated SAR 3.6bn', '>220,000 sqm GLA; 95% core mall pre-leased, including agreed heads of terms and/or signed leases', 'About 96% pre-leased at operational transition'],
    ['Status, 18 Dec', 'Opening date not publicly confirmed. SEVEN previously targeted H2 2026 (Dec 2025)', 'Occupancy and Civil Defense certificates 17 Dec; preview stage; grand-opening date not announced', 'Transitioned to operational phase 30 Jul; celebrations 10–19 Dec'],
    ['Social start', 'SEVEN brand: Instagram 85.5K, TikTok 13.4K, X 46.7K', 'City accounts: Instagram 17K, TikTok 380', 'City accounts: Instagram 18K, TikTok 413'],
  ], { x: X0, y: 1.68, w: W, colW: [1.55, 3.6, 3.45, 3.43], fontSize: 11, rowH: [0.34, 0.46, 1.12, 0.72, 0.62, 0.46], hlCol: 1 });
  T(s, '* Announced mix, not all trading. Scale figures for Westfield Riyadh are from Cenomi’s 17 Dec filing.', { x: X0, y: 5.5, w: W, h: 0.3, fontSize: 10.5, color: K.muted });
  SO(s, 'Different catchments and offers, but possibly the same launch window and the same family audience. Lead with what only AlHamra has: entertainment and world-first IP.');
}
// ───────────────────────── 4 Contents
{
  const s = slide(null, 'Contents', 'Six chapters, each ending with what it means for AlHamra', null,
    'Evidence is public only: posts, ads library, event pages, filings and press. Visits, sales and reply performance are not visible.',
    'The original evidence is kept; the order now runs from context to playbook to implications. Every evidence slide ends with a gold “For SEVEN AlHamra” band.');
  const ch = [['1', 'Context', 'Launch stages and the public timeline of both cities'], ['2', 'The Jeddah playbook', 'Sequence, paid and partners, programme mechanics, production'],
    ['3', 'Where visitors got stuck', 'Conflicting dates, unanswered questions, Riyadh’s mixed status'], ['4', 'Social footprint', 'Accounts, cadence, engagement and messaging discipline'],
    ['5', 'Closer to home', 'Qiddiya sister launches and the Riyadh calendar'], ['6', 'So what for SEVEN AlHamra', 'Adopt, adapt, avoid; a launch arc; a readiness checklist']];
  ch.forEach((c, i) => {
    const col = i % 3, row = Math.floor(i / 3), x = X0 + col * 4.08, y = 1.75 + row * 2.2;
    rect(s, x, y, 3.88, 1.95, i === 5 ? K.goldBg : K.white, { name: 'chapter card' });
    T(s, c[0], { x: x + 0.25, y: y + 0.2, w: 1, h: 0.6, fontSize: 32, bold: true, color: i === 5 ? K.gold : K.teal });
    T(s, c[1], { x: x + 0.25, y: y + 0.85, w: 3.4, h: 0.36, fontSize: 16, bold: true, color: K.blue });
    T(s, c[2], { x: x + 0.25, y: y + 1.22, w: 3.4, h: 0.6, fontSize: 12, color: K.body });
  });
}
// ───────────────────────── 5 Launch stages
{
  const s = slide('1 · Context', '1 · Context  |  Launch stages', 'Jeddah’s celebration came months after its doors opened',
    'Jeddah transitioned to its operational phase on 30 Jul and celebrated in December. Riyadh is still in preview, with certificates newly in hand.',
    'Sources: URW partnership release, May 2025; Cenomi operational filing, Jul 2026; Westfield city sites; Saudi Exchange, 17 Dec 2026.',
    'The benchmark is not like-for-like: Jeddah’s celebration came about four months after doors opened (Cenomi says August; 30 Jul was the operational-phase filing milestone), once more tenants were trading. That separation between “operational” and “celebration” is itself a learning.');
  table(s, [
    ['Stage', 'Jeddah', 'Riyadh'],
    ['Brand arrival', 'Cenomi and URW partnership announced May 2025.', 'Same partnership; a separate local brand rollout.'],
    ['Operational status', 'Moved to operational phase on 30 Jul 2026; tenant fit-outs still in progress.', 'Occupancy and Civil Defense certificates disclosed 17 Dec 2026; preparations continue.'],
    ['Public-facing phase', 'Preview-stage language stayed on the site as the 10–19 Dec celebration began.', 'Site advertises selected stores and experiences in Preview Stage; no full opening date.'],
    ['What we observed', 'Countdown, free-entry kickoff, live coverage and follow-up.', 'Preview teasers and readiness updates; no opening campaign yet.'],
  ], { x: X0, y: 1.7, w: W, colW: [2.3, 4.86, 4.87], fontSize: 12.5, rowH: [0.4, 0.66, 0.66, 0.66, 0.66] });
  SO(s, 'Consider separating “doors open” from “grand opening”: a soft opening proves operations; the celebration comes once the full offer is ready to show.');
}
// ───────────────────────── 6 Timeline
{
  const s = slide(null, '1 · Context  |  Public timeline', 'Both cities’ public opening targets moved several times before December',
    'Each target was announced in filings, releases or investor decks, and each move was visible to the public and the press.',
    'Sources: Cenomi filings and investor decks 2019–2026; Cenomi releases (2022, May 2024, Oct 2025); URW release, May 2025; Argaam, Mar and Dec 2026; Saudi Exchange, 17 Dec 2026.',
    'This slide is about expectation management, not criticism of Cenomi: large destinations routinely move dates. The point for AlHamra is that every public target becomes a reference point people and press hold you to, which is what Riyadh’s comment threads show.');
  const lanes = [
    ['Jeddah', [['2022', 'H1 2024'], ['May 2024', 'End-2025'], ['2025', 'Q4 2025'], ['Oct 2025', 'Apr 2026'], ['Mar 2026', 'May 2026'], ['May 2026', 'H2 2026'], ['30 Jul', 'Operational'], ['10 Dec', 'Celebration']]],
    ['Riyadh', [['2022', 'H1 2025'], ['May 2024', 'End-2025'], ['2025', 'Q2 2026'], ['Oct 2025', 'Sep 2026'], ['May 2026', 'H2 2026'], ['Aug 2026', 'Q4 2026'], ['17 Dec', 'Certificates'], ['Pending', 'Opening date']]],
  ];
  lanes.forEach((ln, li) => {
    const y = 1.85 + li * 1.95;
    T(s, ln[0], { x: X0, y: y + 0.38, w: 1.2, h: 0.4, fontSize: 16, bold: true, color: K.navy });
    s.addShape(pres.shapes.LINE, { x: 1.95, y: y + 0.62, w: 10.6, h: 0, line: { color: K.line, width: 2 }, objectName: 'timeline line' });
    ln[1].forEach((c, i) => {
      const x = 1.95 + i * 1.33, final = i >= 6;
      s.addShape(pres.shapes.OVAL, { x: x + 0.5, y: y + 0.53, w: 0.18, h: 0.18, fill: { color: final ? K.gold : K.blue }, line: { color: K.white, width: 1 }, objectName: 'timeline dot' });
      T(s, c[0], { x, y: y + 0.1, w: 1.2, h: 0.3, fontSize: 10, color: K.muted, align: 'center' });
      rect(s, x + 0.02, y + 0.86, 1.16, 0.55, final ? K.goldBg : K.white, { name: 'target chip' });
      T(s, c[1], { x: x + 0.02, y: y + 0.86, w: 1.16, h: 0.55, fontSize: 11, bold: true, color: final ? '8A5A10' : K.blue, align: 'center', valign: 'middle' });
    });
  });
  T(s, 'Year or month = when the target was stated. Accounts were set up early: both city TikToks on 26 Aug 2025, Facebook Pages on 5 Oct 2025, brand reveals on 6 and 9 Oct 2025.', { x: X0, y: 5.75, w: W, h: 0.4, fontSize: 11, color: K.muted });
  SO(s, 'Every public target becomes a reference point. Share a date once it is operationally locked; until then, build anticipation around the experience.');
}
// ───────────────────────── 7 Jeddah sequence
{
  const s = slide('2 · The Jeddah playbook', '2 · The Jeddah playbook  |  Sequence', 'Jeddah ran a nine-day arc from countdown to follow-up',
    'Promoted bilingually as free entry, nightly 5–11 pm, 10–19 December.',
    'Sources: Westfield Jeddah Instagram (3, 9, 10, 11 Dec posts); Cenomi co-post; Meta Ad Library, 18 Dec 2026.',
    'The creative moved from “when” (dates, free entry) to “how to get here” (map pin) to “what’s new” (recaps, tenant reveals, final weekend). Each post had one job.');
  shot(s, 'jed_countdown.jpg', X0, 1.68, 3.85, 3.0, '9 Dec “one day to go” post with a mechanical 01 countdown graphic', ['9 Dec  |  One day to go', 'Mechanical “01” graphic, co-posted with Cenomi.']);
  shot(s, 'jed_mappin.jpg', X0 + 4.09, 1.68, 3.85, 3.0, '10 Dec kickoff post with a map pin', ['10 Dec  |  Launch at 5 pm', 'A map pin adds a practical arrival cue.']);
  shot(s, 'jed_recap.jpg', X0 + 8.18, 1.68, 3.85, 3.0, '11 Dec opening-night recap carousel', ['11 Dec  |  Opening recap', 'Carousel, then a second recap reel.']);
  [['3, 7 & 8 DEC', 'Free-entry dates announced; two sponsored Instagram videos from 8 Dec.'], ['12–15 DEC', 'Recaps, hunt reminders and staggered luxury reveals.'], ['17 DEC', 'Final-weekend teaser; 19 Dec close advertised.']]
    .forEach((c, i) => { T(s, c[0], { x: X0 + i * 4.09, y: 4.83, w: 3.85, h: 0.26, fontSize: 11, bold: true, color: K.blue }); T(s, c[1], { x: X0 + i * 4.09, y: 5.1, w: 3.85, h: 0.6, fontSize: 12, color: K.body }); });
  SO(s, 'Plan AlHamra’s launch as a sequence where each post has one job: the date, the way in, what’s new, the last chance.');
}
// ───────────────────────── 8 Paid and partners
{
  const s = slide(null, '2 · The Jeddah playbook  |  Paid and partners', 'Paid started two days out; partners and creators carried the rest',
    'Meta listed two active Westfield Jeddah Instagram videos on 18 Dec, both started 8 Dec. Riyadh had none in the same check.',
    'Sources: Meta Ad Library (Saudi Arabia), 18 Dec 2026; Google Ads Transparency; Ticket Jeddah TikTok (disclosed partnership); Instagram collabs (Faisal Alghazzawi, Mahdi Baghdadi); Pinkberry co-post; KSA Edit, Ain Al Alam.',
    'Evidence levels differ: the ads library confirms paid placement but not spend or reach; a “paid partnership” label confirms disclosure, not who paid; IG collabs show coordination but no paid label. None of it shows visits.');
  shot(s, 'jed_metaads.jpg', X0, 1.68, 5.9, 2.55, 'Meta Ad Library entries for two active Westfield Jeddah ads that started on 8 Dec 2026', ['Two active Instagram ads, both from 8 Dec', 'Arabic and English; one linked to the city profile.']);
  card(s, X0, 4.38, 5.9, 1.72, 'Paid was short and focused', ['Two videos, starting 48 hours before kickoff, carrying the same dates as organic posts. Google ads promoted the Cenomi Plus app in general, not the event.'], { bodySize: 12 });
  card(s, X0 + 6.13, 1.68, 5.9, 4.42, 'Four kinds of amplification', [
    { text: 'Operator: ', options: { bold: true, color: K.navy } }, { text: 'Cenomi co-posted the countdown.', options: { breakLine: true } },
    { text: 'Tenants: ', options: { bold: true, color: K.navy } }, { text: 'Pinkberry co-posted at launch; LV, Fendi, Cartier and others posted openings.', options: { breakLine: true } },
    { text: 'Creators: ', options: { bold: true, color: K.navy } }, { text: 'one disclosed paid TikTok (Ticket Jeddah, 10 Dec); two official Instagram collabs (15 Dec); other unlabelled coverage.', options: { breakLine: true } },
    { text: 'Press: ', options: { bold: true, color: K.navy } }, { text: 'Arabic and English outlets carried dates and visit details; one guide pointed readers to Instagram for the programme.' }], { bodySize: 12.5 });
  SO(s, 'AlHamra has richer partners than a mall: Hasbro, Warner Bros. Discovery, Qiddiya and sister parks. Agree co-posts and creator briefs (with disclosure) before the announcement.');
}
// ───────────────────────── 9 Programme mechanics
{
  const s = slide(null, '2 · The Jeddah playbook  |  Programme', 'Live events, shops and the loyalty app worked together',
    'Two hunts ran side by side: one in the operator’s loyalty app, one run by a tenant. Participation and redemption were not visible.',
    'Sources: Westfield Jeddah Instagram (Cenomi Plus hunt, Stories highlight); Cenomi Plus app launch deck, May 2026; Parker’s Instagram; Alo x Three Dots; tenant posts.',
    'The Cenomi Plus hunt pulled people into the operator’s app (5 QR codes, points, 50 daily winners). Parker’s ran a physical key hunt with no app. Both gave people a reason to come back on more than one night.');
  shot(s, 'jed_qrhunt.jpg', X0, 1.68, 3.85, 3.0, 'Cenomi Plus QR hunt creative with binoculars and QR codes', ['Cenomi Plus QR hunt', 'App, Story clues and physical scans.']);
  shot(s, 'jed_parkers.jpg', X0 + 4.09, 1.68, 3.85, 3.0, 'Parker’s key hunt post showing a key held up in the mall', ['Parker’s key hunt', 'Tenant-led offer and a physical find.']);
  card(s, X0 + 8.18, 1.68, 3.85, 3.0, 'Live events and tenant offers', 'Music, hip-hop, cycling stunts and family activities featured. Alo x Three Dots ran a same-day matcha pop-up. Tenant posts covered LV, Fendi, Jacquemus, Cartier, beauty and dining.', { bodySize: 12 });
  T(s, '5 hidden QR codes; points redeemable for vouchers; 50 daily winners advertised; reminders on 14–15 Dec and a pinned Story highlight.', { x: X0, y: 4.83, w: 3.85, h: 1.0, fontSize: 11.5, color: K.body });
  T(s, 'About 30 physical keys; finders got priority entry and a free dessert. No app needed.', { x: X0 + 4.09, y: 4.83, w: 3.85, h: 1.0, fontSize: 11.5, color: K.body });
  SO(s, 'Give people a reason to return during launch week: a zone-by-zone challenge in the SEVEN app, or an IP hunt (a Transformers trail), with prizes and clear terms.');
}
// ───────────────────────── 10 Production
{
  const s = slide(null, '2 · The Jeddah playbook  |  Production', 'Pre-opening content leaned on generative AI and staged sets',
    'Public credits name four contributors. None is identified as lead for the whole December campaign.',
    'Sources: Campaign Middle East and AGA statement (May series); Maison Pyramide statement; HUMA film case study; Elite Tech statement; URW partnership release.',
    'Generative and staged content solved a real problem: there was little finished space to film. The risk is the gap between what people see online and what they find on the day, which is exactly where opening-week comments turn sour.');
  const c = [['AGA Communications Network', 'Credited for the May “Discover Westfield” episodic series, made with generative AI and including a Riyadh episode.'],
    ['Maison Pyramide', 'Said it helped shape the creative vision and presence of both city brands.'],
    ['HUMA', 'Documented a Jeddah entertainment film using generated scenes and dressed unfinished settings: not operating footage.'],
    ['Elite Tech', 'Said it contributed event production and technical solutions to the Jeddah opening.']];
  c.forEach((v, i) => card(s, X0 + (i % 2) * 6.13, 1.7 + Math.floor(i / 2) * 2.12, 5.9, 1.92, v[0], v[1], { bodySize: 13 }));
  SO(s, 'Use renders and generative content to build anticipation, labelled as such, and switch to real footage of real guests as soon as doors open.');
}
// ───────────────────────── 11 Visitor information
{
  const s = slide('3 · Where visitors got stuck', '3 · Where visitors got stuck  |  Visitor information', 'Jeddah’s start date and hours differed by channel',
    'Ads and social said 10 Dec, 5–11 pm. The official event page later said 11 Dec and, for a few days, morning hours.',
    'Sources: Westfield Jeddah kickoff post; Meta Ad Library; Westfield.com event page (English and Arabic), checked 10, 12–15 and 18 Dec; general mall hours page; KSA Edit visit guide.',
    'Small inconsistencies like 5–11 am instead of pm are easy to make when several teams publish the same facts in several places. The fix is a single owner and a single page every channel links to.');
  numbered(s, [['Social carried the visit details', 'The bilingual campaign gave dates, free entry and evening hours; the kickoff post added a 5 pm map pin.'],
    ['Press pointed readers to Instagram', 'KSA Edit sent readers to Instagram because it couldn’t find the programme online on kickoff day.'],
    ['The event page lagged', 'Blank on the morning of 10 Dec, then 11–19 Dec at 5–11 am; corrected to pm by 15 Dec, still starting 11 Dec on 18 Dec.']], X0, 1.75, 5.6, 1.4);
  shot(s, 'jed_eventpage.jpg', 6.55, 1.68, 6.13, 3.9, 'Westfield Jeddah event page showing 11 Dec start and the campaign banner', ['Official event page after the time correction', 'Event schedule and general mall hours are separate pages.']);
  SO(s, 'Name one owner and one page for dates, hours, prices, age and height rules, prayer rooms and parking. Every post, ad and press note links to it.');
}
// ───────────────────────── 12 Questions
{
  const s = slide(null, '3 · Where visitors got stuck  |  Questions', 'Visitors used comments to ask practical questions; replies weren’t visible',
    'Two reads: interaction counts on 10 posts, and visible comment rows on 16 of 17 posts from 7–17 Dec.',
    'Sources: Westfield Jeddah and Riyadh Instagram posts, read signed out on 18 Dec 2026 (comment examples linked in the source benchmark).',
    'A signed-out sample cannot show DM handling or replies hidden behind “load more”, so this is a signal, not a verdict. But the questions themselves are a ready-made FAQ for AlHamra: dates, opening of specific attractions, hours, prayer rooms, offer terms.');
  table(s, [['Public interactions', 'Jeddah (n=5)', 'Riyadh (n=5)'], ['Median likes', '80', '49'], ['Range of likes', '33–259', '26–317'], ['Median comments', '1', '3'], ['Range of comments', '1–7', '0–22']],
    { x: X0, y: 1.7, w: 6.0, colW: [2.6, 1.7, 1.7], fontSize: 13, rowH: 0.48 });
  T(s, '55 visible comment rows (37 Jeddah, 18 Riyadh). No city-account replies were visible in those rows.', { x: X0, y: 4.3, w: 6.0, h: 0.6, fontSize: 12, color: K.muted });
  card(s, 6.9, 1.7, 5.78, 3.9, 'What people asked', [
    { text: 'Jeddah: ', options: { bold: true, color: K.navy } }, { text: 'cinema and tenant opening, weekend hours, prayer-room capacity, keys left in the hunt, dessert terms.', options: { breakLine: true } },
    { text: 'Riyadh: ', options: { bold: true, color: K.navy } }, { text: 'the mall’s opening date, again and again, and when specific restaurants would open.' }], { bodySize: 13.5 });
  SO(s, 'Staff a reply desk from the first teaser, in Arabic and English, with an FAQ built from these questions. Pin the answers to dates and hours.');
}
// ───────────────────────── 13 Riyadh preview
{
  const s = slide(null, '3 · Where visitors got stuck  |  Riyadh preview', 'Riyadh said “coming soon” on social while its website said “preview”',
    'Riyadh’s latest six Instagram posts are all about dining; three end with “قريبًا / coming soon”. The homepage lists selected stores as open in Preview Stage.',
    'Sources: Westfield Riyadh Instagram, latest six captions read 18 Dec 2026 (our scan); Westfield Riyadh website, by 15 Dec; Saudi Exchange filing, 17 Dec 2026.',
    'Our scan of the embed captions confirms the benchmark’s point: the social voice stayed in “coming soon” mode while the site moved to “preview”. Neither is wrong; the issue is that they disagree, which leaves people asking “is it open or not?”.');
  numbered(s, [['Dining occasions, daily from 14 Dec', 'A cookbook, four dining zones, “from Paris to Beirut, India and beyond”, coffee to dessert.'],
    ['Two statuses at once', 'Captions: “قريبًا / Coming soon to Westfield Riyadh”. Website: selected experiences and stores open in Preview Stage.'],
    ['Clearances, no date yet', '17 Dec: occupancy and Civil Defense certificates disclosed; final preparations continue.']], X0, 1.85, 6.0, 1.3);
  shot(s, 'ryd_dining.jpg', 7.0, 1.68, 2.75, 3.9, 'Westfield Riyadh 16 Dec dining-by-occasion creative', ['16 Dec  |  Dining', 'Illustrative creative.']);
  shot(s, 'ryd_tadawul.jpg', 9.93, 1.68, 2.75, 3.9, 'Saudi Exchange announcement of Westfield Riyadh certificates', ['17 Dec  |  Filing', 'Issuer announcement.']);
  SO(s, 'Use one status word everywhere, “coming”, “preview” or “open”, and change it on every channel the same day.');
}
// ───────────────────────── 14 Footprint
{
  const s = slide('4 · Social footprint', '4 · Social footprint  |  Accounts', 'Westfield built city accounts from zero; SEVEN starts with an audience',
    'Each city got its own profiles a year before the celebrations. Only Instagram became active; TikTok, X and Facebook stayed dormant or went offline.',
    'Sources: Westfield benchmark (18 Dec); our scan of public profiles on 18 Dec 2026 (Instagram and TikTok embeds, Snapchat); SEVEN / Scene tracker, 3 Dec 2026.',
    'New in our scan: Westfield Riyadh has a public Snapchat profile (“Westfield Riyadh Mall”, @westfieldriyadh) with no public Stories or Spotlight; Jeddah has none. Dammam carries a legacy audience from Nakheel Mall (43.8K followers, 1,531 posts). SEVEN’s numbers are its national brand accounts.');
  table(s, [
    ['Platform', 'Westfield Jeddah', 'Westfield Riyadh', 'SEVEN (brand, for reference)'],
    ['Instagram', '18K followers · 164 posts', '17K followers · 53 posts', '85.5K followers'],
    ['TikTok', '413 followers · 1 video (Oct 2025)', '380 followers · 1 video, 9.3M plays', '13.4K followers · 6–7 videos a week'],
    ['X', 'Suspended on 18 Dec', 'Suspended on 18 Dec', '46.7K followers'],
    ['Facebook', '34 followers', '5 followers', 'Login wall; not measured'],
    ['Snapchat', 'No profile found', 'Public profile, no public posts (new)', '@saudi_seven public profile, Spotlights'],
  ], { x: X0, y: 1.72, w: W, colW: [1.9, 3.3, 3.3, 3.53], fontSize: 12, rowH: 0.52, hlCol: 3 });
  T(s, 'Westfield Dammam, the rebranded Nakheel Mall, kept its audience: 43.8K Instagram followers and 1,531 posts.', { x: X0, y: 5.0, w: W, h: 0.4, fontSize: 12, color: K.muted });
  SO(s, 'Decide early whether AlHamra launches on SEVEN’s accounts, its own handles, or both. Whatever is opened should be kept active and secured.');
}
// ───────────────────────── 15 Cadence and engagement
{
  const s = slide(null, '4 · Social footprint  |  Cadence and engagement', 'Jeddah posted daily; Riyadh’s big TikTok number drew little response',
    'Instagram feed posts per day, 10–17 Dec (Jeddah a minimum). TikTok counts from one October 2025 rebrand clip per city.',
    'Sources: Westfield Jeddah and Riyadh Instagram, captured 10–17 Dec; TikTok public counts, 18 Dec 2026 (source benchmark; our scan matched Riyadh’s 9.3M plays). Interactions = likes + comments + shares + saves.',
    'Interactions per 100 plays = (likes + comments + shares + saves) ÷ plays × 100. Riyadh’s 9.3M plays with about 0.08 interactions per 100 is the same pattern we flag on SEVEN’s own ad-served videos: large reach, little response. Judge it on bookings, not plays.');
  s.addChart(pres.charts.BAR, [
    { name: 'Jeddah (minimum)', labels: ['10', '11', '12', '13', '14', '15', '16', '17'], values: [4, 3, 7, 2, 3, 8, 5, 6] },
    { name: 'Riyadh', labels: ['10', '11', '12', '13', '14', '15', '16', '17'], values: [0, 0, 0, 0, 1, 1, 1, 1] }],
    { x: X0, y: 1.72, w: 6.9, h: 4.3, barDir: 'col', barGrouping: 'clustered', chartColors: [K.teal, K.navy], showValue: true, dataLabelPosition: 'outEnd',
      dataLabelFontSize: 10, dataLabelColor: K.ink, dataLabelFontFace: '+mn-lt', dataLabelFormatCode: '#,##0;;', catAxisLabelFontSize: 11, catAxisLabelColor: K.body, catAxisLabelFontFace: '+mn-lt',
      valAxisHidden: true, valGridLine: { style: 'none' }, catGridLine: { style: 'none' }, valAxisMinVal: 0, valAxisMaxVal: 9,
      showLegend: true, legendPos: 'b', legendFontSize: 11, legendColor: K.body, legendFontFace: '+mn-lt', showTitle: true, title: 'Instagram feed posts per day, December',
      titleFontSize: 12, titleColor: K.navy, titleFontFace: '+mn-lt', barGapWidthPct: 60, altText: 'Clustered column chart of Instagram posts per day from 10 to 17 Dec: Jeddah 2 to 8 a day, Riyadh 0 then 1 a day from 14 Dec.' });
  card(s, 7.8, 1.72, 4.88, 2.05, 'Instagram, 10–17 Dec', ['Jeddah: 38+ posts, at least 4.75 a day.', 'Riyadh: 4 posts, daily from 14 Dec after four quiet days.'], { bodySize: 12.5 });
  table(s, [['TikTok rebrand clip', 'Jeddah', 'Riyadh'], ['Plays', '5,083', '9.3M'], ['Likes', '121', '6,748'], ['Comments', '19', '54'], ['Shares / saves', '18 / 28', '281 / 401'], ['Interactions / 100 plays', '3.66', '~0.08']],
    { x: 7.8, y: 3.9, w: 4.88, colW: [2.3, 1.29, 1.29], fontSize: 11.5, rowH: 0.36 });
  SO(s, 'Post daily through launch week and recap the same night. Judge big view counts by response and bookings.');
}
// ───────────────────────── 16 Messaging discipline
{
  const s = slide(null, '4 · Social footprint  |  Messaging discipline', 'Every Jeddah post used the same bilingual template and four hashtags',
    'Our scan of each city’s latest six Instagram captions on 18 Dec: Arabic first, English second, one fixed hashtag set.',
    'Source: Westfield Jeddah and Riyadh Instagram embeds, latest six posts each, read signed out on 18 Dec 2026 (our scan).',
    'This is a small, cheap discipline with a big effect on searchability: every post lands in the same four tag feeds. Compare SEVEN’s current spread of destination tags (for example #سڤن_أبها and #سڤن_ابها).');
  card(s, X0, 1.7, 5.9, 2.65, 'Westfield Jeddah, latest six', [
    '6 of 6 carry #وستفيلد_جدة #سينومي_سنترز #WestfieldJeddah #CenomiCenters.',
    '4 of 6 are “متواجد الآن / now open” tenant reveals: YSL Beauty, Pinkberry, NewShanghai, Starbucks; plus Prada Beauty’s first boutique in the Kingdom.',
    'The sixth is the final-weekend reminder with dates and nightly hours.'], { bodySize: 12.5 });
  card(s, X0 + 6.13, 1.7, 5.9, 2.65, 'Westfield Riyadh, latest six', [
    '6 of 6 carry the matching Riyadh set: #وستفيلد_الرياض #سينومي_سنترز #WestfieldRiyadh #CenomiCenters.',
    '6 of 6 are about dining; 3 end with “قريبًا / coming soon”.',
    'Same template: an Arabic line in Saudi dialect, then the English version.'], { bodySize: 12.5 });
  rect(s, X0, 4.55, W, 1.45, K.white, { name: 'caption example' });
  T(s, 'Example caption, Jeddah', { x: X0 + 0.2, y: 4.65, w: 4, h: 0.26, fontSize: 10, bold: true, color: K.teal });
  T(s, 'زبادي مجمّد على ذوقك، فواكه طازجة، وكل الإضافات اللي تعجبك.. پنكبري متواجد الآن في وستفيلد جدة.  #وستفيلد_جدة #سينومي_سنترز', { x: X0 + 0.2, y: 4.93, w: W - 0.4, h: 0.4, fontSize: 12.5, color: K.ink, align: 'right', rtlMode: true });
  T(s, 'Your favourite frozen yogurt, fresh fruit and all the toppings you love… Pinkberry is now open at Westfield Jeddah.  #WestfieldJeddah #CenomiCenters', { x: X0 + 0.2, y: 5.37, w: W - 0.4, h: 0.5, fontSize: 12, color: K.body });
  SO(s, 'Fix AlHamra’s caption template and one hashtag set before the first teaser, and plan a “now open” drumbeat for each zone and attraction.');
}
// ───────────────────────── 17 Qiddiya family
{
  const s = slide('5 · Closer to home', '5 · Closer to home  |  Qiddiya launches', 'The Qiddiya parks opened with dates, prices and booking together',
    'SEVEN’s sister destinations give a ticketed playbook that fits AlHamra better than a mall’s free-entry model.',
    'Sources: SPA and Qiddiya City release, 15 Nov 2025; Al Arabiya, 16 Nov 2025; Saudi Gazette; Qiddiya press room, 21 Mar and 21 Apr 2026; Arab News; SEVEN / Scene tracker, Oct–Dec 2026.',
    'These are facts from the public record, presented as a family playbook rather than a comparison. The tracker also shows views per sampled Six Flags QC X post at 8.7–11.5% of its follower count (views are not unique or follower-only) and dated 50%-off offers pointing to a link in bio.');
  card(s, X0, 1.7, 5.9, 3.0, 'Six Flags Qiddiya City', [
    'Date, prices and booking announced together on 15 Nov 2025, 46 days before opening.',
    'Booking exclusively on the official website; launch tickets from SAR 325 for adults and SAR 275 for children; under-4s free.',
    'Inaugurated 29 Dec under the patronage of the Governor of Riyadh; open to the public 31 Dec.'], { kicker: 'OPENED 31 DEC 2025', bodySize: 12.5 });
  card(s, X0 + 6.13, 1.7, 5.9, 3.0, 'Aquarabia Qiddiya City', [
    'Soft opening from 20 Mar 2026 over Eid al-Fitr.',
    'Six Flags guests during Eid were entered into a raffle for Aquarabia preview tickets.',
    'Full public opening 23 Apr; the launch announcement offered 15% off for booking five or more days ahead.'], { kicker: 'OPENED 23 APR 2026', bodySize: 12.5 });
  band(s, 'IN SEVEN’S TRACKER', 'Six Flags QC: 81.1K Instagram followers; views per sampled X post were 8.7–11.5% of follower count (Oct–Dec); dated offers pointed to a booking link.', { y: 4.9, h: 0.52 });
  SO(s, 'For a ticketed destination, the announcement is the moment to open booking. Cross-promotion with Six Flags QC and Aquarabia guests is a ready audience.');
}
// ───────────────────────── 18 Riyadh window
{
  const s = slide(null, '5 · Closer to home  |  The Riyadh window', 'AlHamra will open into a crowded Riyadh calendar',
    'Family entertainment peaks around school breaks and Eid; Ramadan shifts visits to the evening. Westfield Riyadh may announce its date in the same window.',
    'Sources: GEA via Saudi Gazette and Gulf News (Riyadh Season 2026); GEA (Six Kings Slam match days); Ministry of Education 2026–27 calendar (mid-year break); Saudi Exchange, 17 Dec 2026. Ramadan and Eid dates are astronomical estimates.',
    'Dates marked “expected” (Ramadan, Eid) are estimates and must be checked against official announcements before planning. The mid-year break and Six Kings Slam dates are from the Ministry of Education and GEA.');
  const ev = [['21 Oct 2026', 'Riyadh Season opened', '10-week programme announced'], ['27, 28 and 30 Dec', 'Six Kings Slam', 'Match days, Riyadh Season'], ['8–16 Jan 2027', 'Mid-year break', 'Classes resume 17 Jan (MoE)'],
    ['~8 Feb 2027', 'Ramadan expected', 'Evening-led visits'], ['~10 Mar 2027', 'Eid al-Fitr expected', 'Peak family holiday']];
  s.addShape(pres.shapes.LINE, { x: X0, y: 2.55, w: W, h: 0, line: { color: K.blue, width: 2.5 }, objectName: 'calendar line' });
  ev.forEach((e, i) => {
    const x = X0 + i * 2.43;
    s.addShape(pres.shapes.OVAL, { x: x + 0.98, y: 2.44, w: 0.22, h: 0.22, fill: { color: i >= 3 ? K.gold : K.blue }, line: { color: K.white, width: 1.5 }, objectName: 'calendar dot' });
    T(s, e[0], { x, y: 1.88, w: 2.2, h: 0.3, fontSize: 12, bold: true, color: K.navy, align: 'center' });
    rect(s, x + 0.05, 2.85, 2.1, 1.05, K.white, { name: 'calendar card' });
    T(s, e[1], { x: x + 0.12, y: 2.93, w: 1.96, h: 0.34, fontSize: 12.5, bold: true, color: K.blue, align: 'center' });
    T(s, e[2], { x: x + 0.12, y: 3.3, w: 1.96, h: 0.5, fontSize: 10.5, color: K.body, align: 'center' });
  });
  card(s, X0, 4.15, 5.9, 1.9, 'Westfield Riyadh', 'Occupancy and Civil Defense certificates 17 Dec; grand-opening date not announced. West Riyadh, King Khalid Road; retail-led.', { bodySize: 12.5, accentColor: K.navy });
  card(s, X0 + 6.13, 4.15, 5.9, 1.9, 'SEVEN AlHamra', 'East Riyadh, Eastern Ring Road at King Abdullah Road (Exit 10); entertainment-led, with world-first IP.', { bodySize: 12.5, accentColor: K.gold });
  SO(s, 'Choose the window deliberately: a school break or Eid for families, and ideally not the same week as Westfield Riyadh’s announcement.');
}
// ───────────────────────── 19 Adopt / adapt / avoid
{
  const s = slide('6 · So what for SEVEN AlHamra', '6 · So what for SEVEN AlHamra', 'What to adopt, adapt and avoid from Westfield’s rollout',
    'Proposed for discussion with SEVEN Marketing; owners and timing to be agreed.',
    'Built from the evidence in chapters 1–5.',
    'Framed as options rather than verdicts. Several “adopt” items are already in SEVEN’s practice (dated events, booking links on X, people-led TikTok); the benchmark argues for applying them together, in one sequence, for AlHamra.');
  const cols = [['ADOPT', K.green, ['A dated launch with a planned arc: announce, count down, arrive, recap.', 'A “how to get here” post on day one: map pin, parking, gates, prayer rooms.', 'Daily recaps and a “now open” drumbeat per attraction.', 'Partner co-posts and disclosed creator collaborations.', 'One bilingual caption template and one hashtag set.']],
    ['ADAPT', K.blue, ['Free-entry nights → ticketed launch offers, with booking live at the announcement.', 'Loyalty QR hunt → a zone challenge in the SEVEN app.', 'Tenant key hunt → an IP trail with Hasbro or Warner Bros. Discovery.', 'Generative pre-opening films → labelled renders, then real guest footage.']],
    ['AVOID', K.red, ['Dates or hours that differ between channels.', '“Coming soon” on social while the site says “preview”.', 'Unanswered questions in comments.', 'Opening accounts that then go dormant or get suspended.', 'Public targets that may still move.']]];
  cols.forEach((c, i) => {
    const x = X0 + i * 4.08;
    rect(s, x, 1.68, 3.88, 4.42, K.white, { name: c[0] + ' column' });
    s.addShape(pres.shapes.RECTANGLE, { x, y: 1.68, w: 3.88, h: 0.5, fill: { color: c[1] }, line: { color: c[1], width: 0 }, objectName: c[0] + ' header' });
    T(s, c[0], { x: x + 0.2, y: 1.68, w: 3.5, h: 0.5, fontSize: 15, bold: true, color: K.white, valign: 'middle' });
    T(s, c[2].map((t, j) => ({ text: t, options: { bullet: true, breakLine: j < c[2].length - 1, paraSpaceAfter: 8 } })), { x: x + 0.2, y: 2.35, w: 3.5, h: 3.6, fontSize: 12.5, color: K.ink });
  });
  SO(s, 'The common thread: one date, one source of truth, one voice, and a booking path from the first announcement.');
}
// ───────────────────────── 20 Launch arc
{
  const s = slide(null, '6 · So what for SEVEN AlHamra  |  Launch arc', 'A proposed launch arc for SEVEN AlHamra',
    'Relative to opening day (T). Built from Jeddah’s sequence and the Qiddiya ticketed model; to be adapted once the date is fixed.',
    'Proposed for discussion. Timings are relative and illustrative; they are not commitments.',
    'Six Flags QC’s 46-day gap between announcement and opening is the reference for “announce + book”. Jeddah’s 48-hour paid lead and daily recaps are the reference for the launch week itself.');
  const ph = [['T−8 to −6 wks', 'Lock and prepare', 'Date, prices and booking page fixed; partners briefed; handles secured; FAQ written.'],
    ['T−6 wks', 'Announce and book', 'Date, prices and booking live together; partner co-posts; creator preview invites.'],
    ['T−2 wks', 'One zone a day', 'Teasers for each of the 10 zones and IP partners; reply desk live.'],
    ['T−2 days', 'Countdown', 'Paid starts; countdown post; arrival guide: map pin, parking, prayer rooms, access.'],
    ['T', 'Opening day', 'Live coverage from guests and staff; same-night recap.'],
    ['T+1 to +3 wks', 'Keep momentum', 'Daily recaps, “now open” attractions, app challenge, last-week push; then weekly trend clips.']];
  ph.forEach((p, i) => {
    const x = X0 + i * 2.02;
    s.addShape(pres.shapes.RECTANGLE, { x, y: 1.75, w: 1.92, h: 0.55, fill: { color: i === 4 ? K.gold : K.blue }, line: { color: K.white, width: 0 }, objectName: 'phase header' });
    T(s, p[0], { x, y: 1.75, w: 1.92, h: 0.55, fontSize: 12, bold: true, color: K.white, align: 'center', valign: 'middle' });
    rect(s, x, 2.38, 1.92, 3.62, K.white, { name: 'phase card' });
    T(s, p[1], { x: x + 0.12, y: 2.5, w: 1.68, h: 0.55, fontSize: 13, bold: true, color: K.navy });
    T(s, p[2], { x: x + 0.12, y: 3.1, w: 1.68, h: 2.8, fontSize: 11.5, color: K.body });
  });
  SO(s, 'The announcement and the booking link should be the same moment; everything after it points back to one page.');
}
// ───────────────────────── 21 Readiness checklist
{
  const s = slide(null, '6 · So what for SEVEN AlHamra  |  Readiness', 'Seven checks before the AlHamra date goes public',
    'Each addresses a gap seen in the Westfield record. Suggested owners in brackets, for confirmation.',
    'Handle check: Instagram profiles read signed out, 18 Dec 2026. A signed-out check cannot establish that a handle is claimable.',
    'On handles: @sevenalhamra showed no visible public profile on Instagram on 18 Dec; availability has to be confirmed in Instagram itself, since a signed-out check cannot establish that a handle is claimable. @seven_alhamra is taken, with no posts visible when checked. Worth confirming and securing the preferred variants on every platform before any announcement.');
  const ck = [['One source of truth', 'Date, hours, prices, age and height rules, prayer rooms, parking and access on one page (Digital).'],
    ['Booking at announcement', 'Tracked links per channel and partner from the first post (Digital, Performance).'],
    ['Account plan', 'SEVEN accounts, AlHamra handles or both. @sevenalhamra has no visible public profile (confirm availability in Instagram); @seven_alhamra is taken, no posts visible (Marketing).'],
    ['Reply desk', 'Arabic and English, comments and DMs, from the first teaser; FAQ from Westfield’s questions (Marketing, Guest experience).'],
    ['Content bank', 'Real footage of each zone; renders and generative content labelled (Brand, Production).'],
    ['Partner calendar', 'Hasbro, Warner Bros. Discovery, Qiddiya and sister parks; creator briefs with disclosure (Partnerships).'],
    ['Measurement', 'Paid flag, spend, bookings by channel and reply time tracked from day one (Performance, Strategy).']];
  ck.forEach((c, i) => {
    const col = i < 4 ? 0 : 1, row = i < 4 ? i : i - 4, x = X0 + col * 6.13, y = 1.72 + row * 1.08;
    rect(s, x, y, 5.9, 0.96, K.white, { name: 'checklist item' });
    s.addShape(pres.shapes.RECTANGLE, { x: x + 0.18, y: y + 0.18, w: 0.3, h: 0.3, fill: { color: K.white }, line: { color: K.teal, width: 1.5 }, objectName: 'checkbox' });
    T(s, c[0], { x: x + 0.65, y: y + 0.1, w: 5.1, h: 0.3, fontSize: 13, bold: true, color: K.blue });
    T(s, c[1], { x: x + 0.65, y: y + 0.4, w: 5.1, h: 0.52, fontSize: 11, color: K.body });
  });
  rect(s, X0 + 6.13, 1.72 + 3 * 1.08, 5.9, 0.96, K.goldBg, { name: 'next step' });
  T(s, [{ text: 'Next step: ', options: { bold: true, color: '8A5A10' } }, { text: 'agree owners and dates for these seven checks at the next AlHamra marketing review.' }], { x: X0 + 6.33, y: 1.72 + 3 * 1.08 + 0.12, w: 5.5, h: 0.72, fontSize: 12.5, color: K.ink, valign: 'middle' });
}
// ───────────────────────── 22 Appendix: property and anchors
{
  const s = slide('Appendix', 'Appendix  |  Property and anchors', 'The planned mix at Westfield Jeddah and Riyadh',
    'Operator and press figures describe the planned mix. Tenant trading status and hours were not independently verified.',
    'Sources: Cenomi Jeddah operational filing; launch guides and dining coverage; Riyadh issuer filing; Riyadh entertainment coverage (Nov 2026).',
    'Kept from the source benchmark for reference.');
  table(s, [['Dimension', 'Jeddah', 'Riyadh'],
    ['Scale and leasing', 'Nearly 96% pre-leased at operational transition; press reported 300+ stores and 90+ luxury brands.', 'Issuer: >220,000 sqm GLA, 300+ stores, 60+ luxury brands, 95% core-mall pre-leasing (incl. heads of terms).'],
    ['Dining', 'Press: 73 restaurants and cafés reported across three zones, opening in phases; Al Mamsha promenade and first-in-city brands; Parker’s, Public and Chipotle at launch.', 'Press: 75 planned concepts in four zones; a later filing says over 80 restaurants and cafés.'],
    ['Entertainment', 'AlJawhara immersive experience; Play-O-City, Muvi and Billy Beez promoted or listed.', 'Announced: Mattel Playland, Sportzlab, AlJawhara, Billy Beez, an adventure park, competitive socialising and Muvi.']],
    { x: X0, y: 1.7, w: W, colW: [2.2, 4.9, 4.93], fontSize: 12.5, rowH: [0.4, 0.95, 0.95, 0.95] });
  band(s, 'TENANT STATUS', 'Leasing figures and tenant announcements do not confirm trading or opening hours.');
}
// ───────────────────────── 23 Appendix: daily evidence
{
  const s = slide(null, 'Appendix  |  Daily evidence', 'Jeddah’s daily programme and Riyadh’s separate preview track',
    'Major public actions and dated observations, not every ad, Story or visitor interaction.',
    'Sources: launch announcement; Cenomi countdown; Meta Ad Library; event page; Riyadh filing. Programme activity through 17 Dec.',
    'Kept from the source benchmark for reference.');
  table(s, [['Date', 'Jeddah', 'Riyadh'],
    ['1–7 Dec', 'PUBLIC co-post; 3 Dec celebration announcement; 6 Dec Eyewa and Alfardan; 7 Dec repeat free-entry push.', '2 and 6 Dec dining teasers; 6–8 Dec lineup carousel.'],
    ['8–9 Dec', '8 Dec: two sponsored Instagram videos began; Tod’s, Parker’s, PUBLIC, Doctor.M. 9 Dec: “1 day to go” Cenomi co-post.', '8 Dec casual dining; 9 Dec dining lifestyle.'],
    ['10–11 Dec', '5 pm map-pin post, Boucheron, SQUATWOLF, Pinkberry co-post; recap carousel and reel; Cenomi Plus hunt.', 'No new feed post in the captured window.'],
    ['12–13 Dec', 'Recaps, Parker’s keys, Alo matcha, fashion releases. Event page showed 11–19 Dec, morning hours.', 'Website labelled “Open” on 13 Dec; hours unverified.'],
    ['14–15 Dec', 'QR refresh and creator collabs. Event page showed evening hours by 15 Dec, still starting 11 Dec.', 'Dining dayparts and capital firsts; site preview banner.'],
    ['16–17 Dec', 'Luxury and lifestyle, then beauty and dining openings; final-weekend reel; Fendi and visit-guide press.', 'Dining occasions and cookbook; 17 Dec filing confirms clearances.']],
    { x: X0, y: 1.7, w: W, colW: [1.5, 6.4, 4.13], fontSize: 11, rowH: [0.36, 0.66, 0.66, 0.66, 0.66, 0.66, 0.66] });
}
// ───────────────────────── 24 Sources and limits
{
  const s = slide(null, 'Appendix  |  Sources and limits', 'What this rests on, and what public data cannot say',
    'The source benchmark links every finding to first-party posts, filings, directories and press. Our additions are listed on the right.',
    'Westfield benchmark source links are preserved in the original document (18 Dec 2026).',
    'Our additional checks used signed-out public pages only. Several news sites could not be opened from our environment, so their facts are taken from search summaries and cross-checked where possible; AlHamra’s location is from SEVEN’s own announcement.');
  card(s, X0, 1.7, 3.88, 3.35, 'Source benchmark', ['City sites, profile metadata, Facebook Page Transparency.', 'First-party posts, dated captures, issuer filings, Arabic and English press.', 'Meta Ad Library and Google Ads Transparency.'], { bodySize: 12 });
  card(s, X0 + 4.08, 1.7, 3.88, 3.35, 'Our additions, 18 Dec', ['Westfield Instagram, TikTok and Snapchat profiles, and the latest Instagram captions.', 'SEVEN and PIF announcements; Arab News; Cenomi’s 17 Dec filing; Argaam; Retail Insight Network.', 'Qiddiya releases and SPA (Six Flags QC, Aquarabia); GEA and MoE calendars.', 'SEVEN / Scene weekly tracker, 3 Dec.'], { bodySize: 12, accentColor: K.gold });
  card(s, X0 + 8.16, 1.7, 3.87, 3.35, 'Not knowable from public data', ['Spend, targeting and unique reach.', 'Visits, sales, bookings and redemptions.', 'Reply performance and DMs.', 'Westfield Riyadh’s opening date; AlHamra’s internal plan.'], { bodySize: 12, accentColor: K.red });
  band(s, 'AT THE CUTOFF', 'Jeddah’s final weekend (to 19 Dec) was still ahead. Westfield Riyadh had certificates but no announced date.');
}

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log('wrote', OUT);
})();
