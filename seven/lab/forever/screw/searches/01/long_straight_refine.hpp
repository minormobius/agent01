#pragma once
#include "long_straight_angles.hpp"

// Use the sphere equations about a midpoint to tighten an existing
// enclosure. Skip the intersection if the determinant is poorly resolved.
B mid(B a){Z m=a.l+(a.h-a.l)/2;return {m,m};}
V refine(V z,V a,V b,V c,B radius2){
    V m{mid(z.x),mid(z.y),mid(z.z)};
    a=m-a;b=m-b;c=m-c;
    V u=b.cross(c),v=c.cross(a),w=a.cross(b);
    B d=a.dot(u);
    if(!d.sign()||max(-d.h,d.l)<S/1000)return z;
    B r=(z-m).mag();
    V delta=(u*(B(1)-a.mag()-r)+v*(B(1)-b.mag()-r)+w*(radius2-c.mag()-r))*
        ((d.sign()>0?d.inv():(-d).inv()*B(-1))*half);
    V y=m+delta;
    return {meet(z.x,y.x),meet(z.y,y.y),meet(z.z,y.z)};
}
B opposite(Arc x){
    B ss=B(x.l,x.h).sq();
    return B(3)*(x.d==1?ss:B(1))*(B(1)+ss).inv();
}
int root(int i,int t,V a,V b,int sign){
    B q=meet(a.dot(b),meet(B(1)-(a-b).mag()*half,(a+b).mag()*half-B(1)));
    if(2*Big(q.h)<-S)return -1;
    if(i==619){
        if(q.h>=S-S/1000)return 0;
    }else if(q.h>=S-S/100000000||4*Big(S-q.h)<S-q.l)return 0;
    q.l=max(q.l,-S/2);
    B k=(B(2)+B(4)*q).root()*(B(1)-q).root().inv();
    p[i]=p[t]+(a+b+a.cross(b)*(k*sign))*(half*(B(1)+q).inv());
    return 1;
}
