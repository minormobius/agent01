// Shared outward arithmetic for the two fan replays.
#pragma once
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
