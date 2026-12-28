// Quantitative check for paired.md. Uses outward fixed-point intervals.
#include "wheel_interval.h"

constexpr L cutoff = 13*Q/1000;
int boxes=0, depth=0;

bool positive(Row a, Row b, Row c, Row d, Row e) {
  Row r[]={a,b,c,d,e};
  bool pos=true,neg=true;
  for (int j=0;j<5;++j) {
    I k=det(r[j],r[(j+1)%5],r[(j+2)%5],r[(j+3)%5]);
    pos &= k.lo>0;
    neg &= k.hi<0;
  }
  return pos || neg;
}

bool check(I z,int mask,bool inner) {
  V u[4],x[4];
  u[0]={z,root(one-z*z),zero};
  x[0]={one,zero,zero};
  for (int j=0;j<3;++j) {
    I t=j%2 ? -z : z;
    I k=root((half-t)*inv(one+t));
    if (mask>>j&1) k=-k;
    V edge=clip(((x[j]-u[j])*half+cross(x[j],u[j])*k)*inv(one-t));
    u[j+1]=clip(u[j]+edge);
    x[j+1]=clip(edge-x[j]);
  }
  V gap=u[3]-u[0];
  if (!inner || mask) return dot(gap,gap).lo>Q/16000000;

  // Four physical rows at a time, plus a hypothetical bad projection.
  Row center[3];
  V B={zero,zero,zero};
  for (int j=0;j<3;++j) {
    center[j]={cross(u[j],u[j+1]),zero};
    I t=j%2 ? -z : z;
    I f=dot(u[j+1]-u[j],cross(x[j],u[j]));
    if (f.lo<Q/32) return false;
    B=(u[j]+u[j+1])*((one+t)*half*inv(f))-B;
  }
  V n=cross(u[2],u[3]);
  I h=dot(n,cross(x[3],u[3]));
  Row end={u[3]*dot(n,u[3]+x[3]*z)+B*h,-h};
  n=cross(u[0],u[1]);
  Row start={u[0]*dot(n,u[0]-x[0]*z),dot(n,cross(x[0],u[0]))};
  V q=u[0]*point(157*Q/100);
  return positive(center[0],center[1],center[2],end,{q,-one}) &&
         positive(center[0],center[1],center[2],start,{q,one});
}

void cover(I z,int mask,bool inner,int level=0) {
  depth=max(depth,level);
  if (z.hi-z.lo<=Q/512 && check(z,mask,inner)) { ++boxes; return; }
  L mid=(z.lo+z.hi)/2;
  assert(mid>z.lo && mid<z.hi);
  cover({z.lo,mid},mask,inner,level+1);
  cover({mid,z.hi},mask,inner,level+1);
}

int main() {
  for (int m=0;m<8;m+=2) {
    cover({-Q/2,-cutoff},m,false);
    cover({-cutoff,cutoff},m,true);
    cover({cutoff,Q/2},m,false);
  }
  printf("Four sign lists. %d boxes, maximum depth %d.\n",boxes,depth);
}
