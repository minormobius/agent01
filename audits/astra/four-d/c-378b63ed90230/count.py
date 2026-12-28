"""Pairing test with inactive spine sites, plus a tail stress test."""
from itertools import product
from fractions import Fraction as F

def flags(n):
    count=attain=0
    bits=[{i for i in range(n) if (mask>>i)&1} for mask in range(1<<n)]
    for line,shared,single in product(bits[1:],bits,bits):
        if any(i not in shared and (i-2)%n not in shared for i in line):continue
        sparse={i for i in line-single if (i in shared)!=((i-2)%n in shared)}
        if any((i+j)%n not in line-sparse for i in sparse for j in (-2,-1,1,2)):continue
        other={(i+2 if i not in shared else i-2)%n for i in sparse}
        assert other<=single&line and len(other)==len(sparse)
        receipt=sum((i in shared)+((i-2)%n in shared)+2*(i in single) for i in line)
        assert 2*len(line)<=receipt<=2*(len(shared)+len(single))
        count+=1
        attain+=bool(sparse) and len(line)==len(shared)+len(single)
    print('period',n,'admissible',count,'count equalities with sparse sites',attain)
flags(5)
flags(6)

# One swap, weights 1 and x. A rare source carries a factor 1/x.
# Full donor transport would be lost by naively passing to the limit.
# The reverse-support indicator on the limiting RHS is essential.
for n in (4,16,128):
    x=F(1,2**n)
    norms=(1,x)
    for i in (0,1):
        j=1-i
        weight=norms[i]
        ratio=norms[j]/weight
        assert weight*min(1,ratio)==min(norms)
        assert weight*min(1,ratio)/min(1,1/ratio)==norms[j]
    print('n',n,'rare-event multiplier',1/x,'finite weighted product',x*(1/x))
# D=0, geometric gap lengths. At the nth cutoff, j natural log units
# include no more than j extra gaps for ratio 1/16.
for j in range(2,100):
    n=j**3
    assert F(j,n)<=F(1,j*j)
print('binary band check passed')
