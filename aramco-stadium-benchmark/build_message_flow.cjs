// Aramco Stadium deep dive: messages, rhythm and flow. Companion to build_aramco.cjs.
const pptxgen = require('pptxgenjs');
const { applyTheme } = require('/root/.claude/skills/synced/d460f705-4699-4d5b-b495-db252a0657e2_c6ac2004-2be6-4e40-9791-76746721773d/pptx/scripts/apply_theme.js');
const A = __dirname + '/assets/';
const OUT = process.argv[2] || 'Aramco_Stadium_Message_Flow_Deep_Dive_for_SEVEN_AlHamra.pptx';

const K = { bg: 'F2F3F4', blue: '205AA8', navy: '1A4373', teal: '1A9FB4', ink: '1F2733', body: '4A5361', muted: '6B7482', line: 'C9D3DE',
  band: 'E4F0F5', white: 'FFFFFF', alt: 'EAF1F7', gold: 'E9A23B', goldBg: 'FFF4E0', green: '1E7F55', red: 'B23A3A', coverL: 'FAFAFA' };
const THEME = { name: 'SEVEN Benchmark', headFontFace: 'Arial', bodyFontFace: 'Arial',
  colors: { dk1: K.ink, lt1: K.white, dk2: K.navy, lt2: K.bg, accent1: K.blue, accent2: K.teal, accent3: K.gold, accent4: K.navy, accent5: K.green, accent6: K.red, hlink: K.blue, folHlink: K.navy } };

const pres = new pptxgen();
pres.layout = 'LAYOUT_WIDE';
pres.theme = { headFontFace: 'Arial', bodyFontFace: 'Arial' };
pres.title = 'Aramco Stadium messages, rhythm and flow: a deep dive for SEVEN AlHamra';
pres.subject = 'Go-to-market benchmark for SEVEN Marketing, 30 December 2026';
const X0 = 0.65, W = 12.03;
const shadow = () => ({ type: 'outer', blur: 4, offset: 1.5, angle: 90, color: '000000', opacity: 0.14 });

pres.defineSlideMaster({
  title: 'CONTENT', background: { color: K.bg },
  objects: [
    { image: { path: A + 'logo_mark.png', x: 0.12, y: 0.06, w: 0.36, h: 0.46 } },
    { line: { x: 9.6, y: 0.33, w: 3.33, h: 0, line: { color: K.blue, width: 0.75 } } },
    { text: { text: 'ARAMCO STADIUM DEEP DIVE  |  MESSAGES, RHYTHM AND FLOW  |  30 DEC 2026', options: { x: 7.4, y: 0.1, w: 5.53, h: 0.22, fontSize: 8, bold: true, color: K.blue, align: 'right', margin: 0 } } },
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

const P = pres.shapes;
const ST = {"msg": {"World stage": [13, 13, 0, 4], "Building it well": [44, 17, 11, 4], "Backed by leaders": [7, 11, 7, 6], "More than a stadium": [17, 21, 14, 4], "Look what is ready": [0, 6, 36, 21], "One of us": [19, 13, 16, 11], "Come in": [0, 11, 0, 25], "Game on": [0, 2, 7, 26], "Unclear or other": [0, 6, 9, 0]}, "typ": {"Tell": [71, 55, 25, 21], "Greet": [19, 17, 7, 2], "Show": [0, 6, 41, 25], "Ask": [9, 9, 23, 13], "Invite": [1, 13, 0, 17], "Host": [0, 0, 5, 23]}, "wk": [["2 Aug", 2], ["9 Aug", 3], ["16 Aug", 5], ["23 Aug", 6], ["30 Aug", 4], ["6 Sep", 5], ["13 Sep", 2], ["20 Sep", 2], ["27 Sep", 3], ["4 Oct", 3], ["11 Oct", 1], ["18 Oct", 4], ["25 Oct", 3], ["1 Nov", 6], ["8 Nov", 6], ["15 Nov", 6], ["22 Nov", 3], ["29 Nov", 3], ["6 Dec", 14], ["13 Dec", 6], ["20 Dec", 6], ["27 Dec", 3]], "rep": [[55, 32], [28, 13], [31, 19], [16, 18]]};
const chartText = { catAxisLabelFontFace: '+mn-lt', valAxisLabelFontFace: '+mn-lt', legendFontFace: '+mn-lt', titleFontFace: '+mn-lt', dataLabelFontFace: '+mn-lt' };
const PC = [K.navy, K.blue, K.teal, K.gold];
const PN = ['1  Build', '2  Name and organise', '3  Show', '4  Open'], PD = ['Dec 2024 – Nov 2025', 'Dec 2025 – Jul 2026', 'Aug – Oct 2026', 'Nov – Dec 2026'];
const REG = 'Source: post register, 220 separate ideas from 540 captioned original posts on X, Instagram and TikTok, 11 Dec 2024 to 29 Dec 2026.';
// ───────────────────────── 1 Cover
{
  pres.addSection({ title: 'Introduction' }); section = 'Introduction';
  const s = pres.addSlide({ masterName: 'COVER', sectionTitle: section });
  s.addImage({ path: A + 'cover_art.jpg', x: 6.35, y: 0, w: 6.98, h: 7.5, sizing: { type: 'cover', w: 6.98, h: 7.5 }, altText: 'SEVEN brand graphic of blue angled lines' });
  s.addImage({ path: A + 'logo_full.png', x: 0.55, y: 0.35, w: 2.85, h: 1.98, altText: 'Saudi Entertainment Ventures logo' });
  T(s, 'Aramco Stadium', { x: 0.55, y: 2.75, w: 5.8, h: 0.7, fontSize: 34, color: K.blue });
  T(s, 'Messages, rhythm and flow:\na deep dive for SEVEN AlHamra', { x: 0.55, y: 3.45, w: 5.8, h: 0.95, fontSize: 20, bold: true, color: K.blue });
  T(s, 'For SEVEN Marketing', { x: 0.55, y: 4.75, w: 5.6, h: 0.35, fontSize: 15, bold: true, color: K.teal });
  T(s, 'Companion to the Aramco Stadium go-to-market assessment\n30 December 2026', { x: 0.55, y: 5.2, w: 5.7, h: 0.6, fontSize: 11.5, color: K.muted });
  s.addNotes('This deck answers one question: how did Aramco Stadium set its rhythm and its messages, and did one phase lead into the next by design? It reads every post idea in date order, labels what each one says and does, and tests whether the order differs from chance. Performance, reach and the wider go-to-market are in the main assessment.');
}
// ───────────────────────── 2 Exec
{
  const s = slide(null, 'Executive summary', 'The phases told a story; by opening, the days between events did not',
    'The message changed clearly from phase to phase. By opening, the daily order looked no different from a shuffle, except around events.',
    REG + ' “Idea” = one post, counted once across channels and languages.',
    'The short answer to “was it random?” is: not at the level of phases, and largely yes at the level of days once the venue was opening. We cannot see the team’s content calendar, so this describes what the public could see, not what was intended. Mixing topics on purpose would look the same from outside.');
  const rows = [
    ['Each phase had its own message, except one', '“Building it well” led the first phase with 44% of ideas. In the second, no message passed 21%. “What is ready” led the third; “Game on” and “Come in” shared the last.', 'Write down one lead message for each AlHamra phase, and let other news support it.'],
    ['The communication moved from telling to showing to hosting', 'In the first phase about seven ideas in ten explained or announced. By opening it was fewer than three in ten, and captions had fallen from 16 words to 5.', 'Plan the type of post as well as the topic. Each phase asks for a different one.'],
    ['The rhythm went from a fixed evening slot to the event calendar', 'Early posts favoured weekend evenings. From August there was no regular day or time, and activity bunched around matches.', 'Keep a light weekly shape under the event peaks, so quieter weeks still have a purpose.'],
    ['Only one of three hand-offs was both signalled and followed through', 'The new identity was hinted at, then followed by 28 quiet days. The tours were teased one day, on sale the next and extended within a week.', 'Announce each new phase, then repeat its message for the weeks that follow.'],
    ['Attention peaked with nothing to sign up for', 'From August to October, the months of highest response, no caption asked people to register, book or follow a link.', 'Have a register-interest link ready before the attention arrives.'],
  ];
  const y0 = 1.68, rh = 0.9;
  T(s, 'WHAT ARAMCO STADIUM SHOWED', { x: X0, y: y0 - 0.02, w: 7.2, h: 0.22, fontSize: 9.5, bold: true, color: K.muted });
  T(s, 'SO WHAT FOR SEVEN ALHAMRA', { x: 8.25, y: y0 - 0.02, w: 4.4, h: 0.22, fontSize: 9.5, bold: true, color: '8A5A10' });
  rows.forEach((r, i) => {
    const y = y0 + 0.26 + i * (rh + 0.06);
    rect(s, X0, y, 7.45, rh, K.white, { name: 'learning row' });
    s.addShape(P.OVAL, { x: X0 + 0.14, y: y + 0.22, w: 0.36, h: 0.36, fill: { color: K.teal }, line: { color: K.teal }, objectName: 'learning number' });
    T(s, String(i + 1), { x: X0 + 0.14, y: y + 0.22, w: 0.36, h: 0.36, fontSize: 11, bold: true, color: K.white, align: 'center', valign: 'middle' });
    T(s, r[0], { x: X0 + 0.65, y: y + 0.08, w: 6.65, h: 0.28, fontSize: 13, bold: true, color: K.blue });
    T(s, r[1], { x: X0 + 0.65, y: y + 0.36, w: 6.65, h: rh - 0.4, fontSize: 11.5, color: K.body });
    rect(s, 8.25, y, 4.43, rh, K.goldBg, { name: 'so-what cell' });
    s.addShape(P.RECTANGLE, { x: 8.25, y, w: 0.06, h: rh, fill: { color: K.gold }, line: { color: K.gold, width: 0 }, objectName: 'so-what marker' });
    T(s, r[2], { x: 8.42, y: y + 0.06, w: 4.15, h: rh - 0.12, fontSize: 12, color: K.ink, valign: 'middle' });
  });
}
// ───────────────────────── 3 At a glance
{
  const s = slide('The story', 'The story  |  Four phases at a glance', 'From “we are building it” to “see you tomorrow”',
    'The main message people heard in each phase, in the stadium’s own words.',
    REG + ' Phases follow the go-to-market timeline in the main assessment; the account has not published its own. Translations are ours.',
    'Quotes: 21 February 2025, 26 December 2025, 4 August 2026 and 10 December 2026. The phases are our reading of the timeline, drawn from outside events and visible changes in the posts. The main assessment splits performance slightly differently, at May 2026, so its period medians are not repeated here.');
  const d = [
    ['It is being built well, and it will be ready in 2026', 'العمل متواصل بلا توقف.. بانتظاركم في 2026م', '“Work goes on without pause. We await you in 2026.”', [['Largest message', 'Building it well, 44%'], ['Mostly', 'Explaining and announcing'], ['Pace', '6 ideas a month'], ['Timing set by', 'A weekend evening slot']]],
    ['It has a name, a company and big tournaments', 'وجهة واحدة تجارب ما تنتهي', '“One destination, endless experiences.”', [['Largest message', 'More than a stadium, 21%'], ['Mostly', 'Announcing, with first invites'], ['Pace', '7 ideas a month'], ['Timing set by', 'News and tournaments']]],
    ['Look at what is ready, and it is one of us', 'نخلّي صيفها شتاء', '“We turn its summer into winter.”', [['Largest message', 'What is ready, 36%'], ['Mostly', 'Showing, telling and asking'], ['Pace', '15 ideas a month'], ['Timing set by', 'No fixed day or time']]],
    ['Come in, the games have started', 'موعدنا بكرة', '“See you tomorrow.”', [['Largest messages', 'Game on 26%, Come in 25%'], ['Mostly', 'Showing, hosting and inviting'], ['Pace', '27 ideas a month'], ['Timing set by', 'Match and ticket dates']]],
  ];
  const cw = 2.86, gap = 0.197;
  d.forEach((p, i) => {
    const x = X0 + i * (cw + gap);
    s.addShape(P.PENTAGON, { x, y: 1.66, w: cw + (i < 3 ? 0.12 : 0), h: 0.7, fill: { color: PC[i] }, line: { color: PC[i] }, objectName: 'phase header' });
    T(s, [{ text: PN[i], options: { bold: true, fontSize: 13.5, breakLine: true } }, { text: PD[i], options: { fontSize: 10.5 } }], { x: x + 0.16, y: 1.66, w: cw - 0.45, h: 0.7, color: i === 3 ? K.ink : K.white, valign: 'middle' });
    rect(s, x, 2.46, cw, 3.68, K.white, { name: 'phase card' });
    T(s, p[0], { x: x + 0.16, y: 2.56, w: cw - 0.32, h: 0.52, fontSize: 13, bold: true, color: K.navy });
    T(s, p[1], { x: x + 0.16, y: 3.14, w: cw - 0.32, h: 0.5, fontSize: 13, bold: true, color: K.blue, align: 'right', rtlMode: true });
    T(s, p[2], { x: x + 0.16, y: 3.68, w: cw - 0.32, h: 0.4, fontSize: 11, italic: true, color: K.body });
    s.addShape(P.LINE, { x: x + 0.16, y: 4.16, w: cw - 0.32, h: 0, line: { color: K.line, width: 0.75 } });
    p[3].forEach((e, j) => T(s, [{ text: e[0], options: { fontSize: 9.5, color: K.muted, breakLine: true } }, { text: e[1], options: { fontSize: 11.5, bold: true, color: K.ink } }], { x: x + 0.16, y: 4.24 + j * 0.47, w: cw - 0.3, h: 0.45 }));
  });
  SO(s, 'If each AlHamra phase can be summed up in one sentence like these, the content calendar becomes easier to write.');
}
// ───────────────────────── 4 Message heatmap
const HEAT = (v, max) => { const t = Math.min(1, v / max), c = (a, b) => Math.round(a + (b - a) * t).toString(16).padStart(2, '0'); return (c(255, 32) + c(255, 90) + c(255, 168)).toUpperCase(); };
{
  const s = slide('The story', 'The story  |  Messages by phase', 'One message led the start, none led the middle, two shared the end',
    'Share of post ideas carrying each message, by phase. Darker means more.',
    REG + ' Each idea has one main message, labelled from its caption. A second, blind reading agreed on 85% of messages. Columns may not add to 100% because of rounding.',
    'Read down each column. In the Build phase one message holds 44%. In Name and organise the ideas are spread almost evenly, which is why that phase is the hardest to summarise. In Show the focus returns. In Open it splits between selling the visit and hosting the matches. The second reader found the same largest message in every phase except Open, where more captions were judged unclear because they need the picture.');
  const L = { 'World stage': 'World Cup and Asian Cup', 'Building it well': 'Construction, safety, sustainability', 'Backed by leaders': 'Official visits, company, forums', 'More than a stadium': 'Destination promise, identity, design', 'Look what is ready': 'One feature, view or service', 'One of us': 'National days, local life, football', 'Come in': 'Tours, tickets, partners, guidance', 'Game on': 'The club, matches, countdown', 'Unclear or other': 'Caption alone does not say' };
  const rows = [['Message', 'What it covers', ...PN.map((p, i) => ({ text: p.replace(/^\d\s+/, ''), options: { align: 'center' } }))]];
  Object.keys(L).forEach(m => rows.push([m === 'Look what is ready' ? 'What is ready' : m, { text: L[m], options: { color: K.body } }, ...ST.msg[m].map(v => ({ text: v ? v + '%' : '–', options: { align: 'center', bold: v >= 20, fill: { color: HEAT(v, 60) }, color: v >= 34 ? K.white : K.ink } }))]));
  table(s, rows, { x: X0, y: 1.64, w: W, colW: [2.5, 3.77, 1.44, 1.44, 1.44, 1.44], fontSize: 12.5, rowH: [0.42].concat(Array(9).fill(0.45)) });
  SO(s, 'The middle phase is the one to protect. Corporate, partner and public news arrive together, so choose which one leads.');
}
// ───────────────────────── 5 Types
{
  const s = slide('The story', 'The story  |  Types of communication', 'The account explained less, and learned to show, ask and host',
    'Share of post ideas by what the post does, in each phase.',
    REG + ' A blind second reading agreed on 81% of types. It read more short lines as “tell”: 43% tell and 23% show in phase 3, 28% and 26% in phase 4.',
    'Tell means news, facts or a general claim. Greet marks an occasion or congratulates. Show is a short line pointing at the picture, or a joke. Ask is a question, hint or tease. Invite asks people to act. Host speaks to or about people at the venue. The two readers differ mainly on whether a short slogan tells or shows, so the exact split between those two is softer than the rest. Both agree that invites were zero in the Show phase and that asking peaked there.');
  const D = [['Tell', 'News, facts, claims'], ['Greet', 'Occasions, congratulations'], ['Show', 'A short line on the picture'], ['Ask', 'Questions, hints, teasers'], ['Invite', 'Register, book, join'], ['Host', 'People at the venue']];
  D.forEach((t, i) => {
    const cw = 3.88, x = X0 + (i % 3) * (cw + 0.195), y = 1.64 + Math.floor(i / 3) * 2.3;
    rect(s, x, y, cw, 2.18, K.white, { name: 'type card' });
    T(s, [{ text: t[0], options: { bold: true, fontSize: 14, color: K.navy, breakLine: false } }, { text: '   ' + t[1], options: { fontSize: 11, color: K.muted } }], { x: x + 0.18, y: y + 0.1, w: cw - 0.3, h: 0.3 });
    s.addChart(pres.charts.BAR, [{ name: t[0], labels: ['Build', 'Name', 'Show', 'Open'], values: ST.typ[t[0]].map(v => v / 100) }], Object.assign({}, chartText, { x: x + 0.08, y: y + 0.4, w: cw - 0.16, h: 1.74, barDir: 'col', chartColors: [K.blue], barGapWidthPct: 70, showValue: true, dataLabelPosition: 'outEnd', dataLabelFontSize: 11, dataLabelColor: K.ink, dataLabelFormatCode: '0%', catAxisLabelFontSize: 10.5, catAxisLabelColor: K.body, valAxisHidden: true, valAxisMinVal: 0, valAxisMaxVal: 0.85, valGridLine: { style: 'none' }, catGridLine: { style: 'none' }, showLegend: false,
      altText: `Column chart, ${t[0]}: Build ${ST.typ[t[0]][0]}%, Name and organise ${ST.typ[t[0]][1]}%, Show ${ST.typ[t[0]][2]}%, Open ${ST.typ[t[0]][3]}%.` }));
  });
  SO(s, 'AlHamra can skip some of the explaining: show, ask and invite can run together from the first interior shots.');
}
// ───────────────────────── 6 Rhythm table
{
  const s = slide('The rhythm', 'The rhythm  |  How it was set', 'The rhythm moved from a fixed evening slot to the event calendar',
    'Publishing across channels was closely coordinated throughout. The days and times stopped following a pattern.',
    REG + ' Saudi time. Weekday pattern tested against an even spread across the week. Silence counts the stadium’s own posts; one repost (31 Dec 2025) falls inside the 28 days.',
    'In the Build phase 36 of 61 posting days were a Friday or Saturday, and 41% of ideas went out exactly on the hour or half hour, which suggests they were scheduled in advance. That share drops to 2 to 4% afterwards. The weekday test gives p below 0.001 for Build, 0.06 for Name and organise, 0.23 for Show and 0.76 for Open. Own milestones, meaning things the stadium itself did, set the timing of 4%, 19%, 18% and 58% of ideas.');
  table(s, [['What we measured', ...PN.map(p => p.replace(/^\d\s+/, ''))],
    ['Ideas a month', '6', '7', '15', '27'],
    ['Days with a post', '17%', '18%', '43%', '56%'],
    ['Longest silence', '18 days (Sep 2025)', '28 days (Dec 2025 – Jan 2026)', '6 days', '6 days (3 – 9 Dec)'],
    ['Busiest day', '5 ideas (11 and 12 Dec 2024)', '4 ideas (11 Mar)', '2 ideas', '7 ideas (11 Dec)'],
    ['Favourite days', 'Fri and Sat (59% of days)', 'Leaning to Fri and Tue', 'None clear', 'None'],
    ['Sent in the 8 pm hour', '40%', '15%', '14%', '9%'],
    ['Sent exactly on the hour or half hour', '41%', '4%', '2%', '4%'],
    ['Same idea on several channels within an hour', '92%', '84%', '100%', '93%'],
    ['Timing set by the stadium’s own milestones', '4%', '19%', '18%', '58%']],
    { x: X0, y: 1.64, w: W, colW: [4.1, 2.35, 2.6, 1.38, 1.6], fontSize: 12, rowH: [0.4].concat(Array(9).fill(0.44)) });
  SO(s, 'Same-hour publishing across channels is worth copying. AlHamra could also keep a regular weekly slot.');
}
// ───────────────────────── 7 Weekly chart
{
  const s = slide('The rhythm', 'The rhythm  |  Week by week', 'Posts bunched around the matches, with a quiet spell just before',
    'New post ideas each week, August to December 2026. Weeks start on Sunday.',
    REG + ' The last week covers three days. No posts were found on any of the three channels from 4 to 8 December.',
    'The first match on 11 December sits in a week with 14 new ideas. The week before had three, and nothing at all was published from 4 to 8 December. The completion news and the first ticket post both came on 9 December, two days before kick-off. We cannot tell whether the pause was planned, for example while completion approvals were pending.');
  s.addChart(pres.charts.BAR, [{ name: 'New ideas', labels: ST.wk.map(w => w[0]), values: ST.wk.map(w => w[1]) }], Object.assign({}, chartText, { x: X0, y: 1.95, w: 8.6, h: 4.2, barDir: 'col', chartColors: [K.blue], barGapWidthPct: 45, showValue: true, dataLabelPosition: 'outEnd', dataLabelFontSize: 10.5, dataLabelColor: K.ink, dataLabelFormatCode: '0', catAxisLabelFontSize: 9.5, catAxisLabelColor: K.body, valAxisHidden: true, valAxisMinVal: 0, valAxisMaxVal: 16, valGridLine: { style: 'none' }, catGridLine: { style: 'none' }, showLegend: false,
    altText: 'Column chart of new post ideas per week from 2 August to 27 December 2026. Most weeks hold two to six; the week of 6 December holds 14.' }));
  card(s, 9.45, 1.72, 3.23, 1.36, 'August peak', 'Wi-Fi, the pitch and back to school: 11 ideas in two weeks.', { bodySize: 12, titleSize: 13.5, titleH: 0.3 });
  card(s, 9.45, 3.22, 3.23, 1.36, 'Three full weeks', 'Tours, hospitality and the test match: six ideas a week in November.', { bodySize: 12, titleSize: 13.5, titleH: 0.3, accentColor: K.teal });
  card(s, 9.45, 4.72, 3.23, 1.42, 'Quiet, then 14', 'Nothing from 4 to 8 December, then completion, tickets and the match in three days.', { bodySize: 12, titleSize: 13.5, titleH: 0.3, accentColor: K.gold });
  SO(s, 'Fill the week before opening with visit details, so that the opening day itself can carry one idea.');
}
// ───────────────────────── 8–11 Phases
function phase(i, title, sub, steps, cards, so, notes, src) {
  const s = slide('Phase by phase', `Phase by phase  |  ${PN[i].replace(/\s+/, ' ')}, ${PD[i]}`, title, sub, src || REG + ' Translations are ours.', notes);
  const n = steps.length, gap = 0.1, cw = (W - gap * (n - 1)) / n;
  steps.forEach((e, j) => {
    const x = X0 + j * (cw + gap);
    s.addShape(j < n - 1 ? P.PENTAGON : P.RECTANGLE, { x, y: 1.68, w: cw + (j < n - 1 ? 0.06 : 0), h: 0.44, fill: { color: PC[i] }, line: { color: PC[i], width: 0 }, objectName: 'step date' });
    T(s, e[0], { x: x + 0.1, y: 1.68, w: cw - 0.2, h: 0.44, fontSize: 11, bold: true, color: i === 3 ? K.ink : K.white, valign: 'middle' });
    rect(s, x, 2.18, cw, 1.72, K.white, { name: 'step card' });
    T(s, e[1], { x: x + 0.12, y: 2.27, w: cw - 0.22, h: 1.2, fontSize: 12, color: K.ink });
    T(s, e[2], { x: x + 0.12, y: 3.54, w: cw - 0.2, h: 0.28, fontSize: 10, bold: true, color: '137586' });
  });
  const c = [K.blue, K.teal, K.gold];
  cards.forEach((e, j) => card(s, X0 + j * 4.075, 4.08, 3.88, 2.06, e[0], e[1], { bodySize: 12.5, titleSize: 14, titleH: 0.32, accentColor: c[j] }));
  SO(s, so);
}
phase(0, 'Build: one patient message, delivered on a schedule', 'It opened with the World Cup, then settled into explaining the construction.',
  [['11–13 Dec', '“We welcome the world.” Eleven ideas in three days, led by World Cup 2034.', 'World stage'], ['3–10 Jan', '“Guess the secret of the design.” Answered a week later: the sea.', 'More than a stadium'], ['21 Feb – 22 Mar', '“We await you in 2026,” said three times in a month.', 'Building it well'], ['20–25 May', 'A week of posts for World Football Day.', 'One of us'], ['13 Jun – 15 Aug', 'Fifteen ideas in a row on engineering, safety, cooling and grass.', 'Building it well'], ['3–22 Nov', 'Board and governor visits, then the Cityscape property show.', 'Backed by leaders']],
  [['What carried it', 'Building it well held 44% of ideas, and seven in ten ideas explained or announced. The same message often followed itself, so the phase felt consistent.'], ['How it was paced', 'About six ideas a month, mostly on Friday and Saturday evenings. Four in ten went out exactly on the hour or half hour, which suggests scheduling.'], ['Where the thread slipped', 'The 2026 promise is the clearest reason to follow the account. No caption repeats the opening year after 22 March 2025.']],
  'A long lead-up can live on one message. Repeat the reason to keep following, even while the date is open.',
  'Dates run from December 2024 to November 2025. The World Cup theme opened the account on 11 December 2024, the day Saudi Arabia was awarded the tournament, and then almost disappeared until the following May. The run of fifteen consecutive construction, safety and sustainability ideas is from 13 June to 15 August 2025. The 2026 promise appears on 21 February, 8 March and 22 March 2025. A poll on the opening year ran on 23 December 2024.');
phase(1, 'Name and organise: many stories, no lead', 'Identity, company, tournaments and partners each had news, and each took a turn.',
  [['19–26 Dec', '“A new moment is coming together,” then the new identity a week later.', 'More than a stadium'], ['23 Jan – 27 Mar', 'Back to a green certificate, engineering and safety.', 'Building it well'], ['14–22 Apr', 'Company, board and CEO in one day, then an investment forum.', 'Backed by leaders'], ['8–10 May', 'Asian Cup sponsorship, draw and fixtures.', 'World stage'], ['27 May – 13 Jul', 'Win a private visit; then partner and hospitality leads.', 'Come in'], ['12 Jul', '“One step separates us from the grand opening.”', 'More than a stadium']],
  [['What carried it', 'Nothing for long. The largest message held 21% of ideas, less than half the share of the Build phase, and all eight messages appeared.'], ['How it was paced', 'By news. The identity reveal was followed by 28 quiet days. On 11 March, four building ideas appeared on one day.'], ['Where the thread slipped', 'The new line, “One destination, endless experiences”, sits in the captions of two ideas (26 December, 5 February). A reworked English version followed in July.']],
  'When corporate and public news overlap, let LinkedIn and press lead on one and the public channels on the other.',
  'This is the phase where the flow looks most scattered. The word “endless experiences” returns once more in a caption on 8 August. The line may also have appeared inside videos or images, which we did not transcribe. The partner and hospitality posts of 15 and 17 June and 9 and 13 July ran on X (and LinkedIn), not on Instagram. The “grand opening” hint on 12 July came five months before the first match; the official opening is expected in January 2027.');
phase(2, 'Show: a new voice, with nothing yet to sign up for', 'Each week something else was ready, told in about four words.',
  [['4 Aug', '“We turn its summer into winter.”', 'What is ready'], ['11–16 Aug', '“Choose your seat with your eyes closed.” Then two posts on fast Wi-Fi.', 'What is ready'], ['17–20 Aug', '“We installed everything, what is left?” Then: “Our pitch is ready.”', 'What is ready'], ['26 Aug – 6 Sep', '“What does a stadium mean?” Then the sign goes up.', 'More than a stadium'], ['23 Sep – 6 Oct', 'National Day, the cold season, and the Gulf Cup win.', 'One of us'], ['18 Oct', '“Who is coming today?” By night: “You lit up the place.”', 'Game on']],
  [['What carried it', 'What is ready held 36% of ideas: cooling, seats, Wi-Fi, pitch, sign, parking. One benefit at a time, with local life in between (16%).'], ['How it was paced', 'Fifteen ideas a month with no fixed day. Questions and hints reached 23% of ideas, the most of any phase, and were sometimes answered within days.'], ['Where the thread slipped', 'Response was at its highest, and no caption asked people to register, book or follow a link. The first call to book a visit came on 2 November.']],
  'This is the model to borrow, with one addition: a simple “register your interest” link under every reveal.',
  'We searched every caption from August to October on the three channels for booking words, registration words and links and found none. The profile may have carried a link in its bio. Response was highest in this phase: the median Instagram post earned 1,193 likes. The main assessment explains why the voice is only one of the reasons: the venue was finally filmable and distribution on X grew at the same time.');
phase(3, 'Open: well scripted around events, loose in between', 'Tours and matches were clear sequences. The weeks around them mixed everything.',
  [['1–2 Nov', '“Want to visit before everyone?” Booking opens the next day.', 'Come in'], ['10–11 Nov', 'Dining, hospitality and night views.', 'What is ready'], ['18–19 Nov', 'Test match, then the video-game parody: “We finished the game.”', 'Game on'], ['1–3 Dec', '“Almost there.” Then a lounge interest list, and a pause.', 'Game on'], ['9–11 Dec', 'Completion, tickets, “See you tomorrow”, and seven ideas on match day.', 'Game on'], ['12–29 Dec', 'A race, dining, a green certificate, cycling, a FIFA visit, a gate guide.', 'Seven messages']],
  [['What carried it', 'Game on and Come in shared half of all ideas (51%). About half of the ideas belonged to a visible sequence, up from a quarter in the Show phase.'], ['How it was paced', 'Milestones set the timing of 58% of ideas. The week of 6 December held 14, after five days with none.'], ['Where the thread slipped', 'The first ticket post came two days before kick-off. After match day, 16 ideas carried seven different messages in 18 days.']],
  'Plan the ten days before and the two weeks after opening with the same care as the day itself.',
  'The first match kicked off at 14:40 on 11 December; the first ticket post on the stadium’s own accounts went up at 21:12 on 9 December. Tickets may have been available earlier through the club or webook. The sixteen ideas from 12 to 29 December covered what is ready (5), local life (3), come in (3), World Cup (2) and one each for match, building and leaders. The second league match had a ticket post and a lounge post, but no countdown by 29 December.');
// ───────────────────────── 12 Hand-offs
{
  const s = slide('The flow', 'The flow  |  From one phase to the next', 'Only one of three hand-offs was both signalled and followed through',
    'A good hand-off tells people something is changing, then keeps saying the new thing.',
    REG + ' Tour sell-out: Instagram, 6 Nov 2026. The reading in the last column is ours.',
    'The clearest hand-off is the last one. A question on 1 November, a thinking-face emoji on 2 November, the booking link that evening, and by 6 November a post saying the tours had sold out and been extended. The first hand-off had the best build-up but no follow-through. The second had no announcement at all, yet it was the change people responded to most.');
  table(s, [['Hand-off', 'How it was signalled', 'First sign of the new message', 'What came next', 'Our reading'],
    ['Build → Name', 'A hint one week ahead: “a new moment is coming together” (19 Dec)', 'New identity revealed (26 Dec)', '28 quiet days, then certificates and building posts again', { text: 'Signalled, not followed through', options: { bold: true, color: '9A5B00' } }],
    ['Name → Show', 'No signal found. English-only posts simply stop after 20 July', '“We turn its summer into winter” (4 Aug)', 'Short lines from then on, a new benefit almost every week', { text: 'Not signalled, well followed through', options: { bold: true, color: '9A5B00' } }],
    ['Show → Open', 'A question the evening before: “Want to visit before everyone?” (1 Nov)', 'Tour booking opens (2 Nov)', 'Sold out and extended by 6 Nov; reopened on 22 Nov', { text: 'Signalled and followed through', options: { bold: true, color: K.green } }]],
    { x: X0, y: 1.72, w: W, colW: [1.6, 3.1, 2.55, 2.75, 2.03], fontSize: 13, rowH: [0.46, 1.28, 1.28, 1.28] });
  SO(s, 'A simple test for each AlHamra hand-off: would a follower notice that something changed, and hear it again next week?');
}
// ───────────────────────── 13 Threads
{
  const s = slide('The flow', 'The flow  |  Threads that carried across', 'Concrete facts came back stronger; broad promises stayed flat',
    'Five illustrative pairs, told while building and told again later. Response: Instagram likes against a typical post that month (1.0×).',
    'Source: post register, Instagram. Pairs chosen to illustrate, using the best later retelling; others did less well (a safety post on 1 Oct earned 0.4×). Translations are ours.',
    'Comparing with the same month removes most of the effect of a growing audience. The pattern is an illustration from five pairs, not a statistical result. Raw Instagram likes: cooling 239 then 6,095; grass 57 then 4,313; safety 85 then 2,785; World Cup 89 then 300; destination 81 then 1,247. On X, the first World Cup post did far better than on Instagram, with 1,601 likes.');
  const g = (t) => ({ text: t, options: { align: 'center', bold: true } });
  table(s, [['Subject', 'First told', 'Response', 'Told again', 'Response'],
    ['Cooling', '“Passes rigorous testing of its ventilation system” (4 Jul 2025)', g('2.0×'), '“We turn its summer into winter” (4 Aug 2026)', { text: '7.3×', options: { align: 'center', bold: true, color: K.green } }],
    ['Grass', '“Designed for continuous use at top efficiency” (26 Jul 2025)', g('0.5×'), '“Our grass, behind the scenes” (25 Aug 2026)', { text: '5.2×', options: { align: 'center', bold: true, color: K.green } }],
    ['Safety', '“Not just a procedure, a deep-rooted culture” (19 Jul 2025)', g('0.7×'), '“Safety first ✋” (23 Nov 2026)', { text: '3.8×', options: { align: 'center', bold: true, color: K.green } }],
    ['World Cup 2034', '“We welcome the world” (11 Dec 2024)', g('1.0×'), '“How old will you be at World Cup 2034?” (13 Dec 2026)', g('0.9×')],
    ['Destination', '“A coming sports and social destination” (12 Dec 2024)', g('0.9×'), '“Your destination for everything you wish for” (12 Sep 2026)', g('1.0×')]],
    { x: X0, y: 1.72, w: W, colW: [1.75, 4.1, 1.15, 3.88, 1.15], fontSize: 13, rowH: [0.46, 0.77, 0.77, 0.77, 0.77, 0.77] });
  SO(s, 'List AlHamra’s facts now (attractions, sizes, partners) and write the everyday line for each. The facts are the raw material.');
}
// ───────────────────────── 14 Random?
{
  const s = slide('The flow', 'The flow  |  Was it random?', 'Not by phase. By opening, the daily order looks like a shuffle',
    'How often a posting day opened with the same message as the one before, compared with the same posts in random order.',
    REG + ' First idea of each posting day; 20,000 shuffles per phase. Second reader’s labels: 48 vs 29, 26 vs 14, 28 vs 16, 9 vs 16.',
    'If posts were planned in topic blocks, the blue bar would sit well above the gold one. It does in the Build phase and, less strongly, in the next two. In Open it does not. Chance alone would rarely produce the gap in Build (p below 0.001) and Name and organise (p 0.006); Show is borderline (p 0.04), Open shows no gap (p 0.75). The message mix differs between phases far more than chance allows (p below 0.001 with either set of labels). The order of post types shows no reliable pattern in any phase. A team that mixes topics on purpose would produce the same picture, and with 33 to 61 days per phase a weak pattern could be missed.');
  s.addChart(pres.charts.BAR, [{ name: 'What was posted', labels: PN.map(p => p.replace(/^\d\s+/, '')), values: ST.rep.map(r => r[0] / 100) }, { name: 'Same posts, shuffled', labels: PN.map(p => p.replace(/^\d\s+/, '')), values: ST.rep.map(r => r[1] / 100) }], Object.assign({}, chartText, { x: X0, y: 1.6, w: 6.5, h: 4.55, barDir: 'col', chartColors: [K.blue, K.gold], barGapWidthPct: 60, showValue: true, dataLabelPosition: 'outEnd', dataLabelFontSize: 11.5, dataLabelColor: K.ink, dataLabelFormatCode: '0%', catAxisLabelFontSize: 11.5, catAxisLabelColor: K.ink, valAxisHidden: true, valAxisMinVal: 0, valAxisMaxVal: 0.65, valGridLine: { style: 'none' }, catGridLine: { style: 'none' }, showLegend: true, legendPos: 't', legendFontSize: 11.5, legendColor: K.body,
    altText: `Column chart: share of posting days repeating the previous message, actual against shuffled. Build ${ST.rep[0].join(' vs ')}, Name and organise ${ST.rep[1].join(' vs ')}, Show ${ST.rep[2].join(' vs ')}, Open ${ST.rep[3].join(' vs ')} percent.` }));
  card(s, 7.4, 1.72, 5.28, 1.42, 'What was not random', 'The message mix changes sharply between phases. Tours and matches ran as clear sequences. Most ideas reached their channels within the same hour.', { bodySize: 12.5, titleSize: 14, titleH: 0.3 });
  card(s, 7.4, 3.26, 5.28, 1.42, 'What looks random', 'The day-to-day order of messages during opening. The order of post types in every phase. The choice of day and time from August.', { bodySize: 12.5, titleSize: 14, titleH: 0.3, accentColor: K.gold });
  card(s, 7.4, 4.8, 5.28, 1.34, 'What we cannot say', 'Whether that was a choice. A team mixing topics on purpose would look the same from outside.', { bodySize: 12.5, titleSize: 14, titleH: 0.3, accentColor: K.muted });
  SO(s, 'Variety is healthy. What AlHamra can add is intent: a reason why today’s post follows yesterday’s.');
}
// ───────────────────────── 15 Sequences
{
  const s = slide('The flow', 'The flow  |  Where planning was visible', 'Planning showed around events, with hints from hours to a week ahead',
    'Moments where one post clearly set up the next, and how much notice people had.',
    REG + ' Sequences identified from captions; posts linked only by an image or video would be missed. Official opening: Populous, expected January 2027.',
    'The share of ideas that belong to a visible sequence is 14%, 19%, 27% and 47% across the four phases. Being part of a sequence did not measurably raise likes: since August, a typical idea inside a sequence earned 1.08 times the monthly norm against 0.89 outside it, a gap that chance could explain (p 0.23). The value of a sequence is clarity and time to plan, rather than likes. A post on 10 November asked what was coming, but did not mention the test match.');
  table(s, [['Moment', 'First hint', 'Pay-off', 'Notice given'],
    ['Design story', '“Guess the secret of the design” (3 Jan 2025)', 'The sea inspired it (10 Jan)', '7 days'],
    ['New identity', '“A new moment is coming together” (19 Dec 2025)', 'Identity revealed (26 Dec)', '7 days'],
    ['Pitch', '“We installed everything, what is left?” (17 Aug 2026)', '“Our pitch is ready” (20 Aug)', '3 days'],
    ['Players’ visit', '“Who do you expect today?” (18 Oct, morning)', '“You lit up the place” (that night)', '11 hours'],
    ['Stadium tours', '“Want to visit before everyone?” (1 Nov)', 'Booking opens (2 Nov)', '1 day'],
    ['Test match', 'No earlier mention found', 'Match card on the day (18 Nov)', 'Same day'],
    ['First official match', '“Almost there” (1 Dec)', 'Tickets (9 Dec), match (11 Dec)', '10 days for the hint, 2 for tickets'],
    ['Official opening', '“One step from the grand opening” (12 Jul)', 'Expected January 2027', 'About six months, still open']],
    { x: X0, y: 1.66, w: W, colW: [2.1, 4.5, 3.1, 2.33], fontSize: 12.5, rowH: [0.42].concat(Array(8).fill(0.505)) });
  SO(s, 'Families may need more notice than football fans. A starting point: details two to three weeks ahead, then the countdown.');
}
// ───────────────────────── 16 Ladder
{
  const s = slide('For SEVEN AlHamra', 'For SEVEN AlHamra  |  A message ladder', 'A possible message ladder for AlHamra: one sentence per stage',
    'The same five stages as the launch arc in the main assessment, now with the message, the type of post and the hand-off.',
    'Suggested framework for Marketing to shape. AlHamra’s opening date was not publicly confirmed in the sources reviewed to 30 Dec 2026, so stages follow readiness, not dates.',
    'Every stage has a public message, a dominant type of post, one thing people can do, and a post that hands over to the next stage. The example lines are placeholders to show the shape, not proposed copy; the Arabic should be written fresh in the voice AlHamra chooses.');
  table(s, [['Stage', 'The one message', 'Mostly', 'What people can do', 'Hand-off to the next stage'],
    ['1  Show', '“See what is inside”', 'Show and ask', 'Register interest', 'A question: who wants to come first?'],
    ['2  Invite', '“Here is how to visit”', 'Invite and tell', 'Book groups, schools, previews', 'Name the first guests and the preview days'],
    ['3  Preview', '“The first families are in”', 'Host and show', 'Visit on limited tickets', 'Announce the date, start the countdown'],
    ['4  Open', '“We are open”', 'Host and invite', 'Book general tickets', 'Same-night recap with the next booking link'],
    ['5  Celebrate', '“There is always more to come back for”', 'Greet and show', 'Return visits, seasonal events', 'The next season or attraction']],
    { x: X0, y: 1.72, w: W, colW: [1.45, 3.0, 1.75, 2.65, 3.18], fontSize: 13, rowH: [0.46, 0.77, 0.77, 0.77, 0.77, 0.77] });
  SO(s, 'A good first workshop: agree the five sentences, then test each planned post against the one it belongs to.');
}
// ───────────────────────── 17 Rules
{
  const s = slide('For SEVEN AlHamra', 'For SEVEN AlHamra  |  Setting the rhythm', 'Five working habits that would make the flow deliberate',
    'Each one answers something seen in Aramco Stadium’s two years of posts.',
    'Suggestions drawn from this deck, the main assessment and the Westfield benchmark of 18 Dec 2026. For Marketing to adapt.',
    'These are starting points. The weekly shape is a suggestion of ours rather than something Aramco Stadium proved: its early fixed slot and its later free rhythm ran in very different periods, so their results cannot be compared fairly.');
  const r = [
    ['Lead with one message at a time', 'Aim for the phase’s message in about half of posts. Aramco Stadium’s clearest phase reached 44%, its most scattered 21%.'],
    ['Give the week a light shape', 'For example: one benefit, one Riyadh moment, one question or invitation. Leave the other days for whatever happens.'],
    ['Signal each hand-off, then repeat it', 'A hint, a reveal, and the new message again for at least four weeks. The new identity had the first two and then 28 quiet days.'],
    ['Put an ask in every stage', 'A link to register, book or share. The strongest three months for response carried none in their captions.'],
    ['Script before and after, not only the day', 'Details two to three weeks ahead, no silent week before opening, and a two-week plan for afterwards.'],
  ];
  rect(s, X0, 1.7, W, 4.44, K.white, { name: 'habits panel' });
  numbered(s, r, X0 + 0.25, 1.88, W - 0.5, 0.84);
  SO(s, 'None of these needs more content. They mostly change the order, the notice given and what each post asks for.');
}
// ───────────────────────── 18 Method
{
  const s = slide('Method', 'Method  |  How this was read', 'How we read the flow, and what it cannot tell us',
    'Every idea, its labels from both readings, and the counts are in the accompanying workbook.',
    'Workbook: Aramco_Stadium_Post_Register_and_Analysis.xlsx, sheets “Ideas in order” and “Message flow”.',
    'Reader agreement corrected for chance (Cohen’s kappa) is 0.83 for messages and 0.73 for types, which is usually described as strong and good. Reposts of other accounts, the account’s own poll reposts and 13 posts with no captured caption are left out.');
  card(s, X0, 1.72, 3.88, 4.42, 'How it was read', ['569 posts, less 16 reposts and 13 with no caption, grouped into 220 separate ideas and placed in date order.', 'Each idea given one main message and one type from its caption.', 'All captions read twice. The second reading was done blind, in shuffled order, by a separate AI reader.'], { bodySize: 15, titleH: 0.34 });
  card(s, X0 + 4.075, 1.72, 3.88, 4.42, 'How sure we are', ['The two readings agree on 85% of messages and 81% of types.', 'The findings on phases and on daily order hold with either set of labels.', 'The split between “tell” and “show” is the softest part.', 'A spot check of 20 to 30 captions by someone on the team would be worthwhile.'], { bodySize: 15, titleH: 0.34, accentColor: K.teal });
  card(s, X0 + 8.15, 1.72, 3.88, 4.42, 'What we could not see', ['The team’s content calendar or intent.', 'Messages that appear only inside images, videos or Stories.', 'LinkedIn posts, which were listed but not measured.', 'The phases are ours. Moving a boundary by a few weeks would shift some shares.'], { bodySize: 15, titleH: 0.34, accentColor: K.gold });
}
(async () => { await pres.writeFile({ fileName: OUT }); await applyTheme(OUT, THEME); console.log('wrote', OUT); })();
