# Original 120 BPM track, 36 s, synthesised (no samples). Drop at 12 s = midnight.
import numpy as np,wave,sys
sr=44100;D=36;N=sr*D;rng=np.random.default_rng(7)
dry=np.zeros((N,2));syn=np.zeros((N,2));duck=np.ones(N)
tt=lambda d:np.arange(int(d*sr))/sr
hz=lambda m:440*2**((m-69)/12)
def add(b,x,t,g=1,p=0):
    i=int(t*sr);x=x[:max(0,N-i)];b[i:i+len(x),0]+=x*g*(1-p)**.5;b[i:i+len(x),1]+=x*g*(1+p)**.5
def saw(f,t,k):return sum(np.sin(2*np.pi*f*n*t)/n for n in range(1,k+1) if f*n<15000)
def kick(g=1):
    t=tt(.38);return np.tanh(2*g*np.sin(2*np.pi*(46*t+4.2*(1-np.exp(-t*34))))*np.exp(-t*7.5))
def noise(d,k,hp=1):
    x=rng.standard_normal(int(d*sr))
    for _ in range(hp):x=np.diff(x,prepend=0)
    return x*np.exp(-tt(d)*k)
def bell(m):
    t=tt(.35);s=lambda f:np.sign(np.sin(2*np.pi*f*t))
    return np.convolve((s(hz(m))+.7*s(hz(m)*1.48))*np.exp(-t*11),np.ones(6)/6,'same')
def boom(d=2.5):
    t=tt(d);return np.tanh(1.8*np.sin(2*np.pi*(34*t+9*(1-np.exp(-t*6))))*np.exp(-t*1.8))
roots=[33,33,29,31]; riff=[0,None,0,3,None,0,7,None,0,None,0,3,None,10,7,3]
def mode(T):
    return 'intro' if T<4 else 'groove' if T<9 else 'rise' if T<12 else 'full' if T<22 else 'break' if T<24 else 'full' if T<30 else 'half' if T<33 else 'end'
for s in range(D*8):
    T=s/8;m=mode(T);r=roots[int(T//2)%4];b=s%16
    if s%4==0 and m in('intro','groove','full'):
        add(dry,kick(),T,.8);i=int(T*sr);n=int(.28*sr);duck[i:i+n]=np.minimum(duck[i:i+n],.25+.75*np.linspace(0,1,n)[:len(duck[i:i+n])])
    if m=='half' and b in(0,10):add(dry,kick(),T,.7)
    if m in('groove','full') and b in(4,12) or m=='half' and b==8:
        for o in(0,.011,.023):add(dry,noise(.18,24),T+o,.13)
    if m in('groove','full') and s%4==2:add(dry,noise(.09,45,2),T,.075,.2)
    if m=='full' and s%2:add(dry,noise(.03,130,2),T,.04,-.35)
    q=riff[b]
    if m in('intro','groove','full','half') and q is not None:
        t=tt(.16);x=np.tanh(2.5*saw(hz(r+q+12*(q==10)),t,9)*np.exp(-t*6))*np.minimum(1,(.16-t)/.02)
        add(syn,x,T,{'intro':.16,'groove':.2,'full':.27,'half':.13}[m])
    if m in('full','groove') and q is not None:
        add(syn,bell(r+q+36),T,.075 if m=='full' else .035,.35*(-1)**s)
    if m=='break' and b in(0,3,6,10):add(syn,bell(57+[0,3,7,10][(0,3,6,10).index(b)]),T,.05,.2)
for i,T in enumerate((9,10,11)): # clock ticks + accelerating pulse into the drop
    add(dry,bell(81),T,.16);add(dry,boom(.9),T,.45)
T=9.
while T<11.8:
    add(dry,noise(.07,40),T,.03+.05*(T-9)/3);T+=.25 if T<10 else .125 if T<11 else .0625
t=tt(2.85);add(syn,np.convolve(rng.standard_normal(len(t)),np.ones(4)/4,'same')*(t/2.85)**2.5,9,.2)
add(syn,np.sin(2*np.pi*np.cumsum(220*2**(t/2.85*2))/sr)*(t/2.85)**2,9,.10)
for T,g in((0,.5),(12,.95),(24,.6),(30,.6),(33,.7),(34.2,.8)):add(dry,boom(),T,g);add(dry,noise(1.4,3.2),T,.07*g*2)
for T in(4,6,24,30):
    t=tt(.45);add(syn,rng.standard_normal(len(t))*(t/.45)**3,T-.45,.09)
t=tt(1.8)
for j,n in enumerate((45,52,57,60,64)):add(syn,saw(hz(n),t,5)*np.exp(-t*1.6)*np.minimum(1,t/.005),34.2,.06,(j-2)/4)
mix=np.tanh((dry+syn*duck[:,None])*1.1);mix[-int(.35*sr):]*=np.linspace(1,0,int(.35*sr))[:,None]
mix*=.85/abs(mix).max()
w=wave.open(sys.argv[1],'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((mix*32767).astype('<i2').tobytes())
