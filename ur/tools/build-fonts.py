# The three fonts, cut to the characters this site uses. Run from a directory holding the unpacked @fontsource packages.
#   python3 ur/tools/build-fonts.py
import json,os
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
from fontTools.ttLib import TTFont
from fontTools import subset
from fontTools.varLib import instancer
OUT=ROOT+'/fonts/'
text=set(range(0x20,0x7f))|set(range(0xa0,0x180))|set(map(ord,'šŠḫḪṣṢṭṬŋŊĝĜʾʿ’‘“”–—…×·•→←↑↓½⅓⅔¼¾⅙⅚₀₁₂₃₄₅₆₇₈₉ₓ₊−✓✗†°′″≈≤≥'))
def cut(src,out,chars,limits=None,feat=('kern','liga','mark','mkmk','ccmp','locl','tnum','lnum','subs','sups')):
    f=TTFont(src)
    have=set(f.getBestCmap())&chars
    if not have: return None
    o=subset.Options(); o.flavor='woff2'; o.layout_features=list(feat); o.notdef_outline=True; o.hinting=False
    s=subset.Subsetter(o); s.populate(unicodes=have); s.subset(f)
    if limits: f=instancer.instantiateVariableFont(f,limits)
    f.flavor='woff2'; f.save(OUT+out); return have,os.path.getsize(OUT+out)
rng=lambda s:','.join(f'U+{a:X}' if a==b else f'U+{a:X}-{b:X}' for a,b in s)
def runs(c):
    c=sorted(c);r=[];a=b=c[0]
    for x in c[1:]:
        if x==b+1:b=x
        else:r.append((a,b));a=b=x
    return r+[(a,b)]
css=[]
done=set()
for k in ('latin','latin-ext','vietnamese','extra'):
    p=f'_fontsource-variable_commissioner/files/commissioner-{k}-full-normal.woff2'
    if not os.path.exists(p): continue
    r=cut(p,f'commissioner-{k}.woff2',text-done,{'slnt':0})
    if r: done|=r[0]; print(k,r[1],len(r[0])); css.append(f"@font-face{{font-family:Commissioner;src:url(../fonts/commissioner-{k}.woff2) format('woff2');font-weight:100 900;font-display:swap;unicode-range:{rng(runs(r[0]))}}}")
print('commissioner lacks',''.join(chr(c) for c in text-done if c>0x17f))
for w,st in ((400,'normal'),(400,'italic'),(700,'normal')):
    done=set()
    for k in ('latin','latin-ext','vietnamese','extra'):
        p=f'_fontsource_gentium-book-plus/files/gentium-book-plus-{k}-{w}-{st}.woff2'
        if not os.path.exists(p): continue
        r=cut(p,f'gentium-{k}-{w}{st[0]}.woff2',text-done)
        if r: done|=r[0]; print(w,st,k,r[1]); css.append(f"@font-face{{font-family:'Gentium Book Plus';src:url(../fonts/gentium-{k}-{w}{st[0]}.woff2) format('woff2');font-weight:{w};font-style:{st};font-display:swap;unicode-range:{rng(runs(r[0]))}}}")
S=json.load(open(ROOT+'/data/signs.json')); signs=set(ord(c) for v in S.values() for c in v)|set(map(ord,'𒈦𒑚𒑛𒑜𒑠𒑡𒋀𒀕𒀊𒆠'))
r=cut('_fontsource_noto-sans-cuneiform/files/noto-sans-cuneiform-cuneiform-400-normal.woff2','cuneiform.woff2',signs); print('signs',len(signs),'in font',len(r[0]),r[1],'not in font',' '.join(hex(c) for c in sorted(signs-r[0]))[:400])
css.append("@font-face{font-family:'Noto Sans Cuneiform';src:url(../fonts/cuneiform.woff2) format('woff2');font-display:swap}")
open(ROOT+'/css/fonts.css','w').write('/* Generated. Commissioner, Gentium Book Plus, Noto Sans Cuneiform: SIL Open Font License. */\n'+'\n'.join(css)+'\n')
