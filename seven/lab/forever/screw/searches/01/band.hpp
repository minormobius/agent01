// Shared by the standalone integer replays rhombus.cpp and collar.cpp.
#pragma once
#include <algorithm>
#include <array>
#include <cassert>
#include <cmath>
#include <cstdio>
#include <cstring>
#include <vector>
using namespace std;
#ifdef NDEBUG
#error Enable assertions
#endif

// Inclusive endpoints scaled by Q. Square root estimates are corrected
// by integer comparisons. No floating point comparison decides a box.
using Z = long long;
using W = __int128;
constexpr Z Q = 1LL << 30;

Z quot(W x,Z y){
    assert(y>0);
    W v=x/y-(x%y<0);
    assert(v>-(W(1)<<54) && v<(W(1)<<54));
    return (Z)v;
}
Z root(Z x){
    assert(x>=0);
    W t=W(x)*Q;
    Z v=(Z)sqrt((double)t);
    while(W(v)*v>t)--v;
    while(W(v+1)*(v+1)<=t)++v;
    assert(W(v)*v<=t && W(v+1)*(v+1)>t);
    return v;
}
struct I{
    Z l,h;
    I(int x=0):l(Q*x),h(l){}
    I(Z a,Z b):l(a),h(b){}
    bool trim(I a){ l=max(l,a.l); h=min(h,a.h); return l<=h; }
    Z size()const{return h-l;}
    I operator-()const{return {-h,-l};}
};
I frac(int x,int y){return {quot(W(x)*Q,y),-quot(-W(x)*Q,y)};}
I operator+(I x,I y){return {x.l+y.l,x.h+y.h};}
I operator-(I x,I y){return x+(-y);}
I operator*(I x,I y){
    W a=W(x.l)*y.l,b=W(x.l)*y.h,c=W(x.h)*y.l,d=W(x.h)*y.h;
    return {quot(min({a,b,c,d}),Q),-quot(-max({a,b,c,d}),Q)};
}
I operator/(I x,I y){
    assert(y.l>0);
    return {quot(W(x.l)*Q,x.l>0?y.h:y.l),-quot(-W(x.h)*Q,x.h>0?y.l:y.h)};
}
I sq(I x){
    I z=x*x;
    z.l=max(Z(0),z.l);
    return z;
}
I rt(I x){assert(x.h>=0);return {root(max(Z(0),x.l)),root(x.h)+1};}
I half=frac(1,2), rad=frac(3,4), unit(-Q,Q), light(-4*Q,4*Q);
struct V{I x,y,z;};
V operator-(V a,V b){return {a.x-b.x,a.y-b.y,a.z-b.z};}
V cross(V a,V b){return {a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
I dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
I len(V a){return sq(a.x)+sq(a.y)+sq(a.z);}

struct Tip{I s,h;};
// A shape box uses A, tip 0 parameter s, and signed midpoint gap skew.
I skew;
I D,U,VV;
V vec(Tip t){
    I p=U*(half*D-skew*t.h)+VV*t.s;
    I q=VV*(half*D+skew*t.h)+U*t.s;
    return {p,q,D*t.h};
}

// Demand dot(n,(-u,-v,1)) >=0.
bool contract(V n,I& u,I& v){
    if((n.x*u+n.y*v).l>n.z.h)return false;
    // A slope interval may straddle zero. Only trim when sign is certain.
    auto cut=[](I a,I b,I& x){
        if(a.l>0 && W(x.h)*(b.h>=0?a.l:a.h)>W(b.h)*Q)x.h=min(x.h,quot(W(b.h)*Q,b.h>=0?a.l:a.h));
        if(a.h<0 && W(x.l)*(b.h>=0?a.h:a.l)>W(b.h)*Q)x.l=max(x.l,-quot(W(b.h)*Q,b.h>=0?-a.h:-a.l));
        return x.l<=x.h;
    };
    return cut(n.x,n.z-n.y*v,u)&&cut(n.y,n.z-n.x*u,v);
}

// A displacement d from a near contact P to H, divided by
// (1 - |P-Q|^2)/2. Both are unit distances from R and E.
bool ratio(V P,V H,V R,V E,V Q0,V& out){
    V f=H-R,g=P-R;
    V n=cross(E-R,{f.x+g.x,f.y+g.y,f.z+g.z});
    I den=dot(n,R-Q0);
    if(den.h<0){den=-den;n={-n.x,-n.y,-n.z};}
    if(den.l<=Q/100)return false;
    out={n.x/den,n.y/den,n.z/den};
    return true;
}

bool block(array<V,4> m,I u,I v){
    V w={-u,-v,1};I s=rt(len(w));
    int narrow=0;
    for(int i=0;i<4;i++){
        V p=m[(i+1)%4]-m[i],q=m[(i+3)%4]-m[i];
        I d2=len(p-q);
        if(d2.l<=0||d2.h>=2*Q)continue;
        I num=dot(cross(p,q),w);
        I den=1-half*d2-(dot(p,w)*dot(q,w))/sq(s);
        if(den.l<=0)continue;
        // tan(angle) < |p-q|/2 and < 1/2.
        I bound=den*s*half;
        if(max(num.h,-num.l)<min(bound.l,(bound*rt(d2)).l)){
            if(num.l>=0||++narrow>=2)return true;
        }
    }
    return false;
}

// For a reference W=(-u,-v,1), compare each slope of a unit vector
// within 1/20000 of W/|W|. Here |W|<15. See local.md.
I slopeError(I u,I v){
    I sqnorm=1+sq(u)+sq(v);
    Z b=(sqnorm/19985).h;
    return {-b,b};
}
