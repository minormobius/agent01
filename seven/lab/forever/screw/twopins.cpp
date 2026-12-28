// Two adjacent pins. See twopins.md. Uses the same arithmetic as paired.cpp.
#include "wheel_interval.h"

int leaves[2]={}, deepest=0;
bool sameSign(I a,I b) {
  return (a.lo>0 && b.lo>0) || (a.hi<0 && b.hi<0);
}
struct Trial {
  I z;
  int mask;
  V u[4],x[4],n[4][4];
  I at(int j) const { return j%2 ? -z : z; }
  int begin(int j) const { return j==3 ? 2 : 0; }
  int end(int j) const { return j==0 ? 2 : 4; }
  void trace() {
    u[0]={z,root(one-z*z),zero};
    x[0]={one,zero,zero};
    for (int j=0;j<3;++j) {
      I t=at(j),k=root((half-t)*inv(one+t));
      if (mask>>j&1) k=-k;
      V edge=clip(((x[j]-u[j])*half+cross(x[j],u[j])*k)*inv(one-t));
      u[j+1]=clip(u[j]+edge);
      x[j+1]=clip(edge-x[j]);
    }
    for (int j=0;j<4;++j) {
      V rays[]={x[j],u[(j+1)%4]-u[j],-u[j],u[(j+3)%4]-u[j],-x[j]};
      for (int k=begin(j);k<end(j);++k) n[j][k]=cross(rays[k],rays[k+1]);
    }
  }

  bool strict(int j,V w) const {
    for (int k=begin(j);k<end(j);++k) for (int l=begin(j);l<k;++l) {
      V a=n[j][k],b=n[j][l];
      I d=dot(x[j],cross(a,b));
      if (sameSign(d,dot(x[j],cross(w,b))) &&
          sameSign(d,dot(x[j],cross(a,w)))) return true;
    }
    return false;
  }
  bool conflict() const {
    for (int j=0;j<3;++j) {
      V w=u[j+1]-u[j];
      if ((strict(j,w)&&strict(j+1,-w)) || (strict(j,-w)&&strict(j+1,w))) return true;
    }
    return false;
  }
  bool dual() const {
    Row rows[15];
    int nr=0;
    for (int j=0;j<3;++j) rows[nr++]={cross(u[j],u[j+1]),zero};
    V B={zero,zero,zero};
    for (int j=0;j<4;++j) {
      V r=u[j]-x[j]*at(j),w=cross(x[j],u[j]);
      for (int k=begin(j);k<end(j);++k) {
        I h=dot(n[j][k],w);
        rows[nr++]={u[j]*dot(n[j][k],r)+B*h,j%2 ? -h : h};
      }
      if (j==3) break;
      I f=dot(u[j+1]-u[j],w);
      if (f.lo<Q/32 && f.hi>-Q/32) return false;
      B=(u[j]+u[j+1])*((one+at(j))*half*inv(f))-B;
    }
    assert(nr==15);
    for (auto row:rows) {
      for (auto a:row.g) if (a.lo < -8*Q || a.hi > 8*Q) return false;
      if (row.b.lo < -8*Q || row.b.hi > 8*Q) return false;
    }
    const int choices[][5]={{0,1,2,4,13},{0,1,2,6,11},{0,1,5,9,13},{0,2,8,9,13},
      {0,2,5,9,13},{0,1,3,9,13},{0,2,4,8,12},{0,2,4,8,9},{1,2,4,8,9},{1,2,4,5,8}};
    for (auto &p:choices) {
      bool pos=true,neg=true;
      for (int j=0;j<5 && (pos||neg);++j) {
        I d=det(rows[p[j]],rows[p[(j+1)%5]],rows[p[(j+2)%5]],rows[p[(j+3)%5]]);
        pos &= d.lo>0;
        neg &= d.hi<0;
      }
      if (pos||neg) return true;
    }
    return false;
  }
};

void cover(I z,int mask,int level=0) {
  deepest=max(deepest,level);
  if (z.hi-z.lo <= Q/512) {
    Trial t{z,mask,{},{},{}};
    t.trace();
    if (t.conflict()) { ++leaves[0]; return; }
    if (z.lo>=-26*Q/100 && z.hi<=26*Q/100 && t.dual()) { ++leaves[1]; return; }
  }
  L mid=(z.lo+z.hi)/2;
  if (mid<=z.lo || mid>=z.hi) fprintf(stderr,"unresolved %d %lld\n",mask,z.lo);
  assert(mid>z.lo && mid<z.hi);
  cover({z.lo,mid},mask,level+1);
  cover({mid,z.hi},mask,level+1);
}

int main() {
  for (int m=0;m<8;m+=2) {
    cover({-Q/2,-26*Q/100},m);
    cover({26*Q/100,Q/2},m);
    if (m==0) {
      cover({-26*Q/100,-19*Q/100},m);
      cover({251*Q/1000,26*Q/100},m);
    } else cover({-26*Q/100,26*Q/100},m);
  }
  printf("Two pins. Edge %d, cofactors %d, maximum depth %d.\n",leaves[0],leaves[1],deepest);
}
