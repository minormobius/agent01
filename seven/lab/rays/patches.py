"""Optional numerical control with Claude's oriented two-ring patch data."""
import sys
import numpy as np
from cut import ray_key, separate

sample = np.load(sys.argv[1])
X,U = sample['X'],sample['U']
all_rows = []
for x,u in zip(X,U):
    # disk(2) numbers the first seven neighbors in cyclic order.
    e = x[1:8] - x[0]
    assert np.max(np.abs(np.linalg.norm(e,axis=1)-1)) < 1e-4
    assert np.max(np.abs(np.linalg.norm(e-np.roll(e,1,axis=0),axis=1)-1)) < 1e-4
    assert np.linalg.norm(u[0]) > 0
    keys = [ray_key((v @ u[0])**2, u[0] @ u[0], w @ w) for v,w in zip(e,u[1:8])]
    rows = [(keys[i-1],keys[i],1) for i in range(7)]
    assert separate(rows)[0] == 0
    all_rows.extend(rows)
assert separate(all_rows)[0] == 0
print(len(X),'whole root stars,',len(all_rows),'sectors, maximum W = 0')
