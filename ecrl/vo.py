# VO Bahasa Melayu guna facebook/mms-tts-zlm (CC-BY-NC 4.0: bukan komersial). Perlu: pip install torch transformers numpy
# Nombor & singkatan dieja ikut bunyi. Format: (mula, tamat, suara, teks). n=pencerita t=tren m=Mat
import os,wave,subprocess,torch,numpy as np
from transformers import VitsModel,AutoTokenizer
D=os.path.dirname(os.path.abspath(__file__));O=96
H=[(.8,3.3,'t','sebelum awak percaya thread pelik pelik'),(3.4,5.9,'t','dengar dulu asal usul saya.'),
(6.2,10.5,'n','idea rel pantai timur ni dah ada sejak zaman abdullah badawi.'),(10.6,13.8,'t','waktu ini saya cuma lukisan.'),
(14.2,18.5,'n','dua ribu enam belas, kerajaan najib luluskan. kontraktornya dari china.'),(18.6,21.6,'t','yei! saya jadi dibina!'),
(21.9,23.0,'n','kerajaan bertukar.'),(23.1,24.0,'t','eh eh eh! brek!'),(24.0,27.2,'n','kos dikatakan cecah lapan puluh satu bilion.'),(27.3,29.8,'t','baru nak bermula, dah kena berhenti.'),
(30.2,37.4,'n','kenapa? kos terlalu tinggi, faedah lima ratus juta ringgit setahun, dan kontrak lama dikatakan kurang jelas.'),(37.6,40.8,'t','mahal sangat ke saya ni?'),
(41.2,46.5,'n','azmin ali umum batal. tapi kalau batal, perlu bayar hampir dua puluh dua bilion.'),(46.6,48.9,'t','bayar, tapi tiada kereta api?'),
(49.2,53.9,'n','akhirnya kerajaan yang sama sambung semula, dengan kos bina lebih murah.'),(54.0,56.8,'t','putus, lepas tu sambung. macam bekas kekasih.'),
(57.2,61.9,'n','selepas itu laluan ditukar balik ke utara, dan kos naik semula.'),(62.0,64.8,'t','pening kepala saya. yang mana satu ni?'),
(65.3,72.8,'n','kos penuh asal, hampir lapan puluh enam bilion. kos akhir, hampir tujuh puluh lima bilion. jimat sebelas bilion.'),(73.0,75.9,'t','jangan banding kos bina dengan kos penuh, ya.'),
(76.2,89.8,'n','jadi, berbaloi atau tidak? memang jimat. tapi siapnya lewat dua tahun setengah, dan jimatnya susut selepas laluan ditukar balik. najib kata murah sebab skop dipotong. pemilik projek kata, bukan sebab itu saja. anda nilailah.'),
(90.1,92.3,'n','kini, i si ar el beroperasi.'),(92.4,95.6,'t','akhirnya, saya berjalan!')]
K=[(.3,5.2,'n','pukul tiga pagi, seorang budak thread dapat ilham.'),(6.0,7.6,'m','i si, bunyi macam is!'),(7.7,9.2,'m','ar tu, ra!'),(9.3,10.8,'m','el tu, el!'),(11.1,12.6,'m','terbongkar!'),(12.8,14.4,'n','sumber, tras mi bro.'),
(15.7,17.3,'t','hoi! apa awak merepek ni?'),(17.4,19.5,'t','saya ni cuma kereta api!'),(20.0,22.8,'t','is. kos. reil. ling.'),(23.1,26.0,'t','laluan rel pantai timur'),(26.9,29.5,'m','itulah yang mereka nak awak percaya'),(29.7,31.7,'t','oh, begitu. mari guna logik awak'),
(31.9,35.6,'n','kei ti em, jadi ketam. patutlah jalan perlahan.'),(35.9,39.6,'n','em ar ti, jadi mertua. patutlah kena jaga jarak.'),(39.9,43.6,'n','i ti es, jadi alien. patutlah laju.'),
(44.0,45.5,'m','er, tapi, tapi'),(45.6,47.1,'t','nama awak siapa?'),(47.2,48.5,'m','mat'),(48.6,49.8,'t','tambah ta'),(50.2,51.0,'t','tamat!'),(51.1,52.8,'n','hujah dia, maksudnya.'),
(53.5,54.65,'n','itu saja. sekian.'),(54.7,56.2,'m','eh, patin ni sedap. pi, ti, en'),(56.3,58.3,'m','putin!')]
LINES=H+[(a+O,b+O,w,s) for a,b,w,s in K]
if __name__=='__main__':
    n='facebook/mms-tts-zlm';m=VitsModel.from_pretrained(n).eval();tk=AutoTokenizer.from_pretrained(n);sr=m.config.sampling_rate;m.noise_scale=.55
    T=np.zeros(int(154.5*44100));PIT={'n':1,'t':.84,'m':1.2}
    for i,(a,b,w,s) in enumerate(LINES):
        ids=tk(s,return_tensors='pt');k=PIT[w];slot=b-a
        def syn(r):
            torch.manual_seed(3);m.speaking_rate=r
            with torch.no_grad():x=m(**ids).waveform[0].numpy()
            e=np.where(np.abs(x)>.02*np.abs(x).max())[0];return x[e[0]:e[-1]+1]
        r=1.0/k;x=syn(r);d=len(x)/sr/k
        if d>slot:r*=min(1.45,d/slot*1.03);x=syn(r);d=len(x)/sr/k
        x=np.interp(np.arange(int(d*44100))*sr*k/44100,np.arange(len(x)),x)
        f=min(200,len(x)//4);x[:f]*=np.linspace(0,1,f);x[-f:]*=np.linspace(1,0,f);x*=.13/np.sqrt((x**2).mean())
        j=int(a*44100);x=x[:len(T)-j];T[j:j+len(x)]+=x
        print(f"{'LEBIH' if d>slot+.12 else 'ok':6}{a:6.1f} {d:5.1f}/{slot:4.1f}s x{r*k:.2f} {w} {s[:50]}")
    np.save(D+'/vo.npy',T.astype('f4'))
