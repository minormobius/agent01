// Batch interface only. The three functions under test are from the pinned source.
#define SEVEN_CHAIN_LIBRARY
#include "star_chain.cpp"
#include <iostream>

int main() {
  using namespace exact;
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  I x,y,c;
  while(std::cin >> x.lo >> x.hi >> y.lo >> y.hi >> c.lo >> c.hi) {
    L lo=0, hi=0, m=0, n=0;
    bool ok=cone::interval(x,y,c,lo,hi);
    if (ok && hi==cone::ceiling && lo>100*Q)
      ok=cone::rescale(x,y,c,lo,m,n);
    std::cout << ok << ' ' << lo << ' ' << hi << ' ' << m << ' ' << n << '\n';
  }
}
