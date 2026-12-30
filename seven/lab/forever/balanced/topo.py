"""Write a strip's combinatorics for balance_search.cpp: python3 topo.py WIDTH"""
import sys
from strip import build, topology
k=int(sys.argv[1]); B,P=build(k); D=topology(k,B,P)
print(k,len(P),len(B))
for v,p in enumerate(P): print(D[v],len(p),*[x for q in p for x in q])
for f in B: print(int(max(D[t] for t,_ in f)==k),*[x for q in f for x in q])
