"""Valuation ratios, market value bridge and new-against-established comparison for the Saudi market deck.
Usage: called by make_data.py. Inputs: company facts from the 22 workbooks and valuation_inputs.json
(prices adjusted for splits and bonus issues, share counts on the same basis, listing year and route, offer prices, dividends paid in FY2025).
Market value = price x shares. It ties to the published main-market total (CMA to end-2025, Argaam for 31 December 2026) within 0.2% at each of the six dates.
"""
import json, math, statistics as st, collections
LAB = ['2021', '2022', '2023', '2024', '2025', '2026']
FIN = ('banks', 'insurance', 'finserv', 'reits')
# perpetual instruments that rank ahead of ordinary shareholders, SAR m (Saudi Electricity notes): share of profit, and amount inside equity
SEC_P = {'FY2022': 7661.376, 'FY2023': 7661.376, 'FY2024': 8792.041, 'FY2025': 8957.588, '9M2025': 11584.132 - 1.18*4166.594, '9M2026': 12077.492 - 1.27*4166.594}
SEC_E = {'FY2021': 168781.156, 'FY2022': 168781.156, 'FY2023': 168781.156, 'FY2024': 168905.464, 'FY2025': 174626.155, '9M2026': 176911.027}

def corr(a, b):
    ma, mb = st.mean(a), st.mean(b)
    return sum((x-ma)*(y-mb) for x, y in zip(a, b)) / math.sqrt(sum((x-ma)**2 for x in a) * sum((y-mb)**2 for y in b))

# companies with a March, July or August year-end: the periods that make up their latest 12 months. 1304 has a September year-end; its own nine months serve.
ALT = {'7040': ('FY2025', '6M2025', '6M2026'), '1321': ('FY2025', '6M2025', '6M2026'), '4070': ('FY2025', '6M2025', '6M2026'), '4191': ('FY2025', '6M2025', '6M2026'), '4147': ('FY2025', '6M2025', '6M2026'), '4291': ('12M2026',), '4292': ('12M2026',)}

def build(F, N, S, EX, inp, q, short=None):
    P, SH, ENT, DV, CMA = inp['price'], inp['shares'], inp['entry'], inp['div25'], inp['cma_cap']
    T = [t for t in P if t in S]; new = set(ENT); est = [t for t in T if t not in new]
    def mc(t, i):                                   # market value, SAR bn; none before the listing or transfer to the main market
        p = P[t][i]
        if p is None or (t in ENT and LAB[i] < ENT[t]['y']): return None
        return p * SH[t][i] / 1e3
    TX = {e for e in EX if e[0] != '1304'}            # its shifted nine months stay out of growth rates but are right for a 12-month sum
    def g(t, p, m, x=EX): return None if (t, p) in x else F[t].get(p, {}).get(m)
    def ni_p(t, p, x=EX):                                 # profit for ordinary shareholders
        v = g(t, p, 'NI_ATTR', x)
        if v is None: return None
        if S[t] == 'banks': v -= g(t, p, 'T1_COST') or 0
        return v - SEC_P[p] if t == '5110' else v
    def ttm(t, f):                                  # last 12 months to 30 September 2026 (REITs: to 30 June)
        a = ALT.get(t) or (('FY2025', 'H1 2025', 'H1 2026') if S[t] == 'reits' else ('FY2025', '9M2025', '9M2026')); x = [f(t, p, TX) for p in a]
        return None if None in x else x[0] if len(x) == 1 else x[0] - x[1] + x[2]
    def ni(t, i): return None if i == 0 else ni_p(t, 'FY' + LAB[i]) if i < 5 else ttm(t, ni_p)
    def eq(t, i):
        p = 'FY' + LAB[i] if i < 5 else 'H1 2026' if S[t] == 'reits' else ALT.get(t, ('9M2026',))[-1]; v = F[t].get(p, {}).get('EQ_ORD' if S[t] == 'banks' else 'EQ_ATTR')
        return v - SEC_E[p] if v is not None and t == '5110' else v
    def ebitda(t, p, x=EX): u = g(t, p, 'EBITDA_U', x); return u if u is not None else g(t, p, 'EBITDA_C', x)
    def agg(ts, i, fn):
        x = [(mc(t, i), fn(t, i)) for t in ts]; x = [(a, b) for a, b in x if a and b is not None]; m, e = sum(a for a, _ in x) * 1e3, sum(b for _, b in x)
        return (m / e if e > 0 else None), len(x)
    def roe(ts, i):
        z = [(ni(t, i), eq(t, i)) for t in ts if mc(t, i)]; z = [a for a in z if None not in a]; e = sum(a[1] for a in z); return sum(a[0] for a in z) / e if e > 0 else None
    def ev(ts, i):
        M = E = n = 0
        for t in ts:
            if S[t] in FIN or not mc(t, i): continue
            e = ebitda(t, 'FY' + LAB[i]) if i < 5 else ttm(t, ebitda); d = F[t].get('FY' + LAB[i] if i < 5 else ALT.get(t, ('9M2026',))[-1], {}).get('NET_DEBT')
            if e is None or d is None: continue
            M += mc(t, i) * 1e3 + d; E += e; n += 1
        return (M / E if E > 0 else None), n
    def med(ts, i, fn):
        x = [mc(t, i) * 1e3 / fn(t, i) for t in ts if mc(t, i) and fn(t, i) and fn(t, i) > 0]; return (st.median(x) if x else None), len(x)
    def dy(ts):
        m = sum(mc(t, 4) or 0 for t in ts); c = [t for t in ts if mc(t, 4) and t in DV]; mm = sum(mc(t, 4) for t in c)
        return {'y': sum(DV[t] for t in c) / mm / 1e3 if mm else None, 'cov': mm / m if m else 0, 'n': len(c)}
    def pack(ts):
        R = range(1, 6); r = {'pe': [None] + [agg(ts, i, ni)[0] for i in R], 'pen': [0] + [agg(ts, i, ni)[1] for i in R], 'pb': [agg(ts, i, eq)[0] for i in range(6)], 'pbn': [agg(ts, i, eq)[1] for i in range(6)],
             'roe': [None] + [roe(ts, i) for i in R], 'ev': [None] + [ev(ts, i)[0] for i in R], 'evn': [0] + [ev(ts, i)[1] for i in R], 'med': [None] + [med(ts, i, ni)[0] for i in R], 'medn': [0] + [med(ts, i, ni)[1] for i in R],
             'medpb': [med(ts, i, eq)[0] for i in range(6)], 'mv': [sum(mc(t, i) or 0 for t in ts) for i in range(6)], 'n': [sum(1 for t in ts if mc(t, i)) for i in range(6)], 'dy': dy(ts)}
        return r
    o = {'lab': LAB}; secs = list(dict.fromkeys(S.values()))
    o['mk'] = {'all': pack(T), 'exA': pack([t for t in T if t != '2222']), 'exAS': pack([t for t in T if t not in ('2222', '2010')]), 'exFin': pack([t for t in T if S[t] not in FIN and t != '2222'])}
    o['sec'] = {k: pack([t for t in T if S[t] == k]) for k in secs}
    o['tie'] = [{'sum': sum(mc(t, i) or 0 for t in T), 'cma': CMA[i], 'n': sum(1 for t in T if mc(t, i))} for i in range(6)]
    # ------------------------------------------------------------ index against its own ratios, quarter by quarter
    def rx(L):
        d = [(b['q'], b['tasi']/a['tasi']-1, b['pe']/a['pe']-1, b['pb']/a['pb']-1, (b['tasi']/b['pe'])/(a['tasi']/a['pe'])-1) for a, b in zip(L, L[1:])]
        T_, E_, B_, G_ = ([x[j] for x in d] for j in (1, 2, 3, 4)); up = [x for x in d if x[2] > 0]; dn = [x for x in d if x[2] < 0]
        s12 = [(L[i]['pe'], L[i+4]['tasi']/L[i]['tasi']-1, L[i]['q']) for i in range(len(L)-4)]; so = sorted(s12); k = len(so) // 3
        return {'n': len(d), 'rows': d if len(d) < 25 else [], 'c_pe': corr(T_, E_), 'c_pb': corr(T_, B_), 'c_e': corr(T_, G_), 'c_next': corr(E_[:-1], T_[1:]), 'same_pe': sum(a*b > 0 for a, b in zip(T_, E_)), 'same_pb': sum(a*b > 0 for a, b in zip(T_, B_)), 'same_e': sum(a*b > 0 for a, b in zip(T_, G_)),
                'up': [len(up), st.mean(x[1] for x in up), sum(x[1] > 0 for x in up)], 'dn': [len(dn), st.mean(x[1] for x in dn), sum(x[1] < 0 for x in dn)], 'c_start': corr([x[0] for x in s12], [x[1] for x in s12]), 'n_start': len(s12),
                'thirds': [{'lo': a[0][0], 'hi': a[-1][0], 'avg': st.mean(z[1] for z in a), 'up': sum(z[1] > 0 for z in a), 'n': len(a)} for a in (so[:k], so[k:len(so)-k], so[len(so)-k:])]}
    o['react'] = {'short': rx(q), 'long': rx(inp['long_q'])}
    # sectors: market value of the same companies, end-2022 to 31 December 2026, split into profit and P/E
    rr = {}
    for k in secs:
        L = [t for t in T if S[t] == k and mc(t, 1) and mc(t, 5) and ni(t, 1) is not None and ni(t, 5) is not None]
        if not L: continue
        m0, m1, e0, e1 = sum(mc(t, 1) for t in L), sum(mc(t, 5) for t in L), sum(ni(t, 1) for t in L), sum(ni(t, 5) for t in L)
        rr[k] = {'n': len(L), 'mv': m1/m0-1, 'm0': m0, 'm1': m1, 'e0': e0, 'e1': e1, 'ni': e1/e0-1 if e0 > 0 and e1 > 0 else None, 'pe0': m0*1e3/e0 if e0 > 0 else None, 'pe1': m1*1e3/e1 if e1 > 0 else None}
        rr[k]['pe'] = rr[k]['pe1']/rr[k]['pe0']-1 if rr[k]['pe0'] and rr[k]['pe1'] else None
    ok = [k for k in rr if rr[k]['ni'] is not None]; lg = lambda x: math.log(1+x)
    o['rerate'] = {'sec': rr, 'n': len(ok), 'c_ni': corr([lg(rr[k]['mv']) for k in ok], [lg(rr[k]['ni']) for k in ok]), 'c_pe': corr([lg(rr[k]['mv']) for k in ok], [lg(rr[k]['pe']) for k in ok]), 'c_nipe': corr([lg(rr[k]['ni']) for k in ok], [lg(rr[k]['pe']) for k in ok])}
    # companies grouped by starting P/E, price change to the next date
    fv = []
    for i in range(1, 5):
        L = sorted((mc(t, i)*1e3/ni(t, i), P[t][i+1]/P[t][i]-1) for t in T if mc(t, i) and mc(t, i+1) and ni(t, i) and ni(t, i) > 0); n = len(L); k5 = [L[round(j*n/5):round((j+1)*n/5)] for j in range(5)]
        los = [P[t][i+1]/P[t][i]-1 for t in T if mc(t, i) and mc(t, i+1) and ni(t, i) is not None and ni(t, i) <= 0]
        fv.append({'from': LAB[i], 'to': LAB[i+1], 'n': n, 'med': [st.median(x[1] for x in a) for a in k5], 'hi': [a[-1][0] for a in k5], 'loss': st.median(los), 'nloss': len(los), 'all': st.median([x[1] for x in L] + los)})
    o['fifths'] = fv
    # ------------------------------------------------------------ market value: Aramco, other companies listed before 2022, listed since
    AR = '2222'; nv = [sum(mc(t, i) or 0 for t in new) for i in range(6)]; ar = [mc(AR, i) for i in range(6)]
    o['cap'] = {'cma': CMA, 'aramco': ar, 'new': nv, 'est': [c-a-b for c, a, b in zip(CMA, ar, nv)], 'cohort': {y: [sum(mc(t, i) or 0 for t in new if ENT[t]['y'] == y) for i in range(6)] for y in LAB[1:]}, 'ncoh': dict(collections.Counter(ENT[t]['y'] for t in new)),
                'route': dict(collections.Counter(ENT[t]['route'] for t in new)), 'listed': [r['listed'] for r in q if r['q'] in ('2021Q4', '2022Q4', '2023Q4', '2024Q4', '2025Q4', '2026Q3')], 'nnew': len(new), 'nest': len(est)}
    br = []
    for a, b in ((0, 1), (1, 2), (2, 3), (3, 4), (4, 5), (0, 5)):
        ent = [t for t in new if LAB[a] < ENT[t]['y'] <= LAB[b]]; e = sum(mc(t, b) for t in ent); old = [t for t in T if t != AR and mc(t, a) and mc(t, b)]
        bs = sum(mc(t, a) for t in old); pr = sum((P[t][b]/P[t][a]-1)*mc(t, a) for t in old); da = ar[b]-ar[a]; tot = CMA[b]-CMA[a]
        r = [P[t][b]/P[t][a]-1 for t in old]
        br.append({'a': LAB[a], 'b': LAB[b], 'open': CMA[a], 'close': CMA[b], 'total': tot, 'new': e, 'nnew': len(ent), 'aramco': da, 'other': tot-e-da, 'price': pr, 'issues': tot-e-da-pr, 'base': bs, 'lfl': pr/bs, 'n': len(old), 'med': st.median(r), 'up': sum(x > 0 for x in r),
                   'exA_total': (CMA[b]-ar[b])/(CMA[a]-ar[a])-1, 'exA_new': e/(CMA[a]-ar[a]), 'lfl_all': (tot-e)/CMA[a], 'ar_pc': ar[b]/ar[a]-1})
    o['bridge'] = br
    d = sorted(((mc(t, 5)-mc(t, 0), t) for t in est if t != AR and mc(t, 0) and mc(t, 5)))
    f = lambda x, t: {'t': t, 'n': N[t], 's': S[t], 'd': x, 'a': mc(t, 0), 'b': mc(t, 5)}
    o['movers'] = {'down': [f(*x) for x in d[:8]], 'up': [f(*x) for x in d[::-1][:8]], 'n': len(d), 'rose': sum(x > 0 for x, _ in d), 'gain': sum(x for x, _ in d if x > 0), 'loss': sum(x for x, _ in d if x < 0)}
    o['secmv'] = {k: {'est0': sum(mc(t, 0) or 0 for t in est if S[t] == k and t != AR), 'est1': sum(mc(t, 5) or 0 for t in est if S[t] == k and t != AR), 'new': sum(mc(t, 5) or 0 for t in new if S[t] == k), 'nnew': sum(1 for t in new if S[t] == k and mc(t, 5))} for k in secs}
    # ------------------------------------------------------------ companies listed since 2022
    L = []
    for t, e in ENT.items():
        r = {'t': t, 'n': N[t], 's': S[t], 'y': e['y'], 'route': e['route'], 'mv': mc(t, 5), 'px': P[t][5], 'mv0': mc(t, LAB.index(e['y']))}
        if 'offer' in e: r.update(offer=e['offer'], adj=e['offer']*e['factor'], chg=P[t][5]/(e['offer']*e['factor'])-1)
        L.append(r)
    o['newco'] = sorted(L, key=lambda r: (r['y'], -(r['mv'] or 0)))
    ip = [r for r in L if 'chg' in r]
    grp = lambda x: {'n': len(x), 'med': st.median(r['chg'] for r in x), 'avg': st.mean(r['chg'] for r in x), 'up': sum(r['chg'] > 0 for r in x)}
    o['ipo'] = {'all': grp(ip), 'y': {y: grp([r for r in ip if r['y'] == y]) for y in LAB[1:]}, 'rank': [{k: r[k] for k in ('t', 'n', 's', 'y', 'chg')} for r in sorted(ip, key=lambda r: -r['chg'])]}
    # same-date comparison: companies already listed at the start of each period
    X = [t for t in T if S[t] != 'reits' and t != AR]; W = []; ch = {'new': 1, 'est': 1, 'newx': 1, 'estx': 1}
    def grpx(ts, a, b, drop=()):
        ts = [t for t in ts if mc(t, a) and mc(t, b)]; r = [P[t][b]/P[t][a]-1 for t in ts]; k = [t for t in ts if t not in drop]
        vw = lambda u: sum((P[t][b]/P[t][a]-1)*mc(t, a) for t in u)/sum(mc(t, a) for t in u)
        return {'n': len(ts), 'med': st.median(r), 'up': sum(x > 0 for x in r), 'vw': vw(ts), 'vwx': vw(k)}
    secr = lambda k, a, b: (lambda u: sum((P[t][b]/P[t][a]-1)*mc(t, a) for t in u)/sum(mc(t, a) for t in u) if u else None)([t for t in X if t not in new and S[t] == k and mc(t, a) and mc(t, b)])
    for a, b in ((1, 2), (2, 3), (3, 4), (4, 5)):
        n_, e_ = grpx([t for t in X if t in new], a, b, ('7203',)), grpx([t for t in X if t not in new], a, b, ('1211', '2010'))
        dif = [P[t][b]/P[t][a]-1-secr(S[t], a, b) for t in X if t in new and mc(t, a) and mc(t, b) and secr(S[t], a, b) is not None]
        W.append({'a': LAB[a], 'b': LAB[b], 'new': n_, 'est': e_, 'vs_sec': st.median(dif), 'beat': sum(x > 0 for x in dif), 'nsec': len(dif)})
        for k_, v in (('new', n_['vw']), ('est', e_['vw']), ('newx', n_['vwx']), ('estx', e_['vwx'])): ch[k_] *= 1+v
    o['nve'] = {'win': W, 'chain': {k: v-1 for k, v in ch.items()}}
    # business results of both groups, matched companies; without REITs, Aramco and SABIC
    rv = lambda t, p: (lambda a: a if a is not None else g(t, p, 'TOI'))(g(t, p, 'REV'))
    G = {'new': [t for t in new if S[t] != 'reits'], 'est': [t for t in est if S[t] != 'reits' and t not in ('2222', '2010')]}
    G['newNF'] = [t for t in G['new'] if S[t] not in FIN]; G['estNF'] = [t for t in G['est'] if S[t] not in FIN]; fr = {}
    for k, ts in G.items():
        fr[k] = {'pack': pack(ts), 'per': {}}
        for p, r in (('FY2022', 'FY2025'), ('FY2022', 'FY2023'), ('FY2023', 'FY2024'), ('FY2024', 'FY2025'), ('9M2025', '9M2026')):
            m = [t for t in ts if ni_p(t, p) is not None and ni_p(t, r) is not None and rv(t, p) and rv(t, r)]; r0, r1, n0, n1 = (sum(fn(t, z) for t in m) for fn, z in ((rv, p), (rv, r), (ni_p, p), (ni_p, r)))
            fr[k]['per'][p+'>'+r] = {'n': len(m), 'r0': r0, 'r1': r1, 'n0': n0, 'n1': n1, 'rev': r1/r0-1, 'ni': n1/n0-1, 'm0': n0/r0, 'm1': n1/r1, 'up': sum(ni_p(t, r) > ni_p(t, p) for t in m), 'loss': sum(ni_p(t, r) < 0 for t in m)}
    o['fin'] = fr
    return o
