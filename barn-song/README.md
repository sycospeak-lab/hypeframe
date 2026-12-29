# Who's in the Barn?

Animated nursery rhyme for under-6s. Tune: "London Bridge" (public domain). New lyrics.
All free tools: Kokoro (voices, Apache 2.0), WORLD (retunes the voice to the melody), numpy (band), canvas + Playwright (animation), ffmpeg.

| File | Purpose |
|---|---|
| `song.py` | Lyrics, melody and timing -> `song.json`. Change words or animals here |
| `sing.py` | Sings the lyrics: `python sing.py KOKORO_DIR vocal.wav` |
| `band.py` | Ukulele, bass, drums, glockenspiel: `python band.py vocal.wav song.wav` |
| `say.py` | Speaks the hook line and animal calls |
| `mix.py` | Adds knocks, spoken hook and animal calls: `python mix.py song.wav VOICE_DIR mix.wav` |
| `scene.js`, `scene.html` | The animation; `draw(t)` paints any moment |
| `render.js` | `node render.js video out.mp4 30 4`, `stills DIR t1 t2`, `thumb out.jpg` |

The finished MP4 is not in git (100 MB+); render it again with `render.js` and add the mixed audio with ffmpeg.
