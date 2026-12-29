import sys,os,time,torch
S=os.environ.get('WORK','.')  # holds ace/ (ACE-Step-1.5 clone + checkpoints) and receives output
sys.path[:0]=[S+'/ace',os.path.dirname(os.path.abspath(__file__))]
torch.set_num_threads(4)
from acestep.handler import AceStepHandler
from acestep.inference import GenerationParams as P,GenerationConfig as C,generate_music
from song import build
src,strength,seeds,dur,out=sys.argv[1],float(sys.argv[2]),[int(x) for x in sys.argv[3].split(",")],float(sys.argv[4]),sys.argv[5]
s,_=build(); ly=["[Intro]",""]
names={"q":"[Verse]","a":"[Chorus]","f1":"[Chorus]","f2":"[Outro]"}
for x in s["sections"]:
    if x["start"]>=dur-1: break
    if x["kind"]=="guess": ly+=["[Instrumental Break]",""]
    elif x["lines"]: ly+=[names[x["kind"]]]+[l["text"] for l in x["lines"]]+[""]
h=AceStepHandler(); print(h.initialize_service(project_root=S+"/ace",config_path="acestep-v15-turbo",device="cpu"))
h.vae.to(torch.float32); print("dtypes",next(h.model.parameters()).dtype,h.vae.dtype)
for seed in seeds:
    t=time.time()
    p=P(task_type="cover" if src!="none" else "text2music",src_audio=None if src=="none" else src,audio_cover_strength=strength,
      caption="Cheerful children's nursery rhyme, sing-along, warm friendly young female vocal, clear diction, bright and playful, ukulele, glockenspiel, hand claps, bouncy bass, light drums, happy preschool song, clean studio mix",
      lyrics="\n".join(ly),vocal_language="en",bpm=120,keyscale="C Major",timesignature="4",duration=dur,inference_steps=8,shift=3.0,seed=seed,thinking=False,use_cot_metas=False,use_cot_caption=False,use_cot_language=False)
    r=generate_music(h,None,p,C(batch_size=1,audio_format="wav",use_random_seed=False,seeds=[seed]),save_dir=f"{S}/{out}")
    print(seed,r.success,r.error,[a["path"] for a in r.audios],round(time.time()-t))
