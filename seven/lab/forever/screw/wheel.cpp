// Self-contained outward interval check for the five consecutive corners.
// No root finder, SAT solver or floating point assumptions are needed.
#ifdef NDEBUG
#error Assertions are required
#endif
#include <algorithm>
#include <array>
#include <cassert>
#include <cmath>
#include <cstdio>
#include <initializer_list>
using namespace std;
using L = long long;
using W = __int128;
constexpr L Q = 1000000000000LL;
struct I { L lo, hi; };
constexpr I point(L a) { return {a, a}; }
constexpr I zero = point(0), one = point(Q), half = point(Q / 2);
I operator+(I a, I b) { return {a.lo + b.lo, a.hi + b.hi}; }
I operator-(I a) { return {-a.hi, -a.lo}; }
I operator-(I a, I b) { return a + (-b); }
I operator*(I a, I b) {
  auto [l, h] = minmax({W(a.lo)*b.lo, W(a.lo)*b.hi, W(a.hi)*b.lo, W(a.hi)*b.hi});
  assert(l/Q > -W(1LL<<62) && h/Q < W(1LL<<62));
  return {L(l/Q)-1, L(h/Q)+1};
}
I inv(I a) {
  if (a.hi < 0) return -inv(-a);
  assert(a.lo >= Q/32);
  return {L(W(Q)*Q/a.hi), L(W(Q)*Q/a.lo)+1};
}
L down(L a) {
  assert(a >= 0);
  L k = L(sqrt((long double)a * Q));
  if (W(k)*k > W(a)*Q) --k;
  assert(W(k)*k <= W(a)*Q && W(k+1)*(k+1) > W(a)*Q);
  return k;
}
I root(I a) {
  assert(a.hi >= 0);
  return {down(max(0LL, a.lo)), down(a.hi)+1};
}
using V = array<I, 3>;
V operator+(V a,V b) { return {a[0]+b[0], a[1]+b[1], a[2]+b[2]}; }
V operator-(V a) { return {-a[0],-a[1],-a[2]}; }
V operator-(V a,V b) { return a+(-b); }
V operator*(V a,I b) { return {a[0]*b,a[1]*b,a[2]*b}; }
V clip(V v) {
  for (auto &x : v) {
    x.lo = max(x.lo,-Q);
    x.hi = min(x.hi,Q);
    assert(x.lo <= x.hi);
  }
  return v;
}
I dot(V a,V b) { return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]; }
V cross(V a,V b) {
  return {a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]};
}
struct Row { V g; I b; };
I det(Row a,Row b,Row c,Row d) {
  V x = cross(a.g,b.g), y = cross(c.g,d.g);
  return dot(x,c.g)*d.b - dot(x,d.g)*c.b + dot(y,a.g)*b.b - dot(y,b.g)*a.b;
}
// Hints only select which valid inequalities to try. Their soundness
// is checked anew on every interval which they eliminate.
struct Hint { const char *signs; int i; int pick[5]; };
const Hint hints[] = {
  {"++++++", 2, {0, 1, 2, 8, 13}},
  {"++++++", 1, {3, 4, 5, 8, 13}},
  {"++++--", 3, {1, 5, 6, 7, 14}},
  {"++++--", 3, {3, 4, 6, 7, 13}},
  {"+++-++", 3, {1, 3, 6, 7, 13}},
  {"+++-++", 3, {0, 2, 5, 8, 14}},
  {"+++---", 3, {0, 2, 3, 7, 13}},
  {"+++---", 2, {0, 4, 5, 8, 14}},
  {"++-+++", 2, {0, 2, 5, 7, 14}},
  {"++-+++", 2, {0, 2, 5, 7, 13}},
  {"++-++-", 2, {0, 3, 7, 11, 14}},
  {"++-++-", 2, {3, 5, 6, 7, 13}},
  {"++-+-+", 1, {0, 2, 4, 8, 14}},
  {"++-+-+", 4, {1, 4, 7, 10, 13}},
  {"++-+-+", 2, {0, 1, 4, 7, 13}},
  {"++-+-+", 2, {1, 2, 4, 7, 13}},
  {"++---+", 3, {0, 1, 4, 7, 13}},
  {"++---+", 2, {1, 3, 4, 8, 14}},
  {"++----", 2, {1, 3, 4, 8, 14}},
  {"++----", 2, {1, 2, 6, 7, 13}},
  {"+-+++-", 1, {3, 4, 5, 10, 14}},
  {"+-++-+", 1, {2, 4, 6, 7, 13}},
  {"+-++-+", 4, {1, 3, 5, 8, 14}},
  {"+-+-++", 1, {0, 2, 5, 7, 13}},
  {"+-+-++", 1, {0, 3, 6, 7, 13}},
  {"+-+-++", 1, {3, 6, 8, 11, 14}},
  {"+-+-++", 4, {0, 1, 3, 7, 13}},
  {"+-+-+-", 1, {0, 2, 5, 7, 13}},
  {"+-+-+-", 4, {0, 2, 3, 8, 14}},
  {"+-+--+", 2, {0, 1, 5, 7, 13}},
  {"+-+--+", 2, {2, 4, 5, 8, 14}},
  {"+--+-+", 3, {2, 3, 5, 7, 13}},
  {"+--+-+", 3, {0, 2, 6, 8, 14}},
  {"+--+--", 3, {1, 2, 4, 8, 14}},
  {"+--+--", 3, {0, 4, 7, 10, 14}},
  {"+---++", 3, {3, 4, 6, 7, 13}},
  {"+---++", 2, {0, 3, 6, 7, 13}},
  {"+---+-", 4, {2, 3, 4, 7, 11}},
};
struct Wheel {
  I z;
  V u[7], x[7];
  int mask;
  int sign(int j) const { return (mask >> j & 1) ? -1 : 1; }
  I at(int j) const { return j%2 ? -z : z; }

  // Start halfway along the six steps to tighten interval bounds.
  void trace(int dir) {
    V a = u[3], v = dir > 0 ? x[3] : -x[3];
    for (int j=3; j+dir>=0 && j+dir<=6; j+=dir) {
      I t = dir>0 ? at(j) : -at(j);
      int s = dir * sign(min(j,j+dir));
      I r = root((half-t)*inv(one+t));
      V e = clip(((v-a)*half + cross(v,a)*(s>0 ? r : -r))*inv(one-t));
      a = clip(a+e);
      v = clip(e-v);
      u[j+dir] = a;
      x[j+dir] = dir>0 ? v : -v;
    }
  }

  bool excluded(const Hint &hint) const {
    for (int j=0;j<6;++j)
      if ((hint.signs[j]=='-') != (sign(j)<0)) return false;
    int i = hint.i;
    assert(1<=i && i<=4);
    V e = u[i+1]-u[i];
    I f = dot(e,cross(x[i],u[i]));
    if (f.lo<Q/32 && f.hi>-Q/32) return false;
    V B = (u[i]+u[i+1])*((one+at(i))*half*inv(f));
    Row rows[15];
    for (int j=0;j<7;++j) rows[j] = {cross(u[(j+6)%7],u[j]),zero};
    for (int j : {i,i+1}) {
      V w = cross(x[j],u[j]), t = u[j]-x[j]*at(j);
      V fan[] = {x[j],u[j+1]-u[j],-u[j],u[j-1]-u[j],-x[j]};
      for (int k=0;k<4;++k) {
        V n = cross(fan[k],fan[k+1]);
        I h = dot(n,w);
        V g = u[j]*dot(n,t);
        rows[7+4*(j-i)+k] = j==i ? Row{g,h} : Row{g+B*h,-h};
      }
    }
    Row a[5];
    for (int j=0;j<5;++j) {
      int k=hint.pick[j];
      assert(0<=k && k<15);
      a[j]=rows[k];
      for (auto y:a[j].g) if (y.lo < -6*Q || y.hi > 6*Q) return false;
      if (a[j].b.lo < -6*Q || a[j].b.hi > 6*Q) return false;
    }
    bool pos=true, neg=true;
    for (int j=0;j<5;++j) {
      // Cyclic order inserts the alternating cofactor sign.
      I d = det(a[j],a[(j+1)%5],a[(j+2)%5],a[(j+3)%5]);
      pos &= d.lo>0;
      neg &= d.hi<0;
      if (!pos && !neg) return false;
    }
    return true;
  }
  long long splits=0, closed=0, dual=0;
  int depth=0;
  void cover(I interval,int level) {
    z=interval;
    depth=max(depth,level);
    x[3]={one,zero,zero};
    u[3]={-z,root(one-z*z),zero};
    trace(1);
    trace(-1);
    I end=dot(u[0],u[6]);
    if (end.hi < half.lo || end.lo > half.hi) { ++closed; return; }
    if (z.hi-z.lo<Q/1000)
      for (auto &hint:hints) if (excluded(hint)) { ++dual; return; }
    L mid=(z.lo+z.hi)/2;
    if (mid<=z.lo || mid>=z.hi)
      fprintf(stderr,"unresolved mask %d z %lld %lld\n",mask,z.lo,z.hi);
    assert(z.lo < mid && mid < z.hi);
    ++splits;
    cover({interval.lo,mid},level+1);
    cover({mid,interval.hi},level+1);
  }
};
int main() {
  Wheel test{};
  for (int m=0;m<64;m+=2) {
    test.mask=m;
    test.cover({-Q/2,Q/2},0);
  }
  assert(test.closed+test.dual==32+test.splits);
  printf("32 sign lists. %lld splits, depth %d. Closure %lld, positive cofactors %lld.\n",
         test.splits,test.depth,test.closed,test.dual);
}
