# Campur rakaman suara sendiri dengan muzik + video.
# python3 suara_sendiri.py rakaman.m4a        -> *-suara-sendiri.mp4
# python3 suara_sendiri.py rakaman.m4a pendek -> versi 30 saat
# python3 suara_sendiri.py rakaman.m4a audio  -> campuran audio sahaja
import os, re, subprocess as sp, sys
D = os.path.dirname(os.path.abspath(__file__)); O = os.path.join(D, 'out'); os.makedirs(O, exist_ok=True); TOT = 98
PENDEK = 'pendek' in sys.argv  # versi 30 saat
# (mula dalam rakaman, tamat dalam rakaman, letak pada saat video)
C = [(1.70,3.55,.15),(4.22,5.65,2.15),(7.04,8.72,3.65),(9.10,9.97,5.7),(10.70,13.70,6.75),(14.90,15.68,11.4),(17.22,20.24,12.35),
(21.30,21.98,15.9),(23.05,25.20,16.75),(26.80,29.80,19.9),(30.14,30.60,23.0),(31.05,32.47,23.5),(33.75,36.22,25.4),(36.75,39.02,28.1),
(40.22,41.67,31.2),(42.33,44.28,32.9),(44.64,46.0,35.1),(47.27,49.68,37.5),(50.5,51.45,40.5),(51.8,53.43,41.75),(54.12,55.74,45.6),(56.44,58.10,48.7),
(58.92,60.0,53.3),(60.36,61.6,54.55),(62.1,64.33,58.0),(64.66,65.85,60.5),(66.62,67.6,63.6),(67.88,69.16,64.8),(69.7,73.42,70.2),
(73.98,76.66,75.4),(77.32,79.85,79.0),(80.2,81.45,83.4),(82.07,83.66,84.8),(84.02,86.36,87.2),(86.75,87.28,91.2),(88.0,90.95,91.9),(91.7,94.1,95.0)]
if PENDEK:
    TOT = 30
    C = [(1.70,3.55,.10),(4.22,5.65,2.15),(7.04,8.72,3.65),(23.05,25.20,5.55),(33.75,36.22,8.0),(54.12,55.74,10.7),(56.44,58.10,12.5),(62.1,64.33,14.4),
         (64.66,65.85,16.75),(69.7,73.42,18.1),(80.2,81.45,22.05),(82.07,83.66,23.45),(84.02,86.36,25.2)]
for p, q in zip(C, C[1:]): assert p[2]+p[1]-p[0] <= q[2], (p, q)
n = len(C)
def ff(*a): return sp.run(['ffmpeg','-y','-hide_banner',*a],check=True,capture_output=True,text=True).stderr
# 1) Suara: pembersihan lembut sahaja, gain tetap (tiada loudnorm dinamik) supaya tak pecah
f = f'[0]aformat=sample_fmts=fltp:channel_layouts=mono,aresample=48000,volume=-6dB,adeclip,highpass=f=75,afftdn=nr=6:nf=-50,equalizer=f=250:t=q:w=1:g=-1.5,equalizer=f=3200:t=q:w=1.2:g=-2,deesser=i=0.3,acompressor=threshold=-22dB:ratio=2:attack=15:release=200:knee=6,asplit={n}'+''.join(f'[s{i}]' for i in range(n))+';'
for i,(a,b,t) in enumerate(C):
    f += f'[s{i}]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d=0.03,afade=t=out:st={b-a-.06:.3f}:d=0.06,adelay={int(t*1000)}[a{i}];'
f += ''.join(f'[a{i}]' for i in range(n))+f'amix={n}:normalize=0,apad=whole_dur={TOT},atrim=0:{TOT}[o]'
ff('-i',sys.argv[1],'-filter_complex',f,'-map','[o]','-c:a','pcm_f32le',f'{O}/v{TOT}.wav')
m = ff('-i',f'{O}/v{TOT}.wav','-af','ebur128=peak=true','-f','null','-').split('Summary:')[1]
I, pk = (float(re.search(k+r':\s+(-?[\d.]+)', m)[1]) for k in ('I','Peak'))
gain = min(-17.5-I, -1.0-pk)  # had: puncak suara paling tinggi -1 dB sebelum limiter lembut
print(f'suara: {I} LUFS, puncak {pk} dB, gain {gain:+.1f} dB')
# 2) Campur dengan muzik perlahan
f = f'[0]volume={gain}dB,alimiter=limit=0.75:attack=8:release=120:level=0,asplit[v][k];[1]aresample=48000,volume=0.32,afade=t=out:st={TOT-2.2}:d=2.2[m];[m][k]sidechaincompress=threshold=0.03:ratio=4:attack=60:release=600[md];[v]pan=stereo|c0=c0|c1=c0[vs];[vs][md]amix=2:normalize=0,alimiter=limit=0.84:level=0,atrim=0:{TOT}[o]'
ff('-i',f'{O}/v{TOT}.wav','-i',f'{D}/muzik.wav','-filter_complex',f,'-map','[o]','-c:a','pcm_s24le',f'{O}/sendiri{TOT}.wav')
if 'audio' not in sys.argv:
    for v in (('video-30s','video-30s-9x16') if PENDEK else ('video','video-9x16')):
        sp.run(['ffmpeg','-y','-loglevel','error','-i',f'{D}/{v}.mp4','-i',f'{O}/sendiri{TOT}.wav','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','256k','-movflags','+faststart',f'{D}/{v}-suara-sendiri.mp4'],check=True)
