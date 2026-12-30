// Standalone replay for antiprism_both.md. No barycentric LP needed.
// The earlier irregular checker supplies the coincident-tip lemma.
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
// First bound all outgoing angles, even when the next center is exceptional.
// Separately bound the angles arriving at a nonexceptional center.
void bound(I z,bool reciprocal,bool outgoing,int depth=0){
    ++cuts;
    if(outgoing){
        if(reciprocal ? z.l>frac(100,194).h : z.l>=d(-700).l)return;
    }else if(!reciprocal&&z.l>=d(-700).l&&z.h<=d(330).h)return;
    auto tip=[&](V n,V e){
        if(reciprocal)return u+(2/(1+sq(z)))*(z*n-(u-half*e));
        return u+z*step(z,n,e);
    };
    if(neg(cross(a,tip(na,a))))return;
    if(!outgoing){
        V nn=cross(tip(nc,c),c);
        if(dot(nn,w0).h<0&&dot(nn,w1).h<0)return;
    }
    assert(depth<20);
    Z k=(z.l+z.h)/2;
    bound(I(z.l,k),reciprocal,outgoing,depth+1);
    bound(I(k,z.h),reciprocal,outgoing,depth+1);
}
int leaves[7]={},depthMax=0;
int tipCuts=0;
bool negativeTip(V spoke){
    for(V l:{w0,w1,wp})if(dot(l,spoke).h>=d(-120).l)return false;
    return true;
}
int outCount=0,shutCount=0;
bool positiveTip(V spoke){
    for(V l:{w0,w1,wp})if(dot(l,spoke).l<=d(250).h)return false;
    return true;
}
// True requests subdivision. False means excluded OR already covered by the rule.
bool undecided(V m,V q,V z,V dif,I x,I y){
    V n0=cross(a,q),n1=cross(q,m),n2=cross(m,z),n3=cross(z,c);
    if(neg(n1)||neg(n2)||neg(cross(dif,m)))return false;
    // Incoming hinge. A shut would need n3.w=0.
    if(dot(n2,n3).h<0&&dot(n3,w0).l>0&&dot(n3,w1).l>0&&negativeTip(u+x*step(x,na,a))){
        ++tipCuts;return false;
    }
    // Outgoing hinge. A shut would need n0.w=0.
    if(dot(n0,n1).h<0 && (positiveTip(q)||negativeTip(q))){
        if(dot(n0,w0).l>0&&dot(n0,w1).l>0&&dot(n0,wp).l>0){++outCount;return false;}
        // This is an allowed transition: m=a forces x=0.
        if(y.l>d(330).h||y.h<d(-330).l){++shutCount;return false;}
    }
    return true;
}
int test(I delta,I X,I Y){
    I x=delta*X,y=delta*Y;
    if(x.h<d(-700).l||x.l>d(330).h||y.h<d(-700).l||y.l>d(1940).h)return 0;
    if(x.l>d(110).h && y.h<d(110).l)return 1;
    if(x.l>d(110).h && y.l>d(330).h)return 2;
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
        if(undecided(m,q,z,Q0-Z,x,y))return -3;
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
void controls(){
    for(V l:{w0,w1,wp})assert(len(l).h<d(1210).l);
    assert(T.h<d(51).l);
    // The constructed complete center has incoming >.110 and outgoing <.110.
    I tangent=rt(I(2))/(rt(I(3))-1);
    I x=(tangent-d(1330))/(1+tangent*d(1330));
    I y=(tangent-d(1790))/(1+tangent*d(1790));
    assert(y.l>0&&test(x,1,y/x)==1&&test(x,y/x,1)==6);
    // The exceptional direction is genuinely needed in the one-edge bound.
    V z=u+step(1,nc,c);
    assert(dot(cross(z,c),w0).h<0&&dot(cross(z,c),w1).h<0);
    // An alternating set of four exceptional labels would support just one rim.
    int one=0,both=0;
    for(int mask=0;mask<256;mask++){
        int bits[8];
        for(int i=0;i<8;i++)bits[i]=(mask>>i)&1;
        bool adjacent=false;
        bool hit[2]={true,true};
        for(int i=0;i<8;i++){
            if(bits[i]&&bits[(i+1)%8])adjacent=true;
            if(!bits[i]&&!bits[(i+2)%8]&&!bits[(i+4)%8])hit[i%2]=false;
        }
        if(!adjacent&&hit[0])one++;
        if(!adjacent&&hit[0]&&hit[1])both++;
    }
    assert(one>0&&both==0);
    printf("acceptable exceptional-label masks for one rim %d, both %d\n",one,both);
}
int main(){
    controls();
    tipCuts=outCount=shutCount=0;
    bound(unit,false,true);bound(unit,true,true);
    printf("outgoing angle visits %d",cuts);
    cuts=0;
    bound(unit,false,false);bound(unit,true,false);
    printf(", incoming angle visits %d\n",cuts);
    for(int sign:{-1,1}){
        run(I(0,d(1940).h),sign,unit);
        run(I(0,d(1940).h),unit,sign);
    }
    int total=0;for(int i:leaves)total+=i;
    printf("pair visits %d, leaves %d, max depth %d, unresolved 0\n",2*total-4,total,depthMax);
    printf("incoming cuts %d, outgoing cuts %d, shut alternatives %d\n",tipCuts,outCount,shutCount);
    printf("leaves by code");
    for(int i:leaves)printf(" %d",i);
    puts("");
}
