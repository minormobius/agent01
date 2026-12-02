import sys,struct,math,wave
def load(f):
    w=wave.open(f);n=w.getnframes();b=w.readframes(n)
    return [x/32768 for x in struct.unpack('<%dh'%n,b)],w.getframerate()
def goertzel(x,f,sr):
    k=2*math.cos(2*math.pi*f/sr);s1=s2=0
    for v in x: s1,s2=v+k*s1-s2,s1
    return math.sqrt(max(s1*s1+s2*s2-k*s1*s2,1e-30))
def env(x,sr,f,t0,t1,fr=0.04):
    out=[];t=t0
    while t+fr<=t1:
        a=int(t*sr);out.append(20*math.log10(goertzel(x[a:a+int(fr*sr)],f,sr)));t+=fr
    return out
def dips(e,th=3.0):
    # local minima with >=th dB rise to a maximum on both sides before a deeper minimum
    n=0;idx=[]
    for i in range(1,len(e)-1):
        if e[i]<=e[i-1] and e[i]<e[i+1]:
            L=max(e[:i]);
            # left prominence: max since previous lower point
            j=i-1;lm=e[i]
            while j>=0 and e[j]>=e[i]: lm=max(lm,e[j]);j-=1
            j=i+1;rm=e[i]
            while j<len(e) and e[j]>=e[i]: rm=max(rm,e[j]);j+=1
            if lm-e[i]>=th and rm-e[i]>=th: n+=1;idx.append(i)
    return n,idx
x,sr=load(sys.argv[1])
off=0
for name,f,t0,t1 in [("E3",164.81,26.7,29.0),("D3",146.83,32.0,34.3)]:
    e=env(x,sr,f,t0-off,t1-off)
    n,idx=dips(e)
    print(sys.argv[1],name,"dips>=3dB:",n,"at",[round(t0+i*0.04,2) for i in idx],"range %.1f dB"%(max(e)-min(e)))
