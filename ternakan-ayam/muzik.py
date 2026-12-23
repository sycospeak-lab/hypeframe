# Muzik latar ringkas (disintesis, bebas hak cipta) -> muzik.wav
import numpy as np, wave, os
SR=44100; D=95; n=SR*D; o=np.zeros((n+SR*4,2)); rng=np.random.default_rng(4)
f=lambda m:440*2**((m-69)/12)
def add(t,m,v,d,kind,pan=.5):
    x=np.arange(int(d*SR))/SR; w=2*np.pi*f(m)*x
    if kind=='pluck': s=(np.sin(w)+.35*np.sin(4*w)*np.exp(-x*18))*np.exp(-x*5)
    elif kind=='bass': s=(np.sin(w)+.25*np.sin(2*w))*np.exp(-x*2.2)
    else: s=(np.sin(w)+np.sin(w*1.004)+.3*np.sin(2*w))*np.minimum(1,x/.6)*np.minimum(1,(d-x)/.7)
    s*=np.minimum(1,x/.004)*v; i=int(t*SR); o[i:i+len(s),0]+=s*(1-pan); o[i:i+len(s),1]+=s*pan
B=60/96; bar=4*B; prog=[(48,[60,64,67]),(43,[59,62,67]),(45,[60,64,69]),(41,[60,65,69])]
for b in range(int(D/bar)):
    t=b*bar; r,ch=prog[b%4]; full=2<=b<36
    for m in ch: add(t,m,.035,bar+.5,'pad')
    add(t,r,.2,1.6,'bass'); 
    if full: add(t+2.5*B,r,.13,1,'bass')
    pat=[0,1,2,1,3,2,1,2]
    for e in range(8):
        if not full and e%2: continue
        k=pat[e] if b%2==0 else pat[(e*3)%8]; m=(ch+[ch[0]+12])[k]+12
        add(t+e*B/2,m,.11*(1 if e%2==0 else .7),1.1,'pluck',.3+.4*rng.random())
    if full:
        for e in range(8):
            x=np.arange(int(.05*SR))/SR; s=np.diff(rng.normal(size=len(x)+1))*np.exp(-x*90)*(.02 if e%2 else .01); i=int((t+e*B/2)*SR); o[i:i+len(s)]+=s[:,None]
o=o[:n]; e=np.ones(n); e[-3*SR:]=np.linspace(1,0,3*SR); o*=e[:,None]; o*=.5/np.abs(o).max()
w=wave.open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'muzik.wav'),'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((o*32767).astype('<i2').tobytes())
