#include <cstdlib>
#include "band.hpp"
V operator*(I k,V p){return {k*p.x,k*p.y,k*p.z};}
V operator+(V a,V b){return {a.x+b.x,a.y+b.y,a.z+b.z};}
I d(int i){return frac(i,1000);}
I s=rt(half),h=half*rt(s),r=d(100);
V a={-s,s,0},c={-s,-s,0},u={-s,0,s},na=cross(a,u),nc=cross(u,c);
// G inverse.
V rot(V p){return {s*(p.x+p.y),s*(p.y-p.x),-p.z};}
V p={half-s,half,-2*h};
V w=cross(p-r*rot(p),a-sq(r)*rot(rot(a)));
I det(V a,V b){return dot(cross(a,b),w);}
V step(I t,V n,V e){
    return (2/(1+sq(t)))*(n-t*(u-half*e));
}
// Cover the finite slope and reciprocal charts.
int cuts=0;
void bound(I z,bool reciprocal,int depth){
    ++cuts;
    if(!reciprocal&&z.l>=d(-700).l&&z.h<=d(330).h)return;
    auto tip=[&](V n,V e){
        if(reciprocal)return u+(2/(1+sq(z)))*(z*n-(u-half*e));
        return u+z*step(z,n,e);
    };
    if(det(a,tip(na,a)).h<0||det(tip(nc,c),c).h<0)return;
    assert(depth<20);
    Z k=(z.l+z.h)/2;
    bound(I(z.l,k),reciprocal,depth+1);
    bound(I(k,z.h),reciprocal,depth+1);
}
int leaves[7]={},depthMax=0;
// x=delta*X is the incoming angle coordinate, y=delta*Y the outgoing.
// Return one of the three desired alternatives or an exclusion code.
// A negative code requests subdivision.
int test(I delta,I X,I Y){
    I x=delta*X,y=delta*Y;
    if(x.h<d(-700).l||x.l>d(330).h||y.h<d(-700).l||y.l>d(330).h)return 0;
    if(X.l>0&&(half*X-Y).l>0)return 1;
    if(x.l>d(-30).h&&y.h<d(-250).l)return 2;
    if(x.h<d(-450).l&&y.l>d(-200).h&&y.h<d(-40).l)return 3;
    V Z=X*step(x,nc,c),Q0=Y*step(y,na,a);
    V q=u+delta*Q0,z=u+delta*Z;
    if(det(a,q).h<0||det(z,c).h<0)return 4;
    // Divide the cross product by delta before interval evaluation.
    V n=cross(u,Z-Q0)+delta*cross(Q0,Z);
    I den=len(n);
    I f=2*(1+dot(q,z));
    if(f.h<Q)return 5;
    if(f.l<=0||den.l<=0)return -1;
    I k=1/f;
    V mid=k*(q+z);
    I sqh=1-k;
    if(sqh.h<0)return 5;
    if(den.l<Q/10000)return -2;
    V arm=rt(sqh/den)*n;
    for(int sign:{-1,1}){
        V m=mid+sign*arm;
        if(det(q,m).h>=0&&det(m,z).h>=0&&det(Q0-Z,m).h>=0)return -3;
    }
    return 6;
}
void run(I delta,I x,I y,int depth=0){
    depthMax=max(depth,depthMax);
    int code=test(delta,x,y);
    if(code>=0){leaves[code]++;return;}
    if(depth>48){
        printf("unresolved %d %lld %lld %lld\n",code,delta.l,x.l,y.l);
        exit(1);
    }
    I& t=x.size()>y.size()?x:y;
    I& z=2*delta.size()>t.size()?delta:t;
    Z b=z.h,k=(z.l+z.h)/2;
    assert(z.l<k&&k<z.h);
    z.h=k;run(delta,x,y,depth+1);z=I(k,b);run(delta,x,y,depth+1);
}
V solve(V A,V B,V C,I x,I y,I z){
    I det=dot(A,cross(B,C));
    assert(det.l>0||det.h<0);
    V n=x*cross(B,C)+y*cross(C,A)+z*cross(A,B);
    return det.l>0?(1/det)*n:((-1)/(-det))*n;
}
// H is the scaled derivative of the three-neighbor apex.
// R,S are the planar derivatives for the two incident edge tips.
void hub(){
    assert(dot(w,u).h<0);
    I rr=sq(r);
    V prev=rot(rot(w));
    V next={-prev.x,-prev.y,prev.z};
    I U=dot(u,w),A=dot(u-a,next),C=dot(u-c,prev);
    V H=solve(u,u-a,u-c,rr*U,sq(rr)*A,C);
    assert(dot(H,na).h<0&&dot(H,nc).h<0);
    V L=cross(u,w);
    V R=solve(u,u-a,na,U,rr*A,0);
    V S=solve(u,u-c,nc,rr*U,C,0);
    assert(dot(L,na).h<0&&dot(L,nc).h<0);
    assert(dot(L,R).h<0&&dot(L,S).h<0);
}
void controls(){
    // The completed center in antiprism.py has these two half-angle tangents.
    I tangent=rt(I(2))/(rt(I(3))-1);
    I x=(tangent-d(1330))/(1+tangent*d(1330));
    I y=(tangent-d(1790))/(1+tangent*d(1790));
    V q=u+y*step(y,na,a),z=u+x*step(x,nc,c);
    assert(x.l>0&&y.l>0&&(half*x-y).l>0);
    V n=cross(q,z);
    I k=1/(2*(1+dot(q,z)));
    V mid=k*(q+z),arm=rt((1-k)/len(n))*n,m=mid+arm;
    for(I val:{det(a,q),det(q,m),det(m,z),det(z,c)})assert(val.l>d(9).h);
    assert(det(q,mid-arm).h<0||det(mid-arm,z).h<0);
    // Reverse the two tip choices, keeping the same old motion.
    q=u+x*step(x,na,a);z=u+y*step(y,nc,c);
    assert(det(a,q).l>0&&det(z,c).l>0);
    assert(test(x,y/x,1)==6);
    puts("one full sector chain passes, reversal fails at the two middle faces");
}
int main(){
    controls();
    int checks=0;
    V t={half-s,-half,-2*h};
    for(int i=0;i<1000;i++){
        r=I(d(i).l,d(i+1).h);
        w=cross(p-r*rot(p),a-sq(r)*rot(rot(a)));
        assert(det(p,a).l>0);
        if(det(c,t).h<0)continue;
        ++checks;
        hub();
        bound(unit,false,0);bound(unit,true,0);
        for(int sign:{-1,1}){
            run(I(0,d(700).h),sign,unit);
            run(I(0,d(700).h),unit,sign);
        }
    }
    int total=0;
    for(int i:leaves)total+=i;
    printf("pair visits %d, leaves %d, unresolved 0\n",2*total-4*checks,total);
    printf("rates %d, angle visits %d, depth %d, leaves by code",checks,cuts,depthMax);
    for(int i:leaves)printf(" %d",i);
    puts("");
}
