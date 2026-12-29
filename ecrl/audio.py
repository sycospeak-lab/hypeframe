# Sintesis semua muzik & bunyi (tiada sampel luar). Baca plan.json dari "node render.js plan".
import json,os,numpy as np,wave
D=os.path.dirname(os.path.abspath(__file__));P=json.load(open(D+'/plan.json'));SR=44100;OFF=P['OFF'];N=int(P['TOTAL']*SR)
L=np.zeros((N,2));M=np.zeros((N,2));rng=np.random.default_rng(7)
def tt(d):return np.arange(int(d*SR))/SR
def put(b,t,x,v=1,pan=0):
    i=int(t*SR);x=x[:max(0,N-i)]
    if i<0 or not len(x):return
    b[i:i+len(x),0]+=x*v*min(1,1-pan);b[i:i+len(x),1]+=x*v*min(1,1+pan)
def env(n,a=.005,r=.05):
    e=np.ones(n);a=min(int(a*SR),n//2);r=min(int(r*SR),n//2);e[:a]=np.linspace(0,1,a);e[n-r:]=np.linspace(1,0,r);return e
def lp(x,f):
    X=np.fft.rfft(x);q=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(X/(1+(q/f)**4),len(x))
def hp(x,f):return x-lp(x,f)
def noise(d):return rng.standard_normal(int(d*SR))
mid=lambda m:440*2**((m-69)/12)
def pluck(m,d=.5,b=6):t=tt(d);f=mid(m);return sum(np.sin(2*np.pi*f*k*t)*np.exp(-t*b*k**.7)/k**1.4 for k in(1,2,3,4))*env(len(t),.002)
def pad(ms,d):t=tt(d);return lp(sum(np.sign(np.sin(2*np.pi*mid(m)*k*t))*.3+np.sin(2*np.pi*mid(m)*k*t) for m in ms for k in(.998,1.003)),900)*env(len(t),.5,.6)/len(ms)
def kick():t=tt(.2);return np.sin(2*np.pi*(50*t+28*(1-np.exp(-t*30))/3))*np.exp(-t*16)
def hat():return hp(noise(.05),7000)*np.exp(-tt(.05)*80)
def clap():return hp(lp(noise(.14),5000),900)*np.exp(-tt(.14)*28)
def pop(f=500):t=tt(.1);return np.sin(2*np.pi*(f*t+f*3*t*t))*np.exp(-t*30)
def whoosh(d=.45):x=noise(d);t=tt(d);return lp(hp(x,350),2500)*np.sin(np.pi*t/d)**2
def boom():t=tt(1.3);return(np.sin(2*np.pi*(38*t+14*(1-np.exp(-t*9))))*np.exp(-t*3.2)+lp(noise(1.3),350)*np.exp(-t*7)*1.2)
def horn(d=1.1,v=0):t=tt(d);return lp(sum(np.sign(np.sin(2*np.pi*f*t))*.5+np.sin(2*np.pi*f*t) for f in(311,370,466,554)),2200)*env(len(t),.05,.25)*.25
def bell(m=88):t=tt(.9);return sum(np.sin(2*np.pi*mid(m)*k*t)*np.exp(-t*5*k**.5)/k for k in(1,2.76,5.4))
def stampf():t=tt(.25);return np.sin(2*np.pi*75*t)*np.exp(-t*18)+lp(noise(.25),2200)*np.exp(-t*45)*.6
def stab(ms,d=1.6):t=tt(d);return lp(sum(np.sign(np.sin(2*np.pi*mid(m)*t)) for m in ms),1800)*np.exp(-t*2)*env(len(t),.004)/len(ms)
# "suara": babble bernada, bukan percakapan sebenar
def voice(s):
    f0={'mat':250,'tren':135}[s['w']];n=max(2,int(s['n']/2.3));t=s['a']+.12;dur=min(.13,(s['b']-s['a']-.3)/n)
    for i in range(n):
        d=dur*.86;x=tt(d);f=f0*(1+.28*rng.random()-.08+(.25 if i==n-1 else 0));ph=2*np.pi*(f*x+f*.25*x*x)
        F1,F2=[(730,1100),(300,2300),(570,850),(440,1900)][rng.integers(4)];y=sum(np.sin(ph*k)*(np.exp(-((f*k-F1)/160)**2)+.6*np.exp(-((f*k-F2)/220)**2)+.05/k) for k in range(1,18))
        put(L,t,y*env(len(y),.012,.03),.17,-.1 if s['w']=='mat' else .1);t+=dur
VO=np.load(D+'/vo.npy')[:N] if os.path.exists(D+'/vo.npy') else None  # tiada vo.npy -> guna babble
for s in P['hist']+P['story']:
    if VO is None:voice(s)
    put(L,s['a'],pop(420),.12)
# ---- muzik sejarah: dokumentari, 92 bpm ----
bt=60/92;bars=int(OFF/(bt*4));prog=[(45,[57,60,64,69]),(41,[57,60,65,69]),(48,[55,60,64,67]),(43,[55,59,62,67])]
for b in range(bars):
    t0=b*bt*4;r,ch=prog[b%4];dark=22<=t0<49
    if dark:r,ch=[(45,[57,60,64]),(44,[56,59,64])][b%2]
    put(M,t0,pad(ch,bt*4+.5),.05)
    for i in range(8):
        if not dark or i%2==0:put(M,t0+i*bt/2,pluck(ch[(i*3+b)%len(ch)]+(0 if dark else 12),.7),.05,(-1)**i*.35)
    for q in(0,2.5):put(M,t0+q*bt,pluck(r,.8,3),.13)
    if t0>=14 and not dark:
        for i in range(4):put(M,t0+i*bt,kick(),.24);put(M,t0+(i+.5)*bt,hat(),.03)
        for i in(1,3):put(M,t0+i*bt,clap(),.05)
# rel & angin
amb=lp(noise(OFF),500);e=np.interp(np.arange(len(amb))/SR,[0,14,15,22,26,27,50.5,56,90,95,96],[.025,.02,.05,.05,.02,.008,.008,.045,.05,.09,0]);put(L,0,amb*e)
for a,b,g0 in((0,6,.62),(14,24.5,.5),(57,65,.5),(76,96,.55)):
    t=a
    while t<b:put(L,t,lp(noise(.05),700)*np.exp(-tt(.05)*60),.16);put(L,t+.13,lp(noise(.05),700)*np.exp(-tt(.05)*60),.12);t+=g0
H=P['HX']
for h in H[1:]:put(L,h-.2,whoosh(),.16)
put(L,.05,boom(),.3);put(L,2,horn(1.2),.15)
for t in(6.8,8.4,14.7,15.9,17.1,23.4,25,31,33,35,41.9,43.9,49.8,51.3,52.8,57.8,60,65.9,66.8,67.7,76.6,78.6,80.6,82.6,84.4,90.7):put(L,t,whoosh(.28),.09);put(L,t+.2,pop(360),.12)
put(L,18.2,stampf(),.5)
x=tt(2.6);put(L,23,(hp(noise(2.6),2500)*.25+np.sin(2*np.pi*(2300*x-120*x*x)))*np.exp(-x*.9)*env(len(x),.1,.5),.05)
put(L,22.1,stab([45,51,57]),.12);put(L,30.1,stab([45,52,56]),.09);put(L,44.7,boom(),.4);put(L,50.5,horn(.9),.1);put(L,69.4,bell(),.1);put(L,69.5,bell(93),.08);put(L,90.3,horn(1.4),.17);put(L,86.6,bell(81),.08)
# ---- cerita kartun ----
o=OFF
for i in range(38):put(L,o+.05+i*.085,hp(noise(.02),2500)*np.exp(-tt(.02)*200),.12*(.6+rng.random()*.5))
for i in range(14):put(L,o+.3+i*.42,hp(noise(.012),5000),.02)
put(L,o+3.7,bell(84),.07)
for a in(6.7,8.4,10.0):put(L,o+a,stampf(),.35);put(L,o+a-.25,pluck(52+int(a*2)%7,.4),.12)
for a,m in((11,[50,53,59]),(11.35,[49,52,58]),(11.8,[48,51,57])):put(L,o+a,stab(m),.17)
put(L,o+12,pop(600),.2);put(L,o+12.8,stampf(),.5)
x=tt(1.3);put(L,o+13.9,lp(noise(1.3),130)*np.linspace(.2,1,len(x))**2,1.3)
put(L,o+15,boom(),.75);put(L,o+15.05,horn(.9),.26);put(L,o+15,hp(noise(.6),1200)*np.exp(-tt(.6)*7),.18)
x=tt(1);put(L,o+15.4,np.sin(2*np.pi*(900*x-330*x*x))*env(len(x),.05,.3),.05)
for i in range(4):put(L,o+19.9+i*.75,pop(400+i*90),.25);put(L,o+20.1+i*.75,pluck([60,64,67,72][i],.7),.16)
put(L,o+23,bell(84),.08);put(L,o+27,pluck(48,.6),.1)
for k,a in enumerate((31.8,35.8,39.8)):
    for i in range(3):put(L,o+a+.1+i*.12,pop(420+i*70),.2)
    for i,m in enumerate((67,71,74,79)):put(L,o+a+.95+i*.06,pluck(m+k,.6),.13)
    put(L,o+a+1.8,pluck(43,.5),.2);put(L,o+a+1.95,pluck(43,.5),.2)
for i in range(18):put(L,o+32.8+i*.16,hp(noise(.015),3000)*np.exp(-tt(.015)*250),.13)
put(L,o+36.9,stab([45,48,54]),.12)
x=tt(2.8);put(L,o+40.8,np.sin(2*np.pi*620*x+9*np.sin(2*np.pi*6*x))*env(len(x),.2,.5),.035)
put(L,o+49.8,whoosh(.4),.4);put(L,o+50.2,boom(),.8)
for i,m in enumerate((62,61,60,59)):t=tt(.35 if i<3 else 1.1);put(L,o+50.9+i*.4,lp(np.sign(np.sin(2*np.pi*mid(m-5)*t+(1.2*np.sin(2*np.pi*6*t) if i==3 else 0))),1100)*env(len(t),.02,.12),.07)
put(L,o+53,horn(1),.18);put(L,o+54,bell(88),.07);put(L,o+56.3,stab([50,53,59],1.8),.2)
# muzik kartun: 112 bpm, ada rehat untuk punchline
bt=60/112
def goofy(a,b,lead=True):
    t=a;k=0;pr=[(48,[60,64,67]),(45,[60,64,69]),(41,[60,65,69]),(43,[59,62,67])];mel=[76,None,79,76,None,74,72,None,69,None,72,74,None,72,67,None]
    while t<b-.05:
        r,ch=pr[(k//4)%4];put(M,t,pluck(r-12 if k%2==0 else r-5,.4,5),.2);put(M,t+bt/2,sum(pluck(m,.18,14) for m in ch),.05);put(M,t,kick() if k%2==0 else clap(),.18 if k%2==0 else .06);put(M,t+bt/2,hat(),.03)
        if lead:
            for h in(0,1):
                m=mel[(k*2+h)%16]
                if m:put(M,t+h*bt/2,pluck(m,.3,9),.05)
        t+=bt;k+=1
goofy(o+0,o+5.4,False);goofy(o+5.6,o+10.8,False);goofy(o+19.8,o+26.8);goofy(o+29.6,o+43.7);goofy(o+53,o+56.2)
# rendahkan muzik bila ada dialog
duck=np.ones(N)
for s in P['hist']+P['story']:duck[int(s['a']*SR):int(s['b']*SR)]=.62
k=int(.12*SR);cs=np.cumsum(np.pad(duck,(k,k),mode='edge'));duck=((cs[2*k:]-cs[:-2*k])/(2*k))[:N]
if VO is not None:
    VO=np.pad(VO,(0,N-len(VO)));VO=np.tanh(hp(VO,90)*2.2)/2.2
    e=np.abs(VO);c=np.cumsum(np.pad(e,(k,k)));e=(c[2*k:]-c[:-2*k])[:N]/(2*k);q=1-.55*np.clip(e/.04,0,1);L*=q[:,None];duck=np.minimum(duck,1.1-.75*np.clip(e/.04,0,1));L+=VO[:,None]*.95
X=L+M*duck[:,None]*1.1;X[-int(.4*SR):]*=np.linspace(1,0,int(.4*SR))[:,None]
X=np.tanh(X*(1.35 if VO is not None else 1.9));X*=.89/np.abs(X).max();w=wave.open(D+'/audio.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((X*32767).astype('<i2').tobytes());w.close()
