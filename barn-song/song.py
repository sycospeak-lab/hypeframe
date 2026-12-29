"""Song map for "Who's in the Barn?" - tune: London Bridge (public domain), new lyrics.
Every other script (guide audio, mix, animation) reads its timing from here."""
import json
BPM=120; B=60/BPM
HOOK=8.0                      # seconds of cold open before the first sung line
ANIMALS=[("cow","moo","How do you do!"),("sheep","baa","Ha ha ha ha!"),
         ("duck","quack","Clap, clap, quack, quack!"),("pig","oink","Dance, dance, oink, oink!")]
# London Bridge, (midi, beats) per line, in C
L1=[(67,1.5),(69,.5),(67,1),(65,1),(64,1),(65,1),(67,2)]
L2a=[(62,1),(64,1),(65,2),(64,1),(65,1),(67,2)]
L4=[(62,2),(67,2),(64,1),(60,3)]
def lines(kind,a=None):
    if kind=="q": return ["Who is hi- ding in the barn,","in the barn, in the barn?","Who is hi- ding in the barn?","Can you guess who?"]
    if kind=="a":
        n,s,end=a; p={"cow":"she","sheep":"she","duck":"he","pig":"he"}[n]
        return [f"It's a {n} and {p} says {s},",f"{p} says {s}, {p} says {s}!",f"It's a {n} and {p} says {s}!",end]
    if kind=="f1": return ["All the friends are in the barn,","in the barn, in the barn!","All the friends are in the barn!","Moo, baa, quack, oink!"]
    if kind=="f2": return ["Wave good- bye now to the barn,","to the barn, to the barn!","Wave good- bye now to the barn!","See you next time!"]
def build():
    t=HOOK; secs=[]; notes=[]
    def sec(kind,a=None):
        nonlocal t
        s=dict(kind=kind,animal=a[0] if a else None,start=t,lines=[])
        for txt,mel in zip(lines(kind,a),[L1,L2a,L1,L4]):
            w=txt.split(); assert len(w)==len(mel),(w,len(mel)); ls=[]; t0=t
            for x,(m,b) in zip(w,mel):
                ls.append(dict(w=x,t=round(t,3),d=b*B,midi=m)); notes.append((t,m,b*B)); t+=b*B
            s["lines"].append(dict(text=txt.replace("- ",""),t=t0,end=t,words=ls))
        s["end"]=t; secs.append(s)
    for a in ANIMALS:
        sec("q"); secs.append(dict(kind="guess",animal=a[0],start=t,end=t+4,lines=[])); t+=4
        sec("a",a)
    sec("f1"); sec("f2"); secs.append(dict(kind="outro",animal=None,start=t,end=t+6,lines=[])); t+=6
    return dict(bpm=BPM,hook=HOOK,duration=t,sections=secs),notes
if __name__=="__main__":
    s,_=build(); json.dump(s,open("song.json","w"),indent=1); print(s["duration"]); [print(x["start"],x["kind"],x["animal"]) for x in s["sections"]]
