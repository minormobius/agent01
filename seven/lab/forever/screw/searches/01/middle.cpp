#include "band.hpp"
I dec(int x,int y){return {frac(x,1000).l,frac(y,1000).h};}
bool drift=false;
Z inside=0,mcount=0;
int md=0;
bool cap(I b,I u,I v,I s,I z,I h,I K){
    I L=rt(1-sq(b)),e=L+b*v,n=1+sq(u)+sq(v);
    if((4*sq(e)-n).h<(drift?-Q/100:0))return true;
    // m=(x,s,z) projected to (X,Y)
    I t=1-sq(s)-sq(z);if(t.h<0)return true;
    I x=rt(t);
    I X=x+u*z,Y=s+v*z;
    if(X.h<0||Y.l>0||(K*X+Y).h<0)return true;
    I sy(0,max(-s.l,s.h));
    I low=x-dec(210,210)*sy+dec(610,1120)*z;
    I high=dec(566,566)*x-dec(385,385)*sy-z;
    if(low.l>Q/200&&high.l>Q/200){inside++;return true;}
    // q_y=h
    I j=(half+b*h)/L,l=1-sq(h)-sq(j);
    if(l.h<0)return true;
    I i=rt(l),a=i+u*j,c=h+v*j;
    if((c-dec(250,250)*a-dec(600,600)*v).h< -(drift?dec(127,127):dec(125,125)).h)return true;
    if(a.h<0||c.l>0||(K*a+c).h<0||(a*Y-c*X).h<0)return true;
    I d=i*x+h*s+j*z;
    if(d.l>half.h||d.h<half.l)return true;
    return false;
}
void explore(I b,I u,I v,I y,I z,I h,I K,int depth){
    mcount++;md=max(md,depth);
    if(cap(b,u,v,y,z,h,K))return;
    if(depth>=60){
        printf("unresolved ");
        for(auto a:{b,u,v,y,z,h,K})printf("%.5f ",a.l/double(Q));
        puts("");
        assert(false);
    }
    I* q=&b;Z n=0;
    for(auto a:{&b,&u,&v,&y,&z,&h}){
        int r=(a==&y||a==&z||a==&h)?4:1;
        if(a->size()*r>n){n=a->size()*r;q=a;}
    }
    Z end=q->h,mid=(q->l+end)/2;
    q->h=mid;explore(b,u,v,y,z,h,K,depth+1);
    *q=I(mid,end);explore(b,u,v,y,z,h,K,depth+1);
}
int main(int argc,char**argv){
 assert(argc==1||(argc==2&&!strcmp(argv[1],"drift")));
 drift=argc==2;
 for(int a:{0,1}){
    mcount=inside=md=0;
    I v=a?dec(50,210):dec(-210,50),K=a?frac(7,5):frac(6,5);
    if(drift)K=K+frac(8,100);
    explore(dec(440,515),dec(-1450,-1140),v,unit,unit,dec(-300,220),K,0);
    printf("case %d visits %lld depth %d cone tests passed %lld\n",a,mcount,md,inside);
    assert(inside>0);
 }
}
