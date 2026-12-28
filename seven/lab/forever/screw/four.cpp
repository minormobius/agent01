// Interval replays for four consecutive corners and for three with quiet flanks.
// See four.md and flanks.md.
#include "wheel_interval.h"
#include <string>

struct Choice { const char *signs; int pick[5]; };
const Choice hints[] = {
  {"+++-", {2, 3, 15, 19, 25}},
  {"++-+", {1, 3, 17, 22, 26}},
  {"++--", {1, 3, 4, 11, 15}},
  {"+-++", {1, 4, 7, 11, 17}},
  {"+--+", {1, 4, 8, 15, 19}},
  {"+---", {2, 3, 4, 8, 14}},
  {"+++++", {4, 6, 8, 21, 28}},
  {"+++++", {4, 5, 9, 26, 28}},
  {"+++++", {0, 6, 8, 29, 30}},
  {"+++++", {1, 3, 5, 9, 28}},
  {"+++++", {2, 3, 4, 8, 29}},
  {"++++-", {1, 2, 3, 23, 29}},
  {"+++--", {5, 7, 11, 20, 26}},
  {"++--+", {1, 5, 12, 26, 30}},
  {"++---", {1, 11, 17, 26, 30}},
  {"+--++", {1, 5, 7, 11, 25}},
  {"+---+", {2, 3, 4, 8, 29}},
  {"+----", {2, 3, 4, 8, 14}},
};
bool same(I a,I b) {
  return (a.lo>0 && b.lo>0) || (a.hi<0 && b.hi<0);
}
template<int N> struct Fan {
  static_assert(N==4 || N==5); // steps along three or four consecutive corners
  int mask;
  I z;
  V u[7],x[6];
  int sign(int i) const { return (mask>>i&1) ? -1 : 1; }
  I at(int i) const { return i%2 ? -z : z; }

  void trace(int dir) {
    V a=u[3], v=dir>0 ? x[3] : -x[3];
    for (int i=3;i+dir>=0 && i+dir<=N;i+=dir) {
      I t=dir>0 ? at(i) : -at(i);
      int s=dir*sign(min(i,i+dir));
      I r=root((half-t)*inv(one+t));
      V e=clip(((v-a)*half+cross(v,a)*(s>0 ? r : -r))*inv(one-t));
      a=clip(a+e);
      v=clip(e-v);
      u[i+dir]=a;
      x[i+dir]=dir>0 ? v : -v;
    }
  }

  // Unit direction at j. In x[j]^perp, put the requested oriented
  // edge strictly inside the cone spanned by two projected normals.
  bool strict(int j,V target) const {
    V fan[]={x[j],u[j+1]-u[j],-u[j],u[j-1]-u[j],-x[j]}, n[4];
    for (int k=0;k<4;++k) n[k]=cross(fan[k],fan[k+1]);
    for (int k=0;k<4;++k) for (int l=0;l<k;++l) {
      I d=dot(x[j],cross(n[k],n[l]));
      if (same(d,dot(x[j],cross(n[k],target))) &&
          same(d,dot(x[j],cross(target,n[l])))) return true;
    }
    return false;
  }
  bool conflict() const {
    for (int j=1;j<N-1;++j) {
      V e=u[j+1]-u[j];
      if ((strict(j,e) && strict(j+1,-e)) ||
          (strict(j,-e) && strict(j+1,e))) return true;
    }
    return false;
  }

  // Only on the all-plus branch and across the ENTIRE middle interval.
  // Rule out the minus completion by winding, retaining the plus one.
  bool complete() {
    I t=dot(u[0],u[5]);
    if (t.lo<0 || t.hi>3*Q/4) return false;
    V a=(u[0]+u[5])*half;
    V b=cross(u[0],u[5])*root((half+t)*inv(one-t));
    V axis=-(u[0]+u[1]+u[2]);
    u[6]=(a-b)*inv(one+t);
    for (int j=0;j<7;++j)
      if (dot(axis,cross(u[j],u[(j+1)%7])).lo<=0) return false;
    u[6]=(a+b)*inv(one+t);
    return true;
  }

  bool dual() const {
    Row rows[31]{};
    for (int j=0;j<7;++j)
      if (mask==0 || (j>=1 && j<=N))
        rows[j]={cross(u[(j+6)%7],u[j]),zero};
    V B={zero,zero,zero};
    for (int j=0;j<=N;++j) {
      V w=cross(x[j],u[j]),r=u[j]-x[j]*at(j);
      V fan[]={x[j],j<N ? u[j+1]-u[j] : u[6]-u[N],-u[j],
               u[(j+6)%7]-u[j],-x[j]};
      for (int k=0;k<4;++k) {
        if ((j==0 && (k==3 || (mask && k==2))) ||
            (j==N && (k==0 || (mask && k==1)))) continue;
        V n=cross(fan[k],fan[k+1]);
        I h=dot(n,w);
        rows[7+4*j+k]={u[j]*dot(n,r)+B*h,j%2 ? -h : h};
      }
      if (j==N) break;
      I f=dot(u[j+1]-u[j],w);
      if (f.lo<Q/32 && f.hi>-Q/32) return false;
      B=(u[j]+u[j+1])*((one+at(j))*half*inv(f))-B;
    }
    for (const auto &hint:hints) {
      if (char_traits<char>::length(hint.signs)!=N) continue;
      bool ok=true;
      for (int j=0;j<N;++j)
        ok &= (hint.signs[j]=='-')==(sign(j)<0);
      if (!ok) continue;
      Row a[5];
      for (int j=0;j<5;++j) {
        int k=hint.pick[j];
        assert(0<=k && k<31);
        a[j]=rows[k];
        for (I t:a[j].g) ok &= t.lo>=-6*Q && t.hi<=6*Q;
        ok &= a[j].b.lo>=-6*Q && a[j].b.hi<=6*Q;
      }
      if (!ok) continue;
      bool pos=true,neg=true;
      for (int j=0;j<5;++j) {
        I d=det(a[j],a[(j+1)%5],a[(j+2)%5],a[(j+3)%5]);
        pos &= d.lo>0;
        neg &= d.hi<0;
      }
      if (pos || neg) return true;
    }
    return false;
  }

  long long splits=0,edge=0,cof=0,wind=0;
  int depth=0;
  void cover(I interval,bool middle,int level=0) {
    z=interval;
    depth=max(depth,level);
    if (z.hi-z.lo<=Q/256) {
      u[3]={-z,root(one-z*z),zero};
      x[3]={one,zero,zero};
      u[6]={zero,zero,zero};
      trace(1);
      trace(-1);
      if ((!middle || mask!=0) && conflict()) { ++edge; return; }
      if (middle && (mask!=0 || complete()) && dual()) {
        ++cof;
        if (!mask) ++wind;
        return;
      }
    }
    L mid=(z.lo+z.hi)/2;
    if (mid<=z.lo || mid>=z.hi)
      fprintf(stderr,"unresolved mask %d z %lld %lld\n",mask,z.lo,z.hi);
    assert(z.lo<mid && mid<z.hi);
    ++splits;
    cover({interval.lo,mid},middle,level+1);
    cover({mid,interval.hi},middle,level+1);
  }
};
int main() {
  Fan<5> t{};
  constexpr L s=26*Q/100;
  for (int m=0;m<32;m+=2) {
    t.mask=m;
    t.cover({-Q/2,-s},false);
    t.cover({-s,s},true);
    t.cover({s,Q/2},false);
  }
  assert(t.edge+t.cof==48+t.splits);
  printf("16 lists. %lld splits, depth %d. Edge %lld, cofactors %lld, of which winding %lld.\n",
         t.splits,t.depth,t.edge,t.cof,t.wind);

  Fan<4> v{};
  for (int m=0;m<16;m+=2) {
    v.mask=m;
    v.cover({-Q/2,-s},false);
    // For ++++ the middle is the circle argument of flanks.md.
    if (m) v.cover({-s,s},true);
    v.cover({s,Q/2},false);
  }
  assert(v.edge+v.cof==23+v.splits && v.wind==0);
  printf("Flanks: 7 lists and 2 outer intervals. %lld splits, depth %d. Edge %lld, cofactors %lld.\n",
         v.splits,v.depth,v.edge,v.cof);
}
