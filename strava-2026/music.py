# Muzik asli 120 BPM, 38s. Tiada sampel luar.
import numpy as np,wave,sys
sr=44100;N=sr*38;rng=np.random.default_rng(1);dry=np.zeros((N,2));duck=np.ones(N);wet=np.zeros((N,2))
def add(b,x,t,g=1,p=0):
    i=int(t*sr);x=x[:max(0,N-i)]
    b[i:i+len(x),0]+=x*g*(1-p)**.5;b[i:i+len(x),1]+=x*g*(1+p)**.5
tt=lambda d:np.arange(int(d*sr))/sr
hz=lambda m:440*2**((m-69)/12)
def saw(f,t,k):return sum(np.sin(2*np.pi*f*n*t)/n for n in range(1,k+1) if f*n<16000)
def kick():
    t=tt(.32);return np.sin(2*np.pi*(48*t+11*(1-np.exp(-t*32))/3.2))*np.exp(-t*9)
def noise(d,k,hp=1):
    x=rng.standard_normal(int(d*sr))
    for _ in range(hp):x=np.diff(x,prepend=0)
    return x*np.exp(-tt(d)*k)
ch=[([57,60,64,67],33),([53,57,60,64],29),([60,64,67,71],36),([55,59,62,67],31)] # Am7 F C G
for bar in range(18):
    T=bar*2;c,b=ch[bar%4];full=bar>=2;lift=bar>=14
    for q in range(4):
        add(dry,kick(),T+q*.5,.75);i=int((T+q*.5)*sr);n=int(.3*sr);duck[i:i+n]=np.minimum(duck[i:i+n],.35+.65*np.linspace(0,1,n)[:len(duck[i:i+n])])
        if q%2 and bar>=1:
            for o in(0,.012,.024):add(dry,noise(.16,28),T+q*.5+o,.12)
            add(wet,noise(.12,30),T+q*.5,.1)
        if full:add(dry,noise(.05,90,2),T+q*.5+.25,.09,.25)
        if lift:
            for o in(.125,.375):add(dry,noise(.03,140,2),T+q*.5+o,.045,-.3)
    for e in range(8):
        if full:
            t=tt(.23);add(dry,np.tanh(1.5*saw(hz(b+(12 if e%4==3 else 0)),t,6)*np.exp(-t*5))*np.minimum(1,(.23-t)/.01),T+e*.25,.24)
    for s in range(16):
        if s%16 in(0,3,6,8,11,14) or lift:
            m=c[(s*3)%4]+12+(12 if s%8>=6 else 0);t=tt(.4);x=saw(hz(m),t,7)*np.exp(-t*11)*np.minimum(1,t/.002);p=.4*(-1)**s
            add(dry,x,T+s*.125,.13,p);add(wet,x,T+s*.125,.12,-p)
    t=tt(2);env=np.minimum(1,t/.05)*np.minimum(1,(2-t)/.05)
    for j,m in enumerate(c):
        for d in(-.06,.06):add(wet,saw(hz(m+d),t,5)*env,T,(.05 if lift else .032),np.sign(d)*.7)
    if lift:
        for s,m in zip((0,.75,1.25,1.5),(c[2]+12,c[3]+12,c[1]+24,c[0]+24)):
            t=tt(.5);add(wet,(np.sin(2*np.pi*hz(m)*t)+.3*np.sin(4*np.pi*hz(m)*t))*np.exp(-t*4)*np.minimum(1,t/.004),T+s,.16)
for T in(4,8,12,16,20,24,28,32): # whoosh ke setiap babak
    t=tt(.6);x=np.convolve(rng.standard_normal(len(t)),np.ones(12)/12,'same')*(t/.6)**3;add(wet,x,T-.6,.35)
t=tt(2) # akord akhir
for j,m in enumerate([48,60,64,67,72,79]):add(wet,saw(hz(m),t,5)*np.exp(-t*1.7),36,.1,(j-2.5)/4)
add(dry,kick(),36,.8);add(dry,saw(hz(36),t,4)*np.exp(-t*2),36,.2)
ir=rng.standard_normal((int(1.2*sr),2))*np.exp(-tt(1.2)*5)[:,None];ir/=np.sqrt((ir**2).sum(0))
n=2**21;rev=np.fft.irfft(np.fft.rfft(wet,n,0)*np.fft.rfft(ir,n,0),n,0)[:N]
mix=dry+(wet*.8+rev*.45)*duck[:,None];mix=np.tanh(mix*1.1)
mix[-int(.4*sr):]*=np.linspace(1,0,int(.4*sr))[:,None];mix*=.89/abs(mix).max()
w=wave.open(sys.argv[1],'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((mix*32767).astype('<i2').tobytes())
