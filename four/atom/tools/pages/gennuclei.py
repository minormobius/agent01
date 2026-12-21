# ------------------------------------------------------------------ nuclei (exec'd by genpages.py)
# numbers from js/nucleidata.js (tools/nuclei.mjs, from js/nuclear.js and js/dirac.js)
NU=json.loads(subprocess.run(['node','--input-type=module','-e','import { NUCLEI } from "'+ATOM+'js/nucleidata.js"; console.log(JSON.stringify(NUCLEI));'],capture_output=True,text=True,check=True).stdout)
NU_NF=NU['forces']; NU_FN={'MT':'Malfliet–Tjon','MN':'Minnesota'}
NU_S4={'MT':[1.2292,1.2986,1.4993],'MN':[1.4002,1.5152,1.8909]}
def NU_WIN(f,d): return NU_NF[f]['window'][str(d)]
def NU_HE(f,d,s,b='none',A=4):
    return next((h for h in NU_NF[f]['he'] if h['d']==d and abs(h['s']-s)<1e-9 and str(h['b'])==str(b) and h['A']==A),None)
def NU_PN(f,d,s,b='none'): h=NU_HE(f,d,s,b); return -h['E']/4 if h else None
def NU_DR(f,s): return [x for x in NU_NF[f]['drops'] if abs(x['s']-s)<1e-9]
def NU_AV(f,s): r=NU_DR(f,s); return (min(x['av'] for x in r), max(x['av'] for x in r)) if r else (None,None)
def NU_CL(f): return NU_NF[f].get('cluster')
def NU_CLR(f,s,fac): c=NU_CL(f); return next((r for r in c['rows'] if abs(r['s']-s)<1e-9 and r['f']==fac),None) if c else None
NU_HE_OURS=28.296/4  # our helium-4's binding per nucleon, measured
def NU_f1(x): return '—' if x is None else f'{x:.1f}'
def NU_f0(x): return '—' if x is None else f'{x:.0f}'
def NU_winrow(f):
    w3,w4=NU_WIN(f,3),NU_WIN(f,4)
    return f'<tr><td>{NU_FN[f]}</td><td>{w3["deuteron"]:.2f}–{w3["diproton"]:.2f}</td><td>{w4["deuteron"]:.2f}–{w4["diproton"]:.2f}</td><td>{w4["ours"]:.2f}</td></tr>'
def NU_herow(f):
    cells=''.join(f'<td>{NU_f1(NU_PN(f,4,s))}</td>' for s in NU_S4[f])
    return f'<tr><td>{NU_FN[f]}</td><td>{NU_f1(NU_PN(f,3,1))}</td>{cells}</tr>'
def NU_herow3(f):
    def rng(s): v=[NU_PN(f,4,s,b) for b in ('0.7','1.0','1.4')]; v=[x for x in v if x is not None]; return f'{min(v):.0f}–{max(v):.0f}' if v else '—'
    v3=[NU_PN(f,3,1,b) for b in ('0.7','1.0','1.4')]; v3=[x for x in v3 if x is not None]
    return f'<tr><td>{NU_FN[f]}, with the three-nucleon force</td><td>{(f"{min(v3):.1f}–{max(v3):.1f}") if v3 else "—"}</td>'+''.join(f'<td>{rng(s)}</td>' for s in NU_S4[f])+'</tr>'
def NU_matrow(f):
    fit=NU_NF[f]['fit']
    return f'<tr><td>{NU_FN[f]}</td><td>{fit["rho0"]:.3f}</td>'+''.join(f'<td>{NU_f0(NU_AV(f,s)[0])}–{NU_f0(NU_AV(f,s)[1])}</td>' for s in NU_S4[f])+'</tr>'
def NU_clrow(f,kind):
    c=NU_CL(f)
    if not c: return ''
    def cell(s):
        out=[]
        for fac in (0.8,1,1.25):
            r=NU_CLR(f,s,fac); v=r and (r['pair'] if kind=='pair' else r['nucleon'])
            out.append('unbound' if (v is None or v>=-0.01) else f'{-v:.1f}')
        return f'<td>{out[1]} <span class="dim">({out[0]} to {out[2]})</span></td>'
    lam=c['lamPair'] if kind=='pair' else c['lamN']
    return f'<tr><td>{NU_FN[f]} (λ = {lam:.2f})</td>'+''.join(cell(s) for s in NU_S4[f])+'</tr>'
# headline numbers
NU_HE4_OURS_STRENGTH=[NU_PN(f,4,NU_S4[f][1]) for f in NU_NF if NU_PN(f,4,NU_S4[f][1])]
NU_PAIR_OURS=[(-NU_CLR(f,NU_S4[f][1],1)['pair']) for f in NU_NF if NU_CLR(f,NU_S4[f][1],1)]
NU_PAIR_ALL=[r['pair'] for f in NU_NF if NU_CL(f) for r in NU_CL(f)['rows']]
NU_NUC_ALL=[r['nucleon'] for f in NU_NF if NU_CL(f) for r in NU_CL(f)['rows']]
NU_AV_ALL=[x['av'] for f in NU_NF for x in NU_NF[f]['drops']]
NU_PEAKS=[x['peak'] for f in NU_NF for x in NU_NF[f]['drops'] if x.get('peak') and x['well']['trusted']]
NU_DZ=NU['dirac']
# the well's bottom: ours, and the 4D cases worth showing; which are inside the model's domain
def NU_W(f,s,b): return next((x['well'] for x in NU_NF[f]['drops'] if abs(x['s']-s)<1e-9 and x['b']==b),None)
def NU_wr(lab,w,dd=4): return f"<tr><td>{lab}</td><td>{w['rho0']:.3f}</td><td>{w['spacing']:.2f}</td><td>−{-w['E']:.0f}</td><td>{w['T']:.0f}</td><td>−{-w['V']:.0f}</td><td>{w['K']:,.0f}</td><td>{w['cs']:.2f} c</td><td>{w['bind']:.2f}</td></tr>"
NU_wellrows=''.join(NU_wr(f"ours, {NU_FN[f]}",NU_NF[f]['oursWell']) for f in NU_NF)+''.join(NU_wr(f"4D {NU_FN[f]}, {'bottom' if s==NU_S4[f][0] else 'as ours'}, {b} fm"+('' if NU_W(f,s,b)['trusted'] else ' <span class="dim">(past the model)</span>'),NU_W(f,s,b)) for f in NU_NF for s in NU_S4[f][:2] for b in (1.4,1.0))
NU_TRUSTED=[x['well'] for f in NU_NF for x in NU_NF[f]['drops'] if x['well']['trusted']]
NU_NTRUST=len(NU_TRUSTED); NU_TRUST_LO=min(-w['E'] for w in NU_TRUSTED); NU_TRUST_HI=max(-w['E'] for w in NU_TRUSTED)
NU_SPACING_LO=min(w['spacing'] for w in NU_TRUSTED); NU_SPACING_HI=max(w['spacing'] for w in NU_TRUSTED)
# the shallowest trusted well against helium-4 at the same force, strength and range
NU_TR=[(f,x) for f in NU_NF for x in NU_NF[f]['drops'] if x['well']['trusted']]
NU_STIFF=sum(w['K']/-w['E'] for w in NU_TRUSTED)/len(NU_TRUSTED); NU_STIFF3=sum(NU_NF[f]['oursWell']['K']/-NU_NF[f]['oursWell']['E'] for f in NU_NF)/len(NU_NF)
NU_RATIO=min((-x['well']['E'])/NU_PN(f,4,x['s'],str(x['b'])) for f,x in NU_TR if NU_PN(f,4,x['s'],str(x['b'])))

# the helium-4 ladder: N helium-4s by Monte Carlo on the supersymmetric pair potential
NU_LADM={2:(7.062,-0.092,'beryllium-8'),3:(7.680,7.367,'carbon-12'),4:(7.976,7.162,'oxygen-16'),5:(8.032,4.730,'neon-20'),6:(8.261,9.316,'magnesium-24')}  # measured: binding per nucleon, helium-4 capture energy
def NU_LAD(f,d,s): return {x['N']:x['E'] for x in NU_NF[f].get('ladder') or [] if x['d']==d and abs(x['s']-s)<1e-9}
def NU_Q(f,d,s): L=NU_LAD(f,d,s); return {N:(L[N-1] if N>2 else 0)-L[N] for N in L if N==2 or N-1 in L}
def NU_BA(f,d,s): L=NU_LAD(f,d,s); B=-NU_HE(f,d,s)['E']; return {N:(N*B-L[N])/(4*N) for N in L}
def NU_q(x,bold=False): return '—' if x is None else (f'<b>{x:.0f}</b>' if bold else (f'{x:.1f}' if abs(x)<10 else f'{x:.0f}'))
def NU_ladours():
  out=f"<tr><td>measured</td>{''.join(f'<td>{NU_LADM[N][1]:.1f}</td>' for N in range(2,7))}</tr>"
  for f in NU_NF: q=NU_Q(f,3,1); out+=f"<tr><td>{NU_FN[f]}</td>{''.join(f'<td>{NU_q(q.get(N))}</td>' for N in range(2,7))}</tr>"
  return out
NU_LBL=['bottom','as ours','top']
def NU_lad4(f):
  out=''
  for i,s in enumerate(NU_S4[f]):
    q=NU_Q(f,4,s); B=-NU_HE(f,4,s)['E']; ba=NU_BA(f,4,s); top=max(ba) if ba else None
    tw=[x['well'] for x in NU_DR(f,s) if x['well']['trusted']]; bulk=f"{min(-w['E'] for w in tw):.0f}" + (f"–{max(-w['E'] for w in tw):.0f}" if len(tw)>1 else '') if tw else '—'
    out+=f"<tr><td>{NU_FN[f]}, {NU_LBL[i]}</td><td>{B:.0f}</td>{''.join(f'<td>{NU_q(q.get(N),q.get(N,0)>B)}</td>' for N in range(2,9))}<td>{'—' if top is None else f'{ba[top]:.0f} (mass {4*top})'}</td><td>{bulk}</td></tr>"
  return out
NU_Q4=[q for f in NU_NF for s in NU_S4[f] for q in NU_Q(f,4,s).values()]
NU_Q4_ASOURS=[NU_Q(f,4,NU_S4[f][1]) for f in NU_NF]
# the first rung (counting from beryllium-8) at which a capture releases more than a helium-4's own binding
def NU_DISSOLVE(f,s): B=-NU_HE(f,4,s)['E']; q=NU_Q(f,4,s); return next((N for N in sorted(q) if q[N]>B),None)
NU_DIS=[NU_DISSOLVE(f,s) for f in NU_NF for s in NU_S4[f]]
NU_RG=NU.get('rungs') or []
def NU_ORD(n): return {1:'first',2:'second',3:'third',4:'fourth',5:'fifth',6:'sixth',7:'seventh',8:'eighth'}.get(n,f'{n}th')
def NU_rungrow(r): return f"<tr><td>{r['Z']} → {r['Z']+2}</td><td>{r['ours']/1e9:.2f}</td><td>{r['d4']/1e9:.2f}</td><td>{r['d4']/r['ours']:.2f}</td></tr>"
NU_RG_SHOW=[r for r in NU_RG if r['Z'] in (2,4,6,8,10,14,18,22,26)]
NU_RG_RATIO=[r['d4']/r['ours'] for r in NU_RG if r['Z']<=26]

# the first capture: two helium-4s → beryllium-8 + an E2 photon (nuclei.mjs capture)
def NU_CAP(f): return NU_NF[f].get('capture')
def NU_capstates(r):
  pr=r['pts'][0]['parts']; g=min((p['Ef'] for p in pr if p['to']==0),default=None); t=min((p['Ef'] for p in pr if p['to']==2),default=None); return g,t
def NU_caprow(f):
  c=NU_CAP(f); out=''
  if not c: return out
  for i,r in enumerate(c['rows']):
    g,t=NU_capstates(r); out+=f"<tr><td>{NU_FN[f]}, {NU_LBL[i]}</td><td>−{-g:.0f}</td><td>−{-t:.1f}</td><td>{NU_sig2(r['ratio'][1])}–{NU_sig2(r['ratio'][0])}</td><td>{NU_rng(min(r['T'])/1e9,max(r['T'])/1e9)}</td></tr>"
  return out
def NU_rng(a,b): x,y=f'{a:.3f}',f'{b:.3f}'; return x if x==y else f'{x}–{y}'
def NU_sig2(x): from math import log10,floor; e=floor(log10(x))-1; return f'{round(x,-e):,.0f}' if x>=10 else f'{x:.1f}'
NU_CAPROWS=[r for f in NU_NF if NU_CAP(f) for r in NU_CAP(f)['rows']]
NU_CAP_T=[t for r in NU_CAPROWS for t in r['T']]; NU_CAP_R=[x for r in NU_CAPROWS for x in r['ratio']]
NU_CAP_BAR=NU_CAP('MT')['barrierT'] if NU_CAP('MT') else None
NU_2PLUS=[-NU_capstates(r)[1] for r in NU_CAPROWS]; NU_2GAP=[NU_capstates(r)[1]-NU_capstates(r)[0] for r in NU_CAPROWS]
NU_PP=[0.015*x for x in PPR] if 'PPR' in globals() else []

# the same clusters microscopically (js/brink.js; nuclei.mjs brink): Brink's antisymmetrized helium-4s, Minnesota + the
# three-nucleon force of range b, u set on our ⁸Be
NU_BKL=NU.get('brink') or []
def NU_m(x,f='.1f'): return (f'{x:{f}}').replace('-','−')
def NU_mp(x): return NU_m(x,'+.1f')
def NU_m0(x): return NU_m(x,'.0f')
def NU_BK(d,s,b,N):
  x=next((e for e in NU_BKL if e['d']==d and abs(e['s']-s)<1e-9 and abs(e['b']-b)<1e-9 and e['N']==N),None)
  if not x: return None
  return x['E0'] if N==2 else (x['E'].get('480') if x['E'].get('480') is not None else x['E'].get('240'))
def NU_BK2(d,s,b): x=next((e for e in NU_BKL if e['d']==d and abs(e['s']-s)<1e-9 and abs(e['b']-b)<1e-9 and e['N']==2),None); return x['E2'] if x else None
def NU_BKQ(d,s,b): E={N:NU_BK(d,s,b,N) for N in range(2,6)}; return {N:(E[N-1] if N>2 else 0)-E[N] for N in E if E[N] is not None and (N==2 or E.get(N-1) is not None)}
NU_BMEAS={2:0.092,3:-7.275,4:-14.437,5:-19.167}
def NU_bkours():
  out=f"<tr><td>measured</td>{''.join(f'<td>{NU_mp(NU_BMEAS[N])}</td>' for N in range(2,6))}</tr>"
  L=NU_LAD('MN',3,1); out+=f"<tr><td>cluster ladder (Minnesota)</td>{''.join(f'<td>{NU_mp(L[N])}</td>' if N in L else '<td>—</td>' for N in range(2,6))}</tr>"
  for b in (0.7,1.0,1.4): out+=f"<tr><td>Brink, three-nucleon range {b} fm</td>{''.join('<td>—</td>' if NU_BK(3,1,b,N) is None else f'<td>{NU_mp(NU_BK(3,1,b,N))}</td>' for N in range(2,6))}</tr>"
  return out
def NU_bk4(i,s):
  out=''
  for b in (0.7,1.0,1.4):
    q=NU_BKQ(4,s,b); t=NU_BK2(4,s,b)
    out+=f"<tr><td>{NU_LBL[i]}, {b} fm</td>{''.join(f'<td>{q[N]:.0f}</td>' if N in q else '<td>—</td>' for N in range(2,6))}<td>{'—' if t is None else NU_m(t)}</td></tr>"
  ql=NU_Q('MN',4,s); out+=f"<tr><td>{NU_LBL[i]}, cluster ladder</td>{''.join(f'<td>{ql[N]:.0f}</td>' if N in ql else '<td>—</td>' for N in range(2,6))}<td>—</td></tr>"
  return out
NU_BKQ4=[q for s in NU_S4['MN'] for b in (0.7,1.0,1.4) for q in NU_BKQ(4,s,b).values()]
NU_BK2P=[NU_BK2(4,s,b) for s in NU_S4['MN'] for b in (0.7,1.0,1.4) if NU_BK2(4,s,b) is not None]
NU_BK12=[NU_BK(3,1,b,3) for b in (0.7,1.0,1.4) if NU_BK(3,1,b,3) is not None]; NU_BK16=[NU_BK(3,1,b,4) for b in (0.7,1.0,1.4) if NU_BK(3,1,b,4) is not None]
NU_BKU=sorted({round(e['u'],3) for e in NU_BKL})
NU_BKCONV=max((abs(e['E']['480']-e['E']['240'])/abs(e['E']['480']) for e in NU_BKL if e['N']>2 and e['E'].get('480')),default=0)
NU_BKNE=[NU_BK(3,1,b,4)-NU_BK(3,1,b,5) for b in (0.7,1.0,1.4) if NU_BK(3,1,b,5) is not None and NU_BK(3,1,b,4) is not None]

# the first minutes (js/bbn.js; the bake's grid over η and the clock t₁)
NU_BB=NU.get('bbn') or {}
def NU_BBG(f,s,eta,t1): return next((g for g in NU_BB.get('grid',[]) if g['force']==f and abs(g['s']-s)<1e-9 and abs(g['eta']-eta)/eta<1e-6 and abs(g['t1']-t1)<1e-9),None)
NU_BBCOLS=[(6.1e-10,0.01),(6.1e-10,1.32),(1e-8,0.01),(1e-8,1.32)]
def NU_bbrow(f,i,s):
  g0=NU_BBG(f,s,6.1e-10,1.32)
  if not g0: return ''
  if not (g0['TD']>0) or g0['Y']<1e-3: return f"<tr><td>{NU_FN[f]}, {NU_LBL[i]}</td><td>{g0['B']:.1f}</td><td colspan=4>no deuterium survives: hydrogen only</td></tr>"
  cells=''.join((lambda g: f"<td>{g['Yleft']:.2f} / {g['X5']:.2f}</td>")(NU_BBG(f,s,e,t)) for e,t in NU_BBCOLS)
  return f"<tr><td>{NU_FN[f]}, {NU_LBL[i]}</td><td>{g0['B']:.1f}</td>{cells}</tr>"
NU_BBX8=max((g['X8'] for g in NU_BB.get('grid',[])),default=0); NU_BBX8M=max((g['X8'] for g in NU_BB.get('grid',[]) if abs(g['B']-2.2246)<0.05 and g['eta']<=1.01e-8),default=0)
NU_BBTD=[g['TD'] for g in NU_BB.get('grid',[]) if g['TD']>0 and abs(g['B']-2.2246)<0.05]; NU_BBTT=[g['TD'] for g in NU_BB.get('grid',[]) if g['B']>5]
NU_BBO=NU_BB.get('ours',{})

# mass 5 microscopically (nuclei.mjs mass5)
NU_M5L=NU.get('mass5') or []
def NU_M5(d,s,b,key): x=next((e for e in NU_M5L if e['d']==d and abs(e['s']-s)<1e-9 and abs(e['b']-b)<1e-9),None); return x['states'].get(key) if x else None
def NU_m5cell(v): return '—' if v is None else (f'bound, {NU_m(v)}' if v<0 else 'unbound')
def NU_m5row(lab,d,s):
  vals=[(NU_M5(d,s,b,'1n'),NU_M5(d,s,b,'1p')) for b in (0.7,1.0,1.4)]; vn=[v for v,_ in vals if v is not None]; vp=[v for _,v in vals if v is not None]
  def rng(v): return '—' if not v else ('unbound' if min(v)>=0 else f'bound by {-max(v):.1f}–{-min(v):.1f}')
  allpos=[NU_M5(d,s,b,k) for b in (0.7,1.0,1.4) for k in ('0n','0p','2n','2p')]
  return f"<tr><td>{lab}</td><td>{rng(vn)}</td><td>{rng(vp)}</td><td>{'unbound' if all(x is not None and x>=0 for x in allpos) else 'bound'}</td></tr>"
NU_M5TOP=[NU_M5(4,NU_S4['MN'][2],b,k) for b in (0.7,1.0,1.4) for k in ('1n','1p') if NU_M5(4,NU_S4['MN'][2],b,k) is not None]

# how far stars build (js/burning.js; nuclei.mjs burning): the smallest core, × the Chandrasekhar mass for helium-like
# matter (two nucleons per electron), that lights each stage. Hydrogen's is the whole star's, at 1.17 nucleons per
# electron, converted: M_Ch goes as μe^(−(d+1)/(d−1))
NU_BU=NU.get('burning') or {}
def NU_hconv(d): return (2/1.17)**((d+1)/(d-1))
def NU_burnrows():
  st=NU_BU.get('stages',[]); out=''
  if not st: return out
  nm={'H':'hydrogen (a whole star)','He':'helium: two helium-4s → beryllium-8 (computed)'}
  for x in st:
    lab=nm.get(x['stage']) or (f"helium-4 onto element {x['Zfrom']} → {x['Zfrom']+2}"+(' (computed)' if x.get('computed') else ''))
    f=NU_hconv(4) if x['stage']=='H' else 1
    ms=[min(1,v*f) for v in x['m']]; T=x['T']
    mm=('≈ M_Ch' if min(ms)>0.995 else (f"{ms[0]:.2f}" if abs(ms[0]-ms[1])<0.005 else f"{min(ms):.2f}–{max(ms):.2f}"))
    tt=f"{T[0]/1e9:.3f}" if abs(T[0]-T[1])/T[0]<1e-3 else f"{min(T)/1e9:.3f}–{max(T)/1e9:.3f}"
    out+=f"<tr><td>{lab}</td><td>{tt}</td><td>{mm}</td></tr>"
  return out
NU_BUO=NU_BU.get('ours',{})
NU_BUST={x['stage']:x for x in NU_BU.get('stages',[])}
def NU_bm(k,i=0,f=1): x=NU_BUST.get(k); return min(1,x['m'][i]*f) if x else 0
NU_BUCH=next((x['Zfrom'] for x in NU_BU.get('stages',[]) if x.get('Zfrom') and min(x['m'])>0.995),None)

# the rungs past beryllium-8 (nuclei.mjs rungcap)
NU_RC=NU.get('rungcap') or {}
NU_RCROWS=[(f,r) for f in ('MT','MN') if NU_RC.get(f) for r in NU_RC[f]['rows']]
NU_RCCHK=[c['gs'] for f in ('MT','MN') if NU_RC.get(f) for c in NU_RC[f]['check']]
def NU_rcrow(k):
  rs=[r for _,r in NU_RCROWS if r['k']==k]
  if not rs: return ''
  Q=[r['Q'] for r in rs]; T=[t for r in rs for t in r['T']]; Tb=rs[0]['Tbarrier']
  return f"<tr><td>element {2*k} → {2*k+2}</td><td>{min(Q):.0f}–{max(Q):.0f}</td><td>{Tb/1e9:.3f}</td><td>{min(T)/1e9:.3f}–{max(T)/1e9:.3f}</td></tr>"

# odd against even (nuclei.mjs plusone): a nucleon's separation energy from a core of k helium-4s
NU_P1=NU.get('plusone') or []
def NU_P1S(d,s,k,Z,nd=None,compact=False):
  r=[x for x in NU_P1 if x['d']==d and abs(x['s']-s)<1e-9 and x['k']==k and x['Z']==Z and bool(x.get('compact'))==compact and (nd is None or x['ndir']==nd)]
  return max(r,key=lambda x:x['ndir'])['S'] if r else None
NU_P1MEAS={(2,0):1.573,(2,1):-0.185,(3,0):4.946,(3,1):1.944,(4,0):4.143,(4,1):0.600}
NU_P1NAME={(2,0):'beryllium-9',(2,1):'boron-9',(3,0):'carbon-13',(3,1):'nitrogen-13',(4,0):'oxygen-17',(4,1):'fluorine-17'}
def NU_p1ours():
  out=''
  for k in (2,3,4):
    for Z in (0,1):
      v=NU_P1S(3,1,k,Z); vc=NU_P1S(3,1,k,Z,compact=True); out+=f"<tr><td>{NU_P1NAME[(k,Z)]} ({'proton' if Z else 'neutron'})</td><td>{NU_m(v,'+.1f') if v is not None else '—'}</td><td>{NU_m(vc,'+.1f') if vc is not None else '—'}</td><td>{NU_m(NU_P1MEAS[(k,Z)],'+.2f')}</td></tr>"
  return out
def NU_p1pair(v,w): return '—' if v is None and w is None else ' to '.join(NU_m(x,'+.0f') for x in sorted({round(y) for y in (v,w) if y is not None}))
def NU_p1row(i,sv):
  cells=''
  for k in (2,3,4,5):
    vn=NU_p1pair(NU_P1S(4,sv,k,0) if k<5 else None,NU_P1S(4,sv,k,0,compact=True)); vp=NU_p1pair(NU_P1S(4,sv,k,1) if k<5 else None,NU_P1S(4,sv,k,1,compact=True)); cells+=f"<td>{vn} / {vp}</td>"
  return f"<tr><td>{NU_LBL[i]}</td>{cells}</tr>"
NU_P19=[v for sv in NU_S4['MN'] for v in (NU_P1S(4,sv,4,1),NU_P1S(4,sv,4,1,compact=True)) if v is not None]
NU_P1PX=[v for sv in NU_S4['MN'] for v in (NU_P1S(4,sv,5,0,compact=True),NU_P1S(4,sv,5,1,compact=True)) if v is not None]
NU_P1F17C=NU_P1S(3,1,4,1,compact=True); NU_P1O17C=NU_P1S(3,1,4,0,compact=True)
NU_HB=NU.get('hburn') or {}
NU_P1BIAS=(NU_P1S(3,1,4,1) or 0)-NU_P1MEAS[(4,1)]
def NU_hbT(T): return [r for r in NU_HB.get('rows',[]) if abs(r['T']-T)<1]
def NU_hbrange(v,fmt): v=[x for x in v if x is not None]; return '—' if not v else (format(min(v),fmt) if format(min(v),fmt)==format(max(v),fmt) else f"{format(min(v),fmt)}–{format(max(v),fmt)}")
def NU_hbrow(T):
  rs=NU_hbT(T)
  if not rs: return ''
  zs=sorted({int(z) for r in rs for z,v in r['mass'].items() if v>0.1}); he=[100*r['he'] for r in rs]
  e9=[100*r['mass'].get('9',0) for r in rs]; e10=[100*r['mass'].get('10',0) for r in rs]
  pc=lambda v: NU_hbrange(v,'.0f')+'%'
  return f"<tr><td>{T/1e6:.0f}</td><td>{pc(he)}</td><td>{', '.join(str(z) for z in zs) if zs else '—'}</td><td>{pc(e9)}</td><td>{pc(e10)}</td></tr>"
def NU_sci(x):
  import math
  if 0.01<=x<1e6: return NU_sig2(x)
  e=math.floor(math.log10(x)); return f"{x/10**e:.1f} × 10<sup>{e}</sup>"
def NU_aarow(x): return f"<tr><td>{x['T']/1e6:.0f}</td><td>{NU_sci(x['lo'])} to {NU_sci(x['hi'])}</td></tr>"
def NU_hbsun():
  # per configuration, the temperature at which the zone burns half its hydrogen at the Sun's pace (log-interpolated)
  import math
  out=[]; cfg={}
  for r in NU_HB.get('rows',[]): cfg.setdefault((r['compact'],r['s'],r['rnp']),[]).append(r)
  for rs in cfg.values():
    rs=sorted(rs,key=lambda r:r['T'])
    for a,b in zip(rs,rs[1:]):
      if (a['life']-NU_HB['sun'])*(b['life']-NU_HB['sun'])<=0:
        f=(NU_HB['sun']-a['life'])/(b['life']-a['life']); out.append(math.exp(math.log(a['T'])*(1-f)+math.log(b['T'])*f)); break
  return (min(out),max(out)) if out else (0,0)
NU_HBSUN=NU_hbsun()
NU_HBCHK={c['name']:c['N'] for c in NU_HB.get('check',[])}
NU_HBF=[r['Fp'] for r in NU_HB.get('rows',[])]
def NU_hbsplit(rnp):
  # the long-lived core per case at this proton size: its temperature, and the zone's make-up at the nearest one computed
  import math
  Ts=[];f9=[];f10=[]; cfg={}
  for r in NU_HB.get('rows',[]):
    if r['rnp']==rnp: cfg.setdefault((r['compact'],r['s']),[]).append(r)
  for rs in cfg.values():
    rs=sorted(rs,key=lambda r:r['T'])
    for a,b in zip(rs,rs[1:]):
      if (a['life']-NU_HB['sun'])*(b['life']-NU_HB['sun'])<=0:
        f=(NU_HB['sun']-a['life'])/(b['life']-a['life']); T=math.exp(math.log(a['T'])*(1-f)+math.log(b['T'])*f); Ts.append(T)
        nr=min(rs,key=lambda r:abs(math.log(r['T']/T))); f9.append(100*nr['mass'].get('9',0)); f10.append(100*nr['mass'].get('10',0)); break
  return (min(Ts)/1e6,max(Ts)/1e6,min(f9),max(f9),min(f10),max(f10)) if Ts else (0,)*6
NU_HB4=NU_hbsplit(4); NU_HB1=NU_hbsplit(1)
NU_GB=(NU.get('giveback') or {}).get('rows',[])
NU_GBNAME={8:'element 8',9:'oitrogen',10:'pxygen',11:'gluorine',12:'oeon',13:'todium',14:'nagnesium',15:'bluminium'}
NU_GBFAM={8:'4 short of a full shell (new)',9:'3 short: our nitrogen\'s place',10:'2 short: oxygen\'s',11:'1 short: fluorine\'s',12:'a noble gas: neon\'s',13:'an alkali metal: sodium\'s',14:'an alkaline earth: magnesium\'s',15:'first of its p block: aluminium\'s'}
def NU_gbr(z,rows=None):
  v=[100*r['mix'].get(str(z),0) for r in (rows if rows is not None else NU_GB)]
  return (min(v),max(v)) if v else (0,0)
def NU_gbrow(z):
  lo,hi=NU_gbr(z)
  if hi<0.5: return ''
  return f"<tr><td>{z}</td><td>{NU_GBNAME.get(z,'')}</td><td>{NU_GBFAM.get(z,'')}</td><td>{lo:.0f}–{hi:.0f}%</td></tr>"
def NU_gbratio(rnp):
  v=[r['mix'].get('9',0)/max(r['mix'].get('10',0),1e-12) for r in NU_GB if r['rnp']==rnp]
  return (min(v),max(v)) if v else (0,0)
NU_GB4=NU_gbratio(4); NU_GB1=NU_gbratio(1)
def NU_gbp(z,rnp): return NU_gbr(z,[r for r in NU_GB if r['rnp']==rnp])
NU_HV=NU.get('heavy') or {}
# nuclear statistical equilibrium (tools/nse.mjs bake → js/nsedata.js): where deep burning ends, by Saha over every nucleus
PP=json.load(open(ATOM+'tools/ppfusion.json'))
PP_R=[min(r['rEff'][2] for r in PP['rows'] if abs(r['B']-2.2246)<0.01), max(r['rEff'][2] for r in PP['rows'] if abs(r['B']-2.2246)<0.01)]
PP_S={r['draw']:r for r in PP['sunPace']['1.5152']['rows']}
PP_SUN=[100*PP_S['loose']['mix'].get('9',0),100*PP_S['close']['mix'].get('9',0),100*PP_S['close']['mix'].get('10',0),100*PP_S['loose']['mix'].get('10',0),PP_S['loose']['T_MK'],PP_S['close']['T_MK']]
PP_CLOSED=max(v['closedShare'] for v in PP['opens'].values())
NSE=json.loads(subprocess.run(['node','--input-type=module','-e','import("'+ATOM+'js/nsedata.js").then((m) => console.log(JSON.stringify(m.NSE))).catch(() => console.log("null"));'],capture_output=True,text=True,check=True).stdout) or {}
def NSE_at(run,kT): return next((w for w in run['rows'] if abs(w['kT']-kT)<1e-9),None)
def NSE_four(x,Ye): return [r for r in (NSE.get('four') or []) if abs(r['x']/x-1)<1e-6 and abs(r['Ye']-Ye)<1e-9]
def NSE_ours(x): return next((r for r in (NSE.get('ours') or []) if abs(r['x']/x-1)<1e-6),None)
def NSE_row(r):
  a=NSE_at(r,1); b=next((v for v in NSE_four(r['x'],0.45) if v['force']==r['force'] and v['s']==r['s']),None); bb=NSE_at(b,1) if b else None
  hot=next((w for w in r['rows'] if w['heavy']<0.95),None)
  return f"<tr><td>{NU_FN[r['force']]}, s = {r['s']}</td><td>element {a['topNucleus'][0]}, mass {a['topNucleus'][1]} (mean element {a['meanZ']:.0f})</td><td>element {bb['topNucleus'][0]}, mass {bb['topNucleus'][1]}</td><td>{hot['kT'] if hot else '>4'} MeV</td></tr>" if a else ''
NSE_Z=[NSE_at(r,1)['topNucleus'][0] for r in NSE_four(1e-6,0.5)] if NSE else []
# the drop's own check (fusion/tools/dropcheck.mjs → papers/p2/data/dropcheck.json): ours built the same way against AME2020,
# the trusted 4D drop against the network's light nuclei, its peak against what's carried, a second route by light fits
# where an exploding core's equilibrium ends (fusion/tools/nse4.mjs → papers/p2/data/nse4.json)
NU_NSE=json.load(open(ATOM+'../papers/p2/data/nse4.json'))
NU_NSE_B=(min(r['band80'][0] for r in NU_NSE['runs']), max(r['band80'][1] for r in NU_NSE['runs']))
NU_NSE_A=(min(r['afterDecay']['band80'][0] for r in NU_NSE['runs']), max(r['afterDecay']['band80'][1] for r in NU_NSE['runs']))
NU_NSE_MEV=sum(r['decayMeVperNucleon'] for r in NU_NSE['runs'])/len(NU_NSE['runs'])
try: DC=json.load(open(ATOM+'../papers/p2/data/dropcheck.json'))
except Exception: DC=None
def DC_text():
  if not DC: return ''
  o=[x for x in DC['ours'] if x['force']!='textbook']; nzA=sorted({x['nz']['A'] for x in o}); pkA=sorted({x['peak']['A'] for x in o})
  lf=[x['peakA'] for x in DC['lightFit']['ours']]; ov4=[x['ratio'] for x in DC['overlap']['four'] if x['A']>=16]; ov3=[x['ratioLadder'] for x in DC['overlap']['ours'] if x['A']>=16]
  mn=next(x for x in DC['four'] if x['force']=='MN' and x['s']==1.5152 and x['b']==1.4); m10=next(x for x in DC['four'] if x['force']=='MN' and x['s']==1.5152 and x['b']==1)
  ts=[t['nz']['A'] for t in mn['surface']]; l4=[x['peakA'] for x in DC['lightFit']['four']]; rng=lambda v,f=lambda x:x: f(min(v)) if min(v)==max(v) else f"{f(min(v))}–{f(max(v))}"
  return (f'<p><span class="tag follows">rough</span> <b>How far to trust the drop</b> (checked against our own masses, AME2020). Built the same way for ours, from our nuclear matter, it finds the iron region but low: its N = Z peak at mass {rng(nzA)} against nickel-56, its most bound nucleus at mass {rng(pkA)} against nickel-62, the stable line within three charges to mass 240. A drop fitted only to our light N = Z nuclei lands lower still, at mass {rng(lf)}. '
    f'In 4D the trusted drop gives only {rng(ov4, lambda x: round(100*x))}% of the binding the book computes directly for nuclei of mass 16 to 32 (the same comparison in ours: {rng(ov3, lambda x: round(100*x))}%). Its peak moves with what is carried from ours, mass {min(ts)}–{max(ts)} as the surface\'s thickness runs ×0.7–1.3 at our strength, and with the three-nucleon range, mass {m10["heavy"]["nz"]["A"]} at b = 1 (not trusted: its matter\'s sound speed passes half of c). '
    f'Fitted instead to the book\'s own light 4D nuclei, the peak is at mass {rng(l4)}, and in ours such a fit lands a quarter low. <b>So 4D\'s burning ends far up the table, somewhere about element 100 to 250</b>, not at an element we can name yet: the sixth row and past the 140 solved, short of the 232 an atom can hold. What holds whatever the drop: equilibrium keeps equal protons and neutrons, so its nuclei sit proton-rich of the stable line and decay toward it, and nuclei far heavier than ours stay stable.</p>')

NSE_Z45=[NSE_at(r,1)['topNucleus'][0] for r in NSE_four(1e-6,0.45)] if NSE else []
NU_HVNAME={13:'todium',14:'nagnesium',15:'bluminium',16:'element 16',17:'tilicon',18:'element 18',19:'qhosphorus',20:'tulfur',21:'dhlorine',22:'brgon',23:'qotassium',24:'dalcium'}
def NU_hvrow(r):
  if r['Z']>13: return ''
  qs=[x['Q'] for x in r['per']]; ends=sorted({x['end']['Z'] for x in r['per']}); lost=[x['end']['p']+x['end']['n']+4*x['end']['a'] for x in r['per']]
  m='at the Chandrasekhar mass' if r['m']>0.995 else f"{r['m']:.2f}"
  nm=NU_GBNAME.get(r['Z'],''); return f"<tr><td>{r['Z']}{'' if nm.startswith('element') else f' ({nm})'}</td><td>{r['T']/1e9:.1f}</td><td>{m}</td><td>{min(qs):.0f}–{max(qs):.0f}</td><td>{min(lost)}–{max(lost)}</td><td>{', '.join(str(z) if NU_HVNAME.get(z,'element').startswith('element') else f'{z} ({NU_HVNAME[z]})' for z in ends)}</td></tr>"
NU_HVP=NU_HV.get('peaks',[])
NU_HV20=next((r for r in NU_HV.get('rows',[]) if r['Z']==20),None)
NU_RW=NU.get('runaway') or {}
def NU_rwcol(m,key):
  v=[c[key] for r in NU_RW.get('d4',[]) for c in r['cores'] if abs(c['m']-m)<1e-9 and c[key] is not None]
  return (min(v),max(v)) if v else (0,0)
def NU_rwrow(m):
  ps=NU_rwcol(m,'psi'); bs=NU_rwcol(m,'bind'); lab='at it' if m<1.001 else f'{m:g}'
  rg=lambda v,f: format(v[0],f) if format(v[0],f)==format(v[1],f) else f"{format(v[0],f)}–{format(v[1],f)}"
  return f"<tr><td>{lab}</td><td>{rg(ps,'.0f')}</td><td>{rg(bs,'.2f')}</td></tr>"
NU_RWO=NU_RW.get('ours',[])
NU_RWQ=[q for r in NU_RW.get('d4',[]) for q in r['Qn']]
def NU_rwratio():
  out=[]
  for r in NU_RW.get('d4',[]):
    for c in r['cores']:
      if c['bind']: out+= [min(r['Qn'])/c['bind'], max(r['Qn'])/c['bind']]
  return (min(out),max(out)) if out else (0,0)
NU_RWR=NU_rwratio()
NU_EX=NU.get('explode') or {}
def NU_exm(m,key):
  v=[x for r in NU_EX.get('rows',[]) if abs(r['m']-m)<1e-9 for x in r[key]]
  return (100*min(v),100*max(v)) if v else (0,0)
def NU_exrow(m):
  i=NU_exm(m,'iron'); k=NU_exm(m,'rock'); u=NU_exm(m,'unburnt'); lab='at it' if m<1.001 else f'{m:g}'
  rg=lambda v: f"{v[0]:.0f}%" if round(v[0])==round(v[1]) else f"{v[0]:.0f}–{v[1]:.0f}%"
  return f"<tr><td>{lab}</td><td>{rg(i)}</td><td>{rg(k)}</td><td>{rg(u)}</td></tr>"
def NU_exours(f):
  v=[o for o in NU_EX.get('ours',[]) if o['f']==f]
  return (100*min(o['nickel'] for o in v),100*max(o['nickel'] for o in v),100*min(o['si'] for o in v),100*max(o['si'] for o in v)) if v else (0,0,0,0)
NU_SM=NU.get('starmix') or []
def NU_smG(g): return [r for r in NU_SM if abs(r['Grel']/g-1)<1e-6]
def NU_smrow(g):
  rs=NU_smG(g)
  if not rs: return ''
  T=rs[0]['sunT']
  if T:
    mk={}
    for r in rs:
      for x in r['sun'] or []:
        tot=sum(v for z,v in x['mix'].items() if z!='he') or 1
        for z,v in x['mix'].items():
          if z!='he': mk.setdefault(int(z),[]).append(100*v/tot)
    core=f"{T/1e6:.0f} million K: " + ", ".join(f"{NU_GBNAME.get(z,str(z))} {min(v):.0f}–{max(v):.0f}%" for z,v in sorted(mk.items()) if max(v)>15)
  else: core="none in the window"
  ch=[c for r in rs for c in r['choices'] if c['tgal']==1e10 and not c.get('none')]
  if ch:
    zs={}
    for c in ch:
      for z,v in c['mix'].items(): zs.setdefault(int(z),[]).append(100*v)
    back=", ".join(f"{NU_GBNAME.get(z,str(z))} {min(v+[0]*(len(ch)-len(v))):.0f}–{max(v):.0f}%" for z,v in sorted(zs.items()) if max(v)>10)
    rat=[c['mix'].get('9',0)/max(c['mix'].get('10',0),1e-9) for c in ch]
    ratio=f"{min(rat):.2f}–{max(rat):.2f}"
  else:
    e=min(r['edd']['life'] for r in rs)
    back=f"nothing: the first stars to finish take {NU_sci(min(c['first'] for r in rs for c in r['choices'] if c.get('none')))} years, and even the heaviest light can hold (about {rs[0]['edd']['m']:.0f} M_Ch) {NU_sci(e)} years"
    ratio="—"
  return f"<tr><td>10<sup>{int(round(__import__('math').log10(g)))}</sup></td><td>{core}</td><td>{back}</td><td>{ratio}</td></tr>"
NU_CO=NU.get('cores') or []
# the aged mass ladders at G 1e-17 (paper 4 section 4, papers/p2/data/yields4.json): which stars explode at g 1.25 and the net yield
try: NU_Y4=json.load(open(ATOM+'../papers/p2/data/yields4.json'))
except Exception: NU_Y4=None
def NU_aged_text():
  if not NU_Y4: return ''
  st=NU_Y4['stars']; ss=sorted(set(x['s'] for x in st))
  def first(s):
    ex=[x['m'] for x in st if x['s']==s and any(c['g']==1.25 and c['fate']=='explodes' for c in x['choices'])]
    return min(ex) if ex else None
  rows=[(s,first(s)) for s in ss if any(x['s']==s for x in st)]
  ex=', '.join(f"{m:g} at s = {s:g}" for s,m in rows if m)
  never=[f"{s:g}" for s,m in rows if not m]
  P=lambda f: [y['p'] for y in NU_Y4['yields'] if f(y['s'])]
  a,b=P(lambda s: s<=1.55),P(lambda s: 1.6<=s<=1.65)
  mid=[y for y in NU_Y4['yields'] if y['alpha']==2.35 and y['g']==1.25 and y['w']==0.03 and y['f']==30 and y['tg']==30]
  ir=[y['mix'].get('iron',0) for y in mid if y['s']>=1.6]
  return (f'<p><span class="tag computed">computed</span> <b>Aged, at G 10<sup>−17</sup>.</b> The table above is the zero-age estimate: a star\'s stirred core at birth, grown by a declared factor. '
    f'The stars aged to the end of their hydrogen (<a href="../papers/p2/draft/ageing">paper 4, section 4</a>) give it from what each core actually processed. With the core grown by 1.25 after its hydrogen, the lightest star that explodes is {ex} M_Ch'
    f'{" (none at s = " + ", ".join(never) + ")" if never else ""}, well below the three Chandrasekhar masses the zero-age estimate gave. '
    f'The net yield, elements past helium returned per unit of mass locked away, is {min(a):.2g}–{max(a):.2g} near our strength (s ≤ 1.55) and {min(b):.2g}–{max(b):.2g} at s = 1.6–1.65 over every declared choice, '
    f'{round(100*min(ir))}–{round(100*max(ir))}% of it this world\'s equilibrium band at the middle choice from s = 1.6 up. Near our strength several of these stars stop where their stirred core switches off, so their processed cores there are lower bounds.</p>')

def NU_corow(g):
  rs=[r for r in NU_CO if abs(r['Grel']/g-1)<1e-6]
  if not rs: return ''
  c=[x for r in rs for x in r['choices'] if x['g']>1 and not x['none']]
  if not c or not any(x['mExp'] for x in c): return f"<tr><td>10<sup>{int(round(__import__('math').log10(g)))}</sup></td><td colspan=\"4\">no star finishes within 10 billion years</td></tr>"
  me=[x['mExp'] for x in c if x['mExp']]; fs=[x['first'] for x in c if x['first']]
  rg=lambda k: f"{100*min(x[k] for x in c):.0f}–{100*max(x[k] for x in c):.0f}%"
  return f"<tr><td>10<sup>{int(round(__import__('math').log10(g)))}</sup></td><td>{min(me):.1f}–{max(me):.1f}</td><td>{NU_sci(min(fs))}</td><td>{rg('iron')}</td><td>{rg('rock')} / {rg('ash')}</td></tr>"
NU_COQ=[q for r in NU_CO for m,q in r.get('qcc',[]) if m>=1]
NU_QA=[r['Q'] for _,r in NU_RCROWS] if 'NU_RCROWS' in globals() else []

# the proton flow (nuclei.mjs protonflow): a proton against a helium-4 onto a ladder nucleus, per nucleus in unburnt gas
NU_PF=NU.get('protonflow') or {}
def NU_pfrow(i,sv):
  cells=''
  for k in (2,3,4):
    r=next((x for x in NU_PF.get('rows',[]) if abs(x['s']-sv)<1e-9 and x['k']==k),None)
    if not r: cells+='<td>—</td>'; continue
    rs=[a['ratio'] for a in r['at'] if a['T'] in (5e7,3e8)]
    cells+=f"<td>10<sup>{__import__('math').log10(max(rs)):.0f}</sup> – 10<sup>{__import__('math').log10(min(rs)):.0f}</sup></td>"
  return f"<tr><td>{NU_LBL[i]}</td>{cells}</tr>"
NU_PFMIN=min((a['ratio'] for x in NU_PF.get('rows',[]) for a in x['at']),default=0)
NU_PFCHK=(NU_PF.get('check') or [None])[0]
NU_B17=[(NU_P1S(4,sv,4,0) or 0)-(NU_P1S(4,sv,4,1) or 0)-1.293 for sv in NU_S4['MN'] if NU_P1S(4,sv,4,0) is not None and NU_P1S(4,sv,4,1) is not None]
NU_B17O=(NU_P1S(3,1,4,0) or 0)-(NU_P1S(3,1,4,1) or 0)-1.293

nuclei=f'''<section id="declared">
  <h3>What was declared, and what it takes</h3>
  <p>The book began by declaring nuclei: heavy point charges, stable up to element 78 (<a href="force.html#contents">chapter 2</a>). That was enough for atoms, which see a nucleus only as its charge. It isn't enough for stars, which make nuclei, or for the question every chapter since has run into: <b>which elements are common?</b> Our world's answer, iron and oxygen and the rest, comes from nuclear physics: which nuclei hold together, and which ones stars can build. Here that physics is worked out for 4D, with every method first checked on our own nuclei.</p>
  <p>The one thing 4D changes is the one the stars chapter met: <b>a head-on meeting carries a barrier</b>, 3/4 · ħ²/2μr², because in four dimensions there's more room to miss. Inside a nucleus, where nucleons sit a femtometre or two apart, it's large. The force between nucleons is taken pinned, as the force between charges is: the same function of distance in both worlds. Two of them are used, of quite different shapes, to show the conclusions don't hang on one: Malfliet and Tjon's (Yukawa terms, a repulsive core that grows without limit) and the Minnesota force (soft Gaussians). Both are fitted to how our nucleons scatter, and both give our deuteron (2.2 MeV).</p>
</section>
<section id="window">
  <h3>The strong force has to be stronger</h3>
  <p><span class="tag computed">computed</span> With our force, <b>4D's deuteron isn't bound</b>: the barrier wins. A star can't start burning hydrogen without one (its first step makes a deuteron), and the universe's first minutes would make nothing at all. Scale the force's attraction by a factor s and ask where things change. Our world sits in a window: the deuteron binds, and the diproton (two protons) doesn't, which would let stars burn explosively fast. 4D has the same window, higher up:</p>
  <table class="sys"><tr><th>force</th><th>our window (s)</th><th>4D's window</th><th>4D's deuteron bound as ours</th></tr>{NU_winrow("MT")}{NU_winrow("MN")}</table>
  <p><b>The 4D strong force must be at least {100*(min(NU_WIN(f,4)["deuteron"] for f in NU_NF)-1):.0f}% stronger than ours</b>, and the two forces put the window in different places ({NU_WIN("MT",4)["deuteron"]:.2f}–{NU_WIN("MT",4)["diproton"]:.2f} and {NU_WIN("MN",4)["deuteron"]:.2f}–{NU_WIN("MN",4)["diproton"]:.2f}; each right end is where the spin-singlet pair binds without its charge, strictly the dineutron, a conservative edge, since two protons repelled by their charge bind only from about 1.96 on Minnesota's force): how much stronger depends on the force's shape, and that it must be doesn't. It's a choice made by a requirement, as G is (<a href="stars.html#gscale">chapter 15</a>): that stars can burn.</p>
</section>
<section id="helium">
  <h3>Helium-4</h3>
  <p><span class="tag computed">computed</span> Four nucleons (two protons, two neutrons, spins paired) fill the lowest shell in any dimension, so helium-4 needs no sign changes in its wavefunction, and diffusion Monte Carlo solves it exactly for a given force. The checks: our helium-4, {NU_f1(-NU_HE("MT",3,1)["E"] if NU_HE("MT",3,1) else None)} MeV under Malfliet–Tjon (the published value for it is 31.36) and {NU_f1(-NU_HE("MN",3,1)["E"] if NU_HE("MN",3,1) else None)} under Minnesota (measured: 28.30). Per nucleon, at the bottom of 4D's window, where its deuteron binds as ours, and at the top:</p>
  <table class="sys"><tr><th>MeV per nucleon</th><th>ours</th><th>4D, bottom</th><th>as ours</th><th>top</th></tr>{NU_herow("MT")}{NU_herow("MN")}{NU_herow3("MT")}{NU_herow3("MN")}</table>
  <p class="read">The three-nucleon force is introduced below; its range (0.7 to 1.4 fm) gives the spread. Ours, measured: {NU_HE_OURS:.2f}.</p>
  <p><b>4D's helium-4 holds {min(NU_HE4_OURS_STRENGTH):.0f}–{max(NU_HE4_OURS_STRENGTH):.0f} MeV per nucleon</b> at the strength that binds its deuteron as ours, {min(NU_HE4_OURS_STRENGTH)/NU_HE_OURS:.1f}–{max(NU_HE4_OURS_STRENGTH)/NU_HE_OURS:.1f} times ours, and the two forces agree within about a quarter. Hydrogen burning in a 4D star releases that much more per helium made.</p>
</section>
<section id="crowd">
  <h3>Held by the crowd</h3>
  <p>A nucleus far bigger than helium is mostly inside, where each nucleon is surrounded. Its binding per nucleon tends to that of <b>nuclear matter</b>, an endless uniform sea of nucleons, which can be computed: Brueckner's method, which follows each pair through all its collisions inside the sea, written here for any dimension. <span class="tag computed">computed</span> Its two-nucleon machinery reproduces the deuteron exactly in both worlds. On our world it shows the known flaw of such forces: nuclear matter binds harder the denser it gets, never settling. What settles it in ours is partly three nucleons together. So a three-nucleon repulsion is added, the same function of distance in both worlds, with one strength fitted to our nuclear matter's binding (16 MeV per nucleon). That puts our saturation at {NU_NF["MT"]["fit"]["rho0"]:.3f} and {NU_NF["MN"]["fit"]["rho0"]:.3f} nucleons per fm³ (measured 0.16), and moves our helium-4 by about a MeV. <span class="tag choice">a choice</span> Its range (0.7 to 1.4 fm) isn't fixed by our world, and sets how it carries into 4D: it's the uncertainty below.</p>
  <table class="sys"><tr><th>MeV per nucleon</th><th>ours saturates at (fm⁻³)</th><th>4D, bottom</th><th>as ours</th><th>top</th></tr>{NU_matrow("MT")}{NU_matrow("MN")}</table>
  <p>Read as it stands, 4D nuclear matter binds {min(NU_AV_ALL):.0f} to {max(NU_AV_ALL):.0f} MeV per nucleon, against our 16. <b>Most of that range is past what this model can be trusted with.</b> It treats nucleons as slow particles meeting through a fixed force, which needs them slow, their binding small against their own mass, and the matter's sound slower than light. The well's bottom, with ours as the check:</p>
  <table class="sys"><tr><th></th><th>density (fm⁻ᵈ)</th><th>spacing (fm)</th><th>MeV per nucleon</th><th>kinetic</th><th>potential</th><th>bulk modulus (MeV)</th><th>sound</th><th>binding ÷ mass</th></tr>{NU_wellrows}</table>
  <p class="read">Ours, the check: the bulk modulus comes out {NU_NF["MT"]["oursWell"]["K"]:.0f} and {NU_NF["MN"]["oursWell"]["K"]:.0f} MeV, measured 230 ± 30, though nothing was fitted to it. Sound is √(K/d²m). Shown for 4D: each force at its window's bottom and where its deuteron binds as ours, three-nucleon force of range 1.4 and 1.0 fm. Of the 18 wells, {NU_NTRUST} have sound slower than c/2 and a minimum the scan resolves; the rest reach 0.55–1.2 c.</p>
  <p><span class="tag computed">computed</span> <b>Where the model holds, 4D nuclear matter binds {NU_TRUST_LO:.0f} to {NU_TRUST_HI:.0f} MeV per nucleon</b>, four to six times ours: a coherent liquid, about twice as stiff for its binding as ours (bulk modulus over binding {NU_STIFF:.0f}, ours {NU_STIFF3:.0f}), its nucleons {NU_SPACING_LO:.1f}–{NU_SPACING_HI:.1f} fm apart, moving at four tenths of light. Deeper wells, with the shorter-ranged three-nucleon force or the stronger nuclear force, need relativistic nuclear theory, which binds less at high density, so read them as upper bounds. It's the gases chapter's discovery again (<a href="gas.html#far">chapter 13</a>): in four dimensions more neighbours fit within reach of the force, so <b>matter is held by the crowd</b>. Helium-4 has only four nucleons, and can't use it. Even the shallowest trusted well beats helium-4 at the same strength and range by {NU_RATIO:.1f} times per nucleon (ours: 16 against 7).</p>
</section>
<section id="past">
  <h3>Past helium</h3>
  <p>That says the valley is deep. It doesn't say stars can reach it: the first steps past helium could be uphill. Ours are. Nothing of mass 5 or 8 holds together in our world, and our stars cross that gap only by the triple-alpha reaction, three helium nuclei meeting almost at once and caught by a lucky level in carbon-12.</p>
  <p><span class="tag open">tried, failed</span> Monte Carlo past helium needs a guess at where the wavefunction changes sign, and with these forces the guess fails on our own nuclei: helium-6, beryllium-8 and carbon-12 come out at 22, 31 and 0 MeV against the measured 29, 56 and 92. Nothing 4D is claimed from it.</p>
  <p><span class="tag computed">computed</span> <span class="tag choice">one calibration</span> What works is to treat light nuclei as what they are, clusters of helium-4s. Two helium-4s meet through the nucleon force spread over both, and the Pauli principle keeps their relative motion out of the states that would crowd a fifth nucleon into the lowest shell (Saito's orthogonality; the count is the same in any dimension). One factor λ on that folding is set so that our beryllium-8 sits where it does, just unbound. It comes out 1.9 under either force: almost exactly 2, which is what the half of the force that exchanges nucleons should add. Carried to 4D, with each world's helium-4 at the size the Monte Carlo gives it, two helium-4s bind by (MeV; in brackets, λ cut by a fifth and raised by a quarter):</p>
  <table class="sys"><tr><th>two helium-4s</th><th>4D, bottom</th><th>as ours</th><th>top</th></tr>{NU_clrow("MT","pair")}{NU_clrow("MN","pair")}</table>
  <p><b>4D's beryllium-8 is bound</b>, in every case, by {(min(-x for x in NU_PAIR_ALL)) if NU_PAIR_ALL else 0:.1f} to {(max(-x for x in NU_PAIR_ALL)) if NU_PAIR_ALL else 0:.0f} MeV ({min(NU_PAIR_OURS) if NU_PAIR_OURS else 0:.0f}–{max(NU_PAIR_OURS) if NU_PAIR_OURS else 0:.0f} where the deuteron binds as ours). <b>There's no gap at mass 8</b>: two helium-4s can end bound, with no third needed and no lucky level. That opens the route; it doesn't say how fast it runs. Two identical spinless helium-4s can't shed their energy as the simplest kind of light (a dipole photon), so the capture has to go by a slower one, as our own helium-4 captures onto carbon and oxygen do (below). A nucleon on a helium-4 is the weaker result, because the same model needs λ of 4–5 to place our helium-5, standing in for a spin–orbit force it doesn't have:</p>
  <table class="sys"><tr><th>a neutron on helium-4</th><th>4D, bottom</th><th>as ours</th><th>top</th></tr>{NU_clrow("MT","nucleon")}{NU_clrow("MN","nucleon")}</table>
  <p>At the calibrated λ it binds everywhere, and cut by a fifth it fails in {sum(1 for x in NU_NUC_ALL if x is None or x>=-0.01)} of the {len(NU_NUC_ALL)} cases. But a λ of 4–5, twice the natural value, is a factor doing a missing force's work, and the microscopic calculation below overturns it: <b>mass 5 is unbound in 4D</b> except at the window's top, so 4D keeps that one of our two gaps. <span class="tag follows">rough</span> Where binding peaks: a liquid drop built on the computed matter, its surface borrowed from ours, puts the most bound nucleus, where the model holds, at mass {min(p["A"] for p in NU_PEAKS) if NU_PEAKS else 0} to {max(p["A"] for p in NU_PEAKS) if NU_PEAKS else 0} (element {min(p["Z"] for p in NU_PEAKS) if NU_PEAKS else 0} to {max(p["Z"] for p in NU_PEAKS) if NU_PEAKS else 0}). Rough, with a surface term borrowed from ours, but far past iron's 56 every way: past the 78 elements solved here, yet within where an atom can still hold its electrons (below).</p>
</section>
<section id="ladder">
  <h3>The ladder, helium-4 by helium-4</h3>
  <p><span class="tag computed">computed</span> <span class="tag choice">two-body only</span> With beryllium-8 bound, the next question is the whole ladder: carbon is three helium-4s, oxygen four, pxygen (element 10) five, on up. The two helium-4s' force above becomes a local one by removing the two states the Pauli principle forbids, with Baye's supersymmetric transformation (it keeps every other level exactly; checked to 0.05 MeV at each point used). Helium-4s are identical bosons, so for that force diffusion Monte Carlo is exact for any number of them, with no sign problem. What it leaves out is any force among three helium-4s at once. The check, each helium-4 capture's energy in our world (MeV; positive is downhill):</p>
  <table class="sys"><tr><th>capture</th>{''.join(f'<th>→ {NU_LADM[N][2]}</th>' for N in range(2,7))}</tr>{NU_ladours()}</table>
  <p class="read">Measured: the mass differences. Beryllium-8 is fitted to threshold (the one calibration); everything past it is predicted.</p>
  <p>On ours, two-body forces get every sign right, so every capture is downhill, as measured. They get the sizes small: carbon's capture comes out a few MeV short of its measured 7.4, and the nuclei two to three times underbound. A three-helium-4 attraction fitted to carbon overbinds oxygen threefold and neon sixfold, so none is used. Read the 4D ladder as a conservative test: the forces it leaves out bind ours more, not less. In 4D (capture energy in MeV, element 4 to element 16; bold where it exceeds a helium-4's own binding):</p>
  <table class="sys"><tr><th>force, strength</th><th>helium-4's binding</th><th>→ 4</th><th>→ 6</th><th>→ 8</th><th>→ 10</th><th>→ 12</th><th>→ 14</th><th>→ 16</th><th>per nucleon at the top rung</th><th>nuclear matter, where trusted</th></tr>{NU_lad4("MT")}{NU_lad4("MN")}</table>
  <p><b>Every 4D capture is downhill, in every case, by {min(NU_Q4):.0f} to {max(NU_Q4):.0f} MeV</b> ({min(min(q.values()) for q in NU_Q4_ASOURS):.0f}–{max(max(q.values()) for q in NU_Q4_ASOURS):.0f} where the deuteron binds as ours), against our measured 5 to 9. And each capture releases more than the last: the helium-4s pull harder the more of them there are, because in four dimensions more of them fit within reach. That's the crowd again, at the scale of a nucleus. It also says where the cluster picture ends. By the {NU_ORD(min(x for x in NU_DIS if x))} to {NU_ORD(max(x for x in NU_DIS if x))} helium-4 (counting beryllium-8's two), a capture releases more than a helium-4 is bound by, so the helium-4s can't stay whole inside it. Past carbon or oxygen, a 4D nucleus is a drop of nuclear matter, not a molecule of helium-4s, and the drop is what the crowd section computed. The two agree: at mass 28–32 the ladder's binding per nucleon is still climbing toward the trusted bulk value, below it in every case where both exist.</p>
  <p><b>There is no energy gap anywhere on 4D's ladder.</b> Ours has two, at mass 5 and 8, and stars cross them only by the triple-alpha's luck; 4D's has none to the top of what's computed, and the drop says none after. So <b>energy doesn't stop 4D stars building</b>. What decides how far they get is rates: the electric barrier, how readily each nucleus sheds its energy as light, the levels that make a reaction resonant, and which reactions win the race in the time a star has. Energetically open isn't the same as running.</p>
  <p><span class="tag follows">barrier only</span> One part of that, the barrier, can be estimated now: how hot each rung needs to be for the barrier alone: the temperature at which a helium-4 is captured onto charge Z as often as onto our carbon at 0.2 billion K (where our stars burn helium), with tunnelling through the electric barrier and 4D's centrifugal one (<a href="stars.html#light">chapter 15</a>):</p>
  <table class="sys"><tr><th>charge, before → after</th><th>ours (billion K)</th><th>4D</th><th>4D ÷ ours</th></tr>{''.join(NU_rungrow(r) for r in NU_RG_SHOW)}</table>
  <p class="read">Nuclear radii 1.2 A^(1/3) fm ours and 1.0 A^(1/4) fm 4D; the rate counts tunnelling only, not the levels that make our reactions resonant.</p>
  <p>Each rung needs {min(NU_RG_RATIO):.2f} to {max(NU_RG_RATIO):.2f} times our temperature, rising with charge. This is a barrier-only estimate, not a prediction of what stars make: it assumes every rung sheds its energy as readily as our carbon does. For the first rung that's now computed (next section), and it holds up. Our stars build to iron because, past it, binding falls and burning stops paying. A 4D star's ladder keeps paying far past iron's charge, so what ends it is how fast each capture runs against how hot and how long a star burns. That needs the captures' rates, rung by rung.</p>
</section>
<section id="brink">
  <h3>The same, with the Pauli principle exact</h3>
  <p>The ladder's helium-4s are points with a force between them, and the Pauli principle enters only as states they're forbidden to use. The direct test of that is to build the nuclei from nucleons. <span class="tag computed">computed</span> In Brink's model each helium-4 is four nucleons sharing one Gaussian orbital, and a nucleus is one determinant of all of them, antisymmetrized, so the Pauli principle is exact: nothing removed, no factor fitted per nucleus. Many placements of the helium-4s are superposed, as quantum mechanics allows, and beryllium-8's turning states come out by averaging over orientations. Every integral is a closed Gaussian one in any dimension. The force is Minnesota's, plus this chapter's three-nucleon force at each range (0.7, 1.0, 1.4 fm), with the one number Minnesota leaves free (u, how it acts in odd partial waves, which a lone helium-4 never feels) set to put our beryllium-8 where it is: u = {', '.join(f'{x:.2f}' for x in NU_BKU) if NU_BKU else '—'}. Our nuclei, against free helium-4s (MeV):</p>
  <table class="sys"><tr><th>ours</th><th>beryllium-8</th><th>carbon-12</th><th>oxygen-16</th><th>neon-20</th></tr>{NU_bkours()}</table>
  <p class="read">Measured: mass differences. Beryllium-8 is where u is set. The cluster ladder is the two-body Monte Carlo above.</p>
  <p>Carbon comes out at {NU_m(max(NU_BK12) if NU_BK12 else 0)} to {NU_m(min(NU_BK12) if NU_BK12 else 0)} against the measured −7.3: good. Oxygen comes out at {NU_m0(max(NU_BK16) if NU_BK16 else 0)} to {NU_m0(min(NU_BK16) if NU_BK16 else 0)}, overbound about two to three times. The reason is known: four nucleons in one orbital miss about 8 MeV of a helium-4's binding, which their correlations supply, while oxygen's closed shell suits the model well, so oxygen gains on its helium-4s. <b>The two methods err in opposite directions on ours</b>, the ladder underbinding oxygen and Brink overbinding it, and the measured values lie between them. One thing Brink gets wrong on ours follows from the same bias: oxygen comes out so deep that a fifth helium-4 on it looks {-max(NU_BKNE) if NU_BKNE else 0:.0f} to {-min(NU_BKNE) if NU_BKNE else 0:.0f} MeV uphill (measured: 4.7 downhill), a closed shell's pull overdone. The ladder gets that sign right. In 4D, each capture's energy (MeV), and beryllium-8's spin-2 state:</p>
  <table class="sys"><tr><th>Minnesota, range</th><th>→ 4</th><th>→ 6</th><th>→ 8</th><th>→ 10</th><th>⁸Be's spin-2 state</th></tr>{"".join(NU_bk4(i,s) for i,s in enumerate(NU_S4["MN"]))}</table>
  <p><b>Every 4D capture is downhill under both methods</b>, by {min(NU_BKQ4) if NU_BKQ4 else 0:.0f} to {max(NU_BKQ4) if NU_BKQ4 else 0:.0f} MeV in this one. Where the force is strongest the two agree within about ten percent; lower in the window Brink binds more, as it does ours. So the ladder's conclusion doesn't hang on how it handled the Pauli principle: between two methods that bracket our world, 4D's rungs are downhill all the way to element 10. Beryllium-8's spin-2 state is bound in every case, by {-max(NU_BK2P) if NU_BK2P else 0:.1f} to {-min(NU_BK2P) if NU_BK2P else 0:.0f} MeV, more deeply than the cluster model puts it where it's shallowest, so the first capture's slowest case (next section) is if anything pessimistic. <span class="tag follows">follows</span> Five helium-4s are where 4D's oscillator shells close (4, then 16 nucleons: d = 4 has four p orbitals), as four close ours at oxygen. Element 10, pxygen, is the nucleus that plays oxygen-16's part, so Brink's closed-shell bias would show only past it, where nothing here is computed.</p>
  <p class="read">The model's limits: the Gaussian helium-4 is the one Brink's model always uses, too small a basis to give a helium-4 its correlations; the placements are random, 240 and 480 of them, and the larger basis lowers the energies by a few percent, at most {100*NU_BKCONV:.0f}% in one case, so read the magnitudes to that. The signs don't move.</p>
</section>
<section id="mass5">
  <h3>Mass 5, microscopically</h3>
  <p><span class="tag computed">computed</span> The same method takes one nucleon outside a helium-4: five nucleons in one antisymmetrized determinant, the helium-4's four sharing an orbital and the fifth on its own, so the Pauli principle keeps it out of the helium-4's state without any rule imposed. Projected onto each relative turning (s, p, d waves), against a free nucleon and helium-4 in the same model, with Minnesota's force and nothing set on mass 5 itself (u is still the one beryllium-8 fixed). Bound means below zero (MeV), across the three-nucleon force's ranges:</p>
  <table class="sys"><tr><th>Minnesota</th><th>neutron, p-wave</th><th>proton, p-wave</th><th>s- and d-waves</th></tr>{NU_m5row("ours",3,1)}{"".join(NU_m5row(f"4D, {NU_LBL[i]}",4,s) for i,s in enumerate(NU_S4["MN"]))}</table>
  <p class="read">Unbound states show only as a box's discrete continuum, which falls as the box grows; there's no level below zero to report. No spin–orbit force: a p-state here is the centre of its doublet. In ours that force puts the favoured member about 0.4 MeV below the centre, far short of binding.</p>
  <p>The check: our helium-5 and lithium-5 come out unbound, as they are, though nothing was set on them. <b>4D's mass 5 is unbound too</b>, at the window's bottom and where its deuteron binds as ours, and bound only at the top, by {(-max(NU_M5TOP)) if NU_M5TOP else 0:.0f}–{(-min(NU_M5TOP)) if NU_M5TOP else 0:.0f} MeV. The cluster model's mass 5 (5 to 40 MeV) came from a factor fitted to put our helium-5 at threshold, which in 4D overshoots; reset to the microscopic binding at the top it comes out near 2.8, close to the natural 2 the helium-4 pair found. So 4D keeps one gap of ours, mass 5, and loses the other, mass 8. For stars that changes nothing (helium burns by two helium-4s meeting, above); for the first minutes it changes everything (next).</p>
</section>
<section id="capture">
  <h3>The first capture, and the light it needs</h3>
  <p>Two helium-4s that end bound have to get rid of the energy, and in a star that means light. The simplest light, a dipole photon, is closed to them: they're identical, so their centre of charge sits on their centre of mass and there's no dipole to radiate. Both are spinless, so meeting head-on and landing in beryllium-8's ground state would take a photon carrying no turning at all, which no photon can be. What's left is the next kind, a <b>quadrupole</b> photon. It can carry them from a head-on meeting into a spinning state of beryllium-8 (spin 2), or from a glancing meeting (a d-wave) into the ground state. Our own helium-4 captures onto carbon and oxygen are spinless meeting spinless too, and run partly on exactly this.</p>
  <p><span class="tag computed">computed</span> <b>4D's beryllium-8 has a bound spin-2 state in every case</b>, {min(NU_2PLUS):.1f} to {max(NU_2PLUS):.0f} MeV below two free helium-4s, in the cluster model above with its forbidden d-state removed. It sits {min(NU_2GAP):.0f}–{max(NU_2GAP):.0f} MeV above the ground state, the ground state's turning partner. Ours has one too, 3.0 MeV above threshold and unbound, which both forces put 1.3–1.8 MeV too low, so read the shallowest 4D one as maybe a MeV less bound.</p>
  <p><span class="tag computed">computed</span> How this universe's light carries a quadrupole away: in the lens vacuum (<a href="light.html">chapter 3</a>) a photon of frequency ω carries its energy at ε₀ℓω, and the pinned 1/r fixes the fine-structure constant at e²/(4π²ε₀ℓ), so <b>the lens length ℓ drops out</b> of every rate. A quadrupole radiates at (π/48) α ω⁵ Tr(QQ†), against our α ω⁵ Tr(QQ†)/10: the same power of the frequency and 0.65 of our strength. With the cluster model's states and scattering waves, the capture's nuclear factor S̃ (the cross-section with the electric and 4D barriers taken off, which the barrier-only table above takes to be the same as our carbon capture's), and the temperature at which it runs, per pair, as often as our carbon captures helium-4 at 0.2 billion K:</p>
  <table class="sys"><tr><th>force, strength</th><th>⁸Be ground (MeV)</th><th>its spin-2 state</th><th>nuclear factor ÷ our carbon capture's (E2)</th><th>runs as ours at (billion K)</th></tr>{NU_caprow("MT")}{NU_caprow("MN")}</table>
  <p class="read">Our yardstick, ¹²C(α,γ)¹⁶O at 300 keV: its quadrupole capture to the ground state, 45 keV b (deBoer et al. 2017) to 70 (Shen et al. 2020), for the nuclear factor; the whole reaction, 140 to 162 keV b, for the temperature, since that's what our stars' 0.2 billion K is. Not counted: emission of an electron–positron pair, which in ours adds a few percent to such transitions.</p>
  <p><b>The first capture runs.</b> Its nuclear factor is {NU_sig2(min(NU_CAP_R))} to about {NU_sig2(max(NU_CAP_R))} times our carbon capture's: about half ours where 4D's spin-2 state is barely bound, tens to thousands of times ours elsewhere, because 4D's photon carries tens of MeV and a quadrupole's rate grows as its fifth power. Since the barrier is exponential and this isn't, the temperature moves only a little: <b>{min(NU_CAP_T)/1e9:.3f} to {max(NU_CAP_T)/1e9:.3f} billion K</b>, against the barrier-only {NU_CAP_BAR/1e9:.3f}. <span class="tag follows">rough</span> That's where 4D stars burn hydrogen at all ({min(NU_PP):.3f}–{max(NU_PP):.3f} billion K by the same matching, <a href="stars.html#light">chapter 16</a>). So <b>a 4D star likely burns helium as it makes it</b>, with no separate, hotter helium-burning stage as ours have. That's a per-pair rate set against ours, not a star: how fast a 4D core actually runs each step needs its densities and a 4D stellar model, and the rungs past beryllium-8 need the same calculation each.</p>
</section>
<section id="rungs">
  <h3>The rungs past beryllium-8</h3>
  <p><span class="tag computed">computed</span> <span class="tag follows">rough</span> Each rung after the first is a helium-4 captured onto a core of helium-4s, by the same quadrupole light: both spinless, the same charge for their mass, so no dipole. The helium-4's potential on the core is the pair's folded over the core's helium-4s, its depth set once per rung so the product's ground state sits at that rung's capture energy (from both the ladder and Brink's model, which bracket ours); the Pauli principle forbids the relative states with fewer than four quanta, Wildermuth's rule, since in 4D the four nucleons enter the shell that holds sixteen. The check, ours: carbon-12 + helium-4 → oxygen-16's quadrupole capture to the ground state comes out {min(NU_RCCHK) if NU_RCCHK else 0:.0f}–{max(NU_RCCHK) if NU_RCCHK else 0:.0f} keV b at 300 keV, against the measured 45–70: low by up to four times, and it puts oxygen's spin-2 state too deep. Since the barrier is exponential and this isn't, the temperatures come out good to tens of percent even so. 4D (MeV for the capture energy, billion K for the temperature that keeps our stars' helium-burning pace):</p>
  <table class="sys"><tr><th>rung</th><th>capture energy</th><th>barrier only</th><th>computed</th></tr>{NU_rcrow(2)}{NU_rcrow(3)}{NU_rcrow(4)}</table>
  <p class="read">Both forces, the whole window, both sources of capture energy, two spreads of the core's helium-4s, and capture to the ground state alone or to every bound state.</p>
  <p><b>Every rung runs, and at or below its barrier-only temperature</b>: up to about twice as cool, because 4D's photons carry tens to hundreds of MeV and a quadrupole's rate grows as the fifth power of that. So the barrier-only estimate was, if anything, conservative: the ladder climbs with less heat than it said, and how far stars build (below) uses these.</p>
</section>
<section id="minutes">
  <h3>The first minutes</h3>
  <p>Before any star, the hot young universe cools through nuclear temperatures for a few minutes, and what it makes then is what the first stars start from. Ours made hydrogen and a quarter helium, and almost nothing else: mass 5 and mass 8 don't hold together, and by the time helium exists the universe is too cool and thin to go round them. 4D has neither gap. <span class="tag computed">computed</span> <span class="tag choice">three choices open</span> The standard first estimate, written for any dimension: photons and baryons in the hot bath, neutrons frozen out and decaying, the deuterium bottleneck (deuterons survive the photons only below a temperature set by their binding, Saha's equation), every neutron left then ending in helium-4, and then the captures computed above, protons onto helium-4 and helium-4 onto helium-4, as the universe cools, using helium up; mass 5's binding from the microscopic calculation above (the folded potential reset to it where it binds). Three things the book hasn't fixed enter as choices: the weak force, taken as ours (neutrons freeze out at 0.8 MeV and live 879 s); η, the baryons per photon (ours 6.1 × 10⁻¹⁰); and the clock, how fast the universe cools, which gravity's law would set. Expanding as ours does, with the rate following radiation's energy density (T⁵ in 4D), the time goes as T^(−5/2), and its scale t₁ (the age at 1 MeV, ours 1.32 s) is left free. The check, ours: the bottleneck breaks at {NU_BBO.get('TD',0):.3f} MeV and leaves {NU_BBO.get('Y',0):.3f} helium by mass (measured 0.245).</p>
  <p>4D at each strength: the deuteron's binding (MeV), then the helium-4 left and the mass-5 nuclei made (mass fractions) for our η and sixteen times it, each with a fast clock (t₁ = 0.01 s) and ours (1.32 s):</p>
  <table class="sys"><tr><th>force, strength</th><th>deuteron</th><th>η ours, fast</th><th>η ours, our clock</th><th>η ×16, fast</th><th>η ×16, our clock</th></tr>{"".join(NU_bbrow(f,i,s) for f in NU_NF for i,s in enumerate(NU_S4[f]))}</table>
  <p class="read">The rest is hydrogen. The window's bottom is where the deuteron starts to bind, so there it holds by almost nothing, and the bottleneck never breaks before the neutrons decay. Helium-4 + helium-4 → beryllium-8 makes at most {100*NU_BBX8M:.2f}% where the deuteron binds as ours and η is within sixteen times ours; only with η about 1,600 times ours (10⁻⁶) does it reach {100*NU_BBX8:.0f}%.</p>
  <p><b>Where the deuteron binds as ours, 4D's first minutes stop at helium, as ours did.</b> The bottleneck breaks at {min(NU_BBTD) if NU_BBTD else 0:.3f}–{max(NU_BBTD) if NU_BBTD else 0:.3f} MeV, much as ours does, every neutron left goes into helium-4, and then nothing more: mass 5 is unbound, so protons can't capture onto it, and two helium-4s meet too rarely in the thinning bath to make more than a trace of beryllium-8. The helium left depends on the clock: a third by mass if the universe cools fast, a few percent if it cools as slowly as ours, because 4D's steeper cooling law gives the neutrons longer to decay. <b>At the window's top it goes past helium</b>: the bottleneck breaks at {min(NU_BBTT) if NU_BBTT else 0:.1f}–{max(NU_BBTT) if NU_BBTT else 0:.1f} MeV, almost as soon as the neutrons freeze out, and with mass 5 bound by 6–8 MeV the protons, three of every four baryons, take much of the helium into it (all of it unless the universe cools fast). At the bottom, hydrogen alone. So 4D's first stars start from hydrogen and helium, as ours, unless its strong force sits near the window's top. <span class="tag open">open</span> What mass 5 does next isn't in this network; the clock waits on gravity's law; and mass 5 is computed without a spin–orbit force.</p>
</section>
<section id="build">
  <h3>How far stars build</h3>
  <p>A star's core runs only as hot as its mass lets it. As it burns out a fuel it contracts and heats, as the virial theorem has it, until its electrons are packed so tightly that their degeneracy holds it up; then it cools. So each core mass has a highest temperature, and a stage whose temperature is above it never lights. Above the Chandrasekhar mass degeneracy can't hold at any density, and the core heats until burning stops paying. <span class="tag computed">computed</span> <span class="tag follows">rough</span> The estimate, in any dimension: the core is the gas polytrope (stars chapter), its centre's pressure balanced by the ions as a hot gas and the electrons as they are at that temperature, relativistic and partly degenerate; its hottest point found over every radius. With masses in units of the Chandrasekhar mass, gravity's strength drops out, which matters here, since G is fixed only by the planets. The check, ours (cores of matter with two nucleons per electron; known values in brackets): hydrogen lights in stars from {NU_BUO.get('H',0)*NU_hconv(3):.2f} of it (0.08 M☉ of 1.44: 0.056), helium in cores from {NU_BUO.get('He',0):.2f} (a helium star lights from about 0.3 M☉: 0.22), carbon from {NU_BUO.get('C',0):.2f} (1.06 M☉: 0.74). Good to about forty percent in mass.</p>
  <p>4D, each stage at its temperature (the captures to element 10 computed, the rungs above barrier-only) and the smallest core that lights it:</p>
  <table class="sys"><tr><th>stage</th><th>billion K</th><th>smallest core (× M_Ch)</th></tr>{NU_burnrows()}</table>
  <p class="read">Malfliet–Tjon and Minnesota together where they differ. Past element 10 a rung's temperature is the barrier-only estimate, which the computed rungs show runs warm.</p>
  <p><b>4D stars build in steps by mass, as ours do, but with helium lit almost from the start.</b> Hydrogen lights in stars from {NU_bm('H',0,NU_hconv(4)):.2f}–{NU_bm('H',1,NU_hconv(4)):.2f} of the Chandrasekhar mass, and helium in cores from {NU_bm('He',0):.2f}–{NU_bm('He',1):.2f}: a core about as heavy as the lightest star that burns hydrogen at all, where ours needs one four times as heavy. 4D's helium needs only four to seven times hydrogen's temperature, ours about thirty (two helium-4s meeting, against our triple-alpha's three). So ours has a long band of stars, the red dwarfs, that burn hydrogen for ever and never helium; in 4D that band is narrow, perhaps empty: a star needs only to grow a helium core most of its own mass to light it. Then the ladder, a rung per step in mass: a core too light for carbon ends as beryllium-8, then carbon, oxygen, pxygen (element 10), and so on up, each rung needing a heavier core, until from element {NU_BUCH or '—'} on only cores at the Chandrasekhar mass or above take the next step. Those go further, because in 4D every capture keeps paying far past iron's charge: where they stop is where binding per nucleon peaks, which the liquid drop above puts past element 100 (rough), unless something else ends them first. <span class="tag open">open</span> Which of these get back out into the gas that makes planets, and in what proportion: that's the mass a star of each kind sheds and how it ends, and how many stars of each mass form. Ours return their carbon and nitrogen mostly from the winds of middling stars and their oxygen to iron from the explosions of massive ones.</p>
</section>
<section id="oddeven">
  <h3>Odd against even</h3>
  <p>Our oceans are water and not hydrogen fluoride because fluorine is rare: some thirty thousand times rarer than oxygen. Odd elements sit off the helium-4 ladder, so stars make them only on the side, and fluorine is also destroyed as fast as it's made, since a proton on fluorine-19 makes oxygen-16 and a helium-4 and releases 8 MeV. 4D's water question is the same one, element 9 against element 10. <span class="tag computed">computed</span> The first thing to know is whether an odd nucleus holds together at all: a nucleon on a ladder nucleus, built from nucleons as mass 5 was (Brink's model, the core's placements held fixed and the nucleon free on a grid round it, the core alone on the same placements; Minnesota's two-body force only, since the three-nucleon force over this many nucleons is out of reach here). The check, ours, the nucleon's separation energy (MeV; above zero it holds):</p>
  <table class="sys"><tr><th>ours</th><th>core drawn loose</th><th>core drawn close</th><th>measured</th></tr>{NU_p1ours()}</table>
  <p class="read">Every one that holds, holds; boron-9 doesn't, and doesn't. The core's helium-4s can be drawn loose or close together; close is the closed-shell limit, the better core for oxygen-16, and there fluorine-17 and oxygen-17 come out within a MeV of measured ({NU_m(NU_P1F17C or 0,'+.2f')} and {NU_m(NU_P1O17C or 0,'+.2f')}), where the loose draw overbinds them by about {NU_P1BIAS:.0f}. For carbon, an open shell, neither draw is that good, and they differ: the spread between them is the uncertainty.</p>
  <p>4D, a neutron / a proton on 2 to 5 helium-4s (elements 5, 7, 9 and 11 at masses 9, 13, 17 and 21), the two draws' values where they differ:</p>
  <table class="sys"><tr><th>Minnesota</th><th>on 2 (element 5)</th><th>on 3 (element 7)</th><th>on 4 (element 9)</th><th>on 5, pxygen-20 (element 11)</th></tr>{"".join(NU_p1row(i,sv) for i,sv in enumerate(NU_S4["MN"]))}</table>
  <p class="read">On pxygen-20, 4D's closed shell, only the close draw is shown, as for our oxygen-16. Denser grids of directions move the values by about a MeV.</p>
  <p><b>Odd nuclei hold together in 4D</b>, unlike mass 5: element 9 at mass 17 by {min(NU_P19) if NU_P19 else 0:.0f}–{max(NU_P19) if NU_P19 else 0:.0f} MeV, far more than the model's overbinding on ours. <span class="tag follows">follows</span> <b>And the reaction that keeps our fluorine rare is closed.</b> To throw out a helium-4, a 4D nucleus has to pay that helium-4's separation energy, which is the rungs' capture energy above ({min(NU_QA) if NU_QA else 0:.0f}–{max(NU_QA) if NU_QA else 0:.0f} MeV), against the 10–60 MeV a proton brings in: every proton-in, helium-4-out reaction is uphill, by at least ten MeV at the window's bottom and by tens to hundreds elsewhere. The model's errors are a few MeV, and since it overstates how tightly the proton holds, the true margins are wider still. So in 4D an odd element, once made, isn't undone by protons. That takes away the lean toward Xater the ladder gave. How much is made, then: a proton captured onto a ladder nucleus, by dipole light (allowed, since a proton and a helium-4 core have different charges for their mass), against a helium-4 captured onto the same nucleus.</p>
  <p><span class="tag computed">computed</span> Both captures, with the same machinery as the ladder's rungs: the nucleon's potential on the core folded from its potential on one helium-4, its depth set to the microscopic binding above (the proton's binding then follows, within a couple of MeV of the microscopic one). The check, ours: carbon-12 + proton → nitrogen-13 comes out {NU_PFCHK if NU_PFCHK else 0:.1f} keV b near zero energy, against the measured direct capture of about 1.3–1.5. In 4D, how many times more often a ladder nucleus catches a proton than a helium-4, in unburnt gas (nine protons to each helium-4), between 0.05 and 0.3 billion K:</p>
  <table class="sys"><tr><th>Minnesota</th><th>onto beryllium-8</th><th>onto carbon</th><th>onto oxygen</th></tr>{"".join(NU_pfrow(i,sv) for i,sv in enumerate(NU_S4["MN"]))}</table>
  <p><b>Wherever there's hydrogen, a ladder nucleus catches protons, almost never helium-4s</b>: at least {NU_sig2(NU_PFMIN)} times as often at any burning temperature, the proton's barrier being half the helium-4's and its light a dipole. So in 4D the helium-4 ladder runs only where the hydrogen is gone. Where hydrogen remains, the protons do the climbing, and the odd elements are on their path. <span class="tag follows">follows</span> A proton on a ladder nucleus makes a proton-rich nucleus that turns a proton into a neutron: element 9 at mass 17 lies {min(NU_B17) if NU_B17 else 0:.1f}–{max(NU_B17) if NU_B17 else 0:.1f} MeV above element 8 at mass 17, enough for a positron (ours: fluorine-17 to oxygen-17, {NU_B17O:.1f} MeV here, 2.25 measured). In ours, burning hydrogen on carbon cycles: protons in, a positron or two, and the last proton throws out a helium-4 and gives the carbon back (our carbon–nitrogen–oxygen cycle). In 4D that last step is uphill, so it can't cycle: <b>four protons and two positrons carry a ladder nucleus up one rung</b>, through the odd element between. Element 9 is made, on the way from element 8 to pxygen, as our nitrogen is made in our cycle. <span class="tag computed">computed</span> <b>And the climb has no closed-shell bottleneck.</b> Ours does: oxygen-16 is a closed shell, a proton on it enters a new one and is held by only 0.6 MeV, so captures there are slow and hot hydrogen burning piles up behind it. 4D's closed shell is pxygen-20, and a nucleon on it is held by {min(NU_P1PX) if NU_P1PX else 0:.0f}–{max(NU_P1PX) if NU_P1PX else 0:.0f} MeV: the same method shows our gap, and 4D's nuclei are bound so deep that theirs barely shows. So what stops the climb is the electric barrier, rising with charge. Where the climb stops, and what that does to the water, is the next section.</p>
</section>
<section id="together">
  <h3>Hydrogen and helium together</h3>
  <p>How far the protons carry a nucleus comes down to one count: how many protons it catches while the gas around it burns its hydrogen. That is a ratio of two rates at one temperature, the capture's against hydrogen's own burning, so the density drops out, and no clock has to be borrowed from our stars. <span class="tag computed">computed</span> The check, ours: while the Sun's centre burns half its hydrogen, at 15.7 million K, a carbon-12 catches about {NU_sig2(NU_HBCHK.get('carbon-12',0))} protons, a nitrogen-14 about {NU_HBCHK.get('nitrogen-14',0):.0f} and an oxygen-16 about {NU_HBCHK.get('oxygen-16',0):.2f}: carbon goes to nitrogen, which piles up, and oxygen is only partly touched, as in our Sun's core (the same rates as the textbook's, its formula giving nitrogen-14 some 3.5 × 10⁸ years there).</p>
  <p>In 4D the same count turns up something bigger. Hydrogen burns as ours, by the weak force (proton + proton, our rate through 4D's barrier, the stated choice the stars chapter made). But in 4D two helium-4s fuse to beryllium-8 by light alone, since mass 8 is bound: an electromagnetic capture, against hydrogen's weak one. How much faster helium-4 + helium-4 runs than proton + proton, pair for pair:</p>
  <table class="sys"><tr><th>million K</th><th>helium-4 + helium-4 ÷ proton + proton</th></tr>{"".join(NU_aarow(x) for x in NU_HB.get("aa",[]) if x["T"] in (5e6,7e6,1e7,1.5e7,2e7))}</table>
  <p class="read">The spread is the two forces' first capture and the protons' nuclear size. <b>Above about 7–10 million K helium burns as fast as hydrogen or faster, so in 4D every core that hot burns the two together</b>, and makes its own ladder nuclei as it goes.</p>
  <p><span class="tag computed">computed</span> So a zone at each temperature is followed as a network: protons, helium-4s and nuclei by charge, every reaction a ratio to proton + proton. The captures onto beryllium-8, carbon and oxygen are the ones computed above (both draws of the core); onto the rest, the barrier times our nuclear factor, raised by how far the computed ones exceed it ({NU_sig2(min(NU_HBF) if NU_HBF else 0)} to {NU_sig2(max(NU_HBF) if NU_HBF else 0)} times, each strength's average, since a 4D capture lands tens of MeV deep and dipole light grows as the photon's energy cubed). What a zone has turned into when its hydrogen is gone, starting from the first minutes' hydrogen and helium (elements making up more than a tenth of it in any of the twelve cases: three strengths, both draws, the protons at 1 or 4 fm; mass fractions):</p>
  <table class="sys"><tr><th>million K</th><th>helium left</th><th>heavier elements</th><th>element 9</th><th>element 10</th></tr>{"".join(NU_hbrow(T) for T in (5e6,7e6,1e7,1.2e7,1.5e7,1.7e7,2e7,2.5e7,3e7,4e7))}</table>
  <p><b>A zone hot enough to burn helium burns all of it into one or two elements</b>: the one where the climb stops at that temperature, as our nitrogen piles up behind its slowest capture, but here it takes the whole zone, because with helium burning alongside there are as many ladder nuclei as the protons can carry. Element 8 at 10–12 million K, element 9 around 12–17, pxygen around 17–22, and on up to elements 12–15 by 40. Below about 8 million K hydrogen goes to helium, as in our stars, and the helium is kept. Nor does it hang on the first minutes' helium: starting from 3% by mass instead of a quarter (the first minutes give a few percent to a third, by the clock) moves the make-up by a few percent, since the zone makes its own helium from its hydrogen. <span class="tag follows">follows</span> Odd elements pile up as readily as even ones: in 4D they aren't rare. And a core hot enough to burn both, from about 12–15 million K, leaves no helium behind, so the helium-4 ladder above runs only in the helium cores of cooler stars, where the stage a core reaches is set by its mass.</p>
  <p><span class="tag follows">follows</span> Which temperature, then? A planet needs a star that lasts. In the convention the burning thresholds use (the barrier and the nuclear factor compared across dimensions), a 4D core that burns half its hydrogen in the time our Sun's centre has taken runs at {NU_HBSUN[0]/1e6:.0f}–{NU_HBSUN[1]/1e6:.0f} million K, and there its zone turns into element 9 to element 11, mostly element 9 or pxygen. The twelve cases split cleanly. With the protons' nuclear size at 4 fm in proton + proton's barrier, the long-lived core runs at {NU_HB4[0]:.0f}–{NU_HB4[1]:.1f} million K and is element 9 for {NU_HB4[2]:.0f}–{NU_HB4[3]:.0f}% of its mass; at 1 fm it runs at {NU_HB1[0]:.0f}–{NU_HB1[1]:.0f} and is pxygen for {NU_HB1[4]:.0f}–{NU_HB1[5]:.0f}%. The forces and the core's draw barely matter: what tips it is proton + proton's own barrier, the one rate here borrowed whole from ours. <b>Element 9 is not rare in 4D.</b> Long-lived stars make it at tens of percent of their cores, alongside pxygen; our fluorine, thirty thousand times rarer than oxygen, has no 4D counterpart. Which of the two leads, and so which water, turns on how many stars burn at each temperature and how much of their cores they give back: the next section. <span class="tag open">open</span> The convention's own uncertainty: it moves the long-lived core's temperature by tens of percent, which is the whole of element 9's band.</p>
  <p><span class="tag computed">computed</span> <b>Proton + proton, from the strong force.</b> That borrowed barrier is now gone. The rate is the overlap of the deuteron with the two protons' scattering state, both solved from this chapter's forces with the electric pull and 4D's s-wave barrier exact, and the weak conversion taken as ours: a rate, the same in both worlds, set on our measured one (<code>tools/ppfusion.mjs</code>). On ours it gives the measured matrix element (Λ² {PP['ours']['lambda2']:.2f}, against 7.04 from realistic forces) and the Sun's rate to {abs(100*(PP['ours']['sunRatio']-1)):.0f}%. In 4D, where the deuteron binds as ours, it equals the old barrier at {PP_R[0]:.2f}–{PP_R[1]:.2f} fm at every temperature from 5 to 50 million K: the 4 fm side. <b>So a Sun-paced core is element 9 (oitrogen) for {PP_SUN[0]:.0f}–{PP_SUN[1]:.0f}% of its mass and pxygen for {PP_SUN[2]:.0f}–{PP_SUN[3]:.0f}%</b>, at {PP_SUN[4]:.1f}–{PP_SUN[5]:.1f} million K, the range being the core's draw. What tips it now is the draw, and the strong force's strength through the deuteron's binding, which sets the positron's room: in the lowest {100*PP_CLOSED:.0f}% of the window the deuteron binds by less than 1.80 MeV and proton + proton makes no deuteron at all, and at the window's top it runs ten million times faster than where the deuteron binds as ours. Run at nine strengths from there to the top (Minnesota, every capture from the same force), a Sun-paced core climbs past helium only up to s ≈ 1.55, where p + p is sixty times faster and the core sits near 11 million K, making helium, darbon and elements 6 and 8; from s = 1.6 up the core sits below 7 million K and makes helium and almost nothing else. <a href="../strong/">The strong-force dial</a> sets that strength and shows each of these.</p>
</section>
<section id="giveback">
  <h3>What stars give back</h3>
  <p>A star's lifetime sets its core's temperature (the pace above), and so what its core turns into. The gas the next stars and their planets form from carries back the cores of stars that have finished. <span class="tag choice">choice</span> Those that finish before a Sun-like star forms (burning faster than our Sun's centre, as our galaxy was about as old as that when ours formed), down to 10³ or 10⁴ times faster (ours give back over about 3 million to 10 billion years); each giving back a fixed share of its mass as core ash; as many stars of each mass as ours (the slope 2.35) or a top-heavy mix (1.9); lifetime falling with mass as M<sup>−2</sup> to M<sup>−3</sup> (ours about M<sup>−2.5</sup>). Each core's make-up from the network above, averaged over those lifetimes. <span class="tag computed">computed</span> The elements past helium in the gas that comes back (over the twelve cases and eight choices):</p>
  <table class="sys"><tr><th>Z</th><th>4D name</th><th>its place</th><th>share given back</th></tr>{"".join(NU_gbrow(z) for z in range(8,16))}</table>
  <p><b>If every finished core's ash came back</b> (the zero-age estimate), <b>the gas would be rich in gluorine, oeon and pxygen</b>, 4D's fluorine, neon and oxygen, with oitrogen at {NU_gbr(9)[0]:.0f}–{NU_gbr(9)[1]:.0f}%, todium (4D's sodium) at up to {NU_gbr(13)[1]:.0f}% and the heavier metals at a few percent at most. The protons' nuclear size in proton + proton's barrier splits it again. At 1 fm the noble gas leads ({NU_gbp(12,1)[0]:.0f}–{NU_gbp(12,1)[1]:.0f}%) and gluorine is the commonest element that bonds ({NU_gbp(11,1)[0]:.0f}–{NU_gbp(11,1)[1]:.0f}%, pxygen {NU_gbp(10,1)[0]:.0f}–{NU_gbp(10,1)[1]:.0f}%); at 4 fm pxygen leads ({NU_gbp(10,4)[0]:.0f}–{NU_gbp(10,4)[1]:.0f}%), gluorine next ({NU_gbp(11,4)[0]:.0f}–{NU_gbp(11,4)[1]:.0f}%). <b>Pxygen outnumbers oitrogen in every case</b>: oitrogen comes to {NU_GB4[0]:.2f}–{NU_GB4[1]:.2f} of pxygen at 4 fm and to almost nothing at 1 fm. The stars that have given back by the time a Sun-like one forms burn hotter than it, past oitrogen's band; oitrogen is made mostly in stars still burning. <span class="tag follows">follows</span> So on abundance Xater's element leads XH₃'s, by at least {1/NU_GB4[1] if NU_GB4[1] else 0:.1f} times, against XH₃'s 9% lead in the bond. And a third water turns up: gluorine makes hydrogen gluoride, the counterpart of our hydrogen fluoride (a liquid from −83 to 20 °C), and gluorine is as common as pxygen or more in half the cases.</p>
  <p><span class="tag computed">computed</span> <b>With the main sequence solved</b> (<a href="stars.html#mainseq">chapter 16</a>) the declared lifetime slope goes: each star's own core temperature and lifetime at each G, its core what the zone makes at that temperature (with the zone's proton + proton size matched to the star's). The core of a star as long-lived as our Sun, and what the gas gets back from the stars that finish within ten billion years (<span class="tag choice">choice</span> our mass function or a top-heavy one; both proton sizes, both draws, three strengths):</p>
  <table class="sys"><tr><th>G</th><th>a Sun-long star's core, and what it makes</th><th>the gas gets back within 10 billion years</th><th>oitrogen ÷ pxygen</th></tr>{"".join(NU_smrow(g) for g in (1e-8,1e-11,1e-14,1e-17,1e-20,1e-23,1e-26))}</table>
  <p class="read">This counts every finished star's core as coming back. The heavy cores below show the lighter stars keep theirs. The section below once concluded that what actually comes back is the exploding cores' equilibrium band (elements 116–122); paper 4 now finds those cores don't explode that way (below), so the band is conditional, and if the collapses that end the heaviest cores throw nothing off, what comes back is envelopes and a little of this light ash.</p>
  <p><b>G now decides the mix.</b> The stronger the gravity, the more massive and hotter the stars that have finished, and the further up the table their cores went: at 10<sup>−14</sup> some todium and nagnesium come back with the pxygen, gluorine and oeon; by 10<sup>−20</sup> it's mostly two of pxygen, gluorine and oeon, which two turning on the nuclear inputs. Pxygen stays ahead of oitrogen everywhere. <span class="tag follows">follows</span> <b>Below about 10<sup>−22</sup> of our gravity a galaxy gives back nothing for tens of billions of years</b>: every star it can make, up to the heaviest light holds together, still burns, and the gas stays hydrogen and helium, with nothing to build rock or water from. The stars set a floor on G, before any planet does.</p>
  <p><span class="tag open">open</span> Rock. Tilicon is absent from this ash, and the metals come back only where gravity is strong enough for hot, massive stars to have finished (todium and nagnesium at tens of percent at 10<sup>−14</sup>–10<sup>−17</sup>). Most of our rock's elements (magnesium, silicon, iron) come from later stages, burning in massive stars after their helium is gone and exploding white dwarfs, and their 4D counterparts aren't followed here. On this ash alone a 4D planet would be pxygen, gluorine and hydrogen compounds, ices and liquids with little rock. The later stages are the next section, and they change the answer: what the exploding cores return is a band of very heavy elements, so a planet's heavy matter is that band, whose chemistry is not yet computed.</p>
</section>
<section id="tableend">
  
<section id="heavy">
  <h3>After hydrogen and helium</h3>
  <p class="read"><span class="tag open">revised, 2026-12-20</span> <b>Most of this section's ending is superseded by <a href="../papers/p2/draft/ending">paper 4, section 5</a>.</b> The ignition temperatures below stand. What changed is the step after: a spent 4D core that can stand (up to about 1.5 times the Chandrasekhar mass used here, the gas-polytrope estimate; the cold limit is 1.52 of it) has a hottest state, at most about 2.4 billion K, so it lights element 6 and, at the very limit, darbon, but never element 8 or anything heavier, which is all the ash near our strength. No core here lights its ash at the limit in a flash. Only cores past about 1.5 burn on, stage by stage, and they end by falling in, as our heaviest stars' cores do; whether that throws anything off turns on neutrinos, which a first model finds short of ours (paper 4, supplement S5). The explosions, the equilibrium band and the yields below are kept as they were computed, conditional on an explosion that the present model doesn't give.</p>
  <p>Once a core's hydrogen and helium are gone it holds only ash, a nucleus or two of charge 8 to 13, and the next burning is those nuclei fusing with each other, as our carbon and oxygen do. <span class="tag computed">computed</span> <span class="tag follows">rough</span> The temperature each needs, barrier-only at the pace our oxygen + oxygen burns at 2 billion K (its nuclear factor taken as ours, as for the rungs past element 10). The check, ours: scaled the same way, carbon + carbon comes out at {NU_HV.get('check',0)/1e9:.2f} billion K, where it burns at 0.6–0.9. Then the smallest core that gets that hot, and what the fused nucleus does with the energy, from the trusted liquid drops: it sheds the cheapest particle, again and again, until it can't (energies in MeV):</p>
  <table class="sys"><tr><th>ash element, with itself</th><th>billion K</th><th>smallest core (× M_Ch)</th><th>energy released</th><th>nucleons shed</th><th>ends as element</th></tr>{"".join(NU_hvrow(r) for r in NU_HV.get("rows",[]))}</table>
  <p><b>Only cores at the Chandrasekhar mass burn past hydrogen and helium.</b> Every lighter core ends as its ash, a dead star of whatever its zone made. In the heaviest ones the ash fuses into <b>the rock row</b>, elements 13 to 23 in the row after oeon: todium, bluminium, tilicon (4D's silicon, five bonds), qhosphorus, tulfur, dhlorine. <span class="tag follows">follows</span> The fused nucleus sheds protons and neutrons, never a helium-4: inside a 4D nucleus four nucleons are held more tightly than a free helium-4 holds itself (the crowd again), so throwing one out never pays. The protons and neutrons shed are caught by the ash around. Unlike pairs fill in between: gluorine with oitrogen or pxygen ends at tilicon or element 18, by the same drops.</p>
  <p><span class="tag follows">rough</span> It doesn't go on doubling. Element 20 with itself would need {NU_HV20['T']/1e9 if NU_HV20 else 0:.0f} billion K, but well before that light breaks nuclei apart and rebuilds them, as it does in our silicon burning once kT reaches about a thirtieth of the binding per nucleon (ours: 8.8 MeV, about 3.4 billion K). 4D binds {min(p['ba'] for p in NU_HVP) if NU_HVP else 0:.0f}–{max(p['ba'] for p in NU_HVP) if NU_HVP else 0:.0f} MeV per nucleon, so that happens from {min(p['Tnse'] for p in NU_HVP)/1e9 if NU_HVP else 0:.0f}–{max(p['Tnse'] for p in NU_HVP)/1e9 if NU_HVP else 0:.0f} billion K. Equilibrium with equal protons and neutrons ends where binding per nucleon peaks for them, as ours ends at nickel-56, which decays to our iron: in 4D at mass {min(p['A'] for p in NU_HVP) if NU_HVP else 0}–{max(p['A'] for p in NU_HVP) if NU_HVP else 0}, the drop's most bound nucleus, element {min(p['Z'] for p in NU_HVP) if NU_HVP else 0} to {max(p['Z'] for p in NU_HVP) if NU_HVP else 0} (a first estimate: equilibrium spreads over a band, made as elements 132–139 and decaying along its mass to 116–122, computed in paper 4), inside the 140 elements now solved (the table's sixth row) and the 232 an atom can hold. </p>
  {f'''<p><span class="tag computed">computed</span> <b>Equilibrium, solved.</b> Nuclear statistical equilibrium over every nucleus between the drip lines, {min(r['n'] for r in NSE['four']):,}–{max(r['n'] for r in NSE['four']):,} of them per force: Saha's equation for nuclei, the thermal wavelength's power d/2 carrying the dimension, the trusted liquid drops' masses (no shell or pairing terms: none were computed for 4D). The check, ours, the same way on our own liquid drop: at a millionth of nuclear density it ends at <b>element {NSE_at(NSE_ours(1e-6),0.43)['topNucleus'][0]}, mass {NSE_at(NSE_ours(1e-6),0.43)['topNucleus'][1]}</b> (titanium-44), where the measured endpoint is nickel-56, element 28: without shell terms a liquid drop misses the magic 28 by six elements. In 4D, at a millionth of nuclear density and kT 1 MeV (12 billion K), the commonest nucleus with equal protons and neutrons, and with a neutron excess (Y<sub>e</sub> 0.45), and the temperature where light starts winning (heavy nuclei under 95% of the mass):</p>
  <table class="sys"><tr><th>force, strength</th><th>equal protons and neutrons</th><th>Y<sub>e</sub> 0.45</th><th>broken up from</th></tr>{"".join(NSE_row(r) for r in NSE_four(1e-6,0.5))}</table>
  <p><b>4D's deep burning ends at element {min(NSE_Z)} to {max(NSE_Z)}</b> ({min(NSE_Z45)} to {max(NSE_Z45)} with a neutron excess), where ours ends at element 26–28: the sixth row of <a href="table.html#table">the table</a>, its f block for the weaker forces, the end of its d block and its p block for the stronger. The spread is the forces' uncertainty, and by the check, the missing shell terms could move it by a tenth or so. <b>So fusion in 4D runs about five times further up the table than ours</b>: a star's last ash is a rare earth, a heavy transition metal or a heavy p-block element, not iron. Hotter than 2–3 MeV light breaks it into protons and, at the lower forces, helium-4. Paper 4 follows the freeze-out and the decay: the band is made as elements 132–139 and decays along its mass to 116–122, the ash of an exploding 4D core. There is no neutron capture past it: light 4D nuclei hold equal protons and neutrons too hard for stars to have spare neutrons.</p>''' if NSE.get('four') and NSE.get('ours') else ''}
  {DC_text()}
  <p>How a heavy core takes its ash lighting decides what comes out. A core that burns while held up by its heat regulates itself, as our heavy stars burn carbon and oxygen; one held up by squeezed electrons can't expand to cool, so its burning runs away, as in our white dwarfs that explode. <span class="tag computed">computed</span> <span class="tag follows">rough</span> At the moment a contracting core first reaches its ash's temperature, how squeezed its electrons are (their Fermi energy over kT: well above 1, the pressure ignores the temperature) and how tightly the core is bound, per nucleon (the gas polytrope above; gravity's strength drops out):</p>
  <table class="sys"><tr><th>core (× M_Ch)</th><th>Fermi energy ÷ kT</th><th>bound by (MeV per nucleon)</th></tr>{"".join(NU_rwrow(m) for m in NU_RW.get("ms",[]))}</table>
  <p class="read">Over the ash elements 8 to 12. The check, ours: carbon lights at 0.6 billion K with the electrons at {min(c['psi'] for c in NU_RWO) if NU_RWO else 0:.1f}–{max(c['psi'] for c in NU_RWO) if NU_RWO else 0:.1f} times kT, in cores bound by {min(c['bind'] for c in NU_RWO) if NU_RWO else 0:.2f}–{max(c['bind'] for c in NU_RWO) if NU_RWO else 0:.2f} MeV per nucleon: at most mildly squeezed: our heavy stars burn it calmly, and the lighter ones that light it at all in flashes, as stellar models have it.</p>
  <p><b>A 4D core lights its ash deeply degenerate</b> up to about 1.1 times the Chandrasekhar mass, its electrons tens of times kT: to reach billions of kelvin it has to be squeezed far past where ours light carbon. Even at twice the mass it's as squeezed as our lightest carbon-lighting cores. And the first fusion alone releases {min(NU_RWQ) if NU_RWQ else 0:.0f}–{max(NU_RWQ) if NU_RWQ else 0:.0f} MeV per nucleon, {NU_RWR[0]:.1f} to {NU_RWR[1]:.0f} times what holds the core together, before equilibrium adds more. <span class="tag follows">follows</span> <b>So a 4D core near the Chandrasekhar mass most likely blows itself apart when its ash lights</b>, as our exploding white dwarfs do on a tenth of that energy, and throws out what it burns to, rather than collapsing and keeping it. </p>
  <p>How far it burns before it flies apart decides what it throws out. <span class="tag computed">computed</span> <span class="tag follows">rough</span> Each layer of the core takes the burning's energy as heat, shared by its electrons, its nuclei and its light (4D light holds energy as T⁵); hot enough for equilibrium it ends as this world's iron, hot enough to fuse the ash as the rock row, else unburnt. The check, ours: a white dwarf exploding at its real density, 2–3 × 10⁹ g/cm³, comes out {(f'{NU_exours(1)[0]:.0f}' if round(NU_exours(1)[0])==round(NU_exours(1)[1]) else f'{NU_exours(1)[0]:.0f}–{NU_exours(1)[1]:.0f}')}% nickel, as Arnett found burning one at full density in 1969, where real ones make about 0.6 of their 1.4 solar masses. They make less because a slow flame first spreads the star out: <span class="tag choice">choice</span> taking every density thirty to a hundred times lower first, as our delayed-detonation models find, gives ours {NU_exours(100)[0]:.0f}–{NU_exours(30)[1]:.0f}% nickel and {NU_exours(30)[2]:.0f}–{NU_exours(100)[3]:.0f}% the silicon group, bracketing what's seen. The same spreading taken in 4D, what an exploding core throws out (over the ash elements 9 to 12 and the spreading), at the Chandrasekhar mass and, for comparison, for cores the model lets stand above it:</p>
  <table class="sys"><tr><th>core (× M_Ch)</th><th>this world's iron</th><th>the rock row</th><th>unburnt ash</th></tr>{"".join(NU_exrow(m) for m in (0.9999,1.01,1.05,1.1))}</table>
  <p><b>An exploding 4D core burns almost all of itself, to equilibrium</b>: so much energy goes in that even the spread-out outside burns, and only a few percent of ash is left. A 4D core reaches its ash's lighting temperature only within a few parts in ten thousand of the Chandrasekhar mass, so every core that grows to the limit lights there, at the first row's density, and becomes this world's equilibrium. The rows above the limit are cores that can't stand there: contracting hot, they would light less squeezed and stop at fusing the ash into the rock row. They show how much it matters how far the core spreads before it burns: the rock row would take over only if a 4D core spread out a hundred to a thousand times more than ours do. (Until 2026-11-24 this page took those rows for cores that grow past the limit, and said a core a tenth above it makes mostly the rock row.) </p>
  <p><span class="tag computed">computed</span> <b>Equilibrium here is a band, not one nucleus.</b> On the trusted drop at the exploding core's density and as it cools, it makes nuclei of mass {NU_NSE['massRange'][0]}–{NU_NSE['massRange'][1]}, most of them elements {NU_NSE_B[0]}–{NU_NSE_B[1]}, with about as many protons as neutrons; nothing is left free. Like our nickel-56 those are proton-rich, and each decays along its mass to 4D's stable line, about {NU_NSE_MEV:.1f} MeV a nucleon, ending mostly as elements {NU_NSE_A[0]}–{NU_NSE_A[1]}. No alpha decay, fission or proton emission is open there. Where the band sits rests on the drop's reach, the least certain step (the check above: anywhere from about element 100 to 250). </p>
  <p><span class="tag computed">computed</span> <b>Which stars get there, at each G.</b> The main sequence (<a href="stars.html#mainseq">chapter 16</a>) gives each star's stirred core, the part a zone burns through and leaves as ash: {min(NU_COQ)*100 if NU_COQ else 0:.0f}–{max(NU_COQ)*100 if NU_COQ else 0:.0f}% of the star from the Chandrasekhar mass up (ours, checked: 19% at 2.5 solar masses, 30% at ten). <span class="tag choice">choice</span> Shell burning grows the core by half again or doubles it afterwards; a core that reaches the Chandrasekhar mass explodes as above; a lighter one stays a dead star, its ash coming back only through winds (3% or 30% of it); our mass function or a top-heavy one; ten billion years. What the gas then gets back:</p>
  <table class="sys"><tr><th>G</th><th>stars explode from (× M_Ch)</th><th>the first after (years)</th><th>this world's iron</th><th>rock row / unburnt ash</th></tr>{"".join(NU_corow(g) for g in (1e-8,1e-11,1e-14,1e-17,1e-20,1e-23))}</table>
  {NU_aged_text()}
  <p><b>Where heavy cores explode, they dominate what comes back</b>: this world's equilibrium band, with the hydrogen-and-helium ash a minority, since the lighter stars keep their ash locked in dead stars. The first explosions come within years at strong gravity and after a billion or two at 10<sup>−20</sup>, never within ten billion below about 10<sup>−22</sup>. <span class="tag follows">follows</span> So the gas a planet forms from gets very heavy elements, far down the table, with pxygen, gluorine and oeon from the winds, and almost none of the rock row: what this world's rock would be made of is open. If the core doesn't grow past its stirred size, no star up to five times the Chandrasekhar mass explodes, and only the heavier ones up to light's limit (about seven to nine) could: those aren't solved yet. <span class="tag open">open</span> How much a 4D core grows after the main sequence and how much its winds carry off, which set the shares above; whether the spreading ours need holds in 4D, where the flame carries ten times the energy; cores of one and a half times the mass and more, which light less squeezed and may flash rather than explode; and the chemistry of elements past 78.</p>
</section><h3>How far a table can go</h3>
  <p><span class="tag computed">computed</span> A heavy nucleus pulls its innermost electron so hard that, relativistically, the electron's level sinks into the sea of negative energies: past that charge, an atom can't be neutral. Dirac's equation in four dimensions has our radial form with the spin–orbit number moved by the extra direction, and its non-relativistic limit is 4D hydrogen (<a href="hydrogen.html">chapter 6</a>). Round a point nucleus the innermost level fails at Zα = 3/2, element 205 (ours: Zα = 1, element 137). With a nucleus of its real size, solved: <b>ours dives near element {NU_DZ["3"]:.0f}</b> (the literature: 170–173), <b>4D's near element {NU_DZ["4"]:.0f}</b>. So a 4D table could run to about {NU_DZ["4"]:.0f}, and the 78 solved here are not its end: 4D's nuclei, held by the crowd, hold together far past that, and it's the electrons that stop the table.</p>
</section>
<section id="nucnext">
  <h3>What's computed and what's open</h3>
  <p>Computed and checked on ours: the strength window (both forces), helium-4 (exact, both forces), nuclear matter (the deuteron exactly; ours saturating with one fitted strength), helium-4 clusters (one factor calibrated on beryllium-8, near its natural value), the helium-4 ladder (two-body, every sign right on ours), Dirac's limit. Chosen: the force's strength (the window's requirement) and the three-nucleon force's range (the uncertainty band). Rough: where binding peaks, and each rung's burning temperature. Computed as first estimates, on the road to a 4D Earth: odd nuclei and the protons' climb, hydrogen and helium burning together, and what stars give back, with declared choices for the star mix. <span class="tag open">open</span> <b>The rock's elements, and this world's iron.</b> What the stars give back, aged and exploded (paper 4), is almost all the equilibrium band, elements 116–122, with a little light ash (gluorine, oeon, pxygen) and a trace of the rock row. So what this world's rock and oceans are made of turns on the band's chemistry, which is not yet computed. Also open: proton + proton in 4D (borrowed whole from ours, and it tips oitrogen against pxygen), a spin–orbit force for mass 5, the clock (gravity's law), how neutron-rich 4D nuclei can be, and nuclei past helium solved properly, not as clusters.</p>
</section>
'''
