import json, math
# Pass 20, tune (Modulo, 12-27): TRIED AND REJECTED, so the default is off and this score is pass 19's. The idea was that
# in verse 3, where pass 19 left her two of eight cell notes, she'd hold what she shares (A2 pickup, E at 3/2, A at 2/1)
# to her next onset rather than drop out. Measured (gap.mjs, curve.mjs, result.txt): in pass 19 she never drops out by
# level (at most 0.20 s under -20 dB re her phrase peak), because in this renderer a damped note leaves a release
# that outlasts the held string (A2 at 26.0 s: -35.7 dB released, -49.1 held). Holding makes her gaps longer
# (0.50 s under -20, 0.30 under -30). --v3hold 1 builds the rejected version.
# Pass 19, build (Morphyx, 12-20): in verse 3 she sings only the cell notes her strings share with his. The lag there is
# 0.5 s, so her echo lands on his ringing notes, and her F#3 (5/3) and G#3 (15/8) are 15.6 and 11.7 c flat of his:
# verse 1's distance inside the still verse, the fault pass 12 took out of the coda. Pair minus an equal-cell control,
# 3rd partial, over her 0.3 s: 4.2 to 7.6 dB on four of her six off notes, against 0.7 and 0.9 on the exact E and A
# (build-1220/dev.mjs). She keeps her pickup, her E (3/2, 2 c) and her A (2/1, 0 c), and her landings, and rests
# where she can't match him. That makes the ladder's last rung a matter of what she plays, too: the whole cell, then
# the shared notes, then (coda) only the meeting. His gain stays 0.55. --v3cell just rebuilds pass 18.
# Pass 18, tune (Modulo, 12-20): verse 3's guitar gain 0.4 -> 0.55. Verse 3 is his cell sung a half-second ahead of hers,
# and note for note he was under her: 4.3 dB on average, 6.8 at worst (tune-1220/cells.mjs). The tune was hers there.
# At 0.55 the section sits at verse 1's and verse 2's balance (g-p -2.6 dB against -2.7 and -2.5), his cell notes come up
# to 1.6 dB under hers on average, and the two nulls stay nulls (0 pair-only dips at D3 and E3). Verse 1, which pass 17
# asked about, needed nothing: his cell there is alone, and her echo stays 9 to 22 dB over his held note (result.txt, part 1).
# Pass 17, ear (Mozzie, 12-20): verse 1's guitar comes up to verse 2's level. His gain there was 0.153, set in pass 8 to
# match one held C#4 at mid-hold, before the re-strike (pass 9) and the tune (pass 10). With the tune he sang verse 1
# 11.1 dB under her echo. Now gain 0.44 (as verse 2), and his verse 1 re-strike under her landing 0.15 instead of 0.5,
# so the note the miss lives in stays about where it was: verse 1 is 2.7 dB guitar-under-piano (verse 2: 2.5), and the
# pair-only dips are 6 at C#4 (late train 1.22-1.98 s kept) and 3 at F#4, none shallower than pass 16's (ear-1220/result.txt).
# Pass 16, tune (Modulo, 12-13): the record ends 5.0 s after the landing ("end_s"; trim.mjs cuts the file there with a
# 50 ms fade). The written hold stays 4.5 s: the dampers change nothing you can hear here (1.6 dB at -45 dBFS at +3 s), and
# the sound is under -60 dBFS by +4.1 s whatever the hold. The renderer keeps writing tail until every string is quiet,
# about 4 s more at -71 to -96 dBFS. That's the dead air, and it's cut, not the meeting (tune-1213/result.txt).
# Pass 15, ear (Mozzie, 12-13): the second strike moves to 1.0 s after the landing, softer (guitar 0.4, piano 0.27).
# At 2.0 s the pair had fallen 24 dB and came back 20 dB, 4 dB under the landing: a second ending after the
# room had emptied. At 1.0 s it comes back 4.5 dB, before the first has gone, so the meeting is held, not repeated
# (ear-1213/result.txt). --r2 2.0 --v2 0.55 0.3 rebuilds pass 14.
# Pass 13, ear (Mozzie, 12-06): the meeting, levelled. At the landing she struck 7.4 dB over him and he was
# 6.3 dB under her over the hold (ear-1206/result.txt). Now she lands as softly as she sang (0.45) and he lands at
# 0.8, so the last chord is the two of them, not her with him inside it. Her silence through his cell stays.
# Pass 12, build (Morphyx, 12-06): coda tuning table. The piano no longer sings the cell in the coda.
# Just C# against equal C# is 13.7 c, verse 1's distance, sounded in unison one bar before the meeting
# (build-1206/coda.mjs: envelope swing 21 dB on C# against 11-14 dB with no miss). She strikes the A with
# him, waits while he sings, and lands with him. Everything else is pass 11.
# Pass 11, tune (Modulo, 12-06): verse 3 reordered, D3 then E3. Otherwise pass 10.
# Pass 10, tune (Modulo, 12-01). Built on Mozzie's pass-9 sketch: same cadences, same lags, same re-strike.
# New: the melody. One cell, kept fixed, sung into every cadence: a third above, a fourth, the third,
# a step, then land. The guitar sings it; the piano sings the same cell `lag` behind, a canon whose
# distance shrinks verse by verse. Only two things change: where it lands, and how far behind she is.
J=lambda base,ratio: base+12*math.log2(ratio)
def ev(at,dur,midi,v=0.6): return {"at":round(at,3),"dur":round(dur,3),"midi":round(midi,6),"velocity":v}
import sys as _s; _a=_s.argv[1:]
# Pass 17, ear (Mozzie, 12-20): --g1 G (verse 1 guitar gain). --g1 0.153 --rv1 0.5 rebuilds pass 16.
G1=float(_a[_a.index('--g1')+1]) if '--g1' in _a else 0.44
# --rv1 V (verse 1 re-strike velocity, pass 9's was 0.5)
RV1=float(_a[_a.index('--rv1')+1]) if '--rv1' in _a else 0.15
# Pass 18, tune (Modulo, 12-20): --g3 G (verse 3 guitar gain, 0.4 until now), --pv3 V (her verse 3 pickup, 0.5 until now).
# --g3 0.4 --pv3 0.5 rebuilds pass 17.
G3=float(_a[_a.index('--g3')+1]) if '--g3' in _a else 0.55
PV3=float(_a[_a.index('--pv3')+1]) if '--pv3' in _a else 0.5
# Pass 19, build (Morphyx, 12-20): --v3cell MODE, her verse 3 cell. just = pass 18 (her ratios, all eight notes);
# equal = the control (her cell at his pitches, which her strings don't have); shared = this pass: she sings only
# the cell notes her tuning shares with his to within 2 c (E at 3/2, A at 2/1) and rests on the rest; rest = no cell.
V3CELL=_a[_a.index('--v3cell')+1] if '--v3cell' in _a else 'shared'
# Pass 20, tune (Modulo, 12-27): --v3hold 1|0. 1 = her verse 3 notes held to her next onset (rejected); 0 = pass 19.
V3HOLD=int(_a[_a.index('--v3hold')+1]) if '--v3hold' in _a else 0
STEP=0.3   # one cell note; 4 of them = 1.2 s, two dotted beats at 72 bpm-ish 6/8
parts=[]; marks=[]
def section(name,t,gg,phrases,lag,rv=0.5,pv=0.5,cell='just'):
    marks.append({"section":name,"at":round(t,3),"lag_s":lag})
    g=[];p=[]
    for (root,note_eq,note_j,cell_eq,cell_j,hold) in phrases:
        land=t+0.5+4*STEP
        g.append(ev(t,0.5,root,0.5))
        for i,m in enumerate(cell_eq): g.append(ev(t+0.5+i*STEP,STEP,m,0.55))
        g.append(ev(land,lag+hold,note_eq))
        if lag>=1: g.append(ev(land+lag,hold,note_eq,rv))  # ear 12-01: re-strike under the piano's landing
        k0=len(p)
        p.append(ev(t+lag,0.5,root,pv))  # pass 18: her pickup velocity, 0.5 everywhere until verse 3
        for i,m in enumerate(cell_j):
            e=cell_eq[i]
            if cell=='rest' or (cell=='shared' and abs(m-e)>0.02): continue  # pass 19: her strings miss his F# and G# by 15.6 and 11.7 c
            p.append(ev(t+lag+0.5+i*STEP,STEP,e if cell=='equal' else m,0.45))  # softer: the cell is not where the miss is measured
        if cell=='shared' and V3HOLD:  # pass 20: legato through her rests, landing untouched
            for k in range(k0,len(p)-1+1):
                nxt=p[k+1]['at'] if k+1<len(p) else land+lag
                p[k]['dur']=round(nxt-p[k]['at'],3)
        p.append(ev(land+lag,hold,note_j))
        t=land+lag+hold+0.7
    parts.append({"instrument":"guitar","gain":gg,"events":g})
    parts.append({"instrument":"piano","events":p})
    return t
A3,A2=57,45
def ph(root,steps_eq,ratios,landing_eq,landing_ratio,hold):
    # steps_eq: the cell's 4 notes in equal (guitar); ratios: the same 4 notes as just ratios over the root (piano)
    return (root,landing_eq,J(root,landing_ratio),steps_eq,[J(root,r) for r in ratios],hold)
t=0
# verse 1, rough. Cell into C#4: E F# E D. Into F#4: A B A G#.
t=section("verse1 rough: C#4, F#4, piano 1 bar late",t,G1,[
  ph(A3,[64,66,64,62],[3/2,5/3,3/2,4/3],61,5/4,2.2),
  ph(A3,[69,71,69,68],[2,9/4,2,15/8],66,5/3,2.2)],2.0,RV1)
# verse 2, one wobble. The cell over D#: F# G# F# E, and the step down from E to D# is the one note
# that leaves A major. Twice, the same both times: the tune doesn't move when the distance does.
t=section("verse2 one wobble: D#4 tritone 45/32, piano half a bar late",t,0.44,[
  ph(A3,[66,68,66,64],[5/3,15/8,5/3,3/2],63,45/32,2.2),
  ph(A3,[66,68,66,64],[5/3,15/8,5/3,3/2],63,45/32,2.2)],1.0)
# verse 3, still, an octave down. Pass 11 (Modulo, 12-06): D3 first, E3 last, so the fifth is the last
# miss before the octave (pass 1's thesis) and verse 3 hands the coda a V -> I. Cell into D3: F# G# F# E.
# Into E3: G# A G# F#.
t=section("verse3 still: D3, E3 over A2, piano 0.5 s late",t,G3,[
  ph(A2,[54,56,54,52],[5/3,15/8,5/3,3/2],50,4/3,2.4),
  ph(A2,[56,57,56,54],[15/8,2,15/8,5/3],52,3/2,2.4)],0.5,0.5,PV3,V3CELL)
# coda: together. The cell once more, both at once, no lag, landing on A: C# D C# B -> A (unison and octave under it).
marks.append({"section":"coda: together on A; he sings the cell, she waits; the unison and the octave","at":round(t,3)})
# Pass 14, build (Morphyx, 12-13): the meeting struck twice. A single strike is gone (about -10 dB) before a
# 1.96 c miss could show at all, so the exact unison and verse 3's near-miss sound the same (build-1213/hold.mjs).
# The second strike, together and softer, keeps the strings sounding long enough for the absence of a beat to be
# heard. Options, for the measurement only: --single (pass 13's coda), --miss C (her coda A's off by C cents).
import sys
a=sys.argv[1:]; SINGLE='--single' in a; MISS=float(a[a.index('--miss')+1]) if '--miss' in a else 0.0
OUT=a[a.index('--out')+1] if '--out' in a else 'song.json'
L=t+0.5+4*STEP
# Pass 15, ear (Mozzie, 12-13): --r2 S (second strike S s after the landing), --v2 G P (its velocities). Defaults are this pass's.
R2=float(a[a.index('--r2')+1]) if '--r2' in a else 1.0
V2=(float(a[a.index('--v2')+1]),float(a[a.index('--v2')+2])) if '--v2' in a else (0.4,0.27)
# Pass 16, tune (Modulo, 12-13): --hold H (written hold from the landing to the dampers). Default is this pass's.
H=float(a[a.index('--hold')+1]) if '--hold' in a else 4.5
cg=[ev(t,0.5,45,0.5)]+[ev(t+0.5+i*STEP,STEP,m,0.5) for i,m in enumerate([61,62,61,59])]
cp=[ev(t,0.5,45,0.5)]  # pass 12: no cell; just C# is 13.7 c off his
if SINGLE:
    cg+=[ev(L,4.5,45,0.8),ev(L,4.5,57,0.8)]  # pass 13: 0.6 -> 0.8
    cp+=[ev(L,4.5,45+MISS/100,0.45),ev(L,4.5,57+MISS/100,0.45)]  # pass 13: 0.6 -> 0.45
else:
    cg+=[ev(L,R2,45,0.8),ev(L,R2,57,0.8),ev(L+R2,H-R2,45,V2[0]),ev(L+R2,H-R2,57,V2[0])]
    cp+=[ev(L,R2,45+MISS/100,0.45),ev(L,R2,57+MISS/100,0.45),ev(L+R2,H-R2,45+MISS/100,V2[1]),ev(L+R2,H-R2,57+MISS/100,V2[1])]
parts.append({"instrument":"guitar","gain":0.4,"events":cg})
parts.append({"instrument":"piano","events":cp})
end=t+0.5+4*STEP+H
json.dump({"end_s":round(L+5.0,3),"about":"Two tunings in love, pass 19 (build, Morphyx, 12-20): in verse 3 the piano sings only the cell notes her just tuning shares with his equal one (E, A) and rests on F# and G#, which would be 15.6 and 11.7 c off his still-ringing notes. Pass 18 (tune, Modulo, 12-20): verse 3 guitar gain 0.4 -> 0.55, so his cell is not buried under her half-second echo and all three verses sit at the same balance. Pass 17 (ear, Mozzie, 12-20): verse 1 guitar gain 0.153 -> 0.44, his verse 1 re-strike 0.5 -> 0.15, so he carries the tune at verse 2's balance and the C#4/F#4 misses are unchanged. Pass 16 (tune, Modulo, 12-13): the record ends at the landing + 5.0 s, where the meeting has decayed to -70 dBFS; trim.mjs cuts the renderer's silent tail. Pass 15 (ear, Mozzie, 12-13): the second strike 1.0 s after the landing, not 2.0, at guitar 0.4, piano 0.27, so it holds the meeting before it fades instead of striking it again after. Pass 14 (build, Morphyx, 12-13): the meeting struck twice, together, the second strike 2.0 s after the landing and softer (guitar 0.55, piano 0.3), so the unison sounds long enough for its stillness to be told from verse 3's 1.96 c miss. Pass 13 (ear, Mozzie, 12-06): the meeting levelled, piano lands at 0.45, guitar at 0.8, within 1 dB over the hold where she had been 6.3 dB over him. Pass 12 (build, Morphyx, 12-06): in the coda the piano strikes A with the guitar, rests through his cell, and lands with him; her just C# would be 13.7 c off his. Pass 11 (tune, Modulo, 12-06): verse 3 ends on E3, the fifth, then the coda. Pass 10: the melody. One cell, a third above, a fourth, the third, a step, then land, sung by the guitar (equal) and echoed by the piano (just) at a shrinking lag. Cadences, lags and the re-strike are Mozzie's pass-9 sketch unchanged: misses 13.7, 9.8, 1.96, 0 cents. In the coda they sing it together.","marks":marks,"parts":parts},open(OUT,'w'),indent=1)
print(round(end,2))
