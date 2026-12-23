# Suara latar Bahasa Melayu -> campur dengan muzik -> video-osman.mp4, video-9x16-osman.mp4
# pip install edge-tts ; python3 suara.py [ms-MY-YasminNeural|ms-MY-OsmanNeural]
import asyncio, hashlib, os, subprocess as sp, sys
V = sys.argv[1] if len(sys.argv) > 1 else 'ms-MY-OsmanNeural'
N = V.split('-')[-1].replace('Neural','').lower()
D = os.path.dirname(os.path.abspath(__file__)); O = os.path.join(D, 'out', V); os.makedirs(O, exist_ok=True)
# (mula, had tamat, ayat)
S = [
(0.15,3.5,'Tiga puluh lima hari je. Dua puluh ribu ekor ayam.'),
(3.6,5.5,'Macam mana nak sampai ke sini?'),
(5.9,10.9,'Okey, semuanya mula dengan tanah kosong macam ni.'),
(11.6,16,'Mula-mula, settle dulu kebenaran merancang.'),
(16.1,20.3,'Lepas tu, ukur tapak, pagar keliling.'),
(20.5,24.9,'Pintu masuk ni kena jaga. Penyakit boleh masuk ikut sini.'),
(25.6,31,'Reban kita jenis tertutup. Empat puluh kali empat ratus kaki.'),
(31.2,36.8,'Dalam tu dah cukup semua. Pad penyejuk, kipas, air, makanan.'),
(37.5,40.7,'Sebelum ayam masuk, cuci bagi bersih.'),
(40.8,44.9,'Tabur sekam, susun tempat makan dan minum.'),
(45.6,52.8,'Haa, dah sampai pun! Dua puluh ribu ekor anak ayam.'),
(53.6,57.9,'Minggu pertama ni, kena jaga betul-betul.'),
(58,62.8,'Haba, air, makanan. Semua kena cukup.'),
(63.6,68.8,'Hari ke hari, nampak je dia membesar.'),
(69,74.9,'Masuk hari ketiga puluh lima, dah dua kilo lebih seekor.'),
(75.6,78.9,'Tapi jangan lepas tangan. Tengok ayam hari-hari.'),
(79,82.9,'Ada masalah kecil, selesaikan cepat-cepat.'),
(83.6,87,'Okey, dah cukup umur. Jom harvest!'),
(87.1,90.8,'Satu pusingan, boleh dapat empat puluh tan lebih.'),
(91.4,94.8,'Dah siap? Cuci reban, kita mula balik.'),
]
fn = lambda t: f'{O}/{hashlib.md5(t.encode()).hexdigest()[:10]}.mp3'
def dur(f): return float(sp.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]))
async def main():
    import edge_tts
    px = os.environ.get('HTTPS_PROXY')
    for i,(a,b,t) in enumerate(S):
        f = fn(t)
        for cuba in range(3):  # servis kadang-kadang putus sekejap
            if os.path.exists(f): break
            try: await edge_tts.Communicate(t, V, proxy=px).save(f+'.tmp'); os.rename(f+'.tmp', f)
            except Exception as e:
                if cuba == 2: raise
                await asyncio.sleep(3)
if not all(os.path.exists(fn(t)) for a,b,t in S): asyncio.run(main())
inp, fl = [], []
for i,(a,b,t) in enumerate(S):
    w = f'{O}/{i:02}.wav'  # buang senyap di hujung
    sp.run(['ffmpeg','-y','-loglevel','error','-i',fn(t),'-af','silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse','-ar','44100','-ac','1',w],check=True)
    d = dur(w); k = max(1, d/(b-a)); print(f'{a:5.1f}s  {d:.2f}s / {b-a:.1f}s  x{k:.2f}  {t}')
    inp += ['-i', w]; fl.append(f'[{i}]atempo={k:.4f},adelay={int(a*1000)}:all=1[a{i}]')
n = len(S)
f = ';'.join(fl)+';'+''.join(f'[a{i}]' for i in range(n))+f'amix={n}:normalize=0,apad=whole_dur=98,loudnorm=I=-16:TP=-1.5,aresample=44100,asplit[v][k];[{n}]volume=0.55[m];[m][k]sidechaincompress=threshold=0.03:ratio=6:attack=40:release=500[md];[v]aformat=channel_layouts=stereo[vs];[vs][md]amix=2:normalize=0,alimiter=limit=0.89,atrim=0:98[o]'
sp.run(['ffmpeg','-y','-loglevel','error',*inp,'-i',f'{D}/muzik.wav','-filter_complex',f,'-map','[o]',f'{O}/mix.wav'],check=True)
for v in ('video','video-9x16'):
    sp.run(['ffmpeg','-y','-loglevel','error','-i',f'{D}/{v}.mp4','-i',f'{O}/mix.wav','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart',f'{D}/{v}-{N}.mp4'],check=True)
