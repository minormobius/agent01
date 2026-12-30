import json,sys
p0,o0,p1,out=sys.argv[1:5];a=sorted(json.load(open(p0))['patch']);b={f:k for k,f in enumerate(sorted(json.load(open(p1))['patch']))};json.dump({'order':[[b[a[x]],b[a[y]]] for x,y in json.load(open(o0))['order']]},open(out,'w'))
