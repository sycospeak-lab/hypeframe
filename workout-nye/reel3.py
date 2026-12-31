#!/usr/bin/env python3
"""3-minute cut.  usage: reel3.py RAW_DIR WORK_DIR   Shots are cached, video is encoded in parallel chunks."""
import hashlib,json,os,subprocess as sp,sys
from concurrent.futures import ThreadPoolExecutor
here=os.path.dirname(os.path.abspath(__file__));raw,W=map(os.path.abspath,sys.argv[1:3]);os.makedirs(W,exist_ok=True)
FONT=f'{here}/fonts/barlow-condensed-latin-800-normal.woff2'
# out seconds, clip, source start, speed, zoom, focus x, focus y
CUT=[(1,8326,57.25,1,1,.5,.5),(1,8321,109.5,1,1,.5,.2),(1,8325,47.6,1.3,1.18,.45,.25),(1,8326,96.1,1,1,.5,.5),
 (1,8320,84.0,1,1.12,.5,.6),(1,8324,32.3,1,1.12,.45,.1),(1,8322,61,1,1.2,.42,.4),(1,8326,66.6,1,1,.5,.5),            # 0 hook
 (2,8320,1.8,1.2,1,.5,.5),(3,8320,17,1.5,1.12,.5,.35),(3,8320,50,2.2,1,.5,.5),                                      # 8 prep
 (4,8320,73.5,1,1,.5,.5),(3,8320,80,1,1.45,.5,.5),(4,8320,84,1.15,1.12,.5,.6),(3,8320,104,1,1.28,.5,.55),            # 16 front squat
 (4,8320,136,1,1,.5,.5),(4,8320,146,1,1.3,.42,.35),(4,8320,164,1,1.1,.5,.3),                                         # 30 squat clean
 (4,8321,3.5,1.5,1,.5,.5),(3,8321,11,1,1,.5,.5),(4,8321,14,1,1.12,.6,.4),(3,8321,18,1,1.12,.62,.75),                 # 42 countdown 46-56
 (4,8321,23.2,1,1,.5,.3),(4,8321,60.5,1.5,1,.5,.5),(4,8321,68,1.4,1.2,.58,.05),(4,8321,76.5,1.4,1,.5,.5),(4,8321,84,1.5,1.12,.58,.1), # 56 midnight
 (3,8322,9,1.4,1.1,.45,.4),(3,8322,24,1.4,1.45,.42,.5),(4,8322,42,1.4,1.2,.45,.4),                                   # 76 around the body
 (3,8322,59,1.2,1.1,.45,.4),(3,8322,69,1.1,1.4,.42,.35),(4,8322,77,1.3,1.15,.45,.4),                                 # 86 twist
 (3,8323,7,1.1,1.1,.45,.4),(3,8323,14,1.2,1.45,.42,.28),(4,8323,24,1.3,1.15,.45,.35),                                # 96 curl
 (3,8323,50,1.1,1.1,.45,.4),(3,8323,57,1.1,1.4,.42,.32),(4,8323,66,1.2,1,.5,.5),                                     # 106 high pull
 (4,8324,13.5,1.4,1,.5,.5),(3,8324,22,1.2,1.32,.45,.08),(4,8324,64,1.4,1.1,.45,.15),(3,8324,74,1.2,1.3,.42,.08),     # 116 clean + pullover
 (2,8324,98,1.5,1,.5,.5),(4,8324,104.5,1,1.35,.42,.62),(2,8324,129,2,1.1,.45,.6),                                    # 130 rest
 (3,8324,147,1.5,1.1,.45,.2),(3,8324,150.6,1.4,1.3,.42,.08),                                                         # 138 round 2
 (3,8325,20,1.3,1.1,.45,.2),(3,8325,33,1.2,1.4,.45,.18),(3,8326,17,1.2,1.1,.48,.2),(3,8326,30,1.3,1.3,.5,.15),       # 144 halo
 (3,8326,54.5,1,1,.5,.5),(3,8326,61,1.1,1,.5,.5),(3,8326,82,1,1,.5,.5),(3,8326,91,1.05,1,.5,.5),                     # 156 lunge
 (5,8326,116.3,.4,1,.5,.5),(3,8326,123.4,1,1.05,.5,.5),(4,8326,126,1,1.1,.5,.5)]                                     # 168 watch, end
BEGIN={8320:86161,8321:86379,8322:166,8323:367,8324:489,8325:791,8326:909} # clip start, seconds of the day (local)
CHUNKS=[0,30,56,86,116,144,180];BAR_END=168;TOTAL=180
assert sum(c[0] for c in CUT)==TOTAL
LUT="zscale=t=linear:npl=280,format=gbrpf32le,zscale=p=bt709,tonemap=mobius:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv444p10le,eq=contrast=1.06:saturation=1.1:gamma=1.22"
LOOK="colorbalance=rm=-0.02:bm=0.05:bh=0.04,unsharp=5:5:0.5,vignette=angle=PI/7"
def run(a):sp.run(['ffmpeg','-v','error','-y']+a,check=True)
def seg(i):
    d,c,s,v,z,x,y=CUT[i];n=round(d*30);t0=sum(q[0] for q in CUT[:i]);o=f'{W}/s{i:02}.mp4'
    clock=8<=t0<46 or 60<=t0<BAR_END
    key=hashlib.md5(repr((CUT[i],LUT,LOOK,clock,4)).encode()).hexdigest()
    if os.path.exists(o) and os.path.exists(o+'.key') and open(o+'.key').read()==key:return
    zz=f"{z}*(1+0.06*exp(-7*t))";S=f"({BEGIN[c]}+{s}+t*{v})"
    e=lambda q:"%{eif\\:"+q+"\\:d\\:2}"
    txt=e(f"mod(floor({S}/3600)\\,24)")+"\\:"+e(f"mod(floor({S}/60)\\,60)")+"\\:"+e(f"mod(floor({S})\\,60)")
    ck=f",drawtext=fontfile={FONT}:text='{txt}':x=70:y=236:fontsize=64:fontcolor=white:shadowcolor=black@0.5:shadowx=0:shadowy=3" if clock else ""
    f=(f"[0:v]setpts=(PTS-STARTPTS)/{v},fps=30,scale=w='2*trunc(1080*{zz}/2)':h='2*trunc(1920*{zz}/2)':eval=frame:flags=bicubic:in_color_matrix=bt2020:in_range=tv:out_range=pc,"
       f"crop=1080:1920:'(iw-1080)*{x}':'(ih-1920)*{y}',format=rgb48le[a];[1:v]format=rgb48le[l];[a][l]haldclut,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,{LOOK}{ck},setsar=1[v]")
    run(['-ss',str(s),'-t',str(d*v+.5),'-threads','1','-i',f'{raw}/{c}.mov','-i',f'{W}/lut.png','-filter_complex',f,'-map','[v]','-an',
     '-frames:v',str(n),'-c:v','libx264','-preset','ultrafast','-crf','12','-threads','1',o]);open(o+'.key','w').write(key)
def chunk(a):
    L,k=a;A,B=CHUNKS[k:k+2];T=[(i,c) for i,c in enumerate(json.load(open(f'{here}/text3.json'))) if A<=c['t'][0]<B]
    # shots of this chunk, then gradient, progress bar and text
    t=0;lst=[]
    for i,c in enumerate(CUT):
        if A<=t<B:lst.append(f"file 's{i:02}.mp4'\n")
        t+=c[0]
    open(f'{W}/l_{L}{k}.txt','w').write(''.join(lst))
    h=hashlib.md5(repr((T,A,B)).encode())
    for q in [f'{W}/s{i:02}.mp4.key' for i in range(len(CUT)) if f"file 's{i:02}.mp4'\n" in lst]+[f'{W}/grad.png']+[f'{W}/{L}_{i:02}.png' for i,_ in T]:h.update(open(q,'rb').read())
    o=f'{W}/c_{L}{k}.mp4';key=h.hexdigest()
    if os.path.exists(o) and os.path.exists(o+'.key') and open(o+'.key').read()==key:return  # unchanged chunk
    a=['-f','concat','-i',f'{W}/l_{L}{k}.txt','-loop','1','-framerate','30','-t',str(B-A),'-i',f'{W}/grad.png'];P=f"(t+{A})"
    g=["[0:v][1:v]overlay=0:0:shortest=1[g]",f"color=0xffffff@0.35:940x8:r=30:d={B-A},format=rgba[b0];color=0xD8FF3C:940x8:r=30:d={B-A},format=rgba[b1]",
       f"[b0][b1]overlay=x='-940+940*min(1,{P}/{BAR_END})':y=0:format=rgb[b]",f"[g][b]overlay=70:215:enable='between({P},8,{BAR_END})':eof_action=pass[v0]"]
    for j,(i,c) in enumerate(T):
        s,e=c['t'][0]-A,c['t'][1]-A;cnt=c.get('kind')=='count';a+=['-loop','1','-framerate','30','-t',str(e-s),'-i',f'{W}/{L}_{i:02}.png']
        g.append(f"[{j+2}:v]format=rgba,"+("" if cnt else "fade=in:st=0:d=0.12:alpha=1,")+f"setpts=PTS+{s}/TB[t{j}]")
        xx='0' if cnt else f"-60*exp(-14*(t-{s}))"
        g.append(f"[v{j}][t{j}]overlay=x='{xx}':y=0:eof_action=pass:enable='between(t,{s},{e-.001})'[v{j+1}]")
    fx=""
    if A==56:fx="fade=in:st=0:d=0.35:color=white,"
    if B==TOTAL:fx=f"fade=out:st={B-A-.4}:d=0.4,"
    g.append(f"[v{len(T)}]{fx}format=yuv420p[v]")
    run(a+['-filter_complex',';'.join(g),'-map','[v]','-frames:v',str((B-A)*30),'-c:v','libx264','-preset','veryfast','-threads','1','-b:v','4000k','-maxrate','6500k','-bufsize','9000k',
     '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',o]);open(o+'.key','w').write(key)
if __name__=='__main__':
    run(['-f','lavfi','-i','haldclutsrc=8','-frames:v','1','-vf',f"format=gbrp16le,setparams=color_trc=arib-std-b67:color_primaries=bt2020:colorspace=gbr:range=pc,{LUT},scale=in_color_matrix=bt709:in_range=tv:out_range=pc,format=rgb48be",f'{W}/lut.png'])
    with ThreadPoolExecutor(4) as ex:
        a=ex.submit(sp.run,['node',f'{here}/text.js',W,'text3.json'],check=True);b=ex.submit(sp.run,['python3',f'{here}/music3.py',f'{W}/music.wav'],check=True)
        list(ex.map(seg,range(len(CUT))));a.result();b.result()
        m=ex.submit(run,['-i',f'{W}/music.wav','-ss','37.6','-t','26','-i',f'{raw}/8321.mov','-ss','60','-t','7','-i',f'{raw}/8321.mov','-filter_complex',
         "[1:a:0]aresample=44100,aformat=channel_layouts=stereo,highpass=f=70,volume=10dB,alimiter=limit=0.8,afade=in:d=0.05,volume='if(lt(t,4),1,0.5)':eval=frame,afade=out:st=19:d=6,adelay=56000:all=1[f];"
         "[2:a:0]aresample=44100,aformat=channel_layouts=stereo,highpass=f=70,volume=7dB,afade=in:d=0.3,afade=out:st=4:d=3,adelay=173000:all=1[g];"
         "[0:a]volume=0.8[m];[m][f][g]amix=inputs=3:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000",f'{W}/mix.wav'])
        list(ex.map(chunk,[(L,k) for L in('ms','en') for k in range(len(CHUNKS)-1)]));m.result()
    for L in('ms','en'):
        open(f'{W}/f_{L}.txt','w').write(''.join(f"file 'c_{L}{k}.mp4'\n" for k in range(len(CHUNKS)-1)))
        run(['-f','concat','-i',f'{W}/f_{L}.txt','-i',f'{W}/mix.wav','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','192k','-t',str(TOTAL),'-map_metadata','-1','-movflags','+faststart',f'{W}/workout_3min_{L}.mp4'])
