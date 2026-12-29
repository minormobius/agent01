"""Rational constants. Inputs are the margins of the paper's single-face certificates."""
from fractions import Fraction as F
pi=F(22,7)
goal=F(1,10000)
lo,hi=F('.259464695'),F('.261165890')
t=(F('.26')-lo)/(hi-lo)
# Use t(1-t) <= 1/4 over the entire retained interval.
chord=-3*goal+12*goal*t-F('2.27')*((hi-lo)/lo)**2/4
assert chord>0 and 3*goal>F('2.27')*F('.02')**2/4
assert pi*F(5,7)+F('.974')*pi<6
def ratio(delta,margin):
    a=7*(margin-7*delta)-7*pi*delta
    b=6*pi/7+F('.974')*pi+7*pi*delta
    assert a>0 and b<6
    return b/(a+b)
for e,d in [(F('1e-7'),F('1e-6')),(F('1e-7'),F('3e-7'))]:
    # exp(2e)-1 <= 2e/(1-2e).
    assert 2*e/(1-2*e)<d
    assert ratio(d,goal)<F('.99991') and ratio(d,F('.023'))<F('.975')
    assert 24+3*pi*(1+d)<34
    print('delta',d,'contraction upper bounds',float(ratio(d,goal)),float(ratio(d,F('.023'))))
assert F('.99991')**19999 * 4<1
# Count each shared child once by choosing one of the two parents consistently.
# The positive linear functional 100*private + 62*shared grows by <= 131/50.
gamma=F(131,50)
assert 2*100+62<=gamma*100 and 100+62<=gamma*62
q=F('.999883')
assert ratio(F('3e-7'),goal)<q
assert 999883**24997 * 131**3 < 10**(6*24997) * 50**3
print('first chord slack at least',float(chord),'new last power',F(1,4)*F(24997,25000))
# Feasible coverage multiplicities in the winding test, including repeated pole visits.
assert {m for m in range(1,15) for n in range(m) for s in range(m)
        if m<=n+1 and m<=s+1 and n+s<m}=={1}
