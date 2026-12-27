"""Independent boundary matching for the word ABABCBC. No graph generator."""
from collections import Counter
from itertools import permutations

def before(i): return i-1 if i%7 else i+6
def ok(enter,leave):
    # Arc 1 and arc 4 have negative orientation around ABC.
    points=[before(i) if i%7 in (1,4) else i for i in enter]
    points.extend(i if i%7 in (1,4) else before(i) for i in reversed(leave))
    stack=[]
    for v in points:
        if stack and stack[-1]==v: stack.pop()
        else: stack.append(v)
    return not stack

counts=Counter()
for ca in ((6,13),(13,6)):
    left=[q for q in permutations((0,1,2,7,8,9)) if ok(ca,q)]
    right=[q for q in permutations((3,4,5,10,11,12)) if ok(q,ca)]
    print('CA',ca,'left',len(left),'right',len(right))
    for ab in left:
        for bc in right:
            if not ok(ab,bc): continue
            rows=[ab]*3+[bc]*3+[ca]
            s=''.join('+' if (q.index(i)<q.index(i+7))!=(i in (1,4)) else '-'
                      for i,q in enumerate(rows))
            for i in (0,2,3,5): assert s[i]==s[6]
            for i in (1,4):
                for k in (i,i+7):
                    a,b,c=[rows[i].index(v) for v in (k-1,k,k+1)]
                    assert min(a,c)<b<max(a,c)
            counts[s]+=1
print(sum(counts.values()),dict(sorted(counts.items())))
assert sum(counts.values())==72
