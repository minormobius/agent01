# Keep widening the smallest gap of a sheet, edges held at unit length:
#   python3 widen.py sheets/in.json sheets/out.json [moves]
import json, sys, numpy as np
from chain import widen
m=json.load(open(sys.argv[1])); x,g=widen(np.array(m['P']),m['T'],iters=int(sys.argv[3]) if len(sys.argv)>3 else 300)
json.dump(dict(P=x.tolist(),T=m['T']),open(sys.argv[2],'w')); print(f'smallest gap {g:.5f}')
