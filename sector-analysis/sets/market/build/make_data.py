"""Cross-sector data for the Saudi market deck.
Usage: python3 -I make_data.py <fact.json> <tabs dir> <cma_equities.xlsx> <out.json>
fact.json: ticker -> period -> metric -> SAR m, read from the 22 final sector workbooks by facts.py.
tabs dir : one JSON per workbook with its sector sheets, also from facts.py.
Market series typed here come from the CMA quarterly bulletin (Table 11, 13, 25, 27), Argaam year-end tables, Alkhair Capital and Al Rajhi Capital reports (source ids in SRC).
Dates: market prices and indices run to the close of 31 December 2026; company results run to 30 September 2026; the CMA series run to the third quarter of 2026, the last one published.
"""
import json, sys, os, collections, openpyxl
FACT, TABS, CMA, OUT = sys.argv[1:5]
fb = json.load(open(FACT)); F, N, S = fb['F'], fb['names'], fb['sec']
# periods that are not comparable: left out of flow totals, as in the workbooks
EX = {('2270','FY2022'),('2270','FY2023'),('4100','FY2022'),('4321','FY2022'),('4240','FY2022'),('4291','FY2024'),('4350','FY2024'),('1304','9M2025'),('1304','9M2026')}
# Azm has a June year-end: use the calendar-year figures of the Software workbook, as its sector totals do
for y in ('2021','2022','2023','2024','2025'): F['7211']['FY'+y] = F['7211'].get('CY'+y, {})
F['7211']['9M2025'], F['7211']['9M2026'] = F['7211']['CYTD2025'], F['7211']['CYTD2026']
P4 = ['FY2022','FY2023','FY2024','FY2025']; P9 = ['9M2025','9M2026']
def v(t, p, m='NI_ATTR'):
    if (t, p) in EX: return None
    return F[t].get(p, {}).get(m)
def tot(ts, p, m='NI_ATTR'):
    x = [v(t, p, m) for t in ts]; x = [a for a in x if a is not None]; return sum(x), len(x)
corp = [t for t in S if S[t] != 'reits']
SEC = collections.OrderedDict([
 ('energy','Energy'),('materials','Materials'),('capitalgoods','Capital Goods'),('commercial','Commercial & Professional Services'),('transportation','Transportation'),
 ('durables','Consumer Durables & Apparel'),('services','Consumer Services'),('media','Media & Entertainment'),('retail','Consumer Discretionary Distribution & Retail'),
 ('staples','Consumer Staples Distribution & Retail'),('food','Food & Beverages'),('household','Household & Personal Products'),('health','Health Care Equipment & Services'),
 ('pharma','Pharma, Biotech & Life Science'),('banks','Banks'),('finserv','Financial Services'),('insurance','Insurance'),('software','Software & Services'),
 ('telecom','Telecommunication Services'),('utilities','Utilities'),('reits','REITs'),('realestate','Real Estate Management & Development')])
o = {'sec_names': SEC}
# ---------------------------------------------------------------- profit totals
def series(ts):
    m = [t for t in ts if v(t,'9M2025') is not None and v(t,'9M2026') is not None]
    r = {p: dict(zip(('v','n'), tot(ts, p))) for p in P4}
    r['9M2025'] = {'v': sum(v(t,'9M2025') for t in m), 'n': len(m)}; r['9M2026'] = {'v': sum(v(t,'9M2026') for t in m), 'n': len(m)}
    return r
AR, SB = '2222', '2010'
o['np'] = {'all': series(corp), 'exAramco': series([t for t in corp if t != AR]), 'aramco': series([AR]), 'sabic': series([SB]),
           'banks': series([t for t in corp if S[t]=='banks']), 'other': series([t for t in corp if t not in (AR,SB) and S[t]!='banks']),
           'exAramcoSabic': series([t for t in corp if t not in (AR,SB)]), 'exEnergy': series([t for t in corp if S[t]!='energy']),
           'exEnergySabic': series([t for t in corp if S[t]!='energy' and t != SB])}
o['np_sector'] = {k: series([t for t in S if S[t]==k]) for k in SEC if k != 'reits'}
# ---------------------------------------------------------------- contributions, breadth, concentration
def contrib(a, b, ts):
    d = sorted(((v(t,b)-v(t,a), t) for t in ts if v(t,a) is not None and v(t,b) is not None))
    bys = collections.defaultdict(lambda: [0.0, 0, 0])
    for x, t in d:
        bys[S[t]][0] += x; bys[S[t]][1] += 1; bys[S[t]][2] += x > 0
    f = lambda x, t: {'t': t, 'n': N[t], 's': S[t], 'd': x, 'a': v(t,a), 'b': v(t,b)}
    return {'total': sum(x for x, _ in d), 'base': sum(v(t,a) for _, t in d), 'n': len(d), 'rising': sum(x > 0 for x, _ in d), 'loss_a': sum(v(t,a) < 0 for _, t in d), 'loss_b': sum(v(t,b) < 0 for _, t in d),
            'down': [f(x, t) for x, t in d[:14]], 'up': [f(x, t) for x, t in d[::-1][:14]], 'by_sector': {k: {'d': x[0], 'n': x[1], 'rising': x[2]} for k, x in bys.items()}}
o['contrib'] = {f'{a}>{b}': contrib(a, b, corp) for a, b in (('FY2022','FY2023'),('FY2023','FY2024'),('FY2024','FY2025'),('FY2022','FY2025'),('9M2025','9M2026'))}
conc = {}
for p in P4 + P9:
    d = sorted(((v(t,p), t) for t in corp if v(t,p) is not None), reverse=True)
    pos = sum(x for x, _ in d if x > 0); nx = [(x, t) for x, t in d if t != AR]; posx = sum(x for x, _ in nx if x > 0)
    conc[p] = {'n': len(d), 'pos': pos, 'neg': sum(x for x, _ in d if x < 0), 'losses': sum(x < 0 for x, _ in d), 'top1': d[0][0]/pos, 'top10': sum(x for x, _ in d[:10])/pos,
               'top10x': sum(x for x, _ in nx[:10])/posx, 'names': [N[t] for _, t in d[:11]], 'median': sorted(x for x, _ in d)[len(d)//2]}
o['conc'] = conc
o['top10'] = [{'t': t, 'n': N[t], 's': S[t], 'a': v(t,'FY2022'), 'b': v(t,'FY2025'), 'x9': v(t,'9M2025'), 'y9': v(t,'9M2026')} for x, t in sorted(((v(t,'FY2025'), t) for t in corp if v(t,'FY2025') is not None), reverse=True)[:10]]
# median company growth is meaningless around losses; use share of companies with higher profit instead (breadth)
# ---------------------------------------------------------------- sector tables from the workbooks
LAB = {'rev': ['Revenue','Total operating income','Insurance revenue','Operating revenue','Revenue (rent and property income)'], 'ebitda': ['EBITDA excl. identified one-offs'], 'ni': ['Net profit attributable to shareholders','Net profit attributable to unitholders'],
       'cfo': ['Operating cash flow','Operating cash flow (as reported)'], 'capex': ['Capex'], 'fcf': ['Free cash flow','Headline FCF before financing lease cash flows','Free cash flow (headline, before deducting lease payments)'], 'nd': ['Net debt (period-end; negative = net cash)','Net debt (period-end)'],
       'eq': ['Equity attributable (period-end)'], 'gm': ['Gross margin'], 'em': ['EBITDA margin excl. identified one-offs'], 'nm': ['Net margin (attributable)','Net margin'], 'roe': ['Return on equity'], 'lev': ['Net debt / EBITDA (x'],
       'borrow': ['Borrowings (period-end)'], 'pbt': ['Profit before zakat and tax'], 'ebitda_rep': ['EBITDA (calculated)']}
def norm(s): return ' '.join(str(s or '').replace('\n',' ').split())
def block(rows, start=0):
    hdr = next(i for i in range(start, len(rows)) if rows[i] and 'FY2022' in [str(x) for x in rows[i][1:4]])
    h = [str(x or '') for x in rows[hdr]]; col = {}
    for j, x in enumerate(h):
        x2 = x.replace(' ','').replace('\n','')
        if x.startswith('FY20') and x[:6] not in col: col[x[:6]] = j
        if 'CAGR' in x: col['cagr'] = j
        if x2.startswith(('9M2025','H12025')): col['9M2025'] = j
        if x2.startswith(('9M2026','H12026')): col['9M2026'] = j
        if 'YTD' in x or 'change' in x.lower(): col.setdefault('ytd', j)
    out = {}; last = None
    for r in rows[hdr+1:]:
        a = norm(r[0] if r else '')
        if not a: break
        if a.startswith('growth (matched') and last: out[last]['g'] = {p: r[c] for p, c in col.items() if p in P4+P9}; continue
        if 'companies in the' in a or 'funds in the' in a: out['count'] = {p: r[c] for p, c in col.items()}; last=None; continue
        out.setdefault(a, {p: (r[c] if c < len(r) else None) for p, c in col.items()}); last = a
    return out
sectors = {}
for k in SEC:
    d = json.load(open(os.path.join(TABS, k+'.json'))); sectors[k] = {}
    for sh, rows in d.items():
        if not sh.endswith(('_Sector','_Group')) or sh == 'FinServ_Sector': continue
        b = block(rows); t = {}
        for key, labs in LAB.items():
            for a in b:
                if a in labs or (key in ('roe','lev','fcf') and any(a.startswith(x[:24]) for x in labs) and 'after' not in a.lower()):
                    t.setdefault(key, b[a])
        t['count'] = b.get('count'); t['all'] = b; sectors[k][sh] = t
o['sectors'] = sectors
# ---------------------------------------------------------------- companies per sector
def revm(k, t):
    ms = {m for p in F[t] for m in F[t][p]}
    if k == 'banks': return 'TOI'
    if k == 'finserv': return 'TOI' if 'TOI' in ms and v(t,'FY2025','TOI') is not None else 'REV'
    return 'REV'
comp = {}
for k in SEC:
    L = []
    for t in [t for t in S if S[t]==k]:
        rm = revm(k, t); r = {'t': t, 'n': N[t], 'rev': {}, 'ni': {}}
        for p in P4+P9:
            r['rev'][p] = v(t,p,rm); r['ni'][p] = v(t,p)
            if k == 'reits' and p in P9: r['rev'][p] = F[t].get('H1 '+p[2:],{}).get('REV'); r['ni'][p] = F[t].get('H1 '+p[2:],{}).get('NI_ATTR')   # REITs: half-years
        L.append(r)
    L.sort(key=lambda r: -(r['rev']['FY2025'] or r['rev'].get('FY2024') or 0)); comp[k] = L
o['companies'] = comp
# ---------------------------------------------------------------- market series: CMA Table 11
Q = '''2021Q4 11282 449820 10.009 1.683 210 6920 20.56 4.07
2022Q1 13090 542810 11.963 2.479 215 8481.5 24.52 4.87
2022Q2 11523 494970 11.445 2.250 215 8249 17.73 4.31
2022Q3 11405 363100 10.833 2.2505 217 6052 14.59 3.93
2022Q4 10478 307160 9.878 2.094 223 4799 12.46 3.45
2023Q1 10590 269710 9.985 2.114 224 4214 12.59 3.47
2023Q2 11458.98 325012 10.908 2.602 228 5909 14.54 3.61
2023Q3 11055.96 379469 11.411 2.572 230 5929 17.09 3.73
2023Q4 11967.39 358926 11.259 2.776 231 5438 17.63 3.65
2024Q1 12401.56 575888 10.939 3.491 234 8998 17.08 3.54
2024Q2 11679.50 447478 10.056 3.273 238 8136 16.60 3.22
2024Q3 12226.10 445756 10.103 3.380 239 6858 16.63 3.25
2024Q4 12036.50 393210 10.200 3.389 247 5958 17.44 3.26
2025Q1 12025.05 362587 9.919 3.297 253 5944 16.88 3.17
2025Q2 11163.96 325505 9.126 3.130 256 5517 15.45 2.87
2025Q3 11502.97 326023 9.318 3.225 261 5016 15.99 2.92
2025Q4 10490.69 285118 8.818 2.964 266 4320 15.08 2.72
2026Q1 11249.54 291072 9.859 3.287 269 5018 16.87 3.04
2026Q2 10799.92 325500 9.436 3.134 270 5425 16.00 2.84
2026Q3 10440.64 277679 9.125 3.053 272 4272 14.47 2.70'''
o['q'] = [dict(zip(('q','tasi','value','mcap','ffcap','listed','adtv','pe','pb'), [r.split()[0]]+[float(x) for x in r.split()[1:]])) for r in Q.split('\n')]
qd = {r['q']: r for r in o['q']}
ends = ['2021Q4','2022Q4','2023Q4','2024Q4','2025Q4','2026Q3']
dec = []
import math
for a, b in list(zip(ends, ends[1:])) + [(ends[0], ends[-1])]:
    A, B = qd[a], qd[b]; ea, eb = A['tasi']/A['pe'], B['tasi']/B['pe']
    dec.append({'a': a, 'b': b, 'idx': B['tasi']/A['tasi']-1, 'pe': B['pe']/A['pe']-1, 'eps': eb/ea-1, 'e_a': ea, 'e_b': eb})
o['decomp'] = dec
o['value_year'] = {y: sum(r['value'] for r in o['q'] if r['q'].startswith(y)) for y in ('2022','2023','2024','2025','2026')}; o['value_year']['2021'] = 697260+642000+446820+449820
o['value_9m25'] = sum(qd[x]['value'] for x in ('2025Q1','2025Q2','2025Q3'))
MON = {'2022': [12272,12590,13090,13734,12922,11523,12199,12283,11405,11668,10897,10478], '2023': [10793,10103,10590,11308,11014,11459,11692,11491,11056,10690,11177,11967],
       '2024': [11797,12631,12402,12395,11503,11680,12110,12145,12226,12022,11641,12037], '2025': [12415,12112,12025,11672,10990,11164,10920,10697,11503,11656,10591,10491],
       '2026': [11382.08,10709.04,11249.54,11187.66,11077.91,10799.92,10589.72,11127.08,10440.64,9921.50,10121.91,9781.99]}
M = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split()
o['monthly'] = [['Dec 21', 11282]] + [[f'{M[i]} {y[2:]}', x] for y, xs in MON.items() for i, x in enumerate(xs)]
# ---------------------------------------------------------------- sector indices (Argaam year-end levels 2021-2026; last column: Al Rajhi Capital change from end-2025 to 30 Sep 2026)
IDX = '''energy 5515 5427 6218 5300 4545 5058.61 6.7
materials 7344 6290 6352 5568 4943 4350.01 -4.4
capitalgoods 7545 5226 9929 15171 14930 11079.13 -7.0
commercial 4444 3436 5559 4900 4035 2670.43 -17.1
transportation 5234 4541 6339 7068 4936 3377.35 -22.9
durables 6349 4225 5024 5413 3536 2734.14 -12.5
services 4640 3690 4940 4847 3522 2991.15 -6.9
media 23254 21496 24526 31920 16205 5583.34 -54.2
retail 9847 7174 8526 7523 7437 6656.13 -4.2
staples 9122 8541 9678 8368 5704 4576.4 -12.5
food 4836 4640 5608 6013 4347 3847.49 -3.2
health 7315 9110 12026 11754 9868 7277.81 -12.7
pharma 5191 2873 4857 4957 4373 3674.85 1.3
banks 12221 11542 12201 12263 12255 11477.72 2.4
finserv 6829 6361 6650 7733 5404 4228.68 -14.5
insurance 5990 5317 8472 10622 7447 8264.7 11.1
software 28654 35888 68579 81623 58137 50831.49 -12.6
telecom 7278 6389 7720 7867 8763 8160.59 -1.5
utilities 5933 7174 9938 13777 7283 6821.01 -7.0
reits 4612 3975 3668 3173 2922 2350.21 -7.2
realestate 3171 2500 3049 3675 2877 2606.41 1.9
TASI 11282 10478 11967 12037 10491 9781.99 -0.5'''
o['idx'] = {}
for r in IDX.split('\n'):
    k, *x = r.split(); x = [float(a) for a in x]; L = x[:6]
    o['idx'][k] = {'lev': L, 'chg': {y: L[i+1]/L[i]-1 for i, y in enumerate(('2022','2023','2024','2025','2026'))}, 'ytd9': x[6]/100, 'q4': L[5]/(L[4]*(1+x[6]/100))-1, 'cum': L[5]/L[0]-1, 'since22': L[4]/L[1]-1, 'since22_ye': L[5]/L[1]-1}
o['idx']['TASI'].update(ytd9=10440.64/10490.69-1, q4=9781.99/10440.64-1); o['idx']['TASI']['chg']['2026'] = 9781.99/10490.69-1   # exact closes
o['idx']['household'] = {'lev': [None,None,None,5041,4568,4585.64], 'chg': {'2022': None,'2023': None,'2024': None,'2025': 4568/5041-1,'2026': 4585.64/4568-1}, 'ytd9': None, 'q4': None, 'cum': None, 'since22': None, 'since22_ye': None}
# ---------------------------------------------------------------- the 2026 close (Argaam, 31 December 2026), until the CMA publishes its fourth-quarter bulletin
o['ye'] = {'date': '2026-12-31', 'tasi': 9781.99, 'day': 0.0017, 'adtv': 4490, 'adtv_y': {'2024': 7450, '2025': 5180, '2026': 4490}, 'adtv_q4': 3370, 'sessions': 249, 'value': 4490*249, 'mcap': 9191.23, 'pe_exA': 17.02, 'pb_exA': 1.72, 'dy_exA': 0.0357,
           'under3': {'2025': 14, '2026': 42, 'q4': 28}, 'high': [11589.05, '15 April'], 'low': [9439, '25 October'], 'pe_arc': {'sep': 15.7, 'dec': 14.1, 'sep_x': 17.7, 'dec_x': 17.0}, 'repo': 4.75, 'saibor': {'sep': 5.54, 'dec': 5.87}, 'brent': {'sep': 104, 'oct': 118, 'nov': 96, 'dec30': 87, 'dec': 90.33}}
# ---------------------------------------------------------------- investors: CMA Table 27 (workbook to Q2 2026; Q3 2026 from the bulletin, page 34)
import re
ws = openpyxl.load_workbook(CMA, data_only=True).worksheets[17]; T = {}
for r in range(8, 188):
    a = str(ws.cell(r,1).value or ''); m = re.search(r'(First|Second|Third|Fourth|\d\w\w) quarter\s*(20\d\d)', a, re.I)
    if not m or 'Million' not in a: continue
    x = [ws.cell(r,c).value for c in range(2,19)]
    T[(m[2], {'first':1,'second':2,'third':3,'fourth':4}[m[1].lower()], 'S' if 'Sell' in a else 'B')] = [y if isinstance(y,(int,float)) else 0 for y in x]
T[('2026',3,'S')] = [44098,70943,9531,3591,10657,14556,1199,3020,1110,3487,335,113,4787,109550,0,702,277679]
T[('2026',3,'B')] = [43826,72079,9017,2976,16066,15354,979,2893,1107,3851,394,144,4841,103534,0,618,277679]
G = {'Saudi individuals': [0,1,2,3], 'Saudi institutions': [4,5,6,7], 'GCC investors': [8,9,10], 'Foreign investors': [11,12,13,14,15]}
inv = {}
for y in ('2021','2022','2023','2024','2025','2026'):
    qs = [q for q in (1,2,3,4) if (y,q,'B') in T]; b = [sum(T[(y,q,'B')][i] for q in qs) for i in range(17)]; s = [sum(T[(y,q,'S')][i] for q in qs) for i in range(17)]
    inv[y] = {'q': qs, 'total': b[16], 'share': {g: sum(b[i]+s[i] for i in ix)/(b[16]+s[16]) for g, ix in G.items()}, 'net': {g: sum(b[i]-s[i] for i in ix) for g, ix in G.items()}}
o['inv'] = inv
# new listings including the parallel market (CMA Table 1 workbook to Q1 2026; Q2 and Q3 2026 from the bulletin)
o['listings'] = {'2021': 20, '2022': 48, '2023': 42, '2024': 43, '2025': 40, '9M 2026': 4}
o['main_ipos'] = {'2024': 14, '2025': 13, '9M 2026': 2}
o['offer_value'] = {'2024': 1885.24+52306.39+1920.34+5525.34, '2025': 4138.7+7114.62+2360.56+2122.76, '9M 2026': 267.2+271+0}
# reconciliation with CMA Table 13, main market net income by year (sum of the quarter rows published in the workbook)
ws5 = openpyxl.load_workbook(CMA, data_only=True).worksheets[3]; cma = {}
for r in ws5.iter_rows(values_only=True):
    c = [x for x in r if x is not None]
    if not c: continue
    m = re.search(r'year (20\d\d)', re.sub(r'\s+', ' ', str(c[0]))); nums = [x for x in c[1:] if isinstance(x, (int, float))]
    if m and len(nums) >= 2 and nums[1] > 1e5: cma.setdefault(m[1], nums[1])
o['cma13'] = cma
# matched change by sector FY2022 to FY2025 against the sector index over the same three years
mx = {}
for k in SEC:
    ts = [t for t in S if S[t]==k and v(t,'FY2022') is not None and v(t,'FY2025') is not None]
    d25 = sum(v(t,'FY2025')-v(t,'FY2022') for t in ts)
    if k == 'reits': a9 = [t for t in S if S[t]==k and F[t].get('H1 2025',{}).get('NI_ATTR') is not None and F[t].get('H1 2026',{}).get('NI_ATTR') is not None]; d9 = sum(F[t]['H1 2026']['NI_ATTR']-F[t]['H1 2025']['NI_ATTR'] for t in a9)
    else: a9 = [t for t in S if S[t]==k and v(t,'9M2025') is not None and v(t,'9M2026') is not None]; d9 = sum(v(t,'9M2026')-v(t,'9M2025') for t in a9)
    mx[k] = {'np': d25, 'n': len(ts), 'a': sum(v(t,'FY2022') for t in ts), 'b': sum(v(t,'FY2025') for t in ts), 'idx': o['idx'][k]['since22'], 'np9': d9, 'n9': len(a9), 'idx9': o['idx'][k]['ytd9'], 'idx26': o['idx'][k]['chg']['2026']}
o['matrix'] = mx
# valuation ratios, market value bridge, new against established companies
import importlib.util
here = os.path.dirname(os.path.abspath(__file__)); sp = importlib.util.spec_from_file_location('valuation', os.path.join(here, 'valuation.py')); val = importlib.util.module_from_spec(sp); sp.loader.exec_module(val)
o['val'] = val.build(F, N, S, EX, json.load(open(os.path.join(here, 'valuation_inputs.json'))), o['q'])
# company by company: share prices, results and valuations
sp = importlib.util.spec_from_file_location('company', os.path.join(here, 'company.py')); co = importlib.util.module_from_spec(sp); sp.loader.exec_module(co)
o['co'] = co.agg(co.build(F, N, S, EX, json.load(open(os.path.join(here, 'valuation_inputs.json'))), val, json.load(open(os.path.join(here, 'company_inputs.json')))['one']), val.corr)
# fourth quarter of 2026 on its own: prices and market values at 30 September against 31 December
import statistics as st
inp = json.load(open(os.path.join(here, 'valuation_inputs.json'))); P, SH, SP, SS, EN = inp['price'], inp['shares'], inp['sep']['price'], inp['sep']['shares'], inp['entry']
m0 = {t: SP[t]*SS[t]/1e3 for t in P}; m1 = {t: P[t][5]*SH[t][5]/1e3 for t in P}; r = {t: P[t][5]/SP[t]-1 for t in P}; y1 = {t: P[t][5]/P[t][4]-1 for t in P if P[t][4] and not (t in EN and EN[t]['y'] == '2026')}
m25 = {t: P[t][4]*SH[t][4]/1e3 for t in y1}; C = [t for t in P if S[t] != 'reits']; grp = lambda f, d: sum(d[t] for t in d if f(t))
o['q4'] = {'px': r, 'pe_exAS': None, 'total': [sum(m0.values()), sum(m1.values())], 'aramco': [m0['2222'], m1['2222']], 'banks': [grp(lambda t: S[t] == 'banks', m0), grp(lambda t: S[t] == 'banks', m1)], 'rest': [grp(lambda t: t != '2222', m0), grp(lambda t: t != '2222', m1)],
           'year': {'total': [inp['cma_cap'][4], inp['cma_cap'][5]], 'aramco': [m25['2222'], m1['2222']]}, 'up': sum(r[t] > 0 for t in C), 'down': sum(r[t] < 0 for t in C), 'n': len(C), 'med': st.median(r[t] for t in C), 'px_aramco': r['2222'],
           'best': [{'t': t, 'n': N[t], 's': S[t], 'r': r[t], 'mv': m1[t]} for t in sorted(C, key=lambda t: -r[t])[:5]], 'worst': [{'t': t, 'n': N[t], 's': S[t], 'r': r[t], 'mv': m1[t]} for t in sorted(C, key=lambda t: r[t])[:5]],
           'moves': [{'t': t, 'n': N[t], 's': S[t], 'd': m1[t]-m0[t], 'r': r[t]} for t in sorted(P, key=lambda t: -abs(m1[t]-m0[t]))[:10]],
           'y_up': sum(y1[t] > 0 for t in y1 if S[t] != 'reits'), 'y_n': sum(S[t] != 'reits' for t in y1), 'y_med': st.median(y1[t] for t in y1 if S[t] != 'reits'), 'y_down20': sum(y1[t] <= -.2 for t in y1 if S[t] != 'reits'), 'y_down40': sum(y1[t] <= -.4 for t in y1 if S[t] != 'reits')}
hh = o['idx']['household']; hh['q4'] = r['4165']; hh['ytd9'] = (1+hh['chg']['2026'])/(1+hh['q4'])-1   # a sector of one company: its index follows the Almajed Oud share price (same change in 2025 and 2026)
assert all(abs(hh['chg'][y] - (P['4165'][i]/P['4165'][i-1]-1)) < 2e-4 for y, i in (('2025', 4), ('2026', 5)))
i2 = json.loads(json.dumps(inp))   # the ratio without Aramco and SABIC on September prices, same twelve-month profit
for t in P: i2['price'][t][5], i2['shares'][t][5] = SP[t], SS[t]
i2['cma_cap'][5] = inp['sep']['cma_cap']; o['q4']['pe_exAS'] = val.build(F, N, S, EX, i2, o['q'])['mk']['exAS']['pe'][5]
json.dump(o, open(OUT,'w'), ensure_ascii=False, indent=0)
