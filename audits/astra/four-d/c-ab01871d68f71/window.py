"""Render the inviscid control for the 12 by 60 lattice."""
from math import isclose
from wing import box, brentq, surface

b, _ = surface(8, 12, 60)
def measure(c):
    return box(b, 1+c/8, c/8)['projected']

f = box(b, 2, 1)['full']
crossing = brentq(lambda c: measure(c)-1, 6, 12)
assert isclose(crossing, 8.44537, rel_tol=2.e-6)
def X(c):
    return 92+34*(c-6)
def Y(v):
    return 108+2000*(1.07-v)
def line(x1,y1,x2,y2,color,dash=''):
    print(f'<path d="M{x1:.2f},{y1:.2f} L{x2:.2f},{y2:.2f}" stroke="{color}" stroke-dasharray="{dash or "none"}"/>')
def label(x,y,t,size=15,fill='#193448',anchor='start',bold=400):
    print(f'<text x="{x:.1f}" y="{y:.1f}" text-anchor="{anchor}" font-size="{size}" fill="{fill}" font-weight="{bold}">{t}</text>')

print('<svg xmlns="http://www.w3.org/2000/svg" width="900" height="455" viewBox="0 0 900 455" font-family="DejaVu Sans, sans-serif">')
print('<title>Projected inviscid energy crosses the free-space minimum at 8.45 chords of clearance</title>')
print('<rect width="900" height="455" rx="12" fill="#f7fafc"/>')
label(34,39,'The same inviscid wake in different measurement windows',23,bold=700)
label(34,70,'Round wing, a/c = 8. Both the radial and vertical clearances change together.',16)
for val in [.94,.96,.98,1,1.02,1.04,1.06]:
    line(90,Y(val),705,Y(val),'#587286' if val==1 else '#d6e0e8')
    label(79,Y(val)+5,f'{val:.2f}',14,anchor='end')
for c in [6,8,10,12,14,16,18,20,22,24]:
    label(X(c),393,str(c),14,anchor='middle')
line(90,Y(f),705,Y(f),'#4c648d','5 4')
label(719,Y(f)+5,'Free space 1.0621',14,'#4c648d')
label(719,Y(1)+5,'Minimum 1.0000',14)
points=' '.join(f'{X(c/4):.2f},{Y(measure(c/4)):.2f}' for c in range(24,97))
print(f'<polyline fill="none" stroke-width="3.5" stroke="#076d64" points="{points}"/>')
for c in [8,16]:
    y=Y(measure(c))
    line(X(c),y,X(c),368,'#9d5634','4 5')
    print(f'<circle cx="{X(c)}" cy="{y:.2f}" r="5.5" fill="#b64d21"/>')
    label(X(c)+12,y+23,f'{measure(c):.4f} at {c} chords',15,'#9a401b',bold=700)
label(90,430,'Clearance beyond the rim and above or below the wing (chords)',15)
label(90,99,'Projected energy / free-space minimum',14,'#076d64',bold=700)
print('</svg>')
