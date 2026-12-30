# VO Melayu (facebook/mms-tts-zlm, CC-BY-NC 4.0: bukan komersial). Baca skrip.json -> vo.npy + masa.js (masa ikut panjang suara)
import json,os,torch,numpy as np
from transformers import VitsModel,AutoTokenizer
D=os.path.dirname(os.path.abspath(__file__));n='facebook/mms-tts-zlm';m=VitsModel.from_pretrained(n).eval();tk=AutoTokenizer.from_pretrained(n);sr=m.config.sampling_rate;m.noise_scale=.55
P={'n':(1,1.0),'z':(.86,1.05),'j':(1.2,1.0)}  # nada, laju
t=0;S=[];A=[]
for s in json.load(open(D+'/skrip.json')):
    a=t;L=[]
    for q in s['L']:
        w,v,l=q[:3];t+=q[3] if len(q)>3 else .25;k,r=P[w];m.speaking_rate=r/k;torch.manual_seed(3)
        with torch.no_grad():x=m(**tk(v,return_tensors='pt')).waveform[0].numpy()
        e=np.where(np.abs(x)>.02*np.abs(x).max())[0];x=x[e[0]:e[-1]+1];d=len(x)/sr/k
        x=np.interp(np.arange(int(d*44100))*sr*k/44100,np.arange(len(x)),x);f=min(200,len(x)//4);x[:f]*=np.linspace(0,1,f);x[-f:]*=np.linspace(1,0,f);x*=.13/np.sqrt((x**2).mean())
        A.append((t,x));L.append(dict(w=w,a=round(t,3),b=round(t+d,3),l=l.split('|')));t+=d
    t+=s['tail'];S.append(dict(id=s['id'],d3=s.get('d3',0),a=round(a,3),b=round(t,3),L=L));print(f"{a:6.1f}-{t:6.1f} {s['id']}",[round(q['b']-q['a'],1) for q in L])
T=np.zeros(int(t*44100)+10)
for a,x in A:i=int(a*44100);T[i:i+len(x)]+=x[:len(T)-i]
np.save(D+'/vo.npy',T.astype('f4'));open(D+'/masa.js','w').write('const SC='+json.dumps(S,ensure_ascii=False)+';\n')
