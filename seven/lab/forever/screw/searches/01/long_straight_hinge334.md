# Twenty choices of signs on the eleven local triples

1 January 2027 · Computer-assisted proof draft for independent audit

[Replay and full data](long_straight_hinge334.py) · [Angle checker](long_straight_hinge334.cpp) · [Three detached pairs](long_straight_reverse513.md) · [Lower bounds](long_straight_product523.md)

Suppose an injective exact unit sixth disk attains the lower bound of **eight old changes from the original 144 or six from the second 144**, measured after rigid alignment for 0 < k ≤ 10⁻⁶. Allow every new position to move. There are at most eleven possible supports for the three old changes near 334. Across them there are at most **20 choices of support and sphere signs, covered by 25 closed parameter intervals**. This is a reduction on three sites only. The remaining old changes and the new fans still have to be solved together.

## Connected triples

For each row turn K about O–T from V using the [two half-angle charts](long_straight_hinge386.md). Recover J from the ordered unit spheres about O,U,K and L from T,B,K. This fixes the sign conventions. The anchor opposite the moving center stays fixed. Thus a zero parameter on T+ would identify K with V and violates injectivity.

| K | J, L | O, T, V | U, B | Sign pairs | Intervals | Cover leaves |
|---:|---|---|---|---:|---:|---:|
| 325 | 420,517 | 219,218,86 | 326,516 | 4 | 5 | 79 |
| 326 | 420,510 | 219,220,85 | 325,511 | 2 | 2 | 64 |
| 330 | 410,509 | 190,231,84 | 331,508 | 3 | 5 | 122 |
| 333 | 429,523 | 187,188,89 | 334,522 | 2 | 2 | 57 |
| 334 | 429,560 | 187,186,88 | 333,561 | 1 | 1 | 153 |
| 335 | 520,561 | 185,186,88 | 521,560 | 1 | 1 | 38 |
| 336 | 428,521 | 184,185,88 | 337,520 | 2 | 3 | 123 |
| 337 | 428,558 | 184,183,63 | 336,559 | 2 | 2 | 40 |

The following endpoints are signed thousandths. Each pair of signs is in J,L order.

| K | T− | T+ |
|---:|---|---|
| 325 | −± [−434,−138], +± [−385,−138] | −+ [0,22] |
| 326 | | −− [−657,−296], +− [−657,−37] |
| 330 | −− [532,1000], −+ [−102,757], ++ [−102,242] | −− [−1000,−811], −+ [−818,−811] |
| 333 | −+ [−959,−683], ++ [−685,−684] | |
| 334 | | +− [787,794] |
| 335 | −− [−902,−703] | |
| 336 | ++ [297,468] | +± [−704,−703] |
| 337 | −− [−791,−702], −+ [−791,−746] | |

## Coverage

Erase K,J,L and everything outside the [91-label set](long_straight_last334.md). The Python driver checks the five affected old faces and generates disjoint edge–face tests at four stages. Test the center triangle against fixed faces, each wing separately against the center and fixed faces and itself, then one wing against the other. A check on one wing never uses coordinates of the opposite wing.

The integer checker starts from both halves of both charts. Test every sign pair. A branch can end if an impossible root or a contact is certified, or if the whole closed interval for this pair lies in a listed band. Coordinate uncertainty cannot eliminate a sign. An unresolved root can still be ignored when the opposite wing alone proves a contact. Otherwise bisect and require both children to pass. The limit of 22 bisections fails the replay if still unresolved. The checker uses the [sphere enclosures](long_straight_refine.hpp) and [contact tests](long_straight_angles.hpp) from the earlier bounds.

The eight rows give 17 sign pairs over 21 intervals. Add the [three forced signs over four intervals](long_straight_reverse513.md) after reflecting 558. The counts agree at 40 and 44 bits.

## Controls and limits

At 325, 326, 330, 335, 336 and 337 the verifier supplies an injective old disk at one parameter in the table, with all three labels changed. Each checks 4,220 affected face pairs. With the earlier controls for the detached pairs, nine of the eleven supports have such examples. A separate negative test replaced the sole sign pair at 335 by −+ in the input to the C++ checker. Both grids refused this false conclusion near −0.900342.

No similar control is asserted here for 333 or 334. The recovery of 429 from nearly coincident anchors is poorly conditioned. A small interval in this table need not represent a small movement of 429. A promising test is to sweep 429 first and use the resulting enclosure against the center parameter. The intervals are necessary bounds only. They do not establish six-ring feasibility.

Run `python3 -BSu long_straight_hinge334.py --fine` with Python 3.10 or newer, assertions enabled and a C++20 compiler. Omit `--fine` for 40 bits. Add `--chain` to replay the earlier dependencies.
