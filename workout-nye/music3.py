# Original 120 BPM track, 180 s, synthesised (no samples). Drop at 56 s = midnight.
import numpy as np,wave,sys
sr=44100;D=180;N=sr*D;rng=np.random.default_rng(7)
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
MAP=[(4,'intro'),(8,'groove'),(16,'half'),(42,'groove'),(46,'half'),(56,'rise'),(96,'full'),(106,'groove'),(130,'full'),(138,'break'),(168,'full'),(173,'half'),(181,'end')]
mode=lambda T:next(n for e,n in MAP if T<e)
riffs=[riff,[0,0,None,0,None,0,3,None,0,None,7,None,5,None,3,None],[0,None,0,None,12,None,0,10,None,0,None,7,None,3,5,None]]
for s in range(D*8):
    T=s/8;m=mode(T);key=2 if T>=138 else 0;r=roots[int(T//2)%4]+key;b=s%16;var=0 if T<76 else 1 if T<106 else 2 if T<138 else 0;riff=riffs[var]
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
    if m=='full' and T>=76 and b==0: # pad for lift in the second half
        t=tt(2);env=np.minimum(1,t/.05)*np.minimum(1,(2-t)/.05)
        for j,n in enumerate((24,31,36,39 if r-key in(33,) else 40)):add(syn,saw(hz(r+n),t,5)*env,T,.035,(j-1.5)/2.5)
    if m in('groove','full') and s%128>=124:add(dry,noise(.12,30),T,.1+.03*(s%4)) # fill every 16 s
    if m=='break' and b in(0,3,6,10):add(syn,bell(57+[0,3,7,10][(0,3,6,10).index(b)]),T,.13,.2)
    if m=='break' and b==0: # soft pad and sub so the rest section breathes instead of going silent
        t=tt(2);env=np.minimum(1,t/.3)*np.minimum(1,(2-t)/.3)
        for j,n in enumerate((24,31,36,40)):add(syn,saw(hz(r+n),t,3)*env,T,.075,(j-1.5)/2.5)
        add(syn,np.sin(2*np.pi*hz(r+12)*t)*env,T,.22)
for T in range(46,56): # clock ticks + accelerating pulse into the drop
    add(dry,bell(81),T,.10+.007*(T-46));add(dry,boom(.9),T,.25+.025*(T-46))
T=50.
while T<55.8:
    add(dry,noise(.07,40),T,.02+.06*(T-50)/6);T+=.5 if T<52 else .25 if T<54 else .125 if T<55 else .0625
R=7.85;t=tt(R);add(syn,np.convolve(rng.standard_normal(len(t)),np.ones(4)/4,'same')*(t/R)**3,48,.2)
add(syn,np.sin(2*np.pi*np.cumsum(220*2**(t/R*2))/sr)*(t/R)**2.5,48,.09)
for T,g in((0,.5),(16,.6),(56,.95),(76,.6),(106,.6),(138,.8),(168,.6),(173,.7),(176,.8)):add(dry,boom(),T,g);add(dry,noise(1.4,3.2),T,.07*g*2)
for T in(4,8,16,30,76,86,96,106,116,138,144,156,168):
    t=tt(.45);add(syn,rng.standard_normal(len(t))*(t/.45)**3,T-.45,.09)
t=tt(3.8)
for j,n in enumerate((47,54,59,62,66)):add(syn,saw(hz(n),t,5)*np.exp(-t*.9)*np.minimum(1,t/.005),176,.06,(j-2)/4)
mix=np.tanh((dry+syn*duck[:,None])*1.1);mix[-int(.35*sr):]*=np.linspace(1,0,int(.35*sr))[:,None]
mix*=.85/abs(mix).max()
w=wave.open(sys.argv[1],'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((mix*32767).astype('<i2').tobytes())
