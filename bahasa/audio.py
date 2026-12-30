# Semua muzik & bunyi disintesis di sini (tiada sampel luar), kemudian dicampur dengan vo.npy -> audio.wav
import json,os,numpy as np,wave
D=os.path.dirname(os.path.abspath(__file__));SR=44100;SC=json.loads(open(D+'/masa.js').read()[9:].rstrip().rstrip(';'));N=int(SC[-1]['b']*SR)
L=np.zeros((N,2));M=np.zeros((N,2));rng=np.random.default_rng(7);B={s['id']:s for s in SC}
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

A=lambda id:B[id]['a']
E=lambda id:B[id]['b']
Q=lambda id,i,k='a':B[id]['L'][i][k]
def doc(a,b,prog,drum=0): # muzik dokumentari
    bt=60/84;t=a;n=0
    while t<b-.3:
        r,ch=prog[n%len(prog)];put(M,t,pad(ch,min(bt*4+.5,b-t+.3)),.055)
        for i in range(8):
            if t+i*bt/2<b-.2:put(M,t+i*bt/2,pluck(ch[(i*3+n)%len(ch)]+12,.7),.045,(-1)**i*.35)
        for i in range(4):
            u=t+i*bt
            if drum and u<b-.2:put(M,u,kick(),.2);put(M,u+bt/2,hat(),.03)
        put(M,t,pluck(r,.9,3),.13);t+=bt*4;n+=1
for s in SC:
    if s['a']:put(L,s['a']-.15,whoosh(.35),.13)
    for q in s['L']:
        if q['w']!='n':put(L,q['a']-.06,pop(420),.13)
goofy(0,Q('jalan',2),False)
t=Q('jalan',2,'b');put(L,t,stab([50,53,59],1),.13)
for i in range(6):  # cengkerik
    x=tt(.22);put(L,Q('jalan',4,'b')+.15+i*.3,np.sin(2*np.pi*4300*x)*(np.sin(2*np.pi*32*x)>0)*env(len(x)),.035)
a=A('sedak')
for i in range(12):x=tt(.4);put(L,a+.7+rng.random()*.5,hp(lp(noise(.4),4000),500)*np.exp(-x*9),.12,rng.random()-.5)
put(L,a+.85,boom(),.4);put(L,A('tajuk')+.1,stampf(),.6);put(L,A('tajuk')+.3,stampf(),.6);put(L,A('tajuk')+.3,stab([45,51,57]),.12)
P1=[(45,[57,60,64]),(41,[57,60,65]),(48,[55,60,64]),(43,[55,59,62])]
doc(A('h1952'),E('h1956'),P1);doc(A('h1957'),E('h1967'),[(48,[60,64,67]),(43,[59,62,67]),(45,[60,64,69]),(41,[60,65,69])],1)
put(L,Q('h1957',0)+.6,boom(),.35);put(L,Q('h1957',0)+.6,bell(84),.08)
for k in range(3):put(L,A('h1967')+.02+(k+.5)*np.pi/3.2,stampf(),.5*.6**k)  # tukul
for s in('h1952','h1956','h1957','h1967'):put(L,A(s)+.1,bell(76),.05)
goofy(A('uji'),Q('mamak',2)-.1,False);goofy(Q('mamak',2,'b')+.2,Q('tunda',2)-.1);goofy(A('pijak'),Q('pijak',1)-.35,False)
x=tt(1.2);put(L,Q('mamak',2),bell(88),.1);put(L,Q('mamak',2)+.12,bell(93),.08)
for i in range(4):put(L,Q('tunda',0,'b')+.1+i*.45,np.sin(2*np.pi*1000*tt(.22))*env(int(.22*SR)),.03)
for i,m in enumerate((67,72,76,79)):put(L,Q('tunda',2)+i*.12,pluck(m,.6),.2)
a=Q('pijak',1);put(L,a-.05,boom(),.6);put(L,a-.05,stab([50,53,59]),.16)
goofy(A('kamus'),Q('kamus',1)-.1,False)
for i in range(2,7):put(L,Q('kamus',i)-.08,stampf(),.4);put(L,Q('kamus',i),pluck(58+i*2,.6),.2)
a=Q('kamus',7);[put(L,a+i*.08,pluck(m,.8),.15) for i,m in enumerate((67,71,74,79))]
for i,m in enumerate((62,61,60,59)):put(L,Q('kamus',8,'b')+.1+i*.22,lp(np.sign(np.sin(2*np.pi*mid(m-5)*tt(.22 if i<3 else .7))),1100)*env(int((.22 if i<3 else .7)*SR),.02,.12),.06)
a=A('netizen');goofy(a,Q('netizen',2)-.75,False)
for i in range(5):put(L,Q('netizen',0)+.3+i*.62,bell(90+i%2*3),.07)
put(L,Q('netizen',2)-.02,stampf(),.8);put(L,Q('netizen',2,'b'),stab([45,48,54]),.12)
doc(A('gugup'),E('nota'),[(48,[60,64,67]),(45,[60,64,69])])
doc(A('p152'),A('bandar'),P1);doc(A('bandar'),A('jiwa'),[(41,[57,60,65]),(43,[59,62,67])],1)
put(L,A('p152')+.1,boom(),.4);a=Q('jiwa',0)
for i,c in enumerate(([60,64,67,72],[65,69,72,77],[67,72,76,79])):
    put(L,a+i*.4,boom(),.4);put(L,a+i*.4,bell(84+i*4),.07);put(M,a+i*.4,pad(c,.6 if i<2 else 2.8),.16)
goofy(A('tamat'),E('tamat')-.7)
put(L,E('tamat')-.65,stab([48,52,55,60],.6),.15)
VO=np.load(D+'/vo.npy')[:N];VO=np.pad(VO,(0,N-len(VO)));VO=np.tanh(hp(VO,90)*2.2)/2.2;k=int(.12*SR)
e=np.abs(VO);c=np.cumsum(np.pad(e,(k,k)));e=(c[2*k:]-c[:-2*k])[:N]/(2*k);q=np.clip(e/.04,0,1);L*=(1-.55*q)[:,None]
X=L+VO[:,None]*.95+M*(1.1-.75*q)[:,None]*1.1;X[-int(.4*SR):]*=np.linspace(1,0,int(.4*SR))[:,None]
X=np.tanh(X*1.35);X*=.89/np.abs(X).max();w=wave.open(D+'/audio.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((X*32767).astype('<i2').tobytes());w.close();print('audio',N/SR)
