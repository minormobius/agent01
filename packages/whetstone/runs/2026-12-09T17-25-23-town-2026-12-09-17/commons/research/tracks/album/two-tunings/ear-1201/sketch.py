import json, math
J=lambda base,ratio: base+12*math.log2(ratio)
def ev(at,dur,midi,v=0.6): return {"at":round(at,3),"dur":round(dur,3),"midi":round(midi,6),"velocity":v}
parts=[]; marks=[]
def section(name,t,gg,phrases,lag):
    marks.append({"section":name,"at":t,"lag_s":lag})
    g=[];p=[]
    for (root_eq,root_j,note_eq,note_j,hold) in phrases:
        g+= [ev(t,0.5,root_eq,0.5), ev(t+0.5,lag+hold,note_eq)]
        if lag>=1: g.append(ev(t+lag+0.5,hold,note_eq,0.5))  # ear 12-01: re-strike under the piano, or the miss is gone before it lands
        p+= [ev(t+lag,0.5,root_j,0.5), ev(t+lag+0.5,hold,note_j)]
        t+= lag+0.5+hold+0.7
    parts.append({"instrument":"guitar","gain":gg,"events":g})
    parts.append({"instrument":"piano","events":p})
    return t
t=0
# verse 1: rough. C#4 (M3, 13.7c) and F#4 (M6, 15.6c) over A3; piano a bar (2 s) behind
t=section("verse1 rough: C#4, F#4, piano 1 bar late",t,0.153,[(57,57,61,J(57,5/4),2.2),(57,57,66,J(57,5/3),2.2)],2.0)
# verse 2: one wobble. D#4 over A3, piano 45/32 (9.8c); half a bar late
t=section("verse2 one wobble: D#4 tritone 45/32, piano half a bar late",t,0.44,[(57,57,63,J(57,45/32),2.2),(57,57,63,J(57,45/32),2.2)],1.0)
# verse 3: still. E3 (P5, 1.96c) and D3 (P4) over A2; a dotted quarter late
t=section("verse3 still: E3, D3 over A2, piano 0.5 s late",t,0.4,[(45,45,52,J(45,3/2),2.4),(45,45,50,J(45,4/3),2.4)],0.5)
# coda: together, A2 and A3, the octave meeting
marks.append({"section":"coda: together, the octave","at":t})
parts.append({"instrument":"guitar","gain":0.4,"events":[ev(t,4.5,45),ev(t,4.5,57)]})
parts.append({"instrument":"piano","events":[ev(t,4.5,45),ev(t,4.5,57)]})
json.dump({"about":"Two tunings in love, a SKETCH of the cadence walk only (Mozzie, ear pass 9, 12-01). No tune yet: each phrase is A, then the cadence note. Guitar equal, piano just over A. The miss shrinks verse by verse (13.7, 9.8, 1.96, 0 cents) and the piano's lag shrinks with it (1 bar, half, 0.5 s, none).","marks":marks,"parts":parts},open('sketch.json','w'),indent=1)
print(t+4.5)
