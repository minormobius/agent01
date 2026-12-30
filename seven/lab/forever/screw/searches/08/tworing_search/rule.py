import jax, jax.numpy as J, numpy as np
jax.config.update('jax_enable_x64',True)
R5=5**.5
def sq(x): return J.sqrt(J.maximum(x,1e-24))
def L(x): return (x-1)/(1+x)
def S(x): return 2*x/(1+x*x)
def K(t,g,th):
    """payment along one edge; t common projected speed, g target speed/root speed, th signed fold"""
    g=J.maximum(g,1e-9); m=J.minimum(g,1.); a=J.abs(t)/m; r=J.minimum(g,1/g); w=a*J.sqrt(r); D=-J.sign(t)*th
    P=.9182*L(r)-.0482*L(r**2)+.0313*L(r**6)+a*(.4732*L(J.sqrt(r))-.0643*L(r**2))-.4292*a*a*L(r**6)
    R=1.0686*J.maximum(w,1e-12)**(19/12)-.1436*w**4-.1648*a-.052*a**3+(1.4783*S(r)*a+(1.1094+.4933*S(r**.25))*a*a)/J.pi
    return 1+J.where(g<=1,P,-P)+D*R
def F(t,g,th,s=.25):
    k=K(t,g,th); return J.minimum(k,J.minimum(1.,J.maximum(g,1e-9))**s*k)
def star(b,V,U):
    """unit rays b (7,3) outward, neighbour velocities V, root velocity U. returns t,g,phi,theta normalised at root"""
    u=J.sqrt(U@U); d=U/u; t=b@d; n=J.roll(t,-1)
    N=J.cross(b,J.roll(b,-1,0)); Jn=N@d              # signed; >=0 for one-sided
    phi=J.arctan2(Jn,.5-t*n)
    p=J.roll(t,1); Jp=J.roll(Jn,1)
    th=J.arctan2(n-t/2,Jn)+J.arctan2(p-t/2,Jp)
    g=J.sqrt((V*V).sum(-1)+1e-30)/u
    return t,g,phi,th
def B(b,V,U,s=.25):
    t,g,phi,th=star(b,V,U); return R5-7+F(t,g,th,s).sum()
