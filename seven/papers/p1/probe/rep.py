#!/usr/bin/env python3
"""Numbers behind NOTE-four.md.

Proposition C: the rotations of the seven-around tiling, <x, y | x^2, y^3, (xy)^7>, acting by isometries on
R^3 and R^4. For each linear part: the fixed spaces of x, y and xy, the dimension of the space of translation
parts that satisfy the relations (cocycles), and the dimension of those that only move the origin
(coboundaries). Equal dimensions mean every such action has a fixed point.

Proposition A: the first layer n at which k unit vectors cannot reach 7 F(2n+1) - 6 different corners.

    python3 rep.py
"""
import itertools
from math import comb
import numpy as np


def quat(axis, half):
    """Unit quaternion that turns by 2*half about axis."""
    a = np.asarray(axis, float)
    return np.r_[np.cos(half), np.sin(half) * a / np.linalg.norm(a)]


def qmul(p, q):
    a, b, c, d = p
    e, f, g, h = q
    return np.array([a*e - b*f - c*g - d*h, a*f + b*e + c*h - d*g, a*g - b*h + c*e + d*f, a*h + b*g - c*f + d*e])


def conj(q):
    return q * np.array([1, -1, -1, -1])


def on_r4(a, b):
    """The 4x4 matrix of q -> a q b^-1."""
    return np.array([qmul(qmul(a, e), conj(b)) for e in np.eye(4)]).T


Y = quat([0, 0, 1], 2 * np.pi / 3)          # order 3 in SU(2): a turn by 4 pi/3


def half_turn(k, sign=1):
    """x for the class k: a half-turn whose product with Y turns by 2 pi k/7 (None if there is none)."""
    c = np.cos(k * np.pi / 7) / (np.sqrt(3) / 2)
    if abs(c) > 1:
        return None
    t = np.arccos(c)
    return sign * quat([np.sin(t), 0, np.cos(t)], np.pi / 2)


def has_order(M, n):
    return np.allclose(np.linalg.matrix_power(M, n), np.eye(len(M)), atol=1e-9)


def fixed(M):
    return int(np.sum(np.abs(np.linalg.eigvals(M) - 1) < 1e-7))


def h1(X, Ym):
    d = len(X)
    XY = X @ Ym
    N = lambda g, n: sum(np.linalg.matrix_power(g, i) for i in range(n))
    A = np.zeros((3 * d, 2 * d))
    A[:d, :d] = N(X, 2)
    A[d:2*d, d:] = N(Ym, 3)
    A[2*d:, :d] = N(XY, 7)
    A[2*d:, d:] = N(XY, 7) @ X
    cocycles = 2 * d - np.linalg.matrix_rank(A, tol=1e-8)
    coboundaries = np.linalg.matrix_rank(np.vstack([np.eye(d) - X, np.eye(d) - Ym]), tol=1e-8)
    return cocycles, coboundaries


def line(name, X, Ym):
    assert has_order(X, 2) and has_order(Ym, 3) and has_order(X @ Ym, 7)
    z, b = h1(X, Ym)
    print('  %-22s fixed spaces of x, y, xy: %d %d %d   cocycles %d, coboundaries %d' %
          (name, fixed(X), fixed(Ym), fixed(X @ Ym), z, b))


print('R^3')
for k in (1, 2, 3):
    x = half_turn(k)
    if x is None:
        print('  k = %d: no half-turn and third-turn have a product turning by 2 pi/7' % k)
        continue
    line('rho_%d' % k, on_r4(x, x)[1:, 1:], on_r4(Y, Y)[1:, 1:])
print('R^4')
for j, k in itertools.product((2, 3), (2, 3)):
    found = False
    for s in (1, -1):                       # the two lifts of x on the right-hand side; at most one works
        X, Ym = on_r4(half_turn(j), half_turn(k, s)), on_r4(Y, Y)
        if has_order(X, 2) and has_order(Ym, 3) and has_order(X @ Ym, 7):
            line('(rho_%d, rho_%d)' % (j, k), X, Ym)
            assert not found
            found = True
    assert found


def fib(n):
    a, b = 0, 1
    for _ in range(n):
        a, b = b, a + b
    return a


print('Proposition A: first layer n with C(n+k, k) < 7 F(2n+1) - 6')
for k in (12, 24, 48, 120):
    n = 1
    while comb(n + k, k) >= 7 * fib(2 * n + 1) - 6:
        n += 1
    print('  %3d unit vectors: layer %d' % (k, n))
