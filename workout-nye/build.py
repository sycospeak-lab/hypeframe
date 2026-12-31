#!/usr/bin/env python3
"""Build the reel.  usage: build.py RAW_DIR WORK_DIR   (RAW_DIR holds 8320.mov ... 8326.mov)"""
import hashlib,json,os,subprocess as sp,sys
from concurrent.futures import ThreadPoolExecutor
here=os.path.dirname(os.path.abspath(__file__));raw,W=map(os.path.abspath,sys.argv[1:3]);os.makedirs(W,exist_ok=True)
# out seconds, clip, source start, speed, zoom, focus x, focus y (0..1)
CUT=[(1,8326,57.25,1,1.0,.5,.5),(1,8321,109.5,1,1.0,.5,.2),(1,8325,47.6,1.3,1.18,.45,.25),(1,8326,96.1,1,1.0,.5,.5),
 (2,8320,16.5,1.6,1.12,.5,.35),(1.5,8320,83.6,1.35,1.12,.5,.6),(1.5,8320,138.4,1.2,1.08,.5,.5),
 (3,8321,18.0,1,1.12,.62,.75),(4,8321,23.2,1,1.0,.5,.3),
 (2,8322,12,1.6,1.22,.45,.45),(2,8323,53.9,1.3,1.22,.42,.35),(2,8324,40.0,1.2,1.12,.45,.2),
 (2,8324,104.0,1.3,1.35,.42,.62),(2,8325,52.6,1.3,1.18,.45,.25),
 (2,8326,59.1,1.2,1.0,.5,.5),(2,8326,86.0,1.2,1.0,.5,.5),(3,8326,116.65,.45,1.0,.5,.5),(3,8326,125.4,1,1.1,.5,.5)]
HDR="zscale=tin=arib-std-b67:min=bt2020nc:pin=bt2020:rin=tv:t=linear:npl=280,format=gbrpf32le,zscale=p=bt709,tonemap=mobius:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p"
GRADE="eq=contrast=1.06:saturation=1.1:gamma=1.22,colorbalance=rm=-0.02:bm=0.05:bh=0.04,unsharp=5:5:0.5,vignette=angle=PI/7"
def run(a):sp.run(['ffmpeg','-v','error','-y']+a,check=True)
def seg(i):
    d,c,s,v,z,x,y=CUT[i];n=round(d*30)
    # quick punch-in that settles after each cut
    zz=f"{z}*(1+0.07*exp(-7*t))"
    key=hashlib.md5(repr((CUT[i],HDR,GRADE)).encode()).hexdigest();o=f'{W}/s{i:02}.mp4'
    if os.path.exists(o) and os.path.exists(o+'.key') and open(o+'.key').read()==key:return  # unchanged shot
    run(['-ss',str(s),'-t',str(d*v+.5),'-threads','2','-i',f'{raw}/{c}.mov','-an','-vf',
     f"setpts=(PTS-STARTPTS)/{v},fps=30,{HDR},scale=w='2*trunc(1080*{zz}/2)':h='2*trunc(1920*{zz}/2)':eval=frame:flags=bicubic,crop=1080:1920:'(iw-1080)*{x}':'(ih-1920)*{y}',{GRADE},setsar=1",
     '-frames:v',str(n),'-c:v','libx264','-preset','veryfast','-crf','14','-threads','2',o])
    open(o+'.key','w').write(key)
def final(L):
    T=json.load(open(f'{here}/text.json'));a=['-i',f'{W}/base.mp4'];g=[]
    # darken the lower part a little so the text reads
    g.append("[0:v]split[a][b];[b]crop=1080:1100:0:820,eq=brightness=-0.13[c];color=white:1080x1100:r=30,format=gray,geq=lum='190*min(1,Y/420)'[m];[c][m]alphamerge[d];[a][d]overlay=0:820:shortest=1[v0]")
    for i,c in enumerate(T):
        s,e=c['t'];a+=['-loop','1','-framerate','30','-t',str(e-s),'-i',f'{W}/{L}_{i:02}.png']
        cnt=c.get('kind')=='count'
        g.append(f"[{i+1}:v]format=rgba,"+("" if cnt else "fade=in:st=0:d=0.12:alpha=1,")+f"setpts=PTS+{s}/TB[t{i}]")
        xx='0' if cnt else f"-60*exp(-14*(t-{s}))"
        g.append(f"[v{i}][t{i}]overlay=x='{xx}':y=0:eof_action=pass:enable='between(t,{s},{e-.001})'[v{i+1}]")
    n=len(T);g.append(f"[v{n}]fade=in:st=12:d=0.35:color=white:enable='between(t,12,12.4)',fade=out:st=35.6:d=0.4,format=yuv420p[v]")
    run(a+['-i',f'{W}/mix.wav','-filter_complex',';'.join(g),'-map','[v]','-map',f'{n+1}:a','-t','36','-map_metadata','-1',
     '-c:v','libx264','-preset','medium','-threads','2','-b:v','5500k','-maxrate','8000k','-bufsize','11000k','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
     '-c:a','aac','-b:a','192k','-ar','48000','-movflags','+faststart',f'{W}/workout_reel_{L}.mp4'])
with ThreadPoolExecutor(2) as ex:
    a=ex.submit(sp.run,['node',f'{here}/text.js',W],check=True);b=ex.submit(sp.run,['python3',f'{here}/music.py',f'{W}/music.wav'],check=True)
    list(ex.map(seg,range(len(CUT))));a.result();b.result()
open(f'{W}/l.txt','w').write(''.join(f"file 's{i:02}.mp4'\n" for i in range(len(CUT))))
run(['-f','concat','-i',f'{W}/l.txt','-c','copy',f'{W}/base.mp4'])
# real New Year fireworks from clip 8321 under the drop and the closing shot
run(['-i',f'{W}/music.wav','-ss','37.6','-t','10','-i',f'{raw}/8321.mov','-ss','60','-t','3','-i',f'{raw}/8321.mov','-filter_complex',
 "[1:a:0]aresample=44100,aformat=channel_layouts=stereo,highpass=f=70,volume=10dB,alimiter=limit=0.8,afade=in:d=0.05,volume='if(lt(t,4),1,0.45)':eval=frame,afade=out:st=8:d=2,adelay=12000:all=1[f];"
 "[2:a:0]aresample=44100,aformat=channel_layouts=stereo,highpass=f=70,volume=7dB,afade=in:d=0.3,afade=out:st=2:d=1,adelay=33000:all=1[g];"
 "[0:a]volume=0.8[m];[m][f][g]amix=inputs=3:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=9,aresample=44100",f'{W}/mix.wav'])
with ThreadPoolExecutor(2) as ex:list(ex.map(final,('ms','en')))
