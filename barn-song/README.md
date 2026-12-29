# Who's in the Barn?

Animated nursery rhyme for under-6s. Tune: "London Bridge" (public domain). New lyrics.
All free tools: ACE-Step 1.5 (sung vocal + music, MIT), Kokoro (spoken hook, Apache 2.0), canvas + Playwright (animation), ffmpeg.

| File | Purpose |
|---|---|
| `song.py` | Lyrics, melody and timing -> `song.json`. Change words or animals here |
| `guide.py` | Guide track that steers the AI singer's tune and timing |
| `generate_song.py` | Runs ACE-Step in "cover" mode on the guide |
| `mix.py` | Adds knocks, spoken hook and animal calls |
| `scene.js`, `scene.html` | The animation; `draw(t)` paints any moment |
| `render.js` | `node render.js video out.mp4 30 4`, `stills DIR t1 t2`, `thumb out.jpg` |
