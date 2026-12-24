#!/bin/bash
# ./build.sh KERJA OUTPUT.mp4   (KERJA/vo.wav mesti wujud)
set -e; cd "$(dirname "$0")"; K=$1; rm -rf "$K/frames"
node render.js "$K/frames" & R=$!; trap "kill $R 2>/dev/null || true" EXIT
python3 music.py "$K/music.wav"
ffmpeg -v error -y -i "$K/vo.wav" -i "$K/music.wav" -filter_complex "[0]aresample=48000,loudnorm=I=-16:TP=-2,aresample=48000,asplit[v][k];[1]aresample=48000,volume=.34[m];[m][k]sidechaincompress=threshold=.03:ratio=5:attack=20:release=400[d];[v][d]amix=2:duration=longest:normalize=0,loudnorm=I=-14:TP=-1.5,aresample=48000" -ac 2 "$K/mix.wav"
wait $R
ffmpeg -v error -y -framerate 30 -i "$K/frames/%05d.jpg" -i "$K/mix.wav" -c:v libx264 -preset veryfast -crf 19 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart "$2"
