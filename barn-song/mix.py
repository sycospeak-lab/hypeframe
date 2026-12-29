"""python mix.py SONG.wav VOICEDIR OUT.wav - puts hook sound effects, spoken hook and animal calls on top of the sung track."""
import sys,numpy as np,soundfile as sf,librosa
from song import build
SR=48000; s,_=build(); N=int(s["duration"]*SR); src,vd,out=sys.argv[1:4]
y,_=librosa.load(src,sr=SR,mono=False); y=np.atleast_2d(y); y=np.repeat(y,2,0) if len(y)==1 else y
y=np.pad(y,((0,0),(0,max(0,N-y.shape[1]))))[:,:N]; t=np.arange(N)/SR
ref=np.sqrt(np.mean(y[:,8*SR:]**2)); y*=.12/ref
env=np.interp(t,[0,3.85,4.0,s["duration"]-1.6,s["duration"]-.1],[0,0,1,1,0])
fx=np.zeros(N); rng=np.random.default_rng(3)
def add(at,x,g):
    i=int(at*SR); x=x[:N-i]; fx[i:i+len(x)]+=g*x
def voice(n,semi=0,rate=1):
    v,_=librosa.load(f"{vd}/{n}.wav",sr=SR); v,_=librosa.effects.trim(v,top_db=35)
    if rate!=1: v=librosa.effects.time_stretch(v,rate=rate)
    if semi: v=librosa.effects.pitch_shift(v,sr=SR,n_steps=semi)
    return v/np.sqrt(np.mean(v**2))*.16
T=lambda d:np.arange(int(d*SR))/SR
def knock(): q=T(.22); return (np.sin(2*np.pi*190*q)*np.exp(-q*28)+.6*np.sin(2*np.pi*430*q)*np.exp(-q*45)+.25*rng.normal(size=len(q))*np.exp(-q*160))
def pop(f=420): q=T(.13); return np.sin(2*np.pi*(f*q+f*5*q*q))*np.exp(-q*22)
def chime(): q=T(1.2); return sum(np.where(q>=i*.07,np.sin(2*np.pi*f*(q-i*.07))*np.exp(-np.clip(q-i*.07,0,9)*5),0) for i,f in enumerate((1047,1319,1568,2093)))
def whoosh(): q=T(.5); return np.convolve(rng.normal(size=len(q)),np.ones(12)/12,"same")*np.sin(np.pi*q/.5)**2
for k in(.35,.85,1.35): add(k,knock(),.55)
add(1.75,whoosh(),.25); add(2.05,voice("who",2),1.25); add(3.7,whoosh(),.35); add(4,chime(),.10)
for i in range(4): add(4+.09*i,pop(380+60*i),.12)
CALL={"cow":("moo2",-3,.75),"sheep":("baa",3,1),"duck":("quack",4,1),"pig":("oink",2,1)}
for x in s["sections"]:
    if x["kind"]=="guess":
        a=x["start"]; v=voice(*CALL[x["animal"]]); add(a+.12,v,1.15); add(a+2.12,v,1.15); add(a+3.6,whoosh(),.4); add(a+4,chime(),.10)
        env*=np.interp(t,[a-.05,a+.1,a+3.6,a+4],[1,.45,.45,1])
    if x["kind"]=="q": [add(x["start"]+12.2+j*.4,pop(450+90*j),.14) for j in range(3)]
    if x["kind"]=="f1": add(x["start"],chime(),.08)
z=y*env+fx; z=np.tanh(z*1.05)/1.05
sf.write(out,z.T,SR)
