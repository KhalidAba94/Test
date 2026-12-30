// Aramco Stadium go-to-market and social media assessment for SEVEN AlHamra. Same grey format as the Westfield benchmark.
const pptxgen = require('pptxgenjs');
const { applyTheme } = require('/root/.claude/skills/synced/d460f705-4699-4d5b-b495-db252a0657e2_c6ac2004-2be6-4e40-9791-76746721773d/pptx/scripts/apply_theme.js');
const A = __dirname + '/assets/';
const OUT = process.argv[2] || 'Aramco_Stadium_GTM_Assessment_for_SEVEN_AlHamra.pptx';

const K = { bg: 'F2F3F4', blue: '205AA8', navy: '1A4373', teal: '1A9FB4', ink: '1F2733', body: '4A5361', muted: '6B7482', line: 'C9D3DE',
  band: 'E4F0F5', white: 'FFFFFF', alt: 'EAF1F7', gold: 'E9A23B', goldBg: 'FFF4E0', green: '1E7F55', red: 'B23A3A', coverL: 'FAFAFA' };
const THEME = { name: 'SEVEN Benchmark', headFontFace: 'Arial', bodyFontFace: 'Arial',
  colors: { dk1: K.ink, lt1: K.white, dk2: K.navy, lt2: K.bg, accent1: K.blue, accent2: K.teal, accent3: K.gold, accent4: K.navy, accent5: K.green, accent6: K.red, hlink: K.blue, folHlink: K.navy } };

const pres = new pptxgen();
pres.layout = 'LAYOUT_WIDE';
pres.theme = { headFontFace: 'Arial', bodyFontFace: 'Arial' };
pres.title = 'Aramco Stadium go-to-market and social media assessment: learnings for SEVEN AlHamra';
pres.subject = 'Go-to-market benchmark for SEVEN Marketing, 30 December 2026';
const X0 = 0.65, W = 12.03;
const shadow = () => ({ type: 'outer', blur: 4, offset: 1.5, angle: 90, color: '000000', opacity: 0.14 });

pres.defineSlideMaster({
  title: 'CONTENT', background: { color: K.bg },
  objects: [
    { image: { path: A + 'logo_mark.png', x: 0.12, y: 0.06, w: 0.36, h: 0.46 } },
    { line: { x: 9.6, y: 0.33, w: 3.33, h: 0, line: { color: K.blue, width: 0.75 } } },
    { text: { text: 'ARAMCO STADIUM ASSESSMENT  |  LEARNINGS FOR SEVEN ALHAMRA  |  30 DEC 2026', options: { x: 7.4, y: 0.1, w: 5.53, h: 0.22, fontSize: 8, bold: true, color: K.blue, align: 'right', margin: 0 } } },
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
function bigStat(s, x, y, w, num, lab, color) {
  T(s, num, { x, y, w, h: 0.55, fontSize: 28, bold: true, color: color || K.blue });
  T(s, lab, { x, y: y + 0.56, w, h: 0.5, fontSize: 11, color: K.body });
}
const pic = (s, file, x, y, w, h, alt) => { rect(s, x, y, w, h, K.white, { name: 'screenshot frame' }); s.addImage({ path: A + file, x: x + 0.06, y: y + 0.06, w: w - 0.12, h: h - 0.12, altText: alt }); };
const chartText = { catAxisLabelFontFace: '+mn-lt', valAxisLabelFontFace: '+mn-lt', legendFontFace: '+mn-lt', titleFontFace: '+mn-lt', dataLabelFontFace: '+mn-lt' };

const ST = {"msg": {"World stage": [13, 13, 0, 4], "Building it well": [44, 17, 11, 4], "Backed by leaders": [7, 11, 7, 6], "More than a stadium": [17, 22, 14, 4], "Look what is ready": [0, 6, 36, 22], "One of us": [19, 13, 16, 11], "Come in": [0, 11, 0, 24], "Game on": [0, 2, 7, 26], "Unclear or other": [0, 6, 9, 0]}, "typ": {"Tell": [71, 56, 25, 20], "Greet": [19, 17, 7, 2], "Show": [0, 6, 41, 24], "Ask": [9, 9, 23, 15], "Invite": [1, 13, 0, 17], "Host": [0, 0, 5, 22]}, "wk": [["2 Aug", 2], ["9 Aug", 3], ["16 Aug", 5], ["23 Aug", 6], ["30 Aug", 4], ["6 Sep", 5], ["13 Sep", 2], ["20 Sep", 2], ["27 Sep", 3], ["4 Oct", 3], ["11 Oct", 1], ["18 Oct", 4], ["25 Oct", 3], ["1 Nov", 6], ["8 Nov", 6], ["15 Nov", 6], ["22 Nov", 3], ["29 Nov", 3], ["6 Dec", 14], ["13 Dec", 7], ["20 Dec", 6], ["27 Dec", 3]], "rep": [[55, 32], [27, 14], [31, 19], [18, 19]]};
const PC = [K.navy, K.blue, K.teal, K.gold];
const PN = ['1  Build', '2  Name and organise', '3  Show', '4  Open'], PD = ['Dec 2024 – Nov 2025', 'Dec 2025 – Jul 2026', 'Aug – Oct 2026', 'Nov – Dec 2026'];
const REG = 'Source: post register, 222 separate ideas from 540 captioned original posts on X, Instagram and TikTok, 11 Dec 2024 to 29 Dec 2026.';
// ───────────────────────── 1 Cover
{
  pres.addSection({ title: 'Introduction' }); section = 'Introduction';
  const s = pres.addSlide({ masterName: 'COVER', sectionTitle: section });
  s.addImage({ path: A + 'cover_art.jpg', x: 6.35, y: 0, w: 6.98, h: 7.5, sizing: { type: 'cover', w: 6.98, h: 7.5 }, altText: 'SEVEN brand graphic of blue angled lines' });
  s.addImage({ path: A + 'logo_full.png', x: 0.55, y: 0.35, w: 2.85, h: 1.98, altText: 'Saudi Entertainment Ventures logo' });
  T(s, 'Aramco Stadium', { x: 0.55, y: 2.75, w: 5.8, h: 0.7, fontSize: 34, color: K.blue });
  T(s, 'Go-to-market and social media\nassessment for SEVEN AlHamra', { x: 0.55, y: 3.45, w: 5.8, h: 0.95, fontSize: 20, bold: true, color: K.blue });
  T(s, 'For SEVEN Marketing', { x: 0.55, y: 4.75, w: 5.6, h: 0.35, fontSize: 15, bold: true, color: K.teal });
  T(s, 'Including messages, rhythm and flow by phase\n569 posts on X, Instagram and TikTok, December 2024 to December 2026\n30 December 2026', { x: 0.55, y: 5.2, w: 5.7, h: 0.8, fontSize: 11.5, color: K.muted });
  s.addNotes('This assessment recounts the raw post data behind the first Aramco Stadium benchmark, adds outside research on the venue’s opening, reads every post idea in date order to see how the messages and the rhythm were set, and asks what SEVEN AlHamra can take from it. It is a companion to the Westfield benchmark of 18 December. The post register and all calculations are in the accompanying workbook.');
}
// ───────────────────────── 2 Executive summary
{
  const s = slide(null, 'Executive summary', 'Aramco Stadium found its voice, then stretched it at opening',
    'Response took off in August 2026, when a playful local voice met a nearly finished venue. It halved as the opening weeks nearly doubled the output.',
    'Source: 569 posts captured 30 Dec 2026, recounted; medians use original posts only. “Idea” = one post, counted once across channels and languages. Details on each slide.',
    'Left column: what the data shows. Right column: what AlHamra could take from it. The second finding matters most for timing, because the common reading is that the May sponsorship news or the June TikTok launch turned the account around. The monthly medians do not show that. The step comes in August. On whether the flow was planned or random: not random at the level of phases, and largely random-looking from day to day once the venue was opening. We cannot see the team’s content calendar, and mixing topics on purpose would look the same from outside.');
  const rows = [
    ['Four phases told one story, but the second had no lead message', '“Building it well” led the first phase with 44% of ideas. In the second, the largest message held only 22%. Then came what is ready, and finally the matches and visits.', 'Write down one lead message for each AlHamra phase, and let other news support it.'],
    ['The lift came in August, with a short and local voice', 'Instagram’s monthly median stayed under 215 likes from May to July, then reached 1,193 for August to October. Posts on local life earned 4.5 times a typical post.', 'Switch to a playful Riyadh voice as soon as AlHamra can be shown, whatever the corporate calendar says.'],
    ['Attention peaked with nothing to sign up for', 'From August to October, the months of highest response, no caption asked people to register, book or follow a link.', 'Have a register-interest link ready before the attention arrives.'],
    ['It opened in steps, but only one hand-off was fully worked', 'Tours, an invited friendly, a lower-tier match, then an official opening expected in January 2027. Only the tours were teased, launched and then repeated.', 'Separate preview, first guests and grand opening. Announce each one, then repeat its message for the weeks that follow.'],
    ['Opening nearly doubled the ideas and halved the response', 'Ideas rose from about 15 to 27 a month; the median Instagram post fell from 1,193 to 609 likes. Between events, the daily order looked like a shuffle.', 'Give each launch day one lead post, and keep a light weekly shape around the peaks.'],
    ['Large view counts did not mean large response', 'Eight X posts hold 81% of the views on the account’s X page, with a tenth or less of the usual likes per view.', 'Report paid and organic results apart, and judge launches by replies, saves and bookings.'],
  ];
  const y0 = 1.62, rh = 0.77;
  T(s, 'WHAT ARAMCO STADIUM SHOWED', { x: X0, y: y0 - 0.02, w: 7.2, h: 0.22, fontSize: 9.5, bold: true, color: K.muted });
  T(s, 'SO WHAT FOR SEVEN ALHAMRA', { x: 8.25, y: y0 - 0.02, w: 4.4, h: 0.22, fontSize: 9.5, bold: true, color: '8A5A10' });
  rows.forEach((r, i) => {
    const y = y0 + 0.26 + i * (rh + 0.055);
    rect(s, X0, y, 7.45, rh, K.white, { name: 'learning row' });
    s.addShape(P.OVAL, { x: X0 + 0.14, y: y + 0.2, w: 0.36, h: 0.36, fill: { color: K.teal }, line: { color: K.teal }, objectName: 'learning number' });
    T(s, String(i + 1), { x: X0 + 0.14, y: y + 0.2, w: 0.36, h: 0.36, fontSize: 11, bold: true, color: K.white, align: 'center', valign: 'middle' });
    T(s, r[0], { x: X0 + 0.65, y: y + 0.06, w: 6.65, h: 0.26, fontSize: 12.5, bold: true, color: K.blue });
    T(s, r[1], { x: X0 + 0.65, y: y + 0.32, w: 6.65, h: rh - 0.34, fontSize: 11, color: K.body });
    rect(s, 8.25, y, 4.43, rh, K.goldBg, { name: 'so-what cell' });
    s.addShape(P.RECTANGLE, { x: 8.25, y, w: 0.06, h: rh, fill: { color: K.gold }, line: { color: K.gold, width: 0 }, objectName: 'so-what marker' });
    T(s, r[2], { x: 8.42, y: y + 0.06, w: 4.15, h: rh - 0.12, fontSize: 11.5, color: K.ink, valign: 'middle' });
  });
}
// ───────────────────────── Contents
{
  const s = slide(null, 'Contents', 'How this assessment is organised', 'Each section answers one question. Most slides end with what it could mean for AlHamra.', 'Section names link to the first slide of each section.',
    'Readers short of time can take the executive summary, the four phases at a glance (slide 9), the scorecard (slide 29) and the launch arc (slide 31).');
  const go = (t, n) => ({ text: t, options: { hyperlink: { slide: n }, color: K.blue } });
  table(s, [['Section', 'The question it answers', 'Slides'],
    [go('The go-to-market', 4), 'How did the venue come to market, and what could people do at each step?', '4–5'],
    [go('Social performance', 6), 'Which channels worked, and when did the response change?', '6–8'],
    [go('The story', 9), 'What did each phase say, and what kind of posts said it?', '9–15'],
    [go('Rhythm and flow', 16), 'How was the pace set, and did one phase lead into the next?', '16–20'],
    [go('Content', 21), 'What travelled furthest, and why?', '21–25'],
    [go('Launch and audience', 26), 'What happened in the opening weeks, and how did people respond?', '26–28'],
    [go('Assessment', 29), 'What could AlHamra borrow, adapt and leave, and in what order?', '29–33'],
    [go('Appendix', 34), 'How were the numbers built, and where do the facts come from?', '34–35']],
    { x: X0, y: 1.72, w: W, colW: [3.1, 7.43, 1.5], fontSize: 14, rowH: [0.46].concat(Array(8).fill(0.52)) });
}
// ───────────────────────── 3 Timeline
{
  const s = slide('The go-to-market', 'The go-to-market  |  Timeline', 'The venue was announced early, then opened in controlled steps',
    'Just over two years from announcement to first match, with the official opening still to come.',
    'Sources: Aramco Stadium posts; Sabq (Jul 2024); Inside World Football and AFC (6 May 2026); SPA and The Stadium Business (completion, phasing); beIN Sports (first match); Populous (Jan 2027 opening); StadiumDB (invited guests, single source).',
    'The sponsorship news in May is often described as a naming-rights launch. The stadium already carried the Aramco name; the AFC arrangement lets it keep that name during the Asian Cup. The 11 December match used the lower tier only. Attendance figures (about 2,000 invited guests on 18 November, about 14,000 on 11 December) come from one source, StadiumDB, so they are left off the slide.');
  const ph = [
    ['1  Build', 'Jul 2024 – Nov 2025', K.navy, [['Jul 2024', 'Construction announced'], ['11 Dec 2024', 'First posts, on the day Saudi Arabia was awarded the 2034 World Cup'], ['2025', 'Construction, safety and engineering updates; official visits']]],
    ['2  Name and organise', 'Dec 2025 – Jul 2026', K.blue, [['26 Dec', 'New brand identity'], ['14 Apr', 'Operating company, board and CEO announced'], ['6 May', 'Aramco sponsors the Asian Cup; the stadium keeps its name'], ['13 Jun', 'TikTok opens']]],
    ['3  Show', 'Aug – Oct 2026', K.teal, [['Aug', 'Short, playful posts become the norm'], ['20 Aug', 'Pitch is ready'], ['6 Sep', 'Sign goes up'], ['18 Oct', 'Al Qadsiah players visit']]],
    ['4  Open', 'Nov 2026 – Jan 2027', K.gold, [['2 Nov', 'Tour booking opens'], ['18 Nov', 'Friendly with invited guests'], ['9 Dec', 'Construction complete'], ['11 Dec', 'First official match, lower tier only'], ['Jan 2027', 'Official opening expected; Asian Cup matches']]],
  ];
  const cw = 2.86, gap = 0.197;
  ph.forEach((p, i) => {
    const x = X0 + i * (cw + gap);
    s.addShape(P.PENTAGON, { x, y: 1.72, w: cw + (i < 3 ? 0.12 : 0), h: 0.62, fill: { color: p[2] }, line: { color: p[2] }, objectName: 'phase header' });
    T(s, p[0], { x: x + 0.16, y: 1.72, w: cw - 0.5, h: 0.62, fontSize: 14, bold: true, color: i === 3 ? K.ink : K.white, valign: 'middle' });
    rect(s, x, 2.46, cw, 3.62, K.white, { name: 'phase card' });
    T(s, p[1], { x: x + 0.16, y: 2.56, w: cw - 0.3, h: 0.28, fontSize: 11, bold: true, color: K.muted });
    p[3].forEach((e, j) => {
      const step = p[3].length >= 5 ? 0.62 : p[3].length === 4 ? 0.76 : 0.92, y = 2.94 + j * step;
      T(s, [{ text: e[0], options: { bold: true, color: K.blue, breakLine: true } }, { text: e[1], options: { color: K.ink } }], { x: x + 0.16, y, w: cw - 0.3, h: step - 0.04, fontSize: 11.5 });
    });
  });
  SO(s, '“First guests”, “preview” and “grand opening” can each be news for AlHamra, as long as the labels stay clear.');
}
// ───────────────────────── 4 Commercial path
{
  const s = slide('The go-to-market', 'The go-to-market  |  What was on offer', 'People could win, register or book, except when attention peaked',
    'A giveaway and a business campaign came first. Then no offer appeared in captions from mid-July until the tours in November.',
    'Sources: Aramco Stadium posts; official tour page (dates and prices, read as a search extract). Partnership leads, bookings and revenue are not public.',
    'The business campaign in June and July ran on X and LinkedIn in Arabic and English and drew few likes, 13 to 102 per X post. That is normal for lead generation and should not be read as failure; lead numbers are not public. Tours: the 6 November post image says tour tickets had sold out and dates were added. On 22 November the account said booking had reopened.');
  table(s, [['When', 'Offer', 'Where it sent people', 'What was visible'],
    ['28 May', 'Repost to win a private visit', 'X post; winners named 4 Jun', '188 likes, 48 replies on X'],
    ['15 Jun – 13 Jul', 'Partnership and hospitality leads', 'X and LinkedIn, to a form or email', '13 to 102 likes per X post'],
    ['2 Nov', 'Stadium tours, SAR 50–165', 'Link in bio, then its own event page', 'Sold out and extended by 6 Nov; reopened 22 Nov'],
    ['3 Dec', 'Lounge interest list', 'Stadium’s own event page', '120 likes on X'],
    ['9 and 24 Dec', 'Match tickets', 'webook', '1,278 and 1,343 likes on Instagram'],
    ['16 and 17 Dec', 'Social Dining venue announced', 'No link or opening date in the caption', '285 and 309 likes on two Instagram posts'],
    ['25 Dec', 'Golden Lounge', 'webook', '324 likes on Instagram']],
    { x: X0, y: 1.72, w: W, colW: [1.6, 3.35, 3.5, 3.58], fontSize: 12.5, rowH: [0.42, 0.55, 0.55, 0.55, 0.55, 0.55, 0.55, 0.55] });
  SO(s, 'AlHamra could open group, school and corporate sales first, then previews, then general booking, so every stage ends in a link.');
}
// ───────────────────────── 5 Footprint
{
  const s = slide('Social performance', 'Social performance  |  Footprint', 'Three active channels, one empty one, and a similar yield on two',
    'X looks weakest on likes alone. Set against its smaller following, it matches Instagram.',
    'Source: post register, 30 Dec 2026. Instagram and YouTube rechecked live on 30 Dec; X and TikTok followers as captured. X rows include 12 reposts of other accounts and 4 of its own polls, left out of medians.',
    'Likes per 1,000 followers uses the November and December median and the current follower count. We cannot calculate it for earlier periods because no follower history is available. LinkedIn engagement was not captured. A Facebook page exists but was not reviewed.');
  table(s, [['Channel', 'First post read', 'Followers', 'Posts read', 'Median likes, Nov–Dec', 'Likes per 1,000 followers', 'Main use'],
    ['Instagram', '11 Dec 2024', '80.9K', '233', '609', '7.5', 'Main showcase; reels and visits'],
    ['X', '11 Dec 2024', '32.6K', '263', '275', '8.4', 'News, conversation, booking links'],
    ['TikTok', '13 Jun 2026', '95.8K', '73', '353', '3.7', 'Same videos as Instagram, plus one breakout'],
    ['LinkedIn', 'Listed from May 2026', 'Not captured', '24 listed', 'Not captured', '–', 'Partnerships, visits, company news'],
    ['YouTube', 'No videos', 'Not captured', '0', '–', '–', 'Channel reserved, not used']],
    { x: X0, y: 1.72, w: W, colW: [1.25, 1.75, 1.35, 1.2, 1.65, 1.75, 3.08], fontSize: 12.5, rowH: [0.62, 0.5, 0.5, 0.5, 0.5, 0.5] });
  card(s, X0, 5.02, 5.92, 1.12, null, [{ text: 'One idea, three posts. ', options: { bold: true, color: K.navy, breakLine: false } }, { text: 'From August, 60 of 98 ideas ran on Instagram, X and TikTok alike.' }], { bodySize: 12.5 });
  card(s, X0 + 6.11, 5.02, 5.92, 1.12, null, [{ text: 'TikTok leans on one video. ', options: { bold: true, color: K.navy, breakLine: false } }, { text: 'Its August Wi-Fi clip (180.9K likes) is 42% of the account’s 427.9K likes to date.' }], { bodySize: 12.5 });
  SO(s, 'Compare channels by yield per follower before moving effort. Reserve every channel name, and open each one once it has a plan.');
}
// ───────────────────────── 6 Monthly chart
{
  const s = slide('Social performance', 'Social performance  |  The turning point', 'Response took off in August, not at the announcements',
    'Median likes per original post, by month.',
    'Source: post register; workbook sheet “By month”. Months with few posts move more: 2 to 5 Instagram posts in several months of early 2025 and early 2026. X reposts excluded.',
    'Instagram median by phase: 89 in Build, 161 in Name and organise, 1,193 in Show, 609 in Open. X: 40, 43, 857, 275. TikTok is left off the chart because the videos before August have no engagement figures.');
  const M = {"labels": ["Dec 24", "Jan 25", "Feb 25", "Mar 25", "Apr 25", "May 25", "Jun 25", "Jul 25", "Aug 25", "Sep 25", "Oct 25", "Nov 25", "Dec 25", "Jan 26", "Feb 26", "Mar 26", "Apr 26", "May 26", "Jun 26", "Jul 26", "Aug 26", "Sep 26", "Oct 26", "Nov 26", "Dec 26"], "ig": [87, 81, 68, 91, 80, 30, 91, 120, 122, 353, 114, 226, 327, 122, 162, 90, 192, 169, 119, 213, 830, 1259, 1417, 727, 324], "x": [52, 167, 36, 46, 125, 14, 44, 42, 44, 136, 12, 37, 168, 31, 50, 17, 38, 148, 44, 44, 451, 1174, 860, 283, 249]};
  s.addChart(pres.charts.LINE, [{ name: 'Instagram', labels: M.labels, values: M.ig }, { name: 'X', labels: M.labels, values: M.x }],
    Object.assign({}, chartText, { x: X0, y: 1.6, w: 8.0, h: 4.55, chartColors: [K.blue, K.gold], lineSize: 2.75, lineDataSymbolSize: 6, catAxisLabelFontSize: 10, catAxisLabelColor: K.body, catAxisLabelFrequency: 3,
      valAxisLabelFontSize: 10, valAxisLabelColor: K.muted, valAxisMinVal: 0, valAxisMaxVal: 1500, valAxisMajorUnit: 500, valAxisLabelFormatCode: '#,##0', valGridLine: { color: 'D5DAE0', size: 0.75 }, catGridLine: { style: 'none' },
      showLegend: true, legendPos: 't', legendFontSize: 11, legendColor: K.body, altText: 'Line chart of median likes per post by month. Instagram stays below 360 until July 2026, jumps to 830 in August, peaks at 1,417 in October and falls to 324 in December. X follows the same shape, peaking at 1,174 in September.' }));
  const n = [['May', 'Asian Cup sponsorship news', 'The X post earned 148 likes. Instagram’s median that month was 169.'], ['June', 'TikTok launch and World Cup posts', 'Instagram’s median slipped to 119 as posts rose from 7 to 17.'], ['August', 'Playful posts from inside the venue', 'Instagram’s median jumped from 213 to 830, X’s from 44 to 451.'], ['December', 'First match and busiest month', 'Instagram’s median fell to 324, X’s to 249.']];
  n.forEach((e, i) => { const y = 1.72 + i * 1.12; rect(s, 8.9, y, 3.78, 1.02, K.white, { name: 'month note' }); s.addShape(P.RECTANGLE, { x: 8.9, y, w: 0.06, h: 1.02, fill: { color: i === 2 ? K.teal : K.line }, line: { color: i === 2 ? K.teal : K.line, width: 0 }, objectName: 'month marker' });
    T(s, [{ text: e[0] + ': ', options: { bold: true, color: K.teal, breakLine: false } }, { text: e[1], options: { bold: true, color: K.navy } }], { x: 9.08, y: y + 0.08, w: 3.5, h: 0.42, fontSize: 11.5 }); T(s, e[2], { x: 9.08, y: y + 0.52, w: 3.5, h: 0.46, fontSize: 11, color: K.body }); });
  SO(s, 'Keep milestones for partners and press, and plan a consumer moment for when AlHamra can be shown from inside.');
}
// ───────────────────────── 7 What changed
{
  const s = slide('Social performance', 'Social performance  |  What changed in August', 'Voice, venue and distribution changed together around August',
    'The voice was part of the lift, though the data does not let any one cause take full credit.',
    'Source: post register; workbook sheet “By phase”. Medians, original posts. “Short” = six words or fewer, without hashtags. Ideas are counted once across channels and languages; posts with no caption are left out.',
    'Why not credit the voice alone? In the Name and organise phase 23% of Instagram captions were already short, with little effect: a median of 169 likes against 161 for longer ones. Within August to October, short Instagram captions had a median of 1,225 likes against 706 for longer ones. Within November and December the order reversed, 609 against 727. On X, views per post rose about 21 times between the Name and organise phase and the Show phase, while likes per 1,000 views moved only from 2.8 to 3.2. More people saw the posts; they did not like them more readily. The cause of the extra views (paid support, the algorithm, new followers) cannot be seen from public data.');
  table(s, [['Median per post', 'Build', 'Name and organise', 'Show (Aug – Oct)', 'Open (Nov – Dec)'],
    ['Instagram likes', '89', '161', '1,193', '609'], ['X likes', '40', '43', '857', '275'], ['X views', '14,385', '11,604', '240,146', '38,066'], ['X likes per 1,000 views', '2.6', '2.8', '3.2', '5.4'], ['Instagram comments', '1', '3', '23', '14'],
    ['Short Instagram captions', '2%', '23%', '74%', '82%'], ['English-only posts', '30%', '26%', '0%', '0%'], ['New ideas a month', '6', '7', '15', '27']],
    { x: X0, y: 1.72, w: 7.75, colW: [2.15, 1.5, 1.3, 1.4, 1.4], fontSize: 12, rowH: 0.48, hlCol: 3 });
  card(s, 8.65, 1.72, 4.03, 1.36, 'Voice', 'Short colloquial Arabic replaced long bilingual notices. English-only twins stopped after 20 July.', { bodySize: 12, titleH: 0.3 });
  card(s, 8.65, 3.2, 4.03, 1.36, 'Venue', 'Seats were in, the pitch was laid in August and the sign went up in September. There was something to show.', { bodySize: 12, titleH: 0.3, accentColor: K.teal });
  card(s, 8.65, 4.68, 4.03, 1.42, 'Distribution', 'Views per X post rose about 21 times while likes per view rose only slightly. The reason is not public.', { bodySize: 12, titleH: 0.3, accentColor: K.gold });
  SO(s, 'Plan the three together: a one-line Arabic voice, access to film inside, and a media budget that is reported separately.');
}
// ───────────────────────── 3 At a glance
{
  const s = slide('The story', 'The story  |  Four phases at a glance', 'From “we are building it” to “see you tomorrow”',
    'The main message people heard in each phase, in the stadium’s own words.',
    REG + ' Phases follow the timeline on slide 4, from the first post; the account has not published its own. Translations are ours.',
    'Quotes: 21 February 2025, 26 December 2025, 4 August 2026 and 10 December 2026. The phases are our reading of the timeline, drawn from outside events and visible changes in the posts.');
  const d = [
    ['It is being built well, and it will be ready in 2026', 'العمل متواصل بلا توقف.. بانتظاركم في 2026م', '“Work goes on without pause. We await you in 2026.”', [['Largest message', 'Building it well, 44%'], ['Mostly', 'Explaining and announcing'], ['Pace', '6 ideas a month'], ['Timing set by', 'A weekend evening slot']]],
    ['It has a name, a company and big tournaments', 'وجهة واحدة تجارب ما تنتهي', '“One destination, endless experiences.”', [['Largest message', 'More than a stadium, 22%'], ['Mostly', 'Announcing, with first invites'], ['Pace', '7 ideas a month'], ['Timing set by', 'News and tournaments']]],
    ['Look at what is ready, and it is one of us', 'نخلّي صيفها شتاء', '“We turn its summer into winter.”', [['Largest message', 'What is ready, 36%'], ['Mostly', 'Showing, telling and asking'], ['Pace', '15 ideas a month'], ['Timing set by', 'No fixed day or time']]],
    ['Come in, the games have started', 'موعدنا بكرة', '“See you tomorrow.”', [['Largest messages', 'Game on 26%, Come in 24%'], ['Mostly', 'Showing, hosting and telling'], ['Pace', '27 ideas a month'], ['Timing set by', 'Match and ticket dates']]],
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
  table(s, rows, { x: X0, y: 1.64, w: W, colW: [2.5, 3.77, 1.44, 1.44, 1.44, 1.44], fontSize: 12.5, rowH: [0.42].concat(Array(9).fill(0.435)) });
  SO(s, 'The middle phase is the one to protect. Corporate, partner and public news arrive together, so choose which one leads.');
}
// ───────────────────────── 5 Types
{
  const s = slide('The story', 'The story  |  Types of communication', 'The account explained less, and learned to show, ask and host',
    'Share of post ideas by what the post does, in each phase.',
    REG + ' A blind second reading agreed on 82% of types. It read more short lines as “tell”: 43% tell and 23% show in phase 3, 28% and 26% in phase 4.',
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
// ───────────────────────── 8–11 Phases
function phase(i, title, sub, steps, cards, so, notes, src) {
  const s = slide('The story', `The story  |  ${PN[i].replace(/\s+/, ' ')}, ${PD[i]}`, title, sub, src || REG + ' Translations are ours.', notes);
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
  [['19–26 Dec', '“A new moment is coming together,” then the new identity a week later.', 'More than a stadium'], ['23 Jan – 27 Mar', 'Back to a green certificate, engineering and safety.', 'Building it well'], ['14–22 Apr', 'Company, board and CEO in one day, then an investment forum.', 'Backed by leaders'], ['8–10 May', 'Asian Cup sponsorship, draw and fixtures.', 'World stage'], ['28 May – 13 Jul', 'Win a private visit; then partner and hospitality leads.', 'Come in'], ['12 Jul', '“One step separates us from the grand opening.”', 'More than a stadium']],
  [['What carried it', 'Nothing for long. The largest message held 22% of ideas, half the share of the Build phase, and all eight messages appeared.'], ['How it was paced', 'By news. The identity reveal was followed by 28 quiet days. On 11 March, four building ideas appeared on one day.'], ['Where the thread slipped', 'The new line, “One destination, endless experiences”, sits in the captions of two ideas (26 December, 5 February). A reworked English version followed in July.']],
  'When corporate and public news overlap, let LinkedIn and press lead on one and the public channels on the other.',
  'This is the phase where the flow looks most scattered. The word “endless experiences” returns once more in a caption on 8 August. The line may also have appeared inside videos or images, which we did not transcribe. The partner and hospitality posts of 15 and 17 June and 9 and 13 July ran on X (and LinkedIn), not on Instagram. The “grand opening” hint on 12 July came five months before the first match; the official opening is expected in January 2027.');
phase(2, 'Show: a new voice, with nothing yet to sign up for', 'Each week something else was ready, told in about four words.',
  [['4 Aug', '“We turn its summer into winter.”', 'What is ready'], ['11–16 Aug', '“Choose your seat with your eyes closed.” Then two posts on fast Wi-Fi.', 'What is ready'], ['17–20 Aug', '“We installed everything, what is left?” Then: “Our pitch is ready.”', 'What is ready'], ['26 Aug – 6 Sep', '“What does a stadium mean?” Then the sign goes up.', 'More than a stadium'], ['23 Sep – 6 Oct', 'National Day, the cold season, and the Gulf Cup win.', 'One of us'], ['18 Oct', '“Who is coming today?” By night: “You lit up the place.”', 'Game on']],
  [['What carried it', 'What is ready held 36% of ideas: cooling, seats, Wi-Fi, pitch, sign, parking. One benefit at a time, with local life in between (16%).'], ['How it was paced', 'Fifteen ideas a month with no fixed day. Questions and hints reached 23% of ideas, the most of any phase, and were sometimes answered within days.'], ['Where the thread slipped', 'Response was at its highest, and no caption asked people to register, book or follow a link. The first call to book a visit came on 2 November.']],
  'This is the model to borrow, with one addition: a simple “register your interest” link under every reveal.',
  'We searched every caption from August to October on the three channels for booking words, registration words and links and found none. The profile may have carried a link in its bio. Response was highest in this phase: the median Instagram post earned 1,193 likes. Slide 8 explains why the voice is only one of the reasons: the venue was finally filmable and distribution on X grew at the same time.');
phase(3, 'Open: well scripted around events, loose in between', 'Tours and matches were clear sequences. The weeks around them mixed everything.',
  [['1–2 Nov', '“Want to visit before everyone?” Booking opens the next day.', 'Come in'], ['10–11 Nov', 'Dining, hospitality and night views.', 'What is ready'], ['18–19 Nov', 'Test match, then the video-game parody: “We finished the game.”', 'Game on'], ['1–3 Dec', '“Almost there.” Then a lounge interest list, and a pause.', 'Game on'], ['9–11 Dec', 'Completion, tickets, “See you tomorrow”, and seven ideas on match day.', 'Game on'], ['12–29 Dec', 'A race, dining, a green certificate, cycling, a FIFA visit, a gate guide.', 'Seven messages']],
  [['What carried it', 'Game on and Come in shared half of all ideas. Half of the ideas also belonged to a visible sequence, up from a quarter in the Show phase.'], ['How it was paced', 'Milestones set the timing of 59% of ideas. The week of 6 December held 14, after five days with none.'], ['Where the thread slipped', 'The first ticket post came two days before kick-off. After match day, 17 ideas carried seven different messages in 18 days.']],
  'Plan the ten days before and the two weeks after opening with the same care as the day itself.',
  'The first match kicked off at 14:40 on 11 December; the first ticket post on the stadium’s own accounts went up at 21:12 on 9 December. Tickets may have been available earlier through the club or webook. The seventeen ideas from 12 to 29 December covered what is ready (6), local life (3), come in (3), World Cup (2) and one each for match, building and leaders. The second league match had a ticket post and a lounge post, but no countdown by 29 December.');
// ───────────────────────── 6 Rhythm table
{
  const s = slide('Rhythm and flow', 'Rhythm and flow  |  How it was set', 'The rhythm moved from a fixed evening slot to the event calendar',
    'Publishing across channels was closely coordinated throughout. The days and times stopped following a pattern.',
    REG + ' Saudi time. Weekday pattern tested against an even spread across the week. Silence counts the stadium’s own posts; one repost (31 Dec 2025) falls inside the 28 days.',
    'In the Build phase 36 of 61 posting days were a Friday or Saturday, and 41% of ideas went out exactly on the hour or half hour, which suggests they were scheduled in advance. That share drops to 2 to 6% afterwards. The weekday test gives p below 0.001 for Build, 0.06 for Name and organise, 0.23 for Show and 0.72 for Open. Own milestones, meaning things the stadium itself did, set the timing of 4%, 19%, 18% and 59% of ideas.');
  table(s, [['What we measured', ...PN.map(p => p.replace(/^\d\s+/, ''))],
    ['Ideas a month', '6', '7', '15', '27'],
    ['Days with a post', '17%', '19%', '43%', '58%'],
    ['Longest silence', '18 days (Sep 2025)', '28 days (Dec 2025 – Jan 2026)', '6 days', '6 days (3 – 9 Dec)'],
    ['Busiest day', '5 ideas (11 and 12 Dec 2024)', '4 ideas (11 Mar)', '2 ideas', '7 ideas (11 Dec)'],
    ['Favourite days', 'Fri and Sat (59% of days)', 'Leaning to Fri and Tue', 'None clear', 'None'],
    ['Sent in the 8 pm hour', '40%', '15%', '14%', '9%'],
    ['Sent exactly on the hour or half hour', '41%', '6%', '2%', '4%'],
    ['Same idea on several channels within an hour', '92%', '84%', '100%', '93%'],
    ['Timing set by the stadium’s own milestones', '4%', '19%', '18%', '59%']],
    { x: X0, y: 1.64, w: W, colW: [4.1, 2.35, 2.6, 1.38, 1.6], fontSize: 12, rowH: [0.4].concat(Array(9).fill(0.44)) });
  SO(s, 'Same-hour publishing across channels is worth copying. AlHamra could also keep a regular weekly slot.');
}
// ───────────────────────── 7 Weekly chart
{
  const s = slide('Rhythm and flow', 'Rhythm and flow  |  Week by week', 'Posts bunched around the matches, with a quiet spell just before',
    'New post ideas each week, August to December 2026. Weeks start on Sunday.',
    REG + ' The last week covers three days. No posts were found on any of the three channels from 4 to 8 December.',
    'The first match on 11 December sits in a week with 14 new ideas. The week before had three, and nothing at all was published from 4 to 8 December. The completion news and the first ticket post both came on 9 December, two days before kick-off. We cannot tell whether the pause was planned, for example while completion approvals were pending.');
  s.addChart(pres.charts.BAR, [{ name: 'New ideas', labels: ST.wk.map(w => w[0]), values: ST.wk.map(w => w[1]) }], Object.assign({}, chartText, { x: X0, y: 1.95, w: 8.6, h: 4.2, barDir: 'col', chartColors: [K.blue], barGapWidthPct: 45, showValue: true, dataLabelPosition: 'outEnd', dataLabelFontSize: 10.5, dataLabelColor: K.ink, dataLabelFormatCode: '0', catAxisLabelFontSize: 9.5, catAxisLabelColor: K.body, valAxisHidden: true, valAxisMinVal: 0, valAxisMaxVal: 16, valGridLine: { style: 'none' }, catGridLine: { style: 'none' }, showLegend: false,
    altText: 'Column chart of new post ideas per week from 2 August to 27 December 2026. Most weeks hold two to seven; the week of 6 December holds 14.' }));
  card(s, 9.45, 1.72, 3.23, 1.36, 'August peak', 'Wi-Fi, the pitch and back to school: 11 ideas in two weeks.', { bodySize: 12, titleSize: 13.5, titleH: 0.3 });
  card(s, 9.45, 3.22, 3.23, 1.36, 'Three full weeks', 'Tours, hospitality and the test match: six ideas a week in November.', { bodySize: 12, titleSize: 13.5, titleH: 0.3, accentColor: K.teal });
  card(s, 9.45, 4.72, 3.23, 1.42, 'Quiet, then 14', 'Nothing from 4 to 8 December, then completion, tickets and the match in three days.', { bodySize: 12, titleSize: 13.5, titleH: 0.3, accentColor: K.gold });
  SO(s, 'Fill the week before opening with visit details, so that the opening day itself can carry one idea.');
}
// ───────────────────────── 12 Hand-offs
{
  const s = slide('Rhythm and flow', 'Rhythm and flow  |  From one phase to the next', 'Only one of three hand-offs was both signalled and followed through',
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
// ───────────────────────── 15 Sequences
{
  const s = slide('Rhythm and flow', 'Rhythm and flow  |  Where planning was visible', 'Planning showed around events, with hints from hours to a week ahead',
    'Moments where one post clearly set up the next, and how much notice people had.',
    REG + ' Sequences identified from captions; posts linked only by an image or video would be missed. Official opening: Populous, expected January 2027.',
    'The share of ideas that belong to a visible sequence is 14%, 20%, 27% and 50% across the four phases. Being part of a sequence did not measurably raise likes: since August, a typical idea inside a sequence earned 1.00 times the monthly norm against 0.90 outside it, a gap that chance could easily explain (p 0.53). The value of a sequence is clarity and time to plan, rather than likes. A post on 10 November asked what was coming, but did not mention the test match.');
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
// ───────────────────────── 14 Random?
{
  const s = slide('Rhythm and flow', 'Rhythm and flow  |  Was it random?', 'Not by phase. By opening, the daily order looks like a shuffle',
    'How often a posting day opened with the same message as the one before, compared with the same posts in random order.',
    REG + ' First idea of each posting day; 20,000 shuffles per phase. Second reader’s labels: 48 vs 29, 25 vs 14, 28 vs 16, 12 vs 16.',
    'If posts were planned in topic blocks, the blue bar would sit well above the gold one. It does in the Build phase and, less strongly, in the next two. In Open it does not. Chance alone would rarely produce the gap in Build (p below 0.001) and Name and organise (p 0.009); Show is borderline (p 0.04), Open shows no gap (p 0.62). The message mix differs between phases far more than chance allows (p below 0.001 with either set of labels). The order of post types shows no reliable pattern in any phase. A team that mixes topics on purpose would produce the same picture, and with 34 to 61 days per phase a weak pattern could be missed.');
  s.addChart(pres.charts.BAR, [{ name: 'What was posted', labels: PN.map(p => p.replace(/^\d\s+/, '')), values: ST.rep.map(r => r[0] / 100) }, { name: 'Same posts, shuffled', labels: PN.map(p => p.replace(/^\d\s+/, '')), values: ST.rep.map(r => r[1] / 100) }], Object.assign({}, chartText, { x: X0, y: 1.6, w: 6.5, h: 4.55, barDir: 'col', chartColors: [K.blue, K.gold], barGapWidthPct: 60, showValue: true, dataLabelPosition: 'outEnd', dataLabelFontSize: 11.5, dataLabelColor: K.ink, dataLabelFormatCode: '0%', catAxisLabelFontSize: 11.5, catAxisLabelColor: K.ink, valAxisHidden: true, valAxisMinVal: 0, valAxisMaxVal: 0.65, valGridLine: { style: 'none' }, catGridLine: { style: 'none' }, showLegend: true, legendPos: 't', legendFontSize: 11.5, legendColor: K.body,
    altText: `Column chart: share of posting days repeating the previous message, actual against shuffled. Build ${ST.rep[0].join(' vs ')}, Name and organise ${ST.rep[1].join(' vs ')}, Show ${ST.rep[2].join(' vs ')}, Open ${ST.rep[3].join(' vs ')} percent.` }));
  card(s, 7.4, 1.72, 5.28, 1.42, 'What was not random', 'The message mix changes sharply between phases. Tours and matches ran as clear sequences. Most ideas reached their channels within the same hour.', { bodySize: 12.5, titleSize: 14, titleH: 0.3 });
  card(s, 7.4, 3.26, 5.28, 1.42, 'What looks random', 'The day-to-day order of messages during opening. The order of post types in every phase. The choice of day and time from August.', { bodySize: 12.5, titleSize: 14, titleH: 0.3, accentColor: K.gold });
  card(s, 7.4, 4.8, 5.28, 1.34, 'What we cannot say', 'Whether that was a choice. A team mixing topics on purpose would look the same from outside.', { bodySize: 12.5, titleSize: 14, titleH: 0.3, accentColor: K.muted });
  SO(s, 'Variety is healthy. What AlHamra can add is intent: a reason why today’s post follows yesterday’s.');
}
// ───────────────────────── 8 Two voices
{
  const s = slide('Content', 'Content  |  Voice', 'The same cooling story, told in two voices',
    'Both posts are about keeping fans cool. One explains the system, the other names the benefit.',
    'Source: Instagram posts of 4 Jul 2025 and 4 Aug 2026; stills from the Aramco Stadium GTM folder. Translations are ours.',
    'The posts are 13 months apart, so audience size and venue progress differ as well as the wording. It is an illustration, not a controlled test. The first post also had a second, English version with 138 likes.');
  rect(s, X0, 1.72, 5.92, 4.42, K.white, { name: 'before card' }); rect(s, X0 + 6.11, 1.72, 5.92, 4.42, K.white, { name: 'after card' });
  s.addImage({ path: A + 'hvac.jpg', x: X0 + 0.15, y: 1.87, w: 2.5, h: 3.13, altText: 'Instagram image of the stadium at night with the Arabic words for air-conditioned stadium' });
  s.addImage({ path: A + 'summer_winter.jpg', x: X0 + 6.26, y: 1.87, w: 2.32, h: 4.13, altText: 'Instagram reel frame from inside the unfinished stadium, looking along the pitch-side sand' });
  const col = (x, w, date, ar, en, n1, n2, c) => { T(s, date, { x, y: 1.87, w, h: 0.26, fontSize: 11, bold: true, color: K.muted });
    T(s, ar, { x, y: 2.18, w, h: 0.95, fontSize: 15, bold: true, color: K.navy, align: 'right', rtlMode: true }); T(s, en, { x, y: 3.15, w, h: 1.0, fontSize: 12, color: K.body, italic: true });
    T(s, n1, { x, y: 4.25, w, h: 0.62, fontSize: 32, bold: true, color: c }); T(s, n2, { x, y: 4.9, w, h: 0.6, fontSize: 13, color: K.body }); };
  col(X0 + 2.85, 2.92, '4 July 2025', 'ملعب أرامكو يجتاز بنجاح اختبارات دقيقة لنظام التهوية والتكييف', '“Aramco Stadium passes rigorous testing of its ventilation and air-conditioning system…”', '239', 'likes, 13 comments\n17 Arabic words', K.muted);
  col(X0 + 8.78, 3.1, '4 August 2026', 'نخلّي صيفها شتاء', '“We turn its summer into winter”', '6,095', 'likes, 105 comments\n3 Arabic words', K.blue);
  SO(s, 'For each AlHamra attraction, write the one line a family would repeat. Keep the specification for the press kit and the website.');
}
// ───────────────────────── 13 Threads
{
  const s = slide('Content', 'Content  |  Threads that carried across', 'Concrete facts came back stronger; broad promises stayed flat',
    'Cooling was not the only one. Five pairs, told while building and told again later. Response: Instagram likes against a typical post that month (1.0×).',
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
// ───────────────────────── 9 Topics
{
  const s = slide('Content', 'Content  |  Topics', 'Local culture and visits led; teasers were average',
    'Each topic’s median response against a typical post from the same channel and month (1.0 = typical).',
    'Source: post register; workbook sheet “By topic”. Topics are finer than the messages on slide 10 and were judged from captions. Topics with fewer than 10 comparable posts are left out. Culture is 7 ideas across 16 posts, so indicative; it still leads, at 3.9, without the game parody.',
    'Why compare within a month? Teasers ran mostly after August, when every topic earned more, so a simple average flatters them. Measured against posts of the same month they are typical. A second check using Instagram only, against a three-month baseline, puts the same four topics on top, though official visits come first there. Construction posts score 1.2 overall, helped by the pitch and seat videos.');
  const tp = [['Local culture', 4.5], ['Official visits', 2.6], ['Matchday', 1.3], ['Construction', 1.2], ['Teasers and reveals', 1.0], ['Design and identity', 1.0], ['Brand lines', 1.0], ['Sustainability', 1.0], ['Features and facilities', 1.0], ['Tournaments', 0.9], ['Safety', 0.9], ['National and religious days', 0.8], ['Tours, tickets, booking', 0.8], ['Corporate news', 0.8], ['Football culture', 0.8]].reverse();
  s.addChart(pres.charts.BAR, [{ name: 'Index', labels: tp.map(t => t[0]), values: tp.map(t => t[1]) }],
    Object.assign({}, chartText, { x: X0, y: 1.58, w: 7.3, h: 4.62, barDir: 'bar', chartColors: [K.blue], barGapWidthPct: 38, showValue: true, dataLabelPosition: 'outEnd', dataLabelFontSize: 10.5, dataLabelColor: K.ink, dataLabelFormatCode: '0.0',
      catAxisLabelFontSize: 11, catAxisLabelColor: K.ink, valAxisHidden: true, valAxisMinVal: 0, valAxisMaxVal: 5, valGridLine: { style: 'none' }, catGridLine: { style: 'none' }, showLegend: false,
      altText: 'Bar chart of topic response against a typical post: local culture 4.5, official visits 2.6, matchday 1.3, construction 1.2, teasers, design, brand lines, sustainability and features 1.0, others 0.8 to 0.9.' }));
  card(s, 8.2, 1.72, 4.48, 1.42, 'What “local culture” means here', 'The cold season, rain, back to school, late nights, a full moon and a video-game parody.', { bodySize: 12, titleSize: 13.5, titleH: 0.3 });
  card(s, 8.2, 3.26, 4.48, 1.42, 'Teasers work as a format', 'They can start conversations (one drew 314 replies on X) but did not lift likes above the month’s norm.', { bodySize: 12, titleSize: 13.5, titleH: 0.3, accentColor: K.teal });
  card(s, 8.2, 4.8, 4.48, 1.34, 'Booking posts have another job', 'A lower like count is normal. Judge them by clicks and tickets.', { bodySize: 12, titleSize: 13.5, titleH: 0.3, accentColor: K.gold });
  SO(s, 'Build a small calendar of Riyadh moments AlHamra can speak to, and keep teasers for genuine reveals.');
}
// ───────────────────────── 10 Gallery
{
  const s = slide('Content', 'Content  |  Strongest posts', 'The strongest posts were light, local and about the moment',
    'Four of Instagram’s ten most-liked posts. The top one, “One, two, three” on 3 November, reached about 19,000 likes.',
    'Source: Instagram, stills from the Aramco Stadium GTM folder, cropped to the post image; likes as captured 30 Dec 2026. n/a = likes not captured. Translations are ours.',
    'The welcome post greeted Al Qadsiah players on a visit. The early-night post plays on the local joke that people in the Eastern Province go to bed early. The rain post is a short traditional prayer for beneficial rain. The pitch post is styled as security-camera footage. We hold no still of the top post, whose caption is “One, two, three” with a fireworks emoji.');
  const g = [['welcome.jpg', '8,639 likes', '“You lit up the place”', 'Al Qadsiah players visit, 18 Oct', 'Instagram reel frame: big screen reading Welcome Home above maroon seats'], ['rain.jpg', '7,446 likes', '“O God, beneficial rain”', 'A rainy day, 9 Nov', 'Instagram reel frame: rain falling on the green pitch inside the stadium'], ['early_night.jpg', '5,563 likes', '“They say we sleep early”', 'Local joke, 13 Nov', 'Instagram reel frame: wall clock at eleven above a cut-out car']];
  g.forEach((e, i) => { const x = X0 + i * 2.42; rect(s, x, 1.72, 2.28, 4.42, K.white, { name: 'post card' }); s.addImage({ path: A + e[0], x: x + 0.24, y: 1.84, w: 1.8, h: 3.21, altText: e[4] });
    T(s, e[1], { x: x + 0.12, y: 5.12, w: 2.04, h: 0.28, fontSize: 13, bold: true, color: K.blue }); T(s, e[2], { x: x + 0.12, y: 5.4, w: 2.06, h: 0.42, fontSize: 11, color: K.ink }); T(s, e[3], { x: x + 0.12, y: 5.82, w: 2.04, h: 0.26, fontSize: 10, color: K.muted }); });
  rect(s, 7.92, 1.72, 4.76, 2.62, K.white, { name: 'post card' }); s.addImage({ path: A + 'pitch.jpg', x: 8.04, y: 1.84, w: 3.0, h: 1.68, altText: 'Instagram video frame styled as security-camera footage of the pitch being laid' });
  T(s, '4,313 likes', { x: 11.16, y: 1.9, w: 1.45, h: 0.28, fontSize: 13, bold: true, color: K.blue }); T(s, '“Our grass, behind the scenes”', { x: 11.16, y: 2.22, w: 1.42, h: 0.7, fontSize: 11, color: K.ink });
  T(s, 'Pitch laying shown as security-camera footage, 25 Aug', { x: 8.04, y: 3.62, w: 4.5, h: 0.3, fontSize: 10.5, color: K.muted });
  table(s, [['Same idea, likes by channel', 'Instagram', 'X', 'TikTok'], ['Wi-Fi, 14 Aug', '968', '1,875', '180.9K'], ['Cold season, 4 Oct', '1,978', '12,200', '7,971'], ['Early night, 13 Nov', '5,563', '602', 'n/a']], { x: 7.92, y: 4.5, w: 4.76, colW: [2.06, 0.9, 0.9, 0.9], fontSize: 11, rowH: 0.4 });
  SO(s, 'The same idea can do best on different channels. Post widely, then put support behind it wherever it catches.');
}
// ───────────────────────── 11 AI
{
  const s = slide('Content', 'Content  |  AI and borrowed styles', 'Some of the best reels carry Instagram’s AI label',
    'Playful, AI-assisted ideas did well. They also bring a visible label and some rights questions.',
    'Source: Instagram stills from the Aramco Stadium GTM folder (label “AI content” visible on three posts); Arab News, 19 Dec 2025 (AlHamra attractions with Hasbro and Warner Bros. Discovery).',
    'The label was visible on the game-style reel, the early-night reel and the match-eve reel (4,688 likes). We only have stills for a sample of posts, so more may be labelled. The game-style reel closely echoes a well-known video-game series. We do not know whether permission was sought. For AlHamra the point is practical: with licensed partners on site, borrowed styles deserve a quick check first.');
  pic(s, 'game.jpg', X0, 1.72, 2.5, 4.42, 'Instagram reel frame in the style of an open-world video game, a character walking toward the stadium');
  pic(s, 'early_night.jpg', X0 + 2.66, 1.72, 2.5, 4.42, 'Instagram reel frame: wall clock at eleven above a cut-out car');
  card(s, 6.05, 1.72, 6.63, 1.36, 'It worked', 'The game-style reel, “We finished the game”, earned 7,578 likes on Instagram, 3,969 on X and 3,628 on TikTok, a day after the test match.', { bodySize: 12.5, titleH: 0.3 });
  card(s, 6.05, 3.22, 6.63, 1.36, 'It was labelled', '“AI content” sits under the account name on three of the strongest reels, so viewers can see AI was used.', { bodySize: 12.5, titleH: 0.3, accentColor: K.teal });
  card(s, 6.05, 4.72, 6.63, 1.42, 'It borrowed', 'The reel echoes a well-known video-game series. For a venue with licensed brands, that kind of reference needs more care.', { bodySize: 12.5, titleH: 0.3, accentColor: K.gold });
  SO(s, 'Use AI for playful ideas and real footage for the experience. With partners such as Hasbro on site, agree a simple rights check first.');
}
// ───────────────────────── 12 Opening weeks
{
  const s = slide('Launch and audience', 'Launch and audience  |  The opening weeks', 'More posts at opening, and less response to each',
    'Instagram posts and median likes per post, by month in 2026.',
    'Source: post register. December to 29 Dec; leaving out the last week does not change the picture (median 305 to 22 Dec). The November total includes one post with about 19,000 likes.',
    'Total likes tell the same story: 27 Instagram posts in December collected 22,642 likes; 13 posts in October collected 25,965. On 11 December the account published 18 original posts across three channels: 7 separate ideas, plus one X post whose caption was not captured. This refines the Westfield benchmark, which recommended posting daily in launch week: daily still looks right, but several competing ideas a day does not.');
  s.addChart(pres.charts.BAR, [{ name: 'Posts', labels: ['Aug', 'Sep', 'Oct', 'Nov', 'Dec'], values: [16, 13, 13, 17, 27] }],
    Object.assign({}, chartText, { x: X0, y: 1.62, w: 3.65, h: 4.5, barDir: 'col', chartColors: [K.teal], barGapWidthPct: 55, showValue: true, dataLabelPosition: 'outEnd', dataLabelFontSize: 11, dataLabelColor: K.ink, dataLabelFormatCode: '0', catAxisLabelFontSize: 11, catAxisLabelColor: K.body, valAxisHidden: true, valAxisMinVal: 0, valAxisMaxVal: 32, valGridLine: { style: 'none' }, catGridLine: { style: 'none' }, showLegend: false, showTitle: true, title: 'Instagram posts', titleFontSize: 12.5, titleColor: K.navy, altText: 'Column chart of Instagram posts per month: 16, 13, 13, 17 and 27 from August to December 2026.' }));
  s.addChart(pres.charts.BAR, [{ name: 'Median likes', labels: ['Aug', 'Sep', 'Oct', 'Nov', 'Dec'], values: [830, 1259, 1417, 727, 324] }],
    Object.assign({}, chartText, { x: X0 + 3.75, y: 1.62, w: 3.65, h: 4.5, barDir: 'col', chartColors: [K.blue], barGapWidthPct: 55, showValue: true, dataLabelPosition: 'outEnd', dataLabelFontSize: 11, dataLabelColor: K.ink, dataLabelFormatCode: '#,##0', catAxisLabelFontSize: 11, catAxisLabelColor: K.body, valAxisHidden: true, valAxisMinVal: 0, valAxisMaxVal: 1650, valGridLine: { style: 'none' }, catGridLine: { style: 'none' }, showLegend: false, showTitle: true, title: 'Median likes per post', titleFontSize: 12.5, titleColor: K.navy, altText: 'Column chart of median likes per Instagram post: 830, 1,259, 1,417, 727 and 324 from August to December 2026.' }));
  rect(s, 8.25, 1.72, 4.43, 4.42, K.white, { name: 'opening day card' });
  T(s, 'First match day, 11 December', { x: 8.45, y: 1.84, w: 4.05, h: 0.3, fontSize: 14, bold: true, color: K.navy });
  bigStat(s, 8.45, 2.26, 1.9, '18', 'posts across three channels'); bigStat(s, 10.55, 2.26, 1.95, '7+', 'separate ideas in one day');
  s.addShape(P.LINE, { x: 8.45, y: 3.5, w: 4.03, h: 0, line: { color: K.line, width: 0.75 }, objectName: 'divider' });
  T(s, 'October and December compared', { x: 8.45, y: 3.62, w: 4.05, h: 0.3, fontSize: 14, bold: true, color: K.navy });
  bigStat(s, 8.45, 4.04, 1.9, '26.0K', 'Instagram likes from 13 posts in October'); bigStat(s, 10.55, 4.04, 1.95, '22.6K', 'from 27 posts in December');
  T(s, 'December’s best Instagram post came the night before: “See you tomorrow”, 4,688 likes.', { x: 8.45, y: 5.32, w: 4.05, h: 0.66, fontSize: 12, color: K.body });
  SO(s, 'Keep the daily rhythm the Westfield benchmark suggests, with one lead idea a day and service notices in Stories.');
}
// ───────────────────────── 13 High views
{
  const s = slide('Launch and audience', 'Launch and audience  |  Reach quality', 'Eight X posts hold 81% of X views, with little response',
    'A typical X post earned 3.2 likes per 1,000 views. These eight earned 0.04 to 0.31.',
    'Source: post register; workbook sheet “High-view X posts”. X publishes no ad library. *One is labelled as a repost; two are inferred from date stamps in the capture.',
    'High views with few likes is a pattern often seen with paid promotion. It is an inference here, not a confirmed fact. The Meta Ad Library returned no ads for “Aramco Stadium” in Saudi Arabia in one signed-out search on 30 December; the Arabic search was blocked, so Meta activity is unverified. The total is 193.4 million views across 251 X rows with view data.');
  table(s, [['Date', 'Post', 'Views', 'Likes', 'Likes per 1,000 views'],
    ['30 Jul 2026', '“Wherever you are in the Eastern Province…”', '52.6M', '5,160', '0.10'], ['19 Sep 2025', 'Patriotic poem (repost*)', '34.2M', '10,542', '0.31'], ['26 Dec 2025', 'New brand identity', '15.5M', '2,505', '0.16'], ['5 Feb 2026', '“One destination, endless experiences”', '15.2M', '974', '0.06'],
    ['7 Jul 2025', 'CEO safety visit, English (repost)', '12.7M', '3,167', '0.25'], ['11 Dec 2024', 'World Cup 2034 welcome', '12.6M', '1,601', '0.13'], ['7 Jul 2025', 'CEO safety visit, Arabic (repost*)', '7.0M', '903', '0.13'], ['20 Jul 2026', '“Your destination for every experience”', '6.3M', '229', '0.04']],
    { x: X0, y: 1.72, w: 8.0, colW: [1.25, 3.55, 0.95, 0.95, 1.3], fontSize: 12, rowH: [0.5, 0.48, 0.48, 0.48, 0.48, 0.48, 0.48, 0.48, 0.48] });
  card(s, 8.9, 1.72, 3.78, 2.05, 'What it suggests', 'The pattern is consistent with paid promotion. That is our inference; spend is not public. Leaving out the three reposts, five posts still hold 74% of views.', { bodySize: 12.5, titleH: 0.3 });
  card(s, 8.9, 3.92, 3.78, 2.22, 'What earned a response', 'The cold-season post reached 4.1M views with 12,200 likes: 3.0 per 1,000, close to normal at far larger scale.', { bodySize: 12.5, titleH: 0.3, accentColor: K.teal });
  SO(s, 'Put media money behind posts that have already earned a response, and show paid and organic results on separate lines.');
}
// ───────────────────────── 14 Audience
{
  const s = slide('Launch and audience', 'Launch and audience  |  Service', 'People asked how to get in; the full guide came later',
    'A simple question started the biggest conversation on X. On social, practical answers arrived close to, or after, the first match.',
    'Source: post register; visible comments in 11 stills from the Aramco Stadium GTM folder. Signed out, only a few comments show per post, so replies may exist that we could not see. Comments paraphrased; one is from the first benchmark.',
    'The 1 November post asked “Want to visit our stadium before everyone?” and booking opened the next day. The visitor video went up at 10:28 on 11 December; kick-off was listed as 14:40. The full gate guide followed on 29 December. No account reply appears in the comments visible in the stills, but we cannot prove none exists. We did not check what the website offered visitors before the match.');
  rect(s, X0, 1.72, 3.7, 4.42, K.white, { name: 'conversation card' });
  s.addImage({ path: A + 'tours.jpg', x: X0 + 0.72, y: 1.86, w: 2.26, h: 2.83, altText: 'Instagram image announcing that tour tickets sold out and dates were extended' });
  T(s, '“Tour tickets sold out, but we extended them for you”', { x: X0 + 0.2, y: 4.8, w: 3.3, h: 0.5, fontSize: 12.5, bold: true, color: K.navy }); T(s, 'Instagram, 6 November: 1,661 likes, 57 comments', { x: X0 + 0.2, y: 5.38, w: 3.3, h: 0.5, fontSize: 11, color: K.muted });
  card(s, 4.55, 1.72, 3.95, 4.42, 'What people said', ['How do I get in, and do I need to book?', 'Tour prices feel high.', 'I found no tickets for any day.', 'I would love to watch a match there.', 'Pride: a world-class stadium for the Eastern Province.'].map(t => ({ text: t, options: { bullet: { indent: 12 } } })), { bodySize: 14.5, titleH: 0.36, accentColor: K.teal });
  card(s, 8.7, 1.72, 3.98, 4.42, 'When answers came', [
    { text: '1 Nov: ', options: { bold: true, color: K.blue, breakLine: false } }, { text: '“Want to visit before everyone?” draws 659 replies on X.' },
    { text: '2 Nov: ', options: { bold: true, color: K.blue, breakLine: false } }, { text: 'booking opens.' },
    { text: '11 Dec, 10:28: ', options: { bold: true, color: K.blue, breakLine: false } }, { text: 'visitor video, about four hours before kick-off.' },
    { text: '29 Dec: ', options: { bold: true, color: K.blue, breakLine: false } }, { text: 'full guide to the gates, 18 days after the first match. It earned 1,277 likes on X.' }], { bodySize: 14.5, titleH: 0.36, accentColor: K.gold });
  SO(s, 'Publish the visit guide (parking, prices, hours, age rules) before tickets go on sale, and staff replies from the first teaser.');
}
// ───────────────────────── 15 Scorecard
{
  const s = slide('Assessment', 'Assessment  |  Scorecard', 'Strong on voice and phased opening, lighter on service and pacing',
    'Our rating of the go-to-market from public evidence.',
    'Ratings are our judgement from public evidence to 30 Dec 2026, not a measure of business results. Sales, spend and internal plans are not public.',
    'Creators and partners is marked “not visible” because we found no paid-partnership label or named creator in the captions. People-led content does exist: LEAP street interviews, player visits and a fan’s-eye video of the test match.');
  const C = { Strong: K.green, Good: K.teal, Mixed: 'B26A00', 'To develop': K.red, 'Not visible': K.muted };
  const row = (a, r, e) => [a, { text: r, options: { bold: true, color: C[r], align: 'center' } }, e];
  table(s, [['Area', 'Rating', 'Why'],
    row('Phased opening', 'Strong', 'Tours, test match, lower tier, then official opening. Each step was news in its own right.'),
    row('Brand voice', 'Strong', 'Short, local, recognisable from August; 74% to 82% of captions at six words or fewer.'),
    row('Local relevance', 'Strong', 'Culture posts earned 4.5 times the likes of a typical post.'),
    row('Booking path', 'Good', 'Own pages and webook from November, but no sign-up link at the August–October peak.'),
    row('Message flow', 'Mixed', 'One of three hand-offs between phases was both signalled and followed through.'),
    row('Channel use', 'Mixed', 'Mostly the same post everywhere, although winners differed by channel. YouTube is empty.'),
    row('Countdown', 'Mixed', 'One “almost there” (1 Dec) and one “see you tomorrow” (10 Dec); no dated series found.'),
    row('Launch-week pacing', 'Mixed', 'At least seven ideas on the first match day; response per post halved across the opening weeks.'),
    row('Visitor information', 'To develop', 'Visitor video about four hours before the first match, gate guide 18 days after it.'),
    row('Creators and partners', 'Not visible', 'No labelled partnership found; some fan, player and event interviews.')],
    { x: X0, y: 1.68, w: W, colW: [2.5, 1.5, 8.03], fontSize: 12, rowH: 0.408 });
  SO(s, 'The weaker areas are mostly planning tasks, which AlHamra can settle before launch at little cost.');
}
// ───────────────────────── 16 Borrow adapt leave
{
  const s = slide('Assessment', 'Assessment  |  For SEVEN AlHamra', 'What AlHamra could borrow, adapt and leave',
    'A stadium sells fixtures and civic pride. AlHamra sells repeat family visits, so some lessons need translating.',
    'Based on the evidence in this deck and the Westfield benchmark of 18 Dec 2026.',
    'Why adapt rather than copy? A stadium has a club, a fixture list and national tournaments to borrow attention from. AlHamra has licensed brands, a Riyadh audience and a visit that can happen any day. SEVEN already runs people-led TikTok content and booking links, so several of these build on current practice.');
  const cols = [['Borrow', K.green, [['One line per benefit', 'Written in everyday Arabic, repeatable by a family.'], ['A phased opening', 'Preview, first guests, grand opening, each with a clear label.'], ['A question before the offer', '“Want in before everyone?” one day, the booking link the next.'], ['Real access', 'Film the last stages of fit-out while they are still a secret.']]],
    ['Adapt', K.gold, [['Culture moments', 'Riyadh’s weekends, school breaks and evenings, rather than the Eastern Province’s.'], ['Player visits', 'First families, creators and brand partners as the first guests.'], ['Business sales first', 'Schools, groups and corporate events before general tickets.'], ['AI ideas', 'With partner approval and real footage alongside.']]],
    ['Leave', K.muted, [['Many ideas in one day', 'They compete with each other for the same audience.'], ['Late visitor guidance', 'Questions come before tickets do.'], ['Views as the headline', 'They reflect distribution more than interest.'], ['Same-day English twins', 'Aramco Stadium stopped them in July. Give English its own purpose.']]]];
  cols.forEach((c, i) => { const w = 3.88, x = X0 + i * 4.075; rect(s, x, 1.72, w, 4.42, K.white, { name: 'list card' }); rect(s, x, 1.72, w, 0.46, c[1], { name: 'list header', shadow: false });
    T(s, c[0], { x: x + 0.2, y: 1.72, w: w - 0.4, h: 0.46, fontSize: 15, bold: true, color: i === 1 ? K.ink : K.white, valign: 'middle' });
    c[2].forEach((e, j) => T(s, [{ text: e[0], options: { bold: true, color: K.navy, breakLine: true } }, { text: e[1], options: { color: K.body } }], { x: x + 0.2, y: 2.32 + j * 0.95, w: w - 0.4, h: 0.88, fontSize: 12.5 })); });
  SO(s, 'The most transferable habit is restraint: one clear idea at a time, in a voice people would use themselves.');
}
// ───────────────────────── 17 Arc
{
  const s = slide('Assessment', 'Assessment  |  A possible arc', 'A possible launch arc for AlHamra, built from both benchmarks',
    'Stages follow readiness, so they hold whatever date is chosen. For Marketing to shape.',
    'Suggested planning framework. AlHamra’s opening date was not publicly confirmed in the sources reviewed to 30 Dec 2026. Draws on this assessment and the Westfield benchmark of 18 Dec 2026.',
    'Each stage has an entry condition so that content follows readiness. The measures replace total views with signals closer to a visit. Baselines should come from SEVEN’s own accounts, not from Aramco Stadium.');
  table(s, [['Stage', 'Starts when', 'Lead content', 'What people can do', 'What to watch'],
    ['1  Show', 'Interiors can be filmed', 'One-line benefits, fit-out scenes, Riyadh moments', 'Register interest', 'Median response per post; sign-ups'],
    ['2  Invite', 'Visit details are final', 'Visit guide, first-guest question, partner stories', 'Book groups, schools and previews', 'Replies answered; bookings started'],
    ['3  Preview', 'Operations are ready to test', 'First families, creators, honest “preview” label', 'Visit on limited tickets', 'Visit feedback; common questions'],
    ['4  Open', 'The date is certain', 'Countdown, one lead idea a day, same-night recap', 'Book general tickets', 'Tickets sold; paid and organic apart'],
    ['5  Celebrate', 'The full offer is running', 'Grand opening with partners', 'Return visits, seasonal events', 'Repeat visits; saves and shares']],
    { x: X0, y: 1.72, w: W, colW: [1.45, 2.3, 3.55, 2.45, 2.28], fontSize: 12.5, rowH: [0.44, 0.76, 0.76, 0.76, 0.76, 0.76] });
  SO(s, 'A useful first step: agree the entry condition for each stage with Operations, then fit the content calendar to it.');
}
// ───────────────────────── 16 Ladder
{
  const s = slide('Assessment', 'Assessment  |  A message ladder', 'A message for each stage: one sentence, one hand-off',
    'The same five stages as the launch arc on the previous slide, now with the words, the type of post and the link between them.',
    'Suggested framework for Marketing to shape. AlHamra’s opening date was not publicly confirmed in the sources reviewed to 30 Dec 2026, so stages follow readiness, not dates.',
    'Every stage has a public message, a dominant type of post, and a post that hands over to the next stage. What people can do at each stage is on the previous slide. The example lines are placeholders to show the shape, not proposed copy; the Arabic should be written fresh in the voice AlHamra chooses.');
  table(s, [['Stage', 'The one message', 'Mostly', 'Hand-off to the next stage'],
    ['1  Show', '“See what is inside”', 'Show and ask', 'A question: who wants to come first?'],
    ['2  Invite', '“Here is how to visit”', 'Invite and tell', 'Name the first guests and the preview days'],
    ['3  Preview', '“The first families are in”', 'Host and show', 'Announce the date, start the countdown'],
    ['4  Open', '“We are open”', 'Host and invite', 'Same-night recap with the next booking link'],
    ['5  Celebrate', '“There is always more to come back for”', 'Greet and show', 'The next season or attraction']],
    { x: X0, y: 1.72, w: W, colW: [1.7, 4.1, 2.2, 4.03], fontSize: 13, rowH: [0.46, 0.77, 0.77, 0.77, 0.77, 0.77] });
  SO(s, 'A good first workshop: agree the five sentences, then test each planned post against the one it belongs to.');
}
// ───────────────────────── 17 Rules
{
  const s = slide('Assessment', 'Assessment  |  Setting the rhythm', 'Five working habits that would make the flow deliberate',
    'Each one answers something seen in Aramco Stadium’s two years of posts.',
    'Suggestions drawn from this assessment and the Westfield benchmark of 18 Dec 2026. For Marketing to adapt.',
    'These are starting points. The weekly shape is a suggestion of ours rather than something Aramco Stadium proved: its early fixed slot and its later free rhythm ran in very different periods, so their results cannot be compared fairly.');
  const r = [
    ['Lead with one message at a time', 'Aim for the phase’s message in about half of posts. Aramco Stadium’s clearest phase reached 44%, its most scattered 22%.'],
    ['Give the week a light shape', 'Outside launch week, for example: one benefit, one Riyadh moment, one question or invitation. Leave the other days for whatever happens.'],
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
  const s = slide('Appendix', 'Appendix  |  Method and limits', 'How the numbers were built, and what they cannot say',
    'Every post, label, calculation and source is in the accompanying workbook.',
    'Workbook: Aramco_Stadium_Post_Register_and_Analysis.xlsx.',
    'Figures here differ in places from the first version of this benchmark because the raw files were recounted. The differences are listed line by line in the workbook sheet “V1 check”. Agreement between the two readings, corrected for chance (Cohen’s kappa), is 0.83 for messages and 0.74 for types. The split between “tell” and “show” is the softest part. A spot check of 20 to 30 captions by someone on the team, using the sheet “Ideas in order”, would be worthwhile. Moving a phase boundary by a few weeks would shift some shares.');
  card(s, X0, 1.72, 3.88, 4.42, 'How it was built', ['569 posts from the project’s Drive folder: X 263, Instagram 233, TikTok 73; captured 30 Dec 2026.', '222 separate ideas, after leaving out 16 reposts and 13 posts with no caption.', 'Topics, messages and post types labelled from captions.', 'Medians throughout, so single hits do not distort the picture. The four phases are our reading of the timeline.'], { bodySize: 13.5 });
  card(s, X0 + 4.075, 1.72, 3.88, 4.42, 'What we checked', ['Instagram followers and post count, live on 30 Dec, and 11 stills: they match, within rounding or a few likes.', 'Messages and types were labelled twice by AI readers, the second time blind. They agree on 85% and 82%, and the main findings hold with either set.', 'Venue facts against press and official pages, mostly read as search extracts.'], { bodySize: 13.5, accentColor: K.teal });
  card(s, X0 + 8.15, 1.72, 3.88, 4.42, 'What we cannot say', ['Likes for 22 of 73 TikTok videos, 14 X posts and one Instagram post are missing.', 'Follower history, paid spend, bookings and the team’s content calendar are not public.', 'Messages that appear only inside images, videos or Stories are not covered.', 'LinkedIn and Facebook performance was not measured.'], { bodySize: 13.5, accentColor: K.red });
  band(s, 'READ WITH CARE', 'Timing and response moved together. The data shows what coincided with the lift, not what caused it.');
}
// ───────────────────────── 19 Sources
{
  const s = slide('Appendix', 'Appendix  |  Sources', 'Outside sources for venue and market facts',
    'Links are live in both files. “Extract” means read through search results, not opened in full.', 'Post-level links are in the workbook, sheet “Posts”.', 'Single-source facts, such as attendance, are kept to the notes and marked there.');
  const L = (t, u) => ({ text: t, options: { hyperlink: { url: u }, color: K.blue } });
  table(s, [['Fact', 'Source', 'Read as'],
    ['Construction complete, 9 Dec 2026; phased attendance', L('Saudi Press Agency', 'https://www.spa.gov.sa/en/N2747363'), 'Extract'],
    ['Lower tier only for the first match', L('The Stadium Business, 10 Dec 2026', 'https://www.thestadiumbusiness.com/2026/12/10/construction-complete-for-aramco-stadium/'), 'Extract'],
    ['Official opening expected January 2027', L('Populous, the stadium’s architect', 'https://populous.com/article/aramco-stadium-completes-as-first-new-venue-in-saudi-arabias-2034-fifa-world-cup-programme'), 'Extract'],
    ['First official match, 11 Dec 2026', L('beIN Sports', 'https://www.beinsports.com/en-us/soccer/articles/saudi-arabia-inaugurates-aramco-stadium-first-venue-for-the-2034-world-cup-2026-12-11'), 'Extract'],
    ['Asian Cup sponsorship and stadium name, 6 May 2026', L('Inside World Football', 'https://www.insideworldfootball.com/2026/05/06/aramco-fuels-asian-cup-2027-sponsorship-roster-takes-new-al-khobar-stadium-naming-rights/'), 'Extract'],
    ['Tour dates and prices', L('Aramco Stadium website', 'https://www.aramcostadium.com/en/events-and-tickets/events/2026/the-aramco-stadium-tour'), 'Extract'],
    ['Construction start announced, July 2024', L('Sabq', 'https://sabq.org/article/yJBwhRf'), 'Extract'],
    ['AlHamra attractions and partners', L('Arab News, 19 Dec 2025', 'https://www.arabnews.com/sport/riyadh-gears-up-for-grand-opening-of-entertainment-destination-seven-al-hamra-2626876'), 'Opened']],
    { x: X0, y: 1.72, w: W, colW: [5.6, 4.83, 1.6], fontSize: 12, rowH: 0.47 });
}


(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log('wrote', OUT);
})();
