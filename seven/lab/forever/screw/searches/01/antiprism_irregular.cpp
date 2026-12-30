// Replay for antiprism_irregular.md. Use with assertions enabled.
// Same angular charts as antiprism_limit.cpp, now allowing independent directions.
#include <cstdlib>
#include "band.hpp"
V operator*(I k,V p){return {k*p.x,k*p.y,k*p.z};}
V operator+(V a,V b){return {a.x+b.x,a.y+b.y,a.z+b.z};}
I d(int i){return frac(i,1000);}
I s=rt(half),A=frac(3,2)+2*s,B=s-half,T=B/(A+1/(4*B));
V a={-s,s,0},c={-s,-s,0},u={-s,0,s},na=cross(a,u),nc=cross(u,c);
V w(I x,I y){return {s*(1-x),s*(1+x),(B+half*x-y)/rt(s)};}
V w0=w(0,0),w1=w(T,B-A*T),wp=(-1)*c;
bool neg(V n){return dot(n,w0).h<0&&dot(n,w1).h<0&&dot(n,wp).h<0;}
V step(I t,V n,V e){return (2/(1+sq(t)))*(n-t*(u-half*e));}
int cuts=0;
void bound(I z,bool reciprocal,int depth){
    ++cuts;
    if(!reciprocal&&z.l>=d(-700).l&&z.h<=d(330).h)return;
    auto tip=[&](V n,V e){
        if(reciprocal)return u+(2/(1+sq(z)))*(z*n-(u-half*e));
        return u+z*step(z,n,e);
    };
    if(neg(cross(a,tip(na,a))))return;
    V nn=cross(tip(nc,c),c);
    if(dot(nn,w0).h<0&&dot(nn,w1).h<0)return;
    assert(depth<20);
    Z k=(z.l+z.h)/2;
    bound(I(z.l,k),reciprocal,depth+1);
    bound(I(k,z.h),reciprocal,depth+1);
}
int leaves[7]={},depthMax=0;
int tipCuts=0;
// Necessary homogeneous inequalities on barycentric coordinates.
// Use upper endpoints to enlarge the feasible cone. Its section by
// sum=1 is compact. A vertex off wp requires two independent tight rows.
bool cone(V n1,V n2,V nsum,V n0,V n3){
    Z h[8][3]={{Q,0,0},{0,Q,0},{0,0,Q}};
    int j=3;
    for(V n:{n1,n2,nsum,n0,n3}){
        h[j][0]=dot(n,w0).h;
        h[j][1]=dot(n,w1).h;
        h[j][2]=(j==7?0:dot(n,wp).h);
        for(Z a:h[j])assert(abs(a)<(1LL<<40));
        j++;
    }
    for(int i=1;i<8;i++)for(int k=0;k<i;k++){
        W v[3];
        for(int d=0;d<3;d++){
            int a=(d+1)%3,b=(d+2)%3;
            v[d]=W(h[i][a])*h[k][b]-W(h[i][b])*h[k][a];
        }
        if(v[0]==0&&v[1]==0)continue;
        if(v[0]+v[1]<0)for(W& a:v)a=-a;
        bool ok=true;
        for(auto& row:h)if(v[0]*row[0]+v[1]*row[1]+v[2]*row[2]<0){ok=false;break;}
        if(ok)return true;
    }
    return false;
}
bool negativeTip(V spoke){
    for(V l:{w0,w1,wp})if(dot(l,spoke).h>=d(-100).l)return false;
    return true;
}
bool feasible(V m,V q,V z,V dif,I x){
    V n1=cross(q,m),n2=cross(m,z),n3=cross(z,c);
    if(neg(n1)||neg(n2)||neg(cross(dif,m)))return false;
    // If n2.c >= 0, the center rejects this box off wp. In the other
    // case the displacement at the incoming tip rejects it (section 3).
    if(dot(n2,n3).h<0&&dot(n2,w0).h<0&&dot(n2,w1).h<0&&negativeTip(u+x*step(x,na,a))){
        ++tipCuts;return false;
    }
    return cone(n1,n2,cross(dif,m),cross(a,q),n3);
}
int test(I delta,I X,I Y){
    I x=delta*X,y=delta*Y;
    if(x.h<d(-700).l||x.l>d(330).h||y.h<d(-700).l||y.l>d(330).h)return 0;
    if(X.l>0&&(half*X-Y).l>0)return 1;
    if(x.l>d(-30).h&&y.h<d(-250).l)return 2;
    if(x.h<d(-450).l&&y.l>d(-200).h&&y.h<d(-40).l)return 3;
    V Z=X*step(x,nc,c),Q0=Y*step(y,na,a);
    V q=u+delta*Q0,z=u+delta*Z;
    if(neg(cross(a,q)))return 4;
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
        if(feasible(m,q,z,Q0-Z,x))return -3;
    }
    return 6;
}
void run(I delta,I x,I y,int depth=0){
    depthMax=max(depthMax,depth);
    int code=test(delta,x,y);
    if(code>=0){leaves[code]++;return;}
    if(depth>48){
        printf("unresolved %d %lld %lld %lld x=%.10f y=%.10f\n",code,delta.l,x.l,y.l,delta.l/double(Q)*x.l/Q,delta.l/double(Q)*y.l/Q);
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
// Multiaffine corner checks, allowing the current and adjacent old
// sizes to shrink at unrelated rates. K is exactly perpendicular to
// L(wp) = -nc by its defining system.
void hub(){
    assert(T.h<d(51).l);
    for(V v:{w0,w1,wp}){
        assert(len(v).h<4*Q);
        assert(dot(v,u).h<d(-300).l&&dot(v,u).l>d(-510).h);
        V L=cross(u,v);
        assert(dot(L,na).h<0&&dot(L,nc).h<0);
        for(I a0:{d(-510),d(-300)})for(I b0:{d(-510),d(-300)})
        for(I c0:{d(-510),d(-300)})for(I r:{I(0),d(51)})for(I t:{I(0),d(51)}){
            V H=solve(u,u-a,u-c,r*a0,r*t*b0,c0);
            V J=solve(u,u-a,na,a0,t*b0,0);
            V K=solve(u,u-c,nc,r*a0,c0,0);
            assert(dot(H,na).h<0&&dot(H,nc).h<0);
            assert(dot(L,J).h<0);
            if(v.z.l>0)assert(dot(L,K).h<0);
        }
    }
    assert(w0.z.l>0&&w1.z.l>0);
    // The perturbed-octet argument also uses strict endpoint signs off wp.
    for(V v:{w0,w1})assert(dot(na,v).l>0&&dot(nc,v).l>0);
    assert(dot(na,wp).l>0); // nc.wp = (u x c).(-c) = 0 identically
}
void controls(){
    // Original constructive pair and its reversal, tested on the wider cone.
    I tangent=rt(I(2))/(rt(I(3))-1);
    I x=(tangent-d(1330))/(1+tangent*d(1330));
    I y=(tangent-d(1790))/(1+tangent*d(1790));
    V q=u+y*step(y,na,a),z=u+x*step(x,nc,c);
    V n=cross(q,z);
    I k=1/(2*(1+dot(q,z)));
    V m=k*(q+z)+rt((1-k)/len(n))*n;
    assert(x.l>0&&y.l>0&&test(x,1,y/x)==1);
    assert(feasible(m,q,z,q-z,x));
    assert(test(x,y/x,1)==6);
    // The four center signs alone admit x=y=1 at the exceptional vertex.
    q=u+step(1,na,a);z=u+step(1,nc,c);
    m={0,0,1};
    for(V normal:{cross(a,q),cross(q,m),cross(m,z)})assert(dot(normal,wp).l>0);
    assert(dot(cross(z,c),w0).h<0&&dot(cross(z,c),w1).h<0);
    puts("controls passed, including the exceptional incoming direction");
}
int main(){
    hub();controls();tipCuts=0;
    bound(unit,false,0);bound(unit,true,0);
    for(int sign:{-1,1}){
        run(I(0,d(700).h),sign,unit);
        run(I(0,d(700).h),unit,sign);
    }
    int total=0;for(int i:leaves)total+=i;
    printf("angle visits %d, pair visits %d, leaves %d, depth %d, tip cuts %d\n",
           cuts,2*total-4,total,depthMax,tipCuts);
    printf("leaves by code");
    for(int i:leaves)printf(" %d",i);
    puts(", unresolved 0");
}
