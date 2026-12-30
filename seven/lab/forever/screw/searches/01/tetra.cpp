// Replay for twofold.md. The two opposite apices of a tetrahedral
// face are Q0 and F. P is the origin. The folded edge is RE.
#include "band.hpp"
#include <cstdlib>
V operator*(I a,V b){return {a*b.x,a*b.y,a*b.z};}
V operator+(V a,V b){return {a.x+b.x,a.y+b.y,a.z+b.z};}
I h=rt(rad);
V S={1,0,0},G={half,h,0},Q0={half,h/3,rt(frac(2,3))},F={half,h/3,-rt(frac(2,3))};
int visits=0,depth=0;
bool maybe(V R,V E,V apex){
    // Oriented faces PSF, SQG, QRP, EPF, FSG, GQP.
    V n[]={cross(S,apex),cross(Q0-S,G-S),cross(Q0,R),
           cross(apex,E),cross(S-apex,G-apex),cross(G,Q0)};
    // w is close to the plane of R and E. Scale its projection
    // so the largest component in the orthonormal basis is +/-1.
    V A=R,B=(1/h)*(E-half*R);
    for(int k=0;k<2;k++){
        for(int s:{-1,1}){
            bool ok=true;
            I t=unit,zero=0;
            for(auto r:n){
                if(!contract({-dot(B,r),0,s*dot(A,r)+frac(1,5000)},t,zero)){ok=false;break;}
            }
            if(ok)return true;
        }
        swap(A,B);
    }
    return false;
}
bool branch(I t,int sign){
    I x=sign*rt(1-sq(t));
    V R=half*Q0+t*(S-half*Q0)+x*cross(Q0,S);
    // Intersect the unit sphere with E.R=E.F=1/2.
    I k=dot(R,F);
    if(!k.trim(I(-Q/2,Q)))return false;
    if(k.h>=Q)return true;
    I a=half/(1+k);
    V m=a*(F+R),p=rt((1-a)/(1-sq(k)))*cross(F,R);
    return maybe(R,m+p,F)||maybe(R,m-p,F);
}
void rec(I t,int sign,int d){
    visits++;depth=max(depth,d);
    if(!branch(t,sign))return;
    if(d>26){
        printf("bad %d %.9f %.9f\n",sign,t.l/double(Q),t.h/double(Q));
        exit(1);
    }
    Z m=(t.l+t.h)/2;
    assert(t.l<m&&m<t.h);
    rec({t.l,m},sign,d+1);rec({m,t.h},sign,d+1);
}
int main(){
    // Permit the second apex to coincide with Q0 on this one control.
    // Here both opposite hinges shut and w=Q0-G survives.
    assert(maybe(Q0-S,Q0-G,Q0));
    for(int s:{-1,1}){
        visits=depth=0;
        rec(unit,s,0);
        printf("sign %d visits %d depth %d\n",s,visits,depth);
    }
}
