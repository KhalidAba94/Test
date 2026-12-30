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

// ───────────────────────── 1 Cover
{
  pres.addSection({ title: 'Introduction' }); section = 'Introduction';
  const s = pres.addSlide({ masterName: 'COVER', sectionTitle: section });
  s.addImage({ path: A + 'cover_art.jpg', x: 6.35, y: 0, w: 6.98, h: 7.5, sizing: { type: 'cover', w: 6.98, h: 7.5 }, altText: 'SEVEN brand graphic of blue angled lines' });
  s.addImage({ path: A + 'logo_full.png', x: 0.55, y: 0.35, w: 2.85, h: 1.98, altText: 'Saudi Entertainment Ventures logo' });
  T(s, 'Aramco Stadium', { x: 0.55, y: 2.75, w: 5.8, h: 0.7, fontSize: 34, color: K.blue });
  T(s, 'Go-to-market and social media\nassessment for SEVEN AlHamra', { x: 0.55, y: 3.45, w: 5.8, h: 0.95, fontSize: 20, bold: true, color: K.blue });
  T(s, 'For SEVEN Marketing', { x: 0.55, y: 4.75, w: 5.6, h: 0.35, fontSize: 15, bold: true, color: K.teal });
  T(s, '569 posts on X, Instagram and TikTok, December 2024 to December 2026\n30 December 2026', { x: 0.55, y: 5.2, w: 5.7, h: 0.6, fontSize: 11.5, color: K.muted });
  s.addNotes('This assessment recounts the raw post data behind the first Aramco Stadium benchmark, adds outside research on the venue’s opening, and asks what SEVEN AlHamra can take from it. It is a companion to the Westfield benchmark of 18 December. The post register and all calculations are in the accompanying workbook.');
}
// ───────────────────────── 2 Executive summary
{
  const s = slide(null, 'Executive summary', 'Aramco Stadium found its voice, then stretched it at opening',
    'Response took off in August 2026, when a playful local voice met a nearly finished venue. It halved as the opening weeks nearly doubled the output.',
    'Source: 569 posts captured 30 Dec 2026, recounted; medians use original posts only. “Typical post” means the median for the same channel and month. Details on each slide.',
    'Left column: what the data shows. Right column: what AlHamra could take from it. The first finding matters most, because the common reading is that the May sponsorship news or the June TikTok launch turned the account around. The monthly medians do not show that. The step comes in August.');
  const rows = [
    ['The lift came in August, not with the big announcements', 'After the May sponsorship news and the June TikTok launch, the median Instagram post stayed near 140 likes. In August to October it reached 1,193.', 'Switch to a playful voice when AlHamra can be shown, whatever the corporate calendar says.'],
    ['Local life travelled further than venue news', 'Posts on winter, rain and late nights earned 4.5 times the likes of a typical post. Teasers earned no more than a typical post.', 'Give AlHamra a Riyadh voice: weekends, school breaks, family plans. Teasers can support it.'],
    ['Opening nearly doubled the ideas and halved the response', 'Separate post ideas rose from about 15 to 28 a month. The median Instagram post fell from 1,193 to 609 likes, and the median X post from 857 to 275.', 'In launch week, give each day one lead post and let everything else support it.'],
    ['The venue opened in steps, each with an offer', 'Paid tours, an invited friendly, a lower-tier first match, then an official opening expected in January 2027.', 'Separate preview, first guests and grand opening, and give each its own booking link.'],
    ['Large view counts did not mean large response', 'Eight X posts hold 81% of the views on the account’s X page, with a tenth or less of the usual likes per view.', 'Report paid and organic results apart, and judge launches by replies, saves and bookings.'],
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
    ['4  Open in steps', 'Nov 2026 – Jan 2027', K.gold, [['2 Nov', 'Tour booking opens'], ['18 Nov', 'Friendly with invited guests'], ['9 Dec', 'Construction complete'], ['11 Dec', 'First official match, lower tier only'], ['Jan 2027', 'Official opening expected; Asian Cup matches']]],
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
  const s = slide('The go-to-market', 'The go-to-market  |  What was on offer', 'Each step gave people something to win, register for or book',
    'The booking path started with a giveaway and a business campaign five months before the first ticket.',
    'Sources: Aramco Stadium posts; official tour page (dates and prices, read as a search extract). Partnership leads, bookings and revenue are not public.',
    'The business campaign in June and July ran on X and LinkedIn in Arabic and English and drew few likes, 13 to 102 per X post. That is normal for lead generation and should not be read as failure; lead numbers are not public. Tours: the 6 November post image says tour tickets had sold out and dates were added. On 22 November the account said booking had reopened.');
  table(s, [['When', 'Offer', 'Where it sent people', 'What was visible'],
    ['28 May', 'Repost to win a private visit', 'X post; winners named 4 Jun', '188 likes, 48 replies on X'],
    ['15 Jun – 13 Jul', 'Partnership and hospitality leads', 'X and LinkedIn, to a form or email', '13 to 102 likes per X post'],
    ['2 Nov', 'Stadium tours, SAR 50–165', 'Link in bio, then its own event page', 'Sold out and extended by 6 Nov; reopened 22 Nov'],
    ['3 Dec', 'Lounge interest list', 'Stadium’s own event page', '120 likes on X'],
    ['9 and 24 Dec', 'Match tickets', 'webook', '1,278 and 1,343 likes on Instagram'],
    ['16 Dec', 'Social Dining venue announced', 'No link or opening date in the caption', '285 and 309 likes on two Instagram posts'],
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
  card(s, X0, 5.02, 5.92, 1.12, null, [{ text: 'One idea, three posts. ', options: { bold: true, color: K.navy, breakLine: false } }, { text: 'From August, 57 of 100 ideas ran on Instagram, X and TikTok alike.' }], { bodySize: 12.5 });
  card(s, X0 + 6.11, 5.02, 5.92, 1.12, null, [{ text: 'TikTok leans on one video. ', options: { bold: true, color: K.navy, breakLine: false } }, { text: 'Its August Wi-Fi clip (180.9K likes) is 42% of the account’s 427.9K likes to date.' }], { bodySize: 12.5 });
  SO(s, 'Compare channels by yield per follower before moving effort. Reserve every channel name, and open each one once it has a plan.');
}
// ───────────────────────── 6 Monthly chart
{
  const s = slide('Social performance', 'Social performance  |  The turning point', 'Response took off in August, not at the announcements',
    'Median likes per original post, by month.',
    'Source: post register; workbook sheet “By month”. Months with few posts move more: 2 to 5 Instagram posts in several months of early 2025 and early 2026. X reposts excluded.',
    'Instagram median by period: 99 to April 2026, 139 in May to July, 1,193 in August to October, 609 in November and December. X: 39, 47, 857, 275. TikTok is left off the chart because the videos before August have no engagement figures.');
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
    'Source: post register; workbook sheet “By window”. Medians, original posts. “Short” = six words or fewer, without hashtags. Ideas are counted once across channels and languages; posts with no caption are left out.',
    'Why not credit the voice alone? Short captions were already 39% of Instagram posts in May to July with little effect. Within August to October, short Instagram captions had a median of 1,225 likes against 706 for longer ones. Within November and December the order reversed, 609 against 727. On X, views per post rose about 19 times between May–July and August–October while likes per 1,000 views stayed at 3.2. More people saw the posts; they did not like them more readily. The cause of the extra views (paid support, the algorithm, new followers) cannot be seen from public data.');
  table(s, [['Median per post', 'Dec 2024 – Apr 2026', 'May – Jul 2026', 'Aug – Oct 2026', 'Nov – Dec 2026'],
    ['Instagram likes', '99', '139', '1,193', '609'], ['X likes', '39', '47', '857', '275'], ['X views', '13,375', '12,539', '240,146', '38,066'], ['X likes per 1,000 views', '2.6', '3.2', '3.2', '5.4'], ['Instagram comments', '2', '2', '23', '14'],
    ['Short Instagram captions', '2%', '39%', '74%', '82%'], ['English-only posts', '29%', '27%', '0%', '0%'], ['New ideas a month', '6', '13', '15', '28']],
    { x: X0, y: 1.72, w: 7.75, colW: [2.15, 1.5, 1.3, 1.4, 1.4], fontSize: 12, rowH: 0.48, hlCol: 3 });
  card(s, 8.65, 1.72, 4.03, 1.36, 'Voice', 'Short colloquial Arabic replaced long bilingual notices. English-only twins stopped after 20 July.', { bodySize: 12, titleH: 0.3 });
  card(s, 8.65, 3.2, 4.03, 1.36, 'Venue', 'Seats were in, the pitch was laid in August and the sign went up in September. There was something to show.', { bodySize: 12, titleH: 0.3, accentColor: K.teal });
  card(s, 8.65, 4.68, 4.03, 1.42, 'Distribution', 'Views per X post rose about 19 times while likes per view stayed flat. The reason is not public.', { bodySize: 12, titleH: 0.3, accentColor: K.gold });
  SO(s, 'Plan the three together: a one-line Arabic voice, access to film inside, and a media budget that is reported separately.');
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
// ───────────────────────── 9 Topics
{
  const s = slide('Content', 'Content  |  Topics', 'Local culture and visits led; teasers were average',
    'Each topic’s median response against a typical post from the same channel and month (1.0 = typical).',
    'Source: post register; workbook sheet “By topic”. Topics assigned by hand from captions. Topics with fewer than 10 comparable posts are left out. Culture is 7 ideas across 16 posts, so indicative; it still leads, at 3.9, without the game parody.',
    'Why compare within a month? Teasers ran mostly after August, when every topic earned more, so a simple average flatters them. Measured against posts of the same month they are typical. A second check using Instagram only, against a three-month baseline, puts the same four topics on top, though official visits come first there. Construction posts score 1.2 overall, helped by the pitch and seat videos.');
  const tp = [['Local culture', 4.5], ['Official visits', 2.6], ['Matchday', 1.3], ['Construction', 1.2], ['Teasers and reveals', 1.0], ['Design and identity', 1.0], ['Brand lines', 1.0], ['Sustainability', 1.0], ['Features and facilities', 0.9], ['Tournaments', 0.9], ['Safety', 0.9], ['National and religious days', 0.8], ['Tours, tickets, booking', 0.8], ['Corporate news', 0.8], ['Football culture', 0.8]].reverse();
  s.addChart(pres.charts.BAR, [{ name: 'Index', labels: tp.map(t => t[0]), values: tp.map(t => t[1]) }],
    Object.assign({}, chartText, { x: X0, y: 1.58, w: 7.3, h: 4.62, barDir: 'bar', chartColors: [K.blue], barGapWidthPct: 38, showValue: true, dataLabelPosition: 'outEnd', dataLabelFontSize: 10.5, dataLabelColor: K.ink, dataLabelFormatCode: '0.0',
      catAxisLabelFontSize: 11, catAxisLabelColor: K.ink, valAxisHidden: true, valAxisMinVal: 0, valAxisMaxVal: 5, valGridLine: { style: 'none' }, catGridLine: { style: 'none' }, showLegend: false,
      altText: 'Bar chart of topic response against a typical post: local culture 4.5, official visits 2.6, matchday 1.3, construction 1.2, teasers, design, brand lines and sustainability 1.0, others 0.8 to 0.9.' }));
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
  const s = slide('Assessment', 'Assessment  |  Scorecard', 'Strong on voice and sequence, lighter on service and pacing',
    'Our rating of the go-to-market from public evidence.',
    'Ratings are our judgement from public evidence to 30 Dec 2026, not a measure of business results. Sales, spend and internal plans are not public.',
    'Creators and partners is marked “not visible” because we found no paid-partnership label or named creator in the captions. People-led content does exist: LEAP street interviews, player visits and a fan’s-eye video of the test match.');
  const C = { Strong: K.green, Good: K.teal, Mixed: 'B26A00', 'To develop': K.red, 'Not visible': K.muted };
  const row = (a, r, e) => [a, { text: r, options: { bold: true, color: C[r], align: 'center' } }, e];
  table(s, [['Area', 'Rating', 'Why'],
    row('Phased opening', 'Strong', 'Tours, test match, lower tier, then official opening. Each step was news in its own right.'),
    row('Brand voice', 'Strong', 'Short, local, recognisable from August; 74% to 82% of captions at six words or fewer.'),
    row('Local relevance', 'Strong', 'Culture posts earned 4.5 times the likes of a typical post.'),
    row('Booking path', 'Good', 'From November, posts link to the stadium’s own pages and webook. Tours sold out early.'),
    row('Channel use', 'Mixed', 'Mostly the same post everywhere, although winners differed by channel. YouTube is empty.'),
    row('Countdown', 'Mixed', 'One “almost there” (1 Dec) and one “see you tomorrow” (10 Dec); no dated series found.'),
    row('Launch-week pacing', 'Mixed', 'At least seven ideas on the first match day; response per post halved across the opening weeks.'),
    row('Visitor information', 'To develop', 'Visitor video about four hours before the first match, gate guide 18 days after it.'),
    row('Creators and partners', 'Not visible', 'No labelled partnership found; some fan, player and event interviews.')],
    { x: X0, y: 1.68, w: W, colW: [2.5, 1.5, 8.03], fontSize: 12, rowH: 0.445 });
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
    'Suggested planning framework. AlHamra’s opening date was not publicly confirmed in the sources reviewed to 30 Dec 2026. Draws on this deck and the Westfield benchmark of 18 Dec 2026.',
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
// ───────────────────────── 18 Method
{
  const s = slide('Appendix', 'Appendix  |  Method and limits', 'How the numbers were built, and what they cannot say',
    'Every post, calculation and source is in the accompanying workbook.',
    'Workbook: Aramco_Stadium_Post_Register_and_Analysis.xlsx.',
    'Figures here differ in places from the first version of this benchmark because the raw files were recounted. The differences are listed line by line in the workbook sheet “V1 check”.');
  card(s, X0, 1.72, 3.88, 4.42, 'How it was built', ['569 posts from the project’s Drive folder: X 263, Instagram 233, TikTok 73; captured 30 Dec 2026.', 'Matching posts grouped into 239 separate ideas, leaving out reposts and 13 posts with no caption.', 'Topics assigned by hand from captions.', 'Medians throughout, so single hits do not distort the picture.'], { bodySize: 14 });
  card(s, X0 + 4.075, 1.72, 3.88, 4.42, 'What we rechecked', ['Instagram followers and post count, live on 30 Dec: they match.', '11 stills against the file’s likes and comments: they match, within rounding or a few likes.', 'Venue facts against press and official pages. Most were read as search extracts because the pages could not be opened from our environment.'], { bodySize: 14, accentColor: K.teal });
  card(s, X0 + 8.15, 1.72, 3.88, 4.42, 'What we cannot say', ['Likes for 22 of 73 TikTok videos, 14 X posts and one Instagram post are missing.', 'No follower history, so growth cannot be separated from content.', 'Paid spend, bookings, sales and private replies are not public.', 'LinkedIn and Facebook performance was not measured.'], { bodySize: 14, accentColor: K.red });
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
