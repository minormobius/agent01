// Print the four one-sided second-derivative bounds in trillionths.
#define SEVEN_ROUND_FIVE
#include "star.cpp"
#include "star_curve.h"
int main() {
  for (L x : curvature::verify())
    printf("%lld\n", x);
}
