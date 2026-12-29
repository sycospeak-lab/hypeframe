"""Speaks the hook line and animal calls used by mix.py (expects model files in kk/)."""
from kokoro_onnx import Kokoro; import soundfile as sf
k=Kokoro("kk/kokoro-v1.0.onnx","kk/voices-v1.0.bin")
for n,t,v,s in [("who","Who's hiding in the barn?","af_bella",.95),("moo","Mooooo!","am_onyx",.7),("moo2","Moo!","am_puck",.7),("baa","Baa, baa!","af_nicole",.9),("quack","Quack, quack!","am_puck",1.0),("oink","Oink, oink!","am_puck",1.0),("cow","It's a cow!","af_bella",1)]:
    a,sr=k.create(t,voice=v,speed=s,lang="en-us"); sf.write(f"kk/{n}.wav",a,sr); print(n,len(a)/sr)
