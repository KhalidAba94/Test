"""Company-by-company data for the Saudi market deck: share price against results, averages, and valuations.
Usage: called by make_data.py after valuation.py: agg(build(...)). Window: end-2022 (the first date with a price and a full year of profit) to 31 December 2026 for prices.
Results: FY2022 against the last 12 months to 30 September 2026. Companies with a March, July, August or September year-end use their own latest 12 months.
Profit and equity are for ordinary shareholders, as in valuation.py. REITs are kept in the company list and left out of the averages.
"""
import math, statistics as st
LAB = ['2021', '2022', '2023', '2024', '2025', '2026']
FIN = ('banks', 'insurance', 'finserv', 'reits')

def rank(a):
    s = sorted(range(len(a)), key=lambda i: a[i]); r = [0] * len(a); i = 0
    while i < len(s):
        j = i
        while j + 1 < len(s) and a[s[j+1]] == a[s[i]]: j += 1
        for k in range(i, j+1): r[s[k]] = (i+j)/2
        i = j+1
    return r

def build(F, N, S, EX, inp, V, one):
    ALT = V.ALT; P, SH, ENT, DV = inp['price'], inp['shares'], inp['entry'], inp['div25']; T = [t for t in P if t in S]
    def mc(t, i):
        p = P[t][i]; return None if p is None or (t in ENT and LAB[i] < ENT[t]['y']) else p * SH[t][i] / 1e3
    def g(t, p, m): return None if (t, p) in EX and not (t == '1304') else F[t].get(p, {}).get(m)
    def ni_p(t, p):
        v = g(t, p, 'NI_ATTR')
        if v is None: return None
        if S[t] == 'banks': v -= g(t, p, 'T1_COST') or 0
        return v - V.SEC_P[p] if t == '5110' else v
    def rv(t, p): a = g(t, p, 'REV'); return a if a is not None else g(t, p, 'TOI')
    def last12(t, f):
        a = ALT.get(t) or (('FY2025', 'H1 2025', 'H1 2026') if S[t] == 'reits' else ('FY2025', '9M2025', '9M2026')); x = [f(t, p) for p in a]
        return None if None in x else x[0] if len(x) == 1 else x[0] - x[1] + x[2]
    def eq(t, i):
        ps = ['FY' + LAB[i]] if i < 5 else ['H1 2026'] if S[t] == 'reits' else ['9M2026', '6M2026', '12M2026']
        for p in ps:
            v = F[t].get(p, {}).get('EQ_ORD' if S[t] == 'banks' else 'EQ_ATTR')
            if v is not None: return v - V.SEC_E[p] if t == '5110' else v
        return None
    def ni(t, i): return None if i == 0 else ni_p(t, 'FY' + LAB[i]) if i < 5 else last12(t, ni_p)
    def rev(t, i): return None if i == 0 else rv(t, 'FY' + LAB[i]) if i < 5 else last12(t, rv)
    def oo(t, i): x = one.get(t, {}); a = ['FY2022'] if i == 1 else list(ALT.get(t) or (('FY2025', 'H1 2025', 'H1 2026') if S[t] == 'reits' else ('FY2025', '9M2025', '9M2026'))); y = [x.get(p, 0) for p in a]; return y[0] if len(y) == 1 else y[0] - y[1] + y[2]
    pan = []
    for t in T:
        M, E, Q, R = [mc(t, i) for i in range(6)], [ni(t, i) for i in range(6)], [eq(t, i) for i in range(6)], [rev(t, i) for i in range(6)]
        ch = lambda a, b: P[t][b]/P[t][a]-1 if M[a] and M[b] else None
        pe = [M[i]*1e3/E[i] if M[i] and E[i] is not None and E[i] > 0 else None for i in range(6)]; pb = [M[i]*1e3/Q[i] if M[i] and Q[i] is not None and Q[i] > 0 else None for i in range(6)]
        pan.append({'t': t, 'n': N[t], 's': S[t], 'mv': M, 'ni': E, 'eq': Q, 'rev': R, 'pe': pe, 'pb': pb, 'p21': ch(0, 5), 'p22': ch(1, 5), 'yr': [ch(i, i+1) for i in range(5)],
                    'roe': [E[i]/Q[i] if E[i] is not None and Q[i] is not None and Q[i] > 0 else None for i in range(6)], 'nm': [E[i]/R[i] if E[i] is not None and R[i] and R[i] > 0 else None for i in range(6)],
                    'dy': DV[t]/M[4]/1e3 if t in DV and M[4] else None, 'alt': t in ALT or t == '1304', 'new': ENT[t]['y'] if t in ENT else None, 'sh': [SH[t][i] for i in range(6)], 'one': [oo(t, 1), oo(t, 5)]})
    return pan

BANDS = [-1, -.5, -.25, 0, .25, .5, 1, 1e9]
OUT = ['doubled', 'to profit', 'up 25-100', 'up 0-25', 'down 0-50', 'down 50+', 'to loss', 'loss both']

def outcome(a, b):
    """What happened to profit between two periods."""
    if a <= 0: return 'to profit' if b > 0 else 'loss both'
    if b <= 0: return 'to loss'
    g = b/a - 1
    return 'doubled' if g >= 1 else 'up 25-100' if g >= .25 else 'up 0-25' if g >= 0 else 'down 0-50' if g >= -.5 else 'down 50+'

def agg(pan, corr):
    """Averages, link between results and share prices, and the spread of valuations. REITs are left out; TOT holds the counts."""
    X = [r for r in pan if r['s'] != 'reits']; A = [r for r in X if r['p22'] is not None]; med, mean = st.median, st.mean; o = {'rows': pan}
    c = [r['p22'] for r in A]; w = lambda L: sum(r['p22']*r['mv'][1] for r in L)/sum(r['mv'][1] for r in L)
    o['dist'] = {'nall': len(X), 'n': len(A), 'med': med(c), 'mean': mean(c), 'up': sum(v > 0 for v in c), 'dbl': sum(v > 1 for v in c), 'half': sum(v < -.5 for v in c), 'vw': w(A), 'vwx': w([r for r in A if r['t'] != '2222']),
                 'bands': [sum(1 for v in c if lo <= v < hi) for lo, hi in zip(BANDS, BANDS[1:])], 'top18': None}
    top = sorted(c)[::-1][:o['dist']['dbl']]; o['dist']['mean_wo'] = mean(sorted(c)[:len(c)-len(top)]); q = st.quantiles(c, n=4); o['dist']['q1'], o['dist']['q3'] = q[0], q[2]; del o['dist']['top18']
    o['yr'] = []
    for i in range(5):
        a = [r['yr'][i] for r in X if r['yr'][i] is not None]; o['yr'].append({'n': len(a), 'med': med(a), 'mean': mean(a), 'up': sum(v > 0 for v in a), 'best': max(a), 'worst': min(a)})
    # results against share price over the whole window
    Z = [r for r in A if r['ni'][1] is not None and r['ni'][5] is not None]; o['link'] = {'n': len(Z), 'missing': [r['n'] for r in A if r not in Z], 'b': {}}
    for k in OUT:
        a = [r['p22'] for r in Z if outcome(r['ni'][1], r['ni'][5]) == k]; o['link']['b'][k] = {'n': len(a), 'med': med(a), 'up': sum(v > 0 for v in a)}
    for k, L in (('pu', [r for r in Z if r['ni'][5] > r['ni'][1]]), ('pd', [r for r in Z if r['ni'][5] <= r['ni'][1]])): o['link'][k] = {'n': len(L), 'med': med(r['p22'] for r in L), 'up': sum(r['p22'] > 0 for r in L)}
    sp = lambda L: corr(rank([a for a, _ in L]), rank([b for _, b in L]))
    o['link']['c_profit'] = sp([((r['ni'][5]-r['ni'][1])/(r['mv'][1]*1e3), r['p22']) for r in Z]); a = [(r['rev'][5]/r['rev'][1]-1, r['p22']) for r in Z if r['rev'][1] and r['rev'][1] > 0 and r['rev'][5]]; o['link']['c_rev'], o['link']['n_rev'] = sp(a), len(a)
    a = [(r['pe'][1], r['p22']) for r in Z if r['pe'][1]]; o['link']['c_pe'], o['link']['n_pe'] = sp(a), len(a)
    # timing: companies ranked by the change in profit over the start value, in five equal groups
    o['time'] = []
    for i in range(1, 5):
        a = sorted([((r['ni'][i+1]-r['ni'][i])/(r['mv'][i]*1e3), r['yr'][i], r['yr'][i+1] if i < 4 else None) for r in X if r['mv'][i] and r['ni'][i] is not None and r['ni'][i+1] is not None and r['yr'][i] is not None], key=lambda x: x[0]); n = len(a)
        k = [a[round(j*n/5):round((j+1)*n/5)] for j in range(5)]; nx = [(x[0], x[2]) for x in a if x[2] is not None]
        o['time'].append({'to': LAB[i+1], 'n': n, 'same': [med(x[1] for x in g) for g in k], 'c': sp([(x[0], x[1]) for x in a]), 'next': [med(x[2] for x in g if x[2] is not None) for g in k] if nx else None, 'cn': sp(nx) if nx else None, 'nn': len(nx)})
    # starting valuation and the change that followed: loss-makers, then profitable companies in three equal groups by P/E
    o['start'] = []
    for i in range(1, 5):
        L = [r for r in X if r['yr'][i] is not None and r['ni'][i] is not None]; b = sorted([r for r in L if r['pe'][i]], key=lambda r: r['pe'][i]); n = len(b); g = [b[round(j*n/3):round((j+1)*n/3)] for j in range(3)]
        o['start'].append({'from': LAB[i], 'n': len(L), 'loss': med(r['yr'][i] for r in L if not r['pe'][i]), 'nloss': sum(not r['pe'][i] for r in L), 'g': [med(r['yr'][i] for r in h) for h in g], 'cut': [h[-1]['pe'][i] for h in g[:2]], 'c': sp([(r['pe'][i], r['yr'][i]) for r in b])})
    # the typical company: companies with results, revenue and a share price at every date
    G = [r for r in X if all(r['ni'][i] is not None and r['rev'][i] for i in range(1, 6)) and all(r['mv'][i] for i in range(1, 6))]; nf = [r for r in G if r['s'] not in FIN]; o['typ'] = {'n': len(G), 'nnf': len(nf), 'y': []}
    for i in range(1, 6):
        o['typ']['y'].append({'rev': med(r['rev'][i]/r['rev'][i-1]-1 for r in G) if i > 1 else None, 'up': sum(r['ni'][i] > r['ni'][i-1] for r in G) if i > 1 else None, 'loss': sum(r['ni'][i] < 0 for r in G), 'nm': med(r['nm'][i] for r in nf), 'roe': med(r['roe'][i] for r in G if r['roe'][i] is not None),
                              'ni': med(r['ni'][i] for r in G), 'meanx': mean(r['ni'][i] for r in G if r['t'] not in ('2222', '2010')), 'pe': med(r['pe'][i] for r in G if r['pe'][i]), 'pb': med(r['pb'][i] for r in G if r['pb'][i])})
    # spread of P/E and P/B among all companies listed at each date
    o['pe'] = []
    for i in range(1, 6):
        a = [r['pe'][i] for r in X if r['mv'][i] and r['ni'][i] is not None]; e = [0, 10, 15, 20, 30, 50, 1e12]; b = [r['pb'][i] for r in X if r['mv'][i] and r['pb'][i]]
        o['pe'].append({'n': len(a), 'b': [sum(v is None for v in a)] + [sum(1 for v in a if v and lo <= v < hi) for lo, hi in zip(e, e[1:])], 'med': med(v for v in a if v), 'q': st.quantiles([v for v in a if v], n=4), 'npb': len(b), 'low': sum(v < 1 for v in b), 'medpb': med(b)})
    # price-to-book by level of return on equity, at the first and the last date
    o['roe'] = []; e = [-1e9, 0, .05, .10, .15, .20, .30, 1e9]
    for lo, hi in zip(e, e[1:]):
        L = {i: [r for r in X if r['mv'][i] and r['pb'][i] and r['roe'][i] is not None and lo <= r['roe'][i] < hi] for i in (1, 5)}; o['roe'].append({'n': [len(L[1]), len(L[5])], 'pb': [med(r['pb'][i] for r in L[i]) for i in (1, 5)], 'pe': [med([r['pe'][i] for r in L[i]]) if lo >= 0 else None for i in (1, 5)]})
    o['sec'] = {}
    for k in dict.fromkeys(r['s'] for r in pan):
        L = [r for r in pan if r['s'] == k]; B = sorted([r for r in L if r['p22'] is not None], key=lambda r: r['p22']); now = [r for r in L if r['mv'][5]]; pe = [r['pe'][5] for r in now if r['pe'][5]]; pb = [r['pb'][5] for r in now if r['pb'][5]]; roe = [r['roe'][5] for r in now if r['roe'][5] is not None]
        z = [r for r in B if r['ni'][1] is not None and r['ni'][5] is not None]
        o['sec'][k] = {'n': len(L), 'np': len(B), 'best': B[-1]['t'] if B else None, 'worst': B[0]['t'] if B else None, 'med': med(r['p22'] for r in B) if B else None, 'up': sum(r['p22'] > 0 for r in B), 'nz': len(z), 'pu': sum(r['ni'][5] > r['ni'][1] for r in z), 'pe': med(pe) if pe else None, 'npe': len(pe), 'pb': med(pb) if pb else None, 'roe': med(roe) if roe else None}
    return o
