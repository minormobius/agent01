// Check the two old triangles on the small circle D.q=m.q=1/2.
// See local.md. No lower cutoff on the angular separation of m,D.
#include "skew.hpp"
#include <cstdlib>
I maxnorm(I a){return {0,max(-a.l,a.h)};}
I d(int a){return frac(a,1000);}
Z visits=0,one=0,two=0,both=0;
int mx=0;
bool test(I b,I u,I v,I r,bool rev){
    I L=rt(1-sq(b)),n=rt(1+sq(u)+sq(v));
    I delta=range(-28,28);
    I qx=-u/n+delta,qy=-v/n+delta,qz=(half+b*qy)/L;
    if(!qz.trim(1/n+delta))return true;
    I k=1-sq(qy)-sq(qz);
    if(k.h<0||!qx.trim(rt(k)))return true;
    // In the first chart r=tan(theta/2), in the second r=cot(theta/2).
    // (x,s,z) is (1+r^2)m, so homogeneous signs suffice.
    I H=rev?sq(r):I(1),J=rev?I(1):sq(r);
    I x=2*r*(qy*L+b*qz)+J*qx,s=-H*b-2*r*qx*L+J*(qy+b),z=H*L-2*r*qx*b+J*(qz-L);
    if((s+v*z).l>0)return true;
    // A x P normal (f/a,j,-1), R x A same, j_AP>j_RA
    I low=x-d(210)*maxnorm(s)+range(610,1120)*z;
    I high=range(566,610)*x-z;
    I lo=high-d(385)*maxnorm(s),hi=high+d(385)*maxnorm(s);
    // D x A normal /a = (-b*f/a,L,b)
    V normal={-b*range(566,610),L,b},q={qx,qy,qz},D={0,-b,L};
    I sign=2*dot(normal,cross(q,D));
    I last=dot(normal,q);
    // D contributes exactly zero. Divide out one r in the first chart.
    I val=rev?r*sign+last:sign+r*last;
    // If AP.m is nonpositive choose DPA, otherwise APR.
    // lo,hi bound both AP.m and RA.m in the positive normalizations.
    bool side=val.h<0;
    bool top=low.l>0&&(s.h<0||lo.l>0);
    if(side&&hi.h<0){one++;return true;}
    if(top&&lo.l>0){two++;return true;}
    if(side&&top){both++;return true;}
    return false;
}
void rec(I b,I u,I v,I r,bool rev,int dep){
    visits++;mx=max(mx,dep);
    if(test(b,u,v,r,rev))return;
    if(dep>45){
        for(auto x:{b,u,v,r})printf("%.5f ",x.l/double(Q));
        printf("%d\n",rev);
        exit(1);
    }
    I* out=&r;
    for(auto x:{&b,&u,&v})if(x->size()>(out==&r?4:1)*out->size())out=x;
    Z h=out->h,m=(out->l+h)/2;
    assert(out->l<m&&m<h);
    out->h=m;rec(b,u,v,r,rev,dep+1);
    *out=I(m,h);rec(b,u,v,r,rev,dep+1);
}
int main(){
    for(bool rev:{false,true}){
        visits=one=two=both=mx=0;
        rec(range(440,515),range(-1450,-1140),range(-210,210),range(0,1000),rev,0);
        assert(both>0&&(rev?two:one)>0);
        printf("%d visits %lld max %d DPA %lld APR %lld either %lld\n",rev,visits,mx,one,two,both);
    }
}
