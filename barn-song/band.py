"""python band.py VOCAL.wav SONG.wav - synthesises the band and mixes it under the vocal."""
import numpy as np, soundfile as sf, sys, os
from song import build,B
SR=48000
s,notes=build(); N=int(SR*(s["duration"]+1)); mel=np.zeros(N); bk=np.zeros(N)
hz=lambda m:440*2**((m-69)/12)
def add(buf,t,x,g=1):
    i=int(t*SR); x=x[:max(0,len(buf)-i)]; buf[i:i+len(x)]+=g*x
def tone(m,d,h=(1,.5,.3,.15,.1),a=.02,dec=1.5,vib=0):
    t=np.arange(int(d*SR))/SR; ph=2*np.pi*hz(m)*t+vib*np.sin(2*np.pi*5.5*t)
    e=np.minimum(1,t/a)*np.exp(-t*dec)*np.minimum(1,(d-t)/.03)
    return e*sum(k*np.sin((i+1)*ph) for i,k in enumerate(h))
def pluck(m,d=.5): return tone(m,d,(1,.6,.4,.3,.2,.1),.003,7)
rng=np.random.default_rng(1)
def kick(): t=np.arange(int(.2*SR))/SR; return np.sin(2*np.pi*(50*t+4*(1-np.exp(-t*30))))*np.exp(-t*18)
def clap(): t=np.arange(int(.12*SR))/SR; return np.diff(rng.normal(size=len(t)+1))*np.exp(-t*40)*.5
def shaker(): t=np.arange(int(.05*SR))/SR; return np.diff(rng.normal(size=len(t)+1))*np.exp(-t*80)*.25
C=(48,[60,64,67]);G=(43,[59,62,67])
PROG=[C,C,G,C,C,C,G,C]      # one chord per bar over each 8-bar chorus
def band(t0,bars,prog,g=1):
    for b in range(bars):
        root,ch=prog[b%len(prog)]; t=t0+b*4*B
        for k in range(4):
            add(bk,t+k*B,tone(root-12 if k==2 else root,.4,(1,.4,.1),.005,4),.30*g) if k%2==0 else None
            if k%2: [add(bk,t+k*B,pluck(m),.09*g) for m in ch]; add(bk,t+k*B,clap(),.18*g)
            else: add(bk,t+k*B,kick(),.45*g)
            add(bk,t+(k+.5)*B,shaker(),.25*g); [add(bk,t+(k+.5)*B,pluck(m,.25),.05*g) for m in ch]
band(4,2,[G,G])
for x in s["sections"]:
    L=round((x["end"]-x["start"])/(4*B))
    if x["kind"] in("guess",): band(x["start"],L,[G,G],.5)
    elif x["kind"]=="outro": band(x["start"],2,[C,G]); [add(bk,x["start"]+4,pluck(m,1.8),.15) for m in (48,60,64,67,72)]
    else: band(x["start"],L,PROG)
for t,m,d in notes: add(mel,t,pluck(m+12,.6),.5)      # glockenspiel doubles the tune
if __name__=="__main__":
    v,_=sf.read(sys.argv[1]); n=min(N,len(v)); v=v[:n]
    rms=lambda x:np.sqrt(np.mean(x[8*SR:180*SR]**2))
    b=bk[:n]/rms(bk)*.055; m=mel[:n]/rms(mel)*.030; e=int(.012*SR)
    band=np.stack([b+m,b+np.r_[np.zeros(e),m[:-e]]],1)
    x=v/rms(v)*.10+band; sf.write(sys.argv[2],x/np.abs(x).max()*.95,SR)
