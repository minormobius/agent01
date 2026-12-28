// Outward interval replay of eleven.md. First trap the motion at the
// shared child. Then look for a strict edge-face intersection in every
// remaining box of the two incident fans.
#include "wheel_interval.h"
#include <cstdlib>

// First two columns in thousandths, last two in hundredths.
struct Band { int a,b,lo,hi; };
constexpr Band bands[]={{-190,-100,10,91},{-100,-50,3,115},{-50,10,-4,156},
  {10,40,-8,190},{40,90,-12,222},{90,130,0,225},{130,180,36,230},{180,220,84,235},{220,251,114,241}};
I range(int a,int b,int scale){return {a*Q/scale,b*Q/scale};}
// Use the row order of twopins.cpp, with one extra inequality at U0.
int leaves=0,deep=0;
bool cone(I z,int lo,int hi) {
  V u[4],x[4];
  u[0]={z,root(one-z*z),zero};
  x[0]={one,zero,zero};
  for(int j=0;j<3;j++){
    I t=j%2?-z:z;
    V a=((x[j]-u[j])*half+cross(x[j],u[j])*root((half-t)*inv(one+t)))*inv(one-t);
    u[j+1]=clip(u[j]+a);
    x[j+1]=clip(a-x[j]);
  }
  Row r[16];int m=0;
  for(int j=0;j<3;j++)r[m++]={cross(u[j],u[j+1]),zero};
  V B={zero,zero,zero};
  for(int j=0;j<4;j++){
    I t=j%2?-z:z;
    V a=u[j]-x[j]*t,w=cross(x[j],u[j]);
    V fan[]={x[j],u[(j+1)%4]-u[j],-u[j],u[(j+3)%4]-u[j],-x[j]};
    for(int k=(j==3?2:0);k<(j==0?2:4);k++){
      V n=cross(fan[k],fan[k+1]);
      I h=dot(n,w);
      r[m++]={u[j]*dot(n,a)+B*h,j%2?-h:h};
    }
    if(j==3)break;
    I f=dot(u[j+1]-u[j],w);
    if(f.lo<Q/32)return false;
    B=(u[j]+u[j+1])*((one+t)*half*inv(f))-B;
  }
  assert(m==15);
  const int sets[][5]={{0,1,2,4,15},{0,1,2,6,15},{0,1,2,11,15},{0,1,2,13,15},{0,1,7,13,15}};
  // Exclude b0 - lo*q >= 0 and hi*q - b0 >= 0, respectively.
  for(int k=0;k<2;k++){
    r[15]={u[0]*point((k?hi:-lo)*Q/100), k?-one:one};
    bool excluded=false;
    for(auto& s:sets){
      bool pos=true,neg=true;
      for(int i=0;i<5&&(pos||neg);i++){
        I v=det(r[s[i]],r[s[(i+1)%5]],r[s[(i+2)%5]],r[s[(i+3)%5]]);
        pos&=v.lo>0;
        neg&=v.hi<0;
      }
      if(pos||neg){excluded=true;break;}
    }
    if(!excluded)return false;
  }
  return true;
}
void cover(I z,int lo,int hi,int level=0){
  if(z.hi-z.lo<=Q/512&&cone(z,lo,hi)){leaves++;deep=max(deep,level);return;}
  L m=(z.lo+z.hi)/2;
  assert(m>z.lo&&m<z.hi);
  cover({z.lo,m},lo,hi,level+1);cover({m,z.hi},lo,hi,level+1);
}

I sq(I t){
  I r=t*t;
  if(t.lo<=0&&t.hi>=0)r.lo=0;
  return r;
}
I sinT(I t){return t*inv(root(one+sq(t)));}
struct Arm {
  V M, A, B, C, W;
  Arm(I z,I t,bool left,bool neg) {
    I r=root(one-half*half);
    I co=inv(root(one+sq(t)));
    I si={sinT(point(t.lo)).lo,sinT(point(t.hi)).hi};
    I H=root(one-sq(z));
    I d=root((half*half-sq(z))*inv(one-sq(z)));
    // Map x0 to the quiet ray and the signed direction to the
    // common axis, accounting for reversed order on the left.
    auto global=[&](I a,I b,I f)->V{
      I u=co*f-si*b;
      I v=si*f+co*b;
      if(neg)v=-v;
      if(left)return {a,-u,-v};
      return {-half*a-r*u,r*a-half*u,-v};
    };
    M=global(-z,-H,zero);
    A=global(half,-(one+z)*half*inv(H),root((half-z)*inv(one-z)));
    // Middle edge, oriented away from the common child.
    V e=global(-half-d,((d-half)+z*(d+half))*inv(H),z*root((half+z)*inv(one+z))*inv(one-z));
    B=A+e;
    I offset=sq(z)*point(3*Q)*inv(one-sq(z))*inv(one+d+d);
    C=e*offset;
    W=global(one,zero,zero)+e*point(2*Q);
  }
};
int sign(I a){return (a.lo>0)-(a.hi<0);}
// D and E strictly straddle ABC. The line must meet the open
// triangle, certified by three nonzero barycentric numerators.
bool hit(V D,V E,V A,V B,V C){
  V n=cross(B-A,C-A);
  int i=sign(dot(D-A,n));
  if(!i||i!=-sign(dot(E-A,n)))return false;
  V e=E-D;
  int j=sign(dot(cross(A-D,B-D),e));
  return j && j==sign(dot(cross(B-D,C-D),e)) && j==sign(dot(cross(C-D,A-D),e));
}
bool intersects(const Arm& l,const Arm& r){
  V P={zero,zero,zero};
  for(int side=0;side<2;side++){
    const Arm &a=side?l:r,&b=side?r:l;
    for(auto &v: {a.W,a.B}){
      if(hit(a.C,v,b.M,P,b.A)||hit(a.C,v,b.M,b.A,b.B)||hit(a.C,v,b.M,b.B,b.C))return true;
    }
    if(hit(a.M,a.C,b.M,b.B,b.C)||hit(a.M,a.C,b.B,b.C,b.W))return true;
    if(hit(a.M,P,b.B,b.C,b.W)||hit(a.M,P,b.M,b.B,b.C))return true;
    if(hit(a.M,a.A,b.B,b.C,b.W)||hit(a.M,a.B,b.B,b.C,b.W))return true;
    if(hit(a.C,a.W,b.B,b.C,b.W)||hit(a.B,a.W,b.M,b.B,b.C))return true;
  }
  return false;
}

using Box=array<I,4>;
L cnt[3]={};int dep=0;
void rec(Box b,bool neg,int depth){
  dep=max(dep,depth);
  auto [x,t,y,u]=b;
  Arm l(x,t,true,false),r(y,u,false,neg);
  I dotlr=dot(l.M,r.M);
  if(sign(dotlr-half)){cnt[0]++;return;}
  I prod=cross(r.M,l.M)[2];
  if(prod.hi<0){cnt[1]++;return;}
  if(intersects(l,r)){cnt[2]++;return;}

  if(depth>=52){
    printf("UNRESOLVED neg %d",neg);
    for(auto f:b)printf(" %.9f:%.9f",double(f.lo)/Q,double(f.hi)/Q);
    printf(" leaves %lld\n",cnt[2]);exit(1);
  }
  // The score only picks the coordinate. Both closed halves are tested.
  L best=-1;
  int j=-1;
  for(int k=0;k<4;k++){
    I v=b[k]; L w=v.hi-v.lo;
    if(k%2)w=L(W(w)*Q/(Q+sq(v).lo));else w*=2;
    if(w>best)best=w,j=k;
  }
  L m=(b[j].lo+b[j].hi)/2;
  assert(m>b[j].lo && m<b[j].hi);
  Box other=b;b[j].hi=m;other[j].lo=m;
  rec(b,neg,depth+1);rec(other,neg,depth+1);
}

int main(){
  int end=-190;
  for(auto a:bands){
    assert(a.a==end && a.a<a.b && a.lo<a.hi);
    cover(range(a.a,a.b,1000),a.lo,a.hi);
    end=a.b;
  }
  assert(end==251);
  printf("Slope bounds: %d intervals, depth %d.\n",leaves,deep);
  // Reflection in the quiet plane fixes the left choice. Try both
  // right choices and every ordered pair of bands.
  for(auto a:bands)for(auto b:bands)for(bool neg:{true,false})
    rec({range(a.a,a.b,1000),range(a.lo,a.hi,100),
         range(b.a,b.b,1000),range(b.lo,b.hi,100)},neg,0);
  printf("Parent edge %lld, face sign %lld, crossing %lld, depth %d.\n",
         cnt[0],cnt[1],cnt[2],dep);
}
