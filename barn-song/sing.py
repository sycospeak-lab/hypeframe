"""python sing.py KOKORO_DIR OUT.wav - sings song.py word by word: Kokoro speaks each word,
WORLD retunes it to the note and holds the vowel for the note length."""
import sys,re,numpy as np,soundfile as sf,pyworld as pw
from scipy.signal import resample_poly
from kokoro_onnx import Kokoro
from song import build
D,out=sys.argv[1:3]; k=Kokoro(f"{D}/kokoro-v1.0.onnx",f"{D}/voices-v1.0.bin"); SR=24000; FP=5.0
s,_=build(); N=int(s["duration"]*SR)
PH={"a":"ɐ","the":"ðə","moo":"mˈuː","baa":"bˈæː","quack":"kwˈæk","oink":"ˈɔɪŋk","ha":"hˈɑː","in":"ɪn","to":"tuː"}
hz=lambda m:440*2**((m-69)/12); cache={}
def analyse(w,v):
    if (w,v) in cache: return cache[w,v]
    a,_=k.create(PH.get(w,w),voice=v,speed=.9,lang="en-us",is_phonemes=w in PH); a=a.astype(np.float64)
    e=np.convolve(np.abs(a),np.ones(240)/240,"same"); i=np.where(e>e.max()*.03)[0]; a=np.pad(a[max(0,i[0]-240):i[-1]+480],(240,240))
    f0,t=pw.harvest(a,SR,f0_floor=80,f0_ceil=500,frame_period=FP); sp=pw.cheaptrick(a,f0,t,SR); ap=pw.d4c(a,f0,t,SR)
    en=np.sqrt(sp.sum(1)); cache[w,v]=(f0,sp,ap,en,a); return cache[w,v]
def split(an):          # two-syllable words: cut at the quietest point in the middle
    f0,sp,ap,en,raw=an; n=len(en); a,b=int(n*.3),int(n*.7); c=a+int(np.argmin(en[a:b])); h=int(c*FP*SR/1000); return [(f0[:c],sp[:c],ap[:c],en[:c],raw[:h]),(f0[c:],sp[c:],ap[c:],en[c:],raw[h:])]
def note(an,m,d,formant,det,prev,legato):
    f0,sp,ap,en,raw=an; n=len(en); v=f0>0; lo=en.max()*.45
    core=np.where(v&(en>lo))[0]
    if len(core)<4: core=np.arange(n//3,max(n//3+4,2*n//3))
    on,off=core[0],core[-1]; pre=min(on,int(220/FP)); post=n-1-off
    L=int(d*1000/FP); post_o=min(post,int(L*.5),int(270/FP)); gap=0 if legato else int(35/FP)
    hold=max(3,L-post_o-gap)            # frames from vowel onset (on the beat) to coda
    q=np.concatenate([np.arange(on-pre,on),np.interp(np.arange(hold),[0,min(hold*.25,(off-on)*.35),hold*.8,hold-1],[on,on+(off-on)*.35,on+(off-on)*.72,off]),np.linspace(off,off+post_o,post_o+1)[1:]])
    i0=np.clip(np.floor(q).astype(int),0,n-1); i1=np.minimum(i0+1,n-1); fr=(q-i0)[:,None]
    S=np.exp(np.log(sp[i0]+1e-16)*(1-fr)+np.log(sp[i1]+1e-16)*fr); A=ap[i0]*(1-fr)+ap[i1]*fr
    if formant!=1:
        x=np.arange(S.shape[1]); S=np.stack([np.exp(np.interp(x/formant,x,np.log(r))) for r in S])
    T=(np.arange(len(q))-pre)*FP/1000; f=np.full(len(q),hz(m+det))
    if prev: g=np.clip((T+.05)/.09,0,1); f=hz(prev+det)*(1-g)+f*g
    vib=np.clip((T-.28)/.3,0,1)*.018; f=f*(1+vib*np.sin(2*np.pi*5.3*T)); f=f*(1-.03*np.exp(-np.clip(T+.05,0,9)/.05))
    vo=v[np.clip(np.round(q).astype(int),0,n-1)]; vo[pre:pre+hold]=True
    y=pw.synthesize(np.where(vo,f,0),S.copy(order="C"),np.clip(A,0,1).copy(order="C"),SR,FP)
    # keep real recorded consonants (k, p, s, t...): WORLD smears them
    h=int(FP*SR/1000); w=np.zeros(len(y)); src=np.zeros(len(y))
    for a0,b0,q0 in((0,pre,on-pre),(pre+hold,pre+hold+post_o,off)):
        for j in range(a0,b0):
            i=q0+j-a0
            if i<n and not v[i]: w[j*h:(j+1)*h]=1
        c=raw[q0*h:(q0+b0-a0)*h]; c=c[:max(0,len(y)-a0*h)]; src[a0*h:a0*h+len(c)]=c
    w=np.convolve(w,np.ones(97)/97,"same"); y=y*(1-w)+1.25*src*w
    return y,pre*FP/1000
def sing(voice,formant,det,kinds,shift=0):
    buf=np.zeros(N+SR)
    for x in s["sections"]:
        if x["kind"] not in kinds: continue
        for l in x["lines"]:
            ws=l["words"]; i=0; prev=None
            while i<len(ws):
                w=ws[i]["w"]
                if w.endswith("-"): full=re.sub(r"[^a-z']","",(w[:-1]+ws[i+1]["w"]).lower()); parts=split(analyse(full,voice)); grp=ws[i:i+2]
                else: parts=[analyse(re.sub(r"[^a-z']","",w.lower()),voice)]; grp=[ws[i]]
                for a,q in zip(parts,grp):
                    comma=bool(re.search(r"[,!?]",q["w"])); y,p=note(a,q["midi"]+shift,q["d"]*(.9 if comma else 1),formant,det,prev,not comma)
                    r=np.sqrt(np.mean(y**2))+1e-9; y=y/r*.1; e=np.ones(len(y)); f=int(.012*SR); e[:f]=np.linspace(0,1,f); e[-f*2:]=np.linspace(1,0,f*2)
                    j=int((q["t"]-p)*SR); buf[j:j+len(y)]+=y*e; prev=q["midi"]+shift
                i+=len(grp)
    return buf[:N]
lead=sing("af_heart",1.06,0,{"q","a","f1","f2"}); choir=sing("af_bella",1.14,.07,{"a","f1","f2"}); low=sing("am_puck",1.08,-.05,{"f1","f2"},-12)
L=lead+.45*choir*.6+.30*low+.0; R=lead+.45*choir+.22*low; L+=.18*choir
d=int(.017*SR); st=np.stack([L,np.r_[np.zeros(0),R]],1)
rng=np.random.default_rng(0); n=int(.9*SR); ir=rng.normal(size=(n,2))*np.exp(-np.arange(n)/SR*7)[:,None]
from scipy.signal import fftconvolve,butter,sosfilt
wet=np.stack([fftconvolve(st[:,c],ir[:,c])[:N] for c in(0,1)],1); wet=sosfilt(butter(2,[300,6000],"band",fs=SR,output="sos"),wet,axis=0)
st=sosfilt(butter(2,110,"high",fs=SR,output="sos"),st,axis=0); st=st+wet/np.sqrt(np.mean(wet**2))*np.sqrt(np.mean(st**2))*.16
st=resample_poly(st,2,1,axis=0); sf.write(out,st/np.abs(st).max()*.9,48000)
