// Four closing equations for the second cover in skew.md.
#pragma once
#include "band.hpp"
I range(int lo,int hi){return {frac(lo,1000).l,frac(hi,1000).h};}
I mid(I a){Z b=(a.l+a.h)/2;return {b,b};}
I sym(I a){Z b=max(a.h,-a.l);return {-b,b};}
I part(I a,I b){assert(b.l>0||b.h<0);return b.l>0?a/b:(-a)/(-b);}
bool small(I a){return a.l<Q/64 && a.h>-Q/64;}
struct G{I a,s,k;};
G operator+(G a,G b){return {a.a+b.a,a.s+b.s,a.k+b.k};}
G operator*(I b,G a){return {b*a.a,b*a.s,b*a.k};}
struct Pt{I s,h;};
Pt center(Pt x,bool top){
    if(top){I h=mid(x.h);return {-rt(rad-sq(h)),h};}
    I s=mid(x.s);return {s,rt(rad-sq(s))};
}
struct Row{
    I m,n,d;
    bool ok(Pt y){I t=m*y.s+n*y.h-d;return t.l<=0&&t.h>=0;}
};
struct Shape{
    I a,k,D,U,Vv,g;
    Shape(I A,I K):a(A),k(K),D(rt(1-sq(k))),U(rt(a)),Vv(rt(1-a)),g(rt(a*(1-a))){}
    Row line(bool flip,Pt x){
        I B=flip?1-a:a,t=flip?-k:k;
        return {(2*B-1)*x.s+g*(2*t*x.h-D),
            2*g*t*x.s+(1-2*B*sq(t))*x.h+B*D*t,
            (1+2*B*(1-sq(t)))*half*half+D*(g*x.s-B*t*x.h)};
    }
    // derivatives of line(x) evaluated against y at fixed s,h of both
    G grad(bool flip,Pt x,Pt y){
        I B=flip?1-a:a,t=flip?-k:k;
        I r=x.s+y.s,q=x.h+y.h,v=x.s*y.h+x.h*y.s,w=x.h*y.h;
        I dg=(1-2*B)/(2*g);
        I ga=2*(x.s*y.s-sq(t)*w)+dg*(2*t*v-D*r)+D*t*q-half*(1-sq(t));
        I gk=2*g*v-4*B*t*w+(t*g*r+B*(1-2*sq(t))*q)/D+B*t;
        return {flip?-ga:ga,0,flip?-gk:gk};
    }
    V xyz(Pt t,int i){
        I x=U*(half*D-k*t.h)+Vv*t.s;
        I y=Vv*(half*D+k*t.h)+U*t.s;
        return {i==1||i==2?-x:x,i<2?y:-y,D*t.h};
    }
};
bool solve(Row r,int sign,Pt &y){
    if(!r.d.trim(I(0,rad.h)))return false;
    if(r.d.l>Q/1024){
        I f=rt(3/r.d-4),e=4*(1-r.d);
        if(!y.s.trim((r.m-sign*r.n*f)/e)||!y.h.trim((r.n+sign*r.m*f)/e))return false;
    }
    return r.ok(y);
}
struct Jet{I c;G g;};
Jet operator+(Jet a,Jet b){return {a.c+b.c,a.g+b.g};}
Jet operator*(I b,Jet a){return {b*a.c,b*a.g};}
bool cutJet(I &v,Jet j,I da,I ds,I dk){
    return v.trim(j.c+j.g.a*da+j.g.s*ds+j.g.k*dk);
}
// x.s, y.s, z.s, t.h independent coordinates on circles
int squeeze(I& A,I& S,I& K,Pt *p){
    Shape B(A,K),C(mid(A),mid(K));
    Pt m[4];I slope[4];
    for(int i=0;i<4;i++){
        bool last=i==3;
        m[i]=center(p[i],last);
        slope[i]=last?p[i].h/(-p[i].s):-p[i].s/p[i].h;
    }
    // Each Jet contains a constant and three interval coefficients for
    // deviations of A, S, K from their midpoints. First eliminate the
    // deviations of tips 1,3,2. The last row solves for the K deviation.
    Jet j[4];j[0]={0,{0,1,0}};
    for(int e:{0,3,1,2}){
        int a=e,b=(e+1)%4;
        if(e==3)swap(a,b);
        Row f=C.line(e%2,m[a]);
        Jet r={f.m*m[b].s+f.n*m[b].h-f.d,B.grad(e%2,p[a],p[b])};
        auto partial=[&](int t,Pt q){
            Row L=B.line(e%2,q);
            return t==3?L.n+L.m*slope[t]:L.m+L.n*slope[t];
        };
        r=r+partial(a,p[b])*j[a];
        I den=partial(b,p[a]);
        if(e==2){
            r=r+den*j[b];
            if(small(r.g.k))return 0;
            I div=part(-1,r.g.k);
            Jet dk=div*Jet{r.c,{r.g.a,r.g.s,0}};
            I da=A-C.a,ds=S-m[0].s;
            if(!cutJet(K,dk+Jet{C.k,{}},da,ds,0))return -1;
            for(int i=1;i<4;i++){
                Jet z=j[i]+j[i].g.k*dk;
                z.g.k=0;
                if(i==3){
                    if(!cutJet(p[i].h,z+Jet{m[i].h,{}},da,ds,0))return -1;
                }else if(!cutJet(p[i].s,z+Jet{m[i].s,{}},da,ds,0))return -1;
            }
            return 1;
        }
        if(small(den))return 0;
        j[b]=part(-1,den)*r;
    }
    abort();
}
