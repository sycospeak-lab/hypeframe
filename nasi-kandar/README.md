# Video: Asal Usul Nasi Kandar (1080x1920, 30fps)

`SKRIP_VO.md` skrip rakaman. `out/nasi-kandar-draf.mp4` draf dengan suara panduan (MMS-TTS, CC-BY-NC: jangan terbitkan).

Masukkan suara sendiri: `python pakai_suara.py FOLDER KERJA && ./build.sh KERJA out/nasi-kandar.mp4`

Perlu: ffmpeg, node + playwright, python + numpy. Jana semula suara panduan: `python tts_mms.py KERJA` (torch, transformers, soundfile).
Ubah ayat: `script.json`. Visual: `scene.js`. Muzik (disintesis sendiri): `music.py`. Fon: Bowlby One, Outfit (SIL OFL).
