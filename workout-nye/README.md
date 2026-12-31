# Workout reel: started 2026, finished 2027

36 s vertical reel (1080x1920, 30 fps), in Malay and English, cut from 7 iPhone clips.

    python3 build.py RAW_DIR WORK_DIR

`RAW_DIR` needs `8320.mov` to `8326.mov`. Footage and rendered videos are not committed.
Needs ffmpeg (with zscale), numpy and Playwright.

- `build.py`: shot list (`CUT`), HDR to SDR, grade, text, mix. Unchanged shots are cached.
- `text.json`: all on-screen text and timings
- `music.py`: original 120 BPM track, drop at 12 s
- Fireworks audio is from clip 8321, moved to sit under the midnight drop

## 3-minute cut

    python3 reel3.py RAW_DIR WORK_DIR

Uses `text3.json` and `music3.py` (drop at 56 s). The on-screen clock is real, from each clip's recording time.
Shots and 30 s chunks are cached, so a text change only re-renders the part it touches.
