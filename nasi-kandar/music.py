"""Muzik latar + kesan transisi, disintesis sendiri (bebas hak cipta). python music.py OUT.wav"""
import sys,json,os,wave,numpy as np
T=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/timing.json')); sr=44100; D=T[-1]['end']; N=int(D*sr); L=np.zeros(N+sr*3); R=L.copy(); r=np.random.default_rng(3)
def put(t,y,v,p=0):
    i=int(t*sr)
    if 0<=i and i+len(y)<len(L): L[i:i+len(y)]+=y*v*(1-p*.5); R[i:i+len(y)]+=y*v*(1+p*.5)
def pluck(f,d=1.3):
    t=np.arange(int(d*sr))/sr; return sum(np.sin(2*np.pi*f*k*t*(1+.0004*k*k))*np.exp(-t*(2.6+k*1.9))/k**1.25 for k in range(1,8))*np.minimum(1,t*400)
def dum(): t=np.arange(int(.45*sr))/sr; return np.sin(2*np.pi*(72*t+4*(1-np.exp(-t*28))))*np.exp(-t*9)
def tek(f=420): t=np.arange(int(.16*sr))/sr; return (np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*f*1.52*t))*np.exp(-t*34)
def shk(): t=np.arange(int(.06*sr))/sr; return np.diff(r.normal(size=len(t)+1))*np.exp(-t*70)
b=60/96; A={k:pluck(220*2**(k/12)) for k in range(-12,20)}; du,te,t2=dum(),tek(),tek(610)
prog=[(-7,[0,4,7]),(-7,[0,4,7]),(-2,[0,4,7]),(-5,[0,3,7])]; mel=[0,2,4,7,9,12]
k=0
while k*b<D:
    bar=k//4; root,ch=prog[bar%4]; t=k*b
    if k%4==0: put(t,A[root],.5); put(t,du,.8)
    if k%4==2: put(t+b/2,du,.5)
    if k%2: put(t,te,.22,.3)
    put(t+b*.75,t2,.1,-.4); put(t+b/2,shk(),.05,.5); put(t+b/2,A[root+ch[k%3]+12 if root+ch[k%3]+12<20 else root],.16,-.3)
    if r.random()<.55: put(t+(b/2 if r.random()<.4 else 0),A[mel[(bar*2+k*3)%6]],.2,.4)
    k+=1
for s in T[1:]:
    n=int(.75*sr); y=np.convolve(r.normal(size=n),np.ones(24)/24,'same'); put(s['start']-.38,y*np.sin(np.linspace(0,np.pi,n))**2,.55)
for x in (L,R):
    x[:]=x+.18*np.roll(x,int(.19*sr))
X=np.stack([L,R],1)[:N]; X/=abs(X).max()/.8; f=int(2*sr); X[-f:]*=np.linspace(1,0,f)[:,None]
w=wave.open(sys.argv[1],'wb'); w.setparams((2,2,sr,0,'NONE','')); w.writeframes((X*32767).astype('<i2').tobytes())
