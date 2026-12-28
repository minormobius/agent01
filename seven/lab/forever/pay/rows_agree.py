"""The prover's rule (corner_row.cpp) against three_rows.py's, ray by ray, on corners of each kind.
    MENU=LOSEQ ANY=1 python3 rows_agree.py <payments.json> <corner_row> <corner_row built with -DRAYS=5>"""
import sys,os,subprocess,tempfile; HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE); S=tempfile.mkdtemp()+'/'; js,B7,B5=sys.argv[1:4]; sys.argv=['x']; from three_rows import *
c=np.array(json.load(open(js))['c']); r=np.random.default_rng(4)
for k in 'VWE':
    subprocess.run([sys.executable,HERE+'/rows_rule.py',js,k,S+'a.rule'],check=True); X=fill(k,r,300,[.25])[:,:-1]; J=5 if k=='V' else 7; ok,t,th,g=seven(X,J); g=np.maximum(g,1e-9); ray={'V':(0,1,2,1,0),'W':(0,1,2,2,1,0,0),'E':(0,1,2,1,0,3,3)}[k]; P={'W':PW,'E':PE,'V':np.array([0,1,1-2*RHO,1,0])}[k]; lab={'V':{1:0,2:1,3:0},'W':{1:2,4:2,2:0,3:0},'E':{1:2,3:2,2:1}}[k]; G=K(t,th,g)[0]-1+P
    for j,e in lab.items(): G[:,j]+=(feats(t[:,j],th[:,j],g[:,j],.25)*SG[k,e])@c[e*NF:(e+1)*NF]
    if k=='V': G[:,[0,4]]=0
    G=np.where(G>0,np.minimum(1,g)**.25*G,G); open(S+'a.pts','w').write('\n'.join('%d %.17g %.17g %.17g'%(ray[j],t[i,j],th[i,j],g[i,j]) for i in range(len(X)) for j in range(J))); o=np.array(subprocess.run([(B5 if J==5 else B7),'rule','.25','0','0',S+'a.pts'],env=dict(os.environ,RULE=S+'a.rule'),capture_output=True,text=True).stdout.split(),float).reshape(-1,J)
    print(k,'prover minus formula: least %.2e largest %.2e, over %d rays; row value agrees with val() to %.1e'%((o-G).min(),(o-G).max(),o.size,np.abs(G.sum(1)-val(k,np.column_stack([X,.25*np.ones(len(X))]),c)).max()))
