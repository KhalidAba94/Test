const pptxgen = require('pptxgenjs');
const fs = require('fs');
const { applyTheme } = require('/root/.claude/skills/synced/d460f705-4699-4d5b-b495-db252a0657e2_c6ac2004-2be6-4e40-9791-76746721773d/pptx/scripts/apply_theme.js');

const NOTES = JSON.parse(fs.readFileSync(__dirname + '/notes_dec.json', 'utf8'));
const IMG = '/tmp/claude-0/-home-user-Test/30a14f55-3e36-5852-b19a-c2e736989f76/scratchpad/deckimg/';
const OUT = process.argv[2] || 'SEVEN_Social_Media_Assessment_Dec2026.pptx';

const K = { ink: '1B1640', paper: 'F6F4FA', paper2: 'ECE8F5', body: '4A4668', soft: 'C9C3E6', pink: 'C42D68', gold: 'F2B33D',
  line: 'D6D1E8', white: 'FFFFFF', good: '1E7F55', bad: 'B23A3A', amber: '7A4E00', card2: '28214F', rose: 'FBE3EC', blush: 'FFE3EE' };
const THEME = { name: 'SEVEN Joy', headFontFace: 'Arial', bodyFontFace: 'Arial',
  colors: { dk1: K.ink, lt1: K.white, dk2: K.body, lt2: K.paper, accent1: K.pink, accent2: K.gold, accent3: K.good,
    accent4: K.bad, accent5: K.amber, accent6: K.soft, hlink: K.pink, folHlink: K.body } };

const pres = new pptxgen();
pres.layout = 'LAYOUT_WIDE'; // 13.333 x 7.5
pres.theme = { headFontFace: 'Arial', bodyFontFace: 'Arial' };
pres.title = 'SEVEN Social Media Assessment';
pres.subject = 'Social media assessment, update of 5 December 2026';
const C = pres.SchemeColor;

const X0 = 0.6, CW = 12.13;

function layout(name, bg, eyebrowColor, titleColor, sourceColor) {
  pres.defineSlideMaster({
    title: name, background: { color: bg },
    objects: [
      { placeholder: { options: { name: 'eyebrow', type: 'body', x: X0, y: 0.42, w: CW, h: 0.32, fontSize: 11, bold: true, color: eyebrowColor, charSpacing: 2, margin: 0, valign: 'top' }, text: '' } },
      { placeholder: { options: { name: 'title', type: 'title', x: X0, y: 0.78, w: CW, h: 1.05, fontSize: 30, bold: true, color: titleColor, margin: 0, valign: 'top', align: 'left' }, text: '' } },
      { placeholder: { options: { name: 'source', type: 'body', x: X0, y: 6.82, w: 11.2, h: 0.42, fontSize: 10, color: sourceColor, margin: 0, valign: 'top' }, text: '' } },
    ],
    slideNumber: { x: 12.2, y: 6.86, w: 0.55, h: 0.3, fontSize: 9, color: sourceColor, align: 'right' },
  });
}
layout('LIGHT', K.paper, K.pink, K.ink, K.body);
layout('ALT', K.paper2, K.pink, K.ink, K.body);
layout('DARK', K.ink, K.gold, K.paper, K.soft);
layout('STATEMENT', K.pink, K.ink, 'FFF7FA', K.blush);
pres.defineSlideMaster({ title: 'COVER', background: { color: K.ink }, objects: [] });

let section = null;
function slide(id, master, sec, eyebrow, title, source) {
  if (sec && sec !== section) { pres.addSection({ title: sec }); section = sec; }
  const s = pres.addSlide({ masterName: master, sectionTitle: section });
  if (eyebrow) s.addText(eyebrow.toUpperCase(), { placeholder: 'eyebrow' });
  if (title) s.addText(title, { placeholder: 'title' });
  if (source) s.addText(source, { placeholder: 'source' });
  if (NOTES[id]) s.addNotes(NOTES[id]);
  return s;
}
const T = (s, text, o) => s.addText(text, Object.assign({ isTextBox: true, margin: 0, valign: 'top', fontSize: 14, color: K.ink }, o));
function box(s, x, y, w, h, fill, name) {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, fill: { color: fill }, line: { color: fill, width: 0.5 }, rectRadius: 0.1, objectName: name || 'card' });
}
function kpi(s, x, y, w, h, num, label, o = {}) {
  box(s, x, y, w, h, o.fill || K.white, 'stat card');
  let yy = y + 0.2;
  if (o.top) { T(s, o.top, { x: x + 0.22, y: yy, w: w - 0.44, h: 0.45, fontSize: 12, color: o.labColor || K.body }); yy += 0.45; }
  T(s, num, { x: x + 0.22, y: yy, w: w - 0.44, h: 0.7, fontSize: o.numSize || 34, bold: true, color: o.numColor || K.ink });
  T(s, label, { x: x + 0.22, y: yy + (o.numSize ? o.numSize / 50 : 0.72), w: w - 0.44, h: h - (yy - y) - 0.85, fontSize: o.labSize || 12, color: o.labColor || K.body });
}
function card(s, x, y, w, h, head, body, o = {}) {
  box(s, x, y, w, h, o.fill || K.white);
  let yy = y + 0.2;
  if (o.pill) {
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: x + 0.22, y: yy, w: o.pillW || 1.1, h: 0.32, fill: { color: o.pillFill }, line: { color: o.pillFill }, rectRadius: 0.16, objectName: 'status pill' });
    T(s, o.pill, { x: x + 0.22, y: yy, w: o.pillW || 1.1, h: 0.32, fontSize: 11, bold: true, color: o.pillColor, align: 'center', valign: 'middle' });
    yy += 0.45;
  }
  const H = () => { if (head) { T(s, head, { x: x + 0.22, y: yy, w: w - 0.44, h: 0.4, fontSize: 16, bold: true, color: o.headColor || K.ink }); yy += 0.45; } };
  const B = () => { if (o.big) { T(s, o.big, { x: x + 0.22, y: yy, w: w - 0.44, h: 0.8, fontSize: 40, bold: true, color: o.bigColor || K.ink }); yy += 0.85; } };
  if (o.bigFirst) { B(); H(); } else { H(); B(); }
  const paras = Array.isArray(body) ? body : [body];
  T(s, paras.map((p, i) => ({ text: p, options: { breakLine: i < paras.length - 1, paraSpaceAfter: 6 } })),
    { x: x + 0.22, y: yy, w: w - 0.44, h: y + h - yy - 0.15, fontSize: o.bodySize || 12.5, color: o.bodyColor || K.body });
}
function table(s, rows, o) {
  const hl = o.hl || [];
  const data = rows.map((r, i) => r.map((c, j) => {
    const cell = typeof c === 'object' ? c : { text: String(c) };
    const opt = Object.assign({ fontSize: o.fontSize || 12, color: K.ink, valign: 'middle',
      margin: [3, 6, 3, 6], border: [{ type: 'none' }, { type: 'none' }, { pt: 0.75, color: K.line }, { type: 'none' }] }, cell.options || {});
    if (i === 0) Object.assign(opt, { bold: true, color: K.body, fontSize: (o.fontSize || 12) - 1, border: [{ type: 'none' }, { type: 'none' }, { pt: 1.25, color: K.ink }, { type: 'none' }] });
    if (hl.includes(i)) opt.fill = { color: K.rose };
    return { text: cell.text, options: opt };
  }));
  s.addTable(data, { x: o.x, y: o.y, w: o.w, colW: o.colW, rowH: o.rowH || 0.36, autoPage: false });
}
function bar(s, labels, values, colors, o) {
  s.addChart(pres.charts.BAR, [{ name: o.name, labels, values }], Object.assign({
    x: o.x, y: o.y, w: o.w, h: o.h, barDir: o.dir || 'col', chartColors: colors,
    showValue: true, dataLabelPosition: 'outEnd', dataLabelFontSize: 11, dataLabelColor: K.ink, dataLabelFontFace: '+mn-lt',
    dataLabelFormatCode: o.fmt || '#,##0', catAxisLabelFontSize: 11, catAxisLabelColor: K.body, catAxisLabelFontFace: '+mn-lt',
    valAxisHidden: true, valGridLine: { style: 'none' }, catGridLine: { style: 'none' }, valAxisMinVal: 0, valAxisMaxVal: o.max,
    showLegend: false, barGapWidthPct: o.gap || 45, catAxisLineShow: true, catAxisLineColor: K.ink,
    showTitle: false, altText: o.alt,
  }, o.extra || {}));
}

// Slides for the 5 December 2026 update. Appended after helpers_dec.js to form build_dec.js.

// 1 Cover
{
  const s = slide('cover', 'COVER', 'Introduction');
  T(s, 'SEVEN · SOCIAL MEDIA ASSESSMENT · UPDATE, 5 DECEMBER 2026', { x: X0, y: 0.6, w: CW, h: 0.35, fontSize: 12, bold: true, color: K.gold, charSpacing: 2 });
  T(s, 'Joy is getting noticed.\nNow make it bookable.', { x: X0, y: 2.0, w: 10, h: 2.1, fontSize: 54, bold: true, color: K.paper });
  T(s, 'Eleven weeks of public tracking to 3 December, 105 SEVEN posts with screenshots, and SEVEN against 11 peers and Qiddiya: audience, content, engagement, paid reach and the path to a booking.',
    { x: X0, y: 4.25, w: 9.2, h: 1.0, fontSize: 16, color: K.soft });
  T(s, 'Prepared for SEVEN management · Updates the 20 Nov assessment · Public, logged-out data only · Sources on every slide', { x: X0, y: 6.7, w: CW, h: 0.35, fontSize: 11, color: K.soft });
}
// 2 Summary
{
  const s = slide('summary', 'LIGHT', null, 'Executive summary', 'TikTok passed 10K five weeks early; bookings are still the missing link',
    'Sources: SEVEN / Scene weekly social tracker (native reads 20 Nov, 27 Nov, 5 Dec); 6 Nov analysis; 20 Nov and 5 Dec evidence archives; post register (105 posts, last read 5 Dec 2026).');
  const k = [['13.4K', 'TikTok followers on 3 Dec, up from 8,937 on 19 Nov. The 10K target for 31 Dec was passed by 26 Nov.'],
    ['300K', 'Plays on a 6-second staff clip from 24 Nov, with 3,198 shares: SEVEN’s biggest organic hit so far.'],
    ['85.5K', 'Instagram followers, up 600 a week for two weeks: still the largest Instagram gain of the 27 tracked accounts.'],
    ['0 of 3', 'Data handovers received (ads data, native analytics, visit data), so no post can yet be judged on bookings.']];
  const w = (CW - 0.6) / 4;
  k.forEach((v, i) => kpi(s, X0 + i * (w + 0.2), 2.05, w, 2.45, v[0], v[1], { labSize: 13 }));
  box(s, X0, 4.8, CW, 1.45, K.ink, 'verdict');
  T(s, [{ text: 'Verdict: ', options: { bold: true, color: K.gold } },
    { text: 'repeat the people-and-trend TikTok formula, give Abha its weekly slot back, put a tracked booking link on every booking post, and get the ads data so paid and organic stop being mixed.', options: { color: K.paper } }],
    { x: X0 + 0.3, y: 5.0, w: CW - 0.6, h: 1.1, fontSize: 17, valign: 'middle' });
}
// 3 Basis
{
  const s = slide('basis', 'ALT', null, 'What this rests on', 'Four public sources, read together; no data from the accounts’ own analytics',
    'Sources: SEVEN / Scene weekly social tracker (3 Dec edition, Change Log and Verification sheets); 6 Nov analysis; evidence archives of 20 Nov and 5 Dec; seven-social-audit post register.');
  const c = [['Weekly tracker', '27 accounts, Friday captures 25 Sep – 3 Dec. Follower counts read on native profiles on 20 Nov, 27 Nov and 5 Dec. Now logs TikTok plays and Instagram posts.'],
    ['6 Nov analysis', 'Seven weeks to 5 Nov: reach, engagement, content and booking path, from 436 logged posts with screenshot evidence.'],
    ['Evidence packs', '20 Nov X feeds, and 5 Dec profile screenshots for all 27 accounts, including SEVEN’s X, Instagram and TikTok.'],
    ['Post register', '105 SEVEN posts with screenshots: YouTube (50), Snapchat (32), TikTok (23). Last read 5 Dec.']];
  const w = (CW - 0.6) / 4;
  c.forEach((v, i) => card(s, X0 + i * (w + 0.2), 2.05, w, 2.55, v[0], v[1]));
  T(s, [{ text: 'Limits: ', options: { bold: true } }, { text: 'public views include paid and repeat views, so they aren’t reach. Follower counts round to the nearest 100. Logged-out X shows only about the 5 newest posts. Instagram hides views and captions when logged out. Patterns are associations in time, not cause.' }],
    { x: X0, y: 4.85, w: CW, h: 0.8, fontSize: 13, color: K.body });
  T(s, [{ text: 'Data quality: ', options: { bold: true } }, { text: 'third-party follower counts were off by up to 4,200, and one cited the wrong account, so only native reads are used. The 3 Dec workbook’s 19 Nov rows went back to third-party or blank values; this deck uses the 20 Nov native reads for that week.' }],
    { x: X0, y: 5.7, w: CW, h: 0.8, fontSize: 13, color: K.body });
}
// 4 Footprint
{
  const s = slide('footprint', 'LIGHT', 'Audience', 'Audience · footprint on 3 December', 'Instagram holds most of the audience; TikTok has tripled since September',
    'Sources: tracker Followers sheet and Verification 5 Dec (native profiles, read Sat 5 Dec); YouTube and Snapchat public profiles, 5 Dec. Followers are never summed across platforms.');
  table(s, [['Platform', 'Handle', 'Followers', 'Change', 'Read'],
    ['Instagram', '@saudi_seven', '85.5K', '+5.7K since 1 Oct', 'Steady, about 600 a week lately'],
    ['X', '@saudi_SEVEN', '46.7K', '+200 since 24 Sep', 'Flat, within rounding'],
    ['TikTok', '@saudi_seven', '13.4K', '+9.2K since 24 Sep', 'Tripled; +1,900 in the latest week'],
    ['YouTube', '@Saudi_SEVEN', '1.64K', '+20 since 19 Nov', '50 videos; 5 new since 21 Nov'],
    ['Snapchat', '@saudi_seven', 'not public', '—', 'No Spotlight since 27 Nov'],
    ['Facebook, LinkedIn', 'EntertainKSA', 'not public', '—', 'Login wall or blocked']],
    { x: X0, y: 2.1, w: CW, colW: [2.0, 2.0, 1.6, 2.4, 4.13], fontSize: 14, rowH: 0.52, hl: [1, 3] });
}
// 5 TikTok growth
{
  const s = slide('tiktok-growth', 'LIGHT', null, 'Audience · TikTok followers, Friday capture', 'TikTok has tripled since September and passed 10K five weeks early',
    'Sources: tracker Followers sheet; Verification 20 Nov, 27 Nov and 5 Dec (native); TikTok profile, 5 Dec. The 5 Nov profile didn’t load, so that week is left out.');
  bar(s, ['24 Sep', '1 Oct', '8 Oct', '15 Oct', '22 Oct', '29 Oct', '12 Nov', '19 Nov', '26 Nov', '3 Dec'], [4197, 4410, 4589, 4834, 5029, 5464, 7841, 8937, 11500, 13400],
    [K.ink, K.ink, K.ink, K.ink, K.ink, K.ink, K.pink, K.pink, K.pink, K.pink], { name: 'TikTok followers', x: X0, y: 1.95, w: CW, h: 3.6, max: 15000,
      alt: 'Column chart of SEVEN TikTok followers from 4,197 on 24 Sep to 13,400 on 3 Dec; weeks with visible video posting, from 12 Nov, are highlighted.' });
  T(s, [{ text: 'Pink bars: ', options: { bold: true, color: K.pink } }, { text: 'weeks with visible video posting. Weekly gains went from about +200 to +2,563 (week to 26 Nov) and +1,900. Likes rose from 94.8K to 136.5K. The jump coincides with a 300K-play clip on 24 Nov; the data doesn’t show how much each video added.' }],
    { x: X0, y: 5.75, w: CW, h: 0.9, fontSize: 13, color: K.body });
}
// 6 TikTok breakout
{
  const s = slide('tiktok-breakout', 'DARK', null, 'Audience · the 24 November clip', 'Six seconds of staff energy became SEVEN’s biggest organic hit',
    'Sources: TikTok embed player and creator embed, read 5 Dec 2026 (post register); tracker Post Log (232.3K plays, read 27 Nov).');
  const w = (8.9 - 0.4) / 3;
  [['300K', 'plays by 5 Dec (232K on 27 Nov)'], ['3,198', 'shares: 1 per 94 plays'], ['540', 'comments, and 3,563 likes']]
    .forEach((v, i) => kpi(s, X0 + i * (w + 0.2), 2.0, w, 1.5, v[0], v[1], { fill: K.card2, numColor: K.gold, labColor: K.soft, labSize: 13 }));
  T(s, '“حماسنا مليون والطاقة ما تخلص في سڤن! ⚡”', { x: X0, y: 3.75, w: 8.9, h: 0.6, fontSize: 24, bold: true, color: K.paper, rtlMode: true, align: 'right' });
  T(s, 'Four SEVEN staff in matching shirts, original sound, no venue pitch. SEVEN’s other 12 videos since 21 Nov drew one share per 400 plays. It shares a formula with the 19 Nov character loop (25.1K) and the 22 Nov trend post (6.4K): people or characters, a trend format, no hard sell.',
    { x: X0, y: 4.55, w: 8.9, h: 1.9, fontSize: 16, color: K.soft });
  s.addImage({ path: IMG + 'tt_staff300k.jpg', x: 9.95, y: 1.95, w: 2.6, h: 4.68, sizing: { type: 'cover', w: 2.6, h: 4.68 },
    altText: 'TikTok embed of SEVEN’s 24 Nov clip of four staff in matching shirts, with 3,563 likes, 540 comments and 3,198 shares' });
}
// 7 Instagram and X
{
  const s = slide('ig-x', 'ALT', null, 'Audience · Instagram and X', 'Instagram adds about 600 a week; X is flat but reaches 3–4% per post',
    'Sources: tracker Followers, Weekly Summary and Post Log; Verification sheets (native). ≥ = lower bound: the logged-out X feed shows only the newest posts.');
  T(s, 'Instagram: weekly follower gain', { x: X0, y: 2.0, w: 6.2, h: 0.35, fontSize: 15, bold: true });
  bar(s, ['8 Oct', '15 Oct', '22 Oct', '29 Oct', '5 Nov', '12–19 Nov avg', '26 Nov', '3 Dec'], [300, 400, 600, 700, 900, 800, 600, 600],
    [K.ink, K.ink, K.ink, K.ink, K.ink, K.ink, K.pink, K.pink], { name: 'Weekly Instagram gain', x: X0, y: 2.4, w: 6.2, h: 3.0, max: 1000, fmt: '+#,##0',
      alt: 'Column chart of weekly Instagram follower gains: +300 in early October rising to +900 on 5 Nov, then about +600 a week to 3 Dec.' });
  T(s, '79.8K on 1 Oct → 85.5K on 3 Dec. Pink: the two new weeks (9 and 5 posts, mostly Reels). Each week is ±100 because the display rounds.',
    { x: X0, y: 5.5, w: 6.2, h: 0.8, fontSize: 12, color: K.body });
  T(s, 'X: typical post views (46.7K followers)', { x: 7.25, y: 2.0, w: 5.48, h: 0.35, fontSize: 15, bold: true });
  table(s, [['Week to', 'Posts', 'Median', 'Reach'], ['15 Oct', '0', '—', 'silent'], ['22 Oct', '4', '6.3K', '13.6%'], ['29 Oct', '≥5', '1.6K', '3.4%'],
    ['5 Nov', '≥5', '1.9K', '4.0%'], ['12 Nov', '≥5', '1.4K', '3.0%'], ['19 Nov', '≥4', '1.6K', '3.3%'], ['26 Nov', '≥5', '1.6K', '3.4%'], ['3 Dec', '≥5', '1.8K', '3.8%']],
    { x: 7.25, y: 2.4, w: 5.48, colW: [1.7, 1.2, 1.3, 1.28], fontSize: 12.5, rowH: 0.33, hl: [7, 8] });
  T(s, 'Reach = median views ÷ followers; target 3%. Two posts on 29–30 Nov drew 7.4K and 8.2K.', { x: 7.25, y: 5.55, w: 5.48, h: 0.7, fontSize: 12, color: K.body });
}
// 8 TikTok posts
{
  const s = slide('tiktok-posts', 'LIGHT', 'Content', 'Content · TikTok, 12 videos since 21 Nov (the 300K clip aside)', 'Plays are up 2.5×, but the most-viewed venue promos get the fewest reactions',
    'Sources: TikTok creator embed (plays read 5 Dec) and embed player (reactions read 5 Dec); tracker Post Log for the three oldest videos (plays read 27 Nov). Labels: date · topic · engagement rate.');
  const lab = ['21 Nov · family · 0.6%', '22 Nov · trend · 2.2%', '23 Nov · tag · 1.8%', '23 Nov · Kawaken · 0.7%', '24 Nov · festival · 0.5%', '25 Nov · bowling · 1.1%',
    '27 Nov · food · 1.7%', '28 Nov · Golfi · 1.7%', '28 Nov · memory · 3.3%', '29 Nov · recap · 3.6%', '30 Nov · brand · 4.6%', '3 Dec · cinema · 5.9%'];
  const val = [4487, 6443, 5636, 10200, 9201, 7108, 2916, 2186, 3340, 3477, 3977, 959];
  const pink = [3, 4, 5];
  bar(s, lab.slice().reverse(), val.slice().reverse(), val.map((v, i) => pink.includes(i) ? K.pink : K.ink).reverse(),
    { name: 'Plays per video', dir: 'bar', x: X0, y: 1.95, w: 8.6, h: 4.7, max: 12000, gap: 35,
      alt: 'Bar chart of plays on 12 SEVEN TikTok videos from 21 Nov to 3 Dec, from 959 to 10,200; three venue promos with the most plays have the lowest engagement.' });
  card(s, 9.45, 1.95, 3.28, 4.7, 'Read', ['Median 4,487 plays and 1.8% engagement across all 13 videos since 21 Nov, against 1,762 and 3.4% for 7–19 Nov.',
    'Pink: three venue promos whose plays kept climbing after 27 Nov (up 42–107%) with under 1.2% engagement. That fits paid promotion (unconfirmed).',
    'The brand story and question posts engage best.'], { bodySize: 12.5 });
}
// 9 Content
{
  const s = slide('content', 'ALT', null, 'Content · what SEVEN posts about', 'Dated events and brand stories are new, but Abha has slipped back',
    'Sources: post register captions (TikTok, Snapchat, YouTube), read 5 Dec 2026; 6 Nov analysis for the earlier pillars.');
  table(s, [['Pillar', 'Examples, 21 Nov – 3 Dec', 'What happened'],
    ['Venue promos', 'Kawaken, Cyber Bowling, Golfi, dining', 'Most posts; lowest engagement'],
    ['Dated events', 'Kawaken festival 25 Nov – 9 Dec; holiday shows', 'New; no link or code yet'],
    ['People and trend', 'Staff clip, “جينا نقفل الترند”, driver meme', '300K and 6.4K plays'],
    ['Brand story', '“من هي سڤن؟”, upcoming destinations teaser', '4.6% engagement on TikTok'],
    ['Cross-brand', 'Cinema character, name-it question (3 Dec)', 'Too early to read']],
    { x: X0, y: 2.0, w: CW, colW: [2.6, 5.4, 4.13], fontSize: 13, rowH: 0.42 });
  const w = (CW - 0.4) / 3;
  [['4 of 10', 'TikToks naming Abha, 7–19 Nov'], ['2 of 13', 'TikToks naming Abha, 21 Nov – 3 Dec; 6 name Tabuk'], ['1 of 6', 'Snapchat Spotlights naming Abha, 21–27 Nov']]
    .forEach((v, i) => kpi(s, X0 + i * (w + 0.2), 4.75, w, 1.7, v[0], v[1], { labSize: 13 }));
}
// 10 Engagement
{
  const s = slide('engagement', 'LIGHT', null, 'Content · how people respond', 'TikTok now reaches past followers, and engagement per view has halved',
    'Sources: post register (TikTok reactions and plays, YouTube RSS), read 5 Dec; tracker Post Log (X views); 6 Nov analysis (Instagram likes, not re-read for this update).');
  const c = [['Reach up', 'D9F0E4', K.good, 'TikTok', '1.8%', 'Median engagement, 13 videos since 21 Nov; 3.4% for 7–19 Nov.'],
    ['Small base', 'FCEBC7', K.amber, 'YouTube', '~300', 'Views on each of 5 uploads since 21 Nov, all TikTok reposts.'],
    ['Steady', 'D9F0E4', K.good, 'X', '3.8%', 'Typical post reach, two weeks to 3 Dec; target 3%.'],
    ['Thin', 'F6DCDC', K.bad, 'Instagram', '28', 'Median likes a post on 82.7K followers (6 Nov read).']];
  const w = (CW - 0.6) / 4;
  c.forEach((v, i) => card(s, X0 + i * (w + 0.2), 2.05, w, 3.05, v[3], v[5], { pill: v[0], pillFill: v[1], pillColor: v[2], pillW: 1.25, big: v[4] }));
  T(s, 'Lower engagement per view is normal when videos reach non-followers. The test is whether the new followers respond: track engagement on the next four weeks of posts, and read the 540 comments on the 24 Nov clip.',
    { x: X0, y: 5.35, w: CW, h: 0.9, fontSize: 13, color: K.body });
}
// 11 Paid
{
  const s = slide('paid', 'STATEMENT', null, 'Content · the paid-views question', 'SEVEN’s biggest view counts come with almost no reactions, now on TikTok too',
    'Sources: 6 Nov analysis (4 Oct screenshot); YouTube RSS (post register); TikTok creator embed, 5 Dec, and tracker Post Log, 27 Nov (Kawaken 7,173 → 10.2K; festival 5,462 → 9,201; bowling 3,430 → 7,108).');
  const k = [['X · 4 Oct · Hot Wheels e-Karting, seven.sa card', '735.3K', 'views, 41 interactions: 0.06 per 1,000 views, about 1/34 of a typical SEVEN post'],
    ['YouTube · 10 Aug · “Joy in Tabuk”', '831.8K', 'views, 76 likes: 0.009%, against 2.8% on organic uploads'],
    ['TikTok · 23–25 Nov · three venue promos', '26.5K', 'plays by 5 Dec, up 65% on their 27 Nov count, with 0.5–1.1% engagement']];
  const w = (CW - 0.4) / 3;
  k.forEach((v, i) => kpi(s, X0 + i * (w + 0.2), 2.05, w, 2.35, v[1], v[2], { top: v[0], fill: 'FFF7FA', labSize: 13 }));
  T(s, 'This is the pattern of paid distribution. Paid status is still unconfirmed: the tracker has no paid flag, and the ads data agreed on 16 Oct hasn’t been shared. Until then, these views can’t be judged on bookings.',
    { x: X0, y: 4.7, w: CW, h: 1.2, fontSize: 17, color: 'FFF7FA' });
}
// 12 Booking
{
  const s = slide('booking', 'LIGHT', 'Market', 'Market · the booking path', 'X posts started linking to booking; the bios still send people to the app',
    'Sources: 6 Nov analysis (booking path, peer link counts); 20 Nov evidence (SEVEN X feed); 5 Dec evidence (SEVEN TikTok and Instagram profiles); post register captions.');
  kpi(s, X0, 2.0, 3.3, 2.4, '0 of 24', 'Captured SEVEN posts with a link, while 6 of 16 creatives asked guests to book.', { top: '13 Oct – 5 Nov', fill: K.paper2, numSize: 40, labSize: 13 });
  kpi(s, X0 + 3.5, 2.0, 3.3, 2.4, '3 of 5', 'Newest X posts with a seven.sa link or card, e.g. “احجزوا من الرابط 👇”.', { top: '12–19 Nov', fill: K.ink, numColor: K.gold, labColor: K.soft, numSize: 40, labSize: 13 });
  card(s, X0 + 7.0, 2.0, CW - 7.0, 2.4, 'Still open, 5 Dec', ['TikTok and Instagram bios lead with the App Store.', 'The festival post gives dates, no link.', 'X post texts after 19 Nov weren’t captured.', 'No per-post tracking (UTM).']);
  table(s, [['X posts captured (to 5 Nov)', 'Booking link', '“Link in bio”', 'Ask to book'], ['VOX', '8 of 8', '0', '8'],
    ['Six Flags QC · Aquarabia QC', '1 of 5 each', '1 each', '2 each, with 50%-off offers'], ['SEVEN', '0 of 9', '0', '3']],
    { x: X0, y: 4.7, w: CW, colW: [3.8, 2.4, 2.4, 3.53], fontSize: 13, rowH: 0.4, hl: [3] });
}
// 13 Peers
{
  const s = slide('peers', 'ALT', null, 'Market · SEVEN against peers, 3 December', 'SEVEN’s TikTok out-grew every tracked account, VOX and Muvi included',
    'Sources: tracker Weekly Summary, Post Log and Verification 20 Nov, 27 Nov and 5 Dec (native). Six Flags and Aquarabia samples are 1–3 posts a week.');
  table(s, [['Account', 'Instagram', 'TikTok', 'TikTok, 2 weeks', 'TikTok plays, median', 'X reach per post'],
    ['SEVEN', '85.5K', '13.4K', '+4,463', '3,126–5,636', '3.8%'],
    ['Six Flags Qiddiya City', '81.1K', '69K', '+400', '~3,000', '11.5%'],
    ['Aquarabia Qiddiya City', '37.7K', '39.7K', '−100', '1,299–1,550', '19.1% (3 posts)'],
    ['Sparky’s', '130K', '70.5K', '0', '596–668', '1.3%'],
    ['Scene Cinemas', '93.4K', '6,710', '+95', '880–1,007', '2.3%'],
    ['VOX Cinemas', 'not tracked', '156.2K', '+2,600', '2,196–10,400', '3.7%'],
    ['Muvi Cinemas', 'not tracked', '428.7K', '+2,300', '36.5K–133.4K', '4.7%'],
    ['Qiddiya (corporate)', '—', '—', '—', '—', '2.1%']],
    { x: X0, y: 1.95, w: CW, colW: [2.9, 1.6, 1.5, 1.9, 2.3, 1.93], fontSize: 13, rowH: 0.4, hl: [1] });
  T(s, 'TikTok, 2 weeks: change from the 20 Nov to the 5 Dec native read. Plays: range of the weekly medians for the weeks to 26 Nov and 3 Dec. X reach: median views ÷ followers, both weeks pooled. SEVEN now beats every attraction peer on plays per video.',
    { x: X0, y: 5.75, w: CW, h: 0.85, fontSize: 13, color: K.body });
}
// 14 Scene
{
  const s = slide('scene', 'LIGHT', null, 'Market · Scene Cinemas', 'Scene posts the most and grows the least of the SEVEN family',
    'Sources: tracker Followers, Weekly Summary and Post Log (native reads to 5 Dec); 6 Nov analysis (Scene content and links); post register (3 Dec SEVEN TikTok).');
  const k = [['93.4K', 'X followers, down 400 since 24 Sep'], ['93.4K', 'Instagram followers, flat since 8 Oct'], ['6,710', 'TikTok followers, up 177 since 24 Sep'], ['2.3%', 'X reach per post, two weeks to 3 Dec; 3.0% before 15 Oct']];
  const w = (CW - 0.6) / 4;
  k.forEach((v, i) => kpi(s, X0 + i * (w + 0.2), 2.0, w, 1.6, v[0], v[1], { labSize: 13 }));
  const w3 = (CW - 0.4) / 3;
  card(s, X0, 3.85, w3, 2.6, 'What Scene posts', '10–12 Instagram posts and 4–7 TikToks a week; TikToks draw about 1,000 plays. On X (6 Nov read), 6 of 13 posts were quizzes and none linked to booking.');
  card(s, X0 + w3 + 0.2, 3.85, w3, 2.6, 'What VOX does', 'VOX links every film post to booking (8 of 8), and its TikTok added 2,600 followers in two weeks.');
  card(s, X0 + 2 * (w3 + 0.2), 3.85, w3, 2.6, 'Next step', 'Link every film post to booking and test it against quiz posts. SEVEN’s TikTok promoted the cinema on 3 Dec: plan those cross-posts with Scene.', { fill: K.ink, headColor: K.gold, bodyColor: K.soft });
}
// 15 Hygiene
{
  const s = slide('hygiene', 'ALT', null, 'Market · brand hygiene', 'The X bio now matches; YouTube and hashtags still split SEVEN’s identity',
    'Sources: 5 Dec evidence (SEVEN X, Instagram and TikTok profiles); YouTube About page and RSS feed, 5 Dec; post register.');
  const c = [['Identity', 'X now says SEVEN is a Qiddiya company, matching TikTok, Snapchat and Instagram. YouTube’s About still says PIF (re-checked 5 Dec), and its LinkedIn link goes to an admin-only page.'],
    ['Hashtags', 'Variants still split each destination: #سڤن_أبها and #سڤن_ابها, tags broken by a space (#سڤن أبها), and tags run into punctuation (#SEVEN_Tabuk,).'],
    ['YouTube', '5 uploads from 21 to 30 Nov, all TikTok reposts with 128–312 views each. 1.64K subscribers; no playlists by destination.'],
    ['Snapchat', '6 Spotlights from 21 to 27 Nov, then none to 5 Dec. A 26 Nov teaser of upcoming destinations is the first pipeline post.']];
  const w = (CW - 0.2) / 2;
  c.forEach((v, i) => card(s, X0 + (i % 2) * (w + 0.2), 2.0 + Math.floor(i / 2) * 2.3, w, 2.1, v[0], v[1], { bodySize: 14 }));
}
// 16 Progress
{
  const s = slide('progress', 'LIGHT', 'Action', 'Action · progress to 5 December', 'TikTok hit its target early; Abha slipped and the data asks are still open',
    'Sources: 6 Nov analysis and 20 Nov assessment (actions agreed); tracker 3 Dec edition (Change Log, Verification 27 Nov and 5 Dec); 5 Dec evidence archive; post register.');
  const st = (t, c) => ({ text: t, options: { color: c, bold: true } });
  table(s, [['Action agreed (owner)', 'Status', 'Evidence to 5 Dec'],
    ['TikTok 10K by 31 Dec (Marketing)', st('Done', K.good), '11.5K on 26 Nov; 13.4K on 3 Dec'],
    ['Restart X, booking-led (Marketing)', st('Moving', K.good), '5 posts a week, 3.8% reach; links on 3 of 5 posts, 12–19 Nov'],
    ['Identity and bios (Marketing)', st('Moving', K.good), 'X bio now says Qiddiya; YouTube still says PIF'],
    ['Dated offer per site (Commercial)', st('Started', K.amber), 'Kawaken festival, 25 Nov – 9 Dec; no code or link'],
    ['Fix the tracker (Strategy)', st('Partly', K.amber), 'Native reads 27 Nov and 5 Dec; 19 Nov rows reverted; no paid flag'],
    ['Abha slot in the calendar (Marketing)', st('Slipping', K.bad), '2 of 13 TikToks and 1 of 6 Snaps since 21 Nov'],
    ['Ads data, Aug–Nov (Performance)', st('Open', K.bad), 'Not shared; every post logged as organic'],
    ['Native exports: X, Meta, TikTok (Marketing)', st('Open', K.bad), 'None shared; reach, clicks and spend unknown'],
    ['Flash data to link posts to visits (PMU)', st('Open', K.bad), 'Not in the pack']],
    { x: X0, y: 2.0, w: CW, colW: [4.5, 1.4, 6.23], fontSize: 13.5, rowH: 0.44 });
}
// 17 Plan
{
  const s = slide('plan', 'ALT', null, 'Action · the next 90 days', 'Make every post bookable, settle paid spend, and repeat what TikTok proved',
    'Owners and dates are proposed, for confirmation. Read each change against a comparison week or site: a rise that coincides with it isn’t proof it caused it.');
  table(s, [['#', 'Action', 'Owner · when', 'Read it by'],
    ['1', 'Booking page first in every bio; tracked link on booking posts', 'Marketing · 10 Dec', 'Clicks, bookings per post'],
    ['2', 'Ads data for Aug–Nov; paid flag and spend in tracker', 'Performance · 11 Dec', 'Cost per booking'],
    ['3', 'A weekly staff or character trend clip; a question in captions', 'Marketing · weekly', 'Shares, follower gain'],
    ['4', 'Code and link on every dated event, from the next one', 'Commercial · next event', 'Redemptions vs control'],
    ['5', 'At least 2 Abha creatives a week, on every platform', 'Marketing, site GMs · weekly', 'Posts and bookings by site'],
    ['6', 'Fix YouTube About, one Facebook page, hashtag style sheet', 'Marketing · 18 Dec', 'Zero conflicts in audit'],
    ['7', 'Post TikTok cuts as YouTube Shorts; playlists by site', 'Marketing · 31 Dec', 'Subscribers, Shorts views'],
    ['8', 'Scene: link film posts; plan cinema cross-posts with SEVEN', 'Scene · from 10 Dec', 'Clicks by post type']],
    { x: X0, y: 2.0, w: CW, colW: [0.5, 5.6, 2.9, 3.13], fontSize: 13.5, rowH: 0.47 });
}
// 18 KPIs
{
  const s = slide('kpis', 'LIGHT', null, 'Action · proposed targets, revised 5 December', 'Measure social on bookings and growth, not raw views',
    'Targets are proposals for discussion, extrapolated from the tracker’s weekly pace. Followers are public displays, rounded to the nearest 100.');
  table(s, [['Measure', 'Now (5 Dec)', '31 Dec', '31 Mar'], ['Booking posts with a tracked link', '3 of 5 on X', '100%, all platforms', '100%'],
    ['Bookings attributed to social', 'not measured', 'baseline set', '+25% on baseline'], ['TikTok followers', '13.4K', '17K (was 10K, met)', '25K'],
    ['TikTok median plays per video', '3.1K–5.6K', '5K', '8K'], ['TikTok engagement rate, median', '1.8%', '2.5%', '3%'], ['Instagram followers', '85.5K', '88K', '95K'],
    ['X typical reach per post', '3.8%', '3% or more', '4%'], ['Abha share of creatives', '2 of 13 on TikTok', '40%, all platforms', 'in line with bookings'],
    ['Posts flagged paid or organic', 'none', 'every post', 'every post']],
    { x: X0, y: 2.0, w: CW, colW: [4.4, 2.6, 2.6, 2.53], fontSize: 14, rowH: 0.44 });
}
// 19 Gaps
{
  const s = slide('gaps', 'DARK', null, 'Decisions and data asks', 'Three handovers would turn this from a public-view audit into a booking view',
    'The post register (105 posts with screenshots), the assessment and the source data are in the seven-social-audit repository folder.');
  const c = [['1', 'Ads data', 'X Ads, Google Ads and TikTok Ads spend, clicks and conversions, August to November. This settles the paid-views question.'],
    ['2', 'Native analytics', 'Monthly exports from Meta Business Suite, TikTok Studio, X Analytics and Snapchat Insights: reach, saves and link clicks.'],
    ['3', 'Visit data', 'PMU’s flash data, by site and week, so posts can be read against visits and bookings.']];
  const w = (CW - 0.4) / 3;
  c.forEach((v, i) => card(s, X0 + i * (w + 0.2), 2.05, w, 2.7, v[1], v[2], { fill: K.card2, bigFirst: true, big: v[0], bigColor: K.gold, headColor: K.paper, bodyColor: K.soft, bodySize: 13.5 }));
  T(s, 'Also for the tracker: restore the native 19 Nov rows, and add caption, link and paid columns. Not visible publicly: Instagram views and captions, X beyond the newest ~5 posts, Snapchat views.',
    { x: X0, y: 5.1, w: CW, h: 0.9, fontSize: 16, color: K.soft });
}

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log('wrote', OUT);
})();
