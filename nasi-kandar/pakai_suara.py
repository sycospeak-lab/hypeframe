"""Ganti suara panduan dengan rakaman sendiri.
Letak 13 fail dalam satu folder, nama bermula 01..13 (cth 01.m4a, 02.wav), kemudian:
  python pakai_suara.py FOLDER_RAKAMAN OUT     -> OUT/vo.wav + timing.json baharu
Masa sari kata dikira ikut senyap dalam rakaman."""
import sys,json,os,glob,subprocess,numpy as np
H=os.path.dirname(os.path.abspath(__file__)); I,O=sys.argv[1:3]; os.makedirs(O,exist_ok=True); sr=48000
sc=json.load(open(H+'/script.json')); F=[]
for i in range(len(sc)):
    f=[x for x in sorted(glob.glob(f'{I}/{i+1:02d}*')) if os.path.isfile(x)]
    if len(f)!=1: sys.exit(f'Babak {i+1:02d}: jumpa {len(f)} fail, perlu tepat 1')
    F.append(f[0])
def sebut(l):
    for a,b in {'100':'seratus','ke-20':'kedua puluh','1907':'seribu sembilan ratus tujuh','1970-an':'tujuh puluhan','2026':'dua ribu dua puluh enam'}.items(): l=l.replace(a,b)
    return l
def load(f):
    r=subprocess.run(['ffmpeg','-v','error','-i',f,'-af','highpass=f=80,loudnorm=I=-16:TP=-2:LRA=9','-ac','1','-ar',str(sr),'-f','f32le','-'],stdout=subprocess.PIPE,check=True).stdout
    return np.frombuffer(r,'f4').copy()
out=[np.zeros(int(.35*sr),'f4')]; pos=len(out[0]); T=[]; h=sr//100
for s,f in zip(sc,F):
    y=load(f); n=len(y)//h; e=np.sqrt((y[:n*h].reshape(n,h)**2).mean(1)); on=e>max(.008,np.percentile(e,95)*.08)
    i=np.where(on)[0]
    if not len(i): sys.exit(f'{f}: tiada suara dikesan')
    a,b=max(0,i[0]-8),min(n,i[-1]+15); y=y[a*h:b*h]; on=on[a:b]; n=b-a
    gaps=[];k=0
    while k<n:
        if on[k]: k+=1; continue
        j=k
        while j<n and not on[j]: j+=1
        if j-k>=10 and k>10 and j<n: gaps.append((k,j))
        k=j
    # pilih senyap terbaik antara baris: panjang sebutan tiap baris vs jangkaan (pengaturcaraan dinamik)
    ln=np.array([len(sebut(l)) for l in s['lines']]); V=np.concatenate([[0],np.cumsum(on)]); w=ln/ln.sum()*V[-1]; m=len(w)
    best={0:(0,[])}; C=[(0,0)]+gaps
    for q in range(m-1):
        nb={}
        for c,(cost,pt) in best.items():
            for z in range(c+1,len(C)):
                d=V[C[z][0]]-V[C[c][1]]; k=cost+(d-w[q])**2/w[q]-.25*min(60,C[z][1]-C[z][0])
                if z not in nb or k<nb[z][0]: nb[z]=(k,pt+[z])
        best=nb
    if best:
        cuts=[C[z] for z in min((k+(V[-1]-V[C[c][1]]-w[-1])**2/w[-1],pt) for c,(k,pt) in best.items())[1]]
    else:
        cuts=[(int(x*n),)*2 for x in np.cumsum(w)[:-1]/w.sum()]; print('Amaran:',f,'- jeda antara baris kurang jelas, masa sari kata dianggar')
    st=[0]+[v for u,v in cuts]; en=[u for u,v in cuts]+[n]; p=pos/sr
    y[:240]*=np.linspace(0,1,240); y[-240:]*=np.linspace(1,0,240); pad=np.zeros(int(.65*sr),'f4')
    out+=[y,pad]; pos+=len(y)+len(pad)
    T.append({'id':s['id'],'start':p,'end':pos/sr,'lines':[[l,p+u/100,p+v/100] for l,u,v in zip(s['lines'],st,en)]})
T[0]['start']=.35; out.append(np.zeros(int(1.8*sr),'f4')); T[-1]['end']=(pos+len(out[-1]))/sr
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(sr),'-ac','1','-i','-',O+'/vo.wav'],input=np.concatenate(out).tobytes(),check=True)
json.dump(T,open(H+'/timing.json','w'),ensure_ascii=False,indent=0); print('Siap:',round(T[-1]['end'],1),'saat')
