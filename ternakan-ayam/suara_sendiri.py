# Campur rakaman suara sendiri dengan muzik + video.
# python3 suara_sendiri.py rakaman.m4a        -> *-suara-sendiri.mp4
# python3 suara_sendiri.py rakaman.m4a audio  -> campuran audio sahaja
import os, subprocess as sp, sys
D = os.path.dirname(os.path.abspath(__file__)); O = os.path.join(D, 'out'); os.makedirs(O, exist_ok=True); TOT = 98
# (mula dalam rakaman, tamat dalam rakaman, letak pada saat video)
C = [(1.70,3.55,.15),(4.22,5.65,2.15),(7.04,8.72,3.65),(9.10,9.97,5.7),(10.70,13.70,6.75),(14.90,15.68,11.4),(17.22,20.24,12.35),
(21.30,21.98,15.9),(23.05,25.20,16.75),(26.80,29.80,19.9),(30.14,30.60,23.0),(31.05,32.47,23.5),(33.75,36.22,25.4),(36.75,39.02,28.1),
(40.22,41.67,31.2),(42.33,44.28,32.9),(44.64,46.0,35.1),(47.27,49.68,37.5),(50.5,51.45,40.5),(51.8,53.43,41.75),(54.12,55.74,45.6),(56.44,58.10,48.7),
(58.92,60.0,53.3),(60.36,61.6,54.55),(62.1,64.33,58.0),(64.66,65.85,60.5),(66.62,67.6,63.6),(67.88,69.16,64.8),(69.7,73.42,70.2),
(73.98,76.66,75.4),(77.32,79.85,79.0),(80.2,81.45,83.4),(82.07,83.66,84.8),(84.02,86.36,87.2),(86.75,87.28,91.2),(88.0,90.95,91.9),(91.7,94.1,95.0)]
for p, q in zip(C, C[1:]): assert p[2]+p[1]-p[0] <= q[2], (p, q)
n = len(C)
f = f'[0]aformat=channel_layouts=mono,aresample=48000,highpass=f=80,afftdn=nr=10:nf=-50,acompressor=threshold=0.12:ratio=2.5:attack=8:release=150,asplit={n}'+''.join(f'[s{i}]' for i in range(n))+';'
for i,(a,b,t) in enumerate(C):
    f += f'[s{i}]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st={b-a-.04:.3f}:d=0.04,adelay={int(t*1000)}[a{i}];'
f += ''.join(f'[a{i}]' for i in range(n))+f'amix={n}:normalize=0,apad=whole_dur={TOT},loudnorm=I=-16:TP=-1.5,aresample=48000,asplit[v][k];[1]aresample=48000,volume=0.5[m];[m][k]sidechaincompress=threshold=0.03:ratio=6:attack=40:release=500[md];[v]aformat=channel_layouts=stereo[vs];[vs][md]amix=2:normalize=0,alimiter=limit=0.89,atrim=0:{TOT}[o]'
sp.run(['ffmpeg','-y','-loglevel','error','-i',sys.argv[1],'-i',f'{D}/muzik.wav','-filter_complex',f,'-map','[o]',f'{O}/sendiri.wav'],check=True)
if len(sys.argv) < 3:
    for v in ('video','video-9x16'):
        sp.run(['ffmpeg','-y','-loglevel','error','-i',f'{D}/{v}.mp4','-i',f'{O}/sendiri.wav','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart',f'{D}/{v}-suara-sendiri.mp4'],check=True)
