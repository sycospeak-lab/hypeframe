"""Suara narator: facebook/mms-tts-zlm (CC-BY-NC 4.0). Hasil: OUT/vo.wav + timing.json
Guna: python tts_mms.py OUT"""
import sys,json,os,re,numpy as np,torch,soundfile as sf
from transformers import VitsModel,AutoTokenizer
H=os.path.dirname(os.path.abspath(__file__)); O=sys.argv[1]; os.makedirs(O,exist_ok=True)
SAY={'100':'seratus','ke-20':'kedua puluh','1907':'seribu sembilan ratus tujuh','1970-an':'tujuh puluhan','2026':'dua ribu dua puluh enam',
 'Weld Quay':'weld ki','George Town':'jorj taun','Hameediyah':'hamidiah','Campbell':'kembel','Penang':'penang','India Muslim':'india muslim'}
m=VitsModel.from_pretrained('facebook/mms-tts-zlm').eval(); t=AutoTokenizer.from_pretrained('facebook/mms-tts-zlm')
sr=m.config.sampling_rate; m.speaking_rate=.98; m.noise_scale=.55; m.noise_scale_duration=.6
out=[np.zeros(int(.35*sr))]; pos=len(out[0]); T=[]
def add(a):
    global pos
    out.append(a); pos+=len(a)
for s in json.load(open(H+'/script.json')):
    e={'id':s['id'],'start':pos/sr,'lines':[]}
    for l in s['lines']:
        x=l
        for k,v in SAY.items(): x=x.replace(k,v)
        x=re.sub(r'q(?=\b|kan)','k',x)  # -q: hampiran sahaja
        torch.manual_seed(7)
        with torch.no_grad(): y=m(**t(x,return_tensors='pt')).waveform[0].numpy()
        i=np.where(abs(y)>.012)[0]; y=y[max(0,i[0]-600):i[-1]+1200]; y=y/abs(y).max()*.85
        f=200; y[:f]*=np.linspace(0,1,f); y[-f:]*=np.linspace(1,0,f)
        a=pos/sr; add(y); e['lines'].append([l,a,pos/sr])
        add(np.zeros(int((.42 if l[-1] in '.?' else .2)*sr)))
    add(np.zeros(int(.3*sr))); e['end']=pos/sr; T.append(e)
add(np.zeros(int(1.8*sr))); T[-1]['end']=pos/sr
sf.write(O+'/vo.wav',np.concatenate(out).astype('f4'),sr); json.dump(T,open(H+'/timing.json','w'),ensure_ascii=False,indent=0)
for e in T: print(e['id'],round(e['start'],2),round(e['end'],2))
