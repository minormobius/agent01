import re,collections,sys
D=collections.defaultdict(lambda:[0,0,0,[0,0],[0,0],[0,0],0,0,0])
for l in open(sys.argv[1]):
    m=re.match(r'in_\w+_([\d.]+)/.*usable (\d+) onesigned (\d+) \| both1 (\d+)/(\d+) far ([\d.]+) \| mixed1 (\d+)/(\d+) far ([\d.]+) \| neither (\d+)/(\d+) far ([\d.]+)',l)
    if not m: continue
    r=D[m[1]]; r[0]+=1; r[1]+=int(m[2])>0; r[2]+=int(m[3])>0
    for c in range(3):
        r[3+c][0]+=int(m[4+3*c]); r[3+c][1]+=int(m[5+3*c]); r[6+c]=max(r[6+c],float(m[6+3*c]))
for h,r in sorted(D.items(),reverse=True): print('rise',h,'stars',r[0],'fillable',r[1],'fillable one-signed',r[2],'| both one-signed: ok %d/%d widest %.3f'%(*r[3],r[6]),'| one of two: %d/%d %.3f'%(*r[4],r[7]),'| neither: %d/%d %.3f'%(*r[5],r[8]))
