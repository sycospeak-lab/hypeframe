'use strict';
const $ = id => document.getElementById(id);
const canvas = $('canvas'), ctx = canvas.getContext('2d');
const TRANSITION = 0.45;

const state = { clips: [], selected: null, template: 'clean', transition: 'fade', grade: 'none', music: null };
let playing = false, busy = false, exporting = null;
let cur = 0, imageStart = 0, position = 0, run = 0, raf = 0, hasSnap = false;
const snap = document.createElement('canvas'), tiny = document.createElement('canvas');

/* ---------- Timeline ---------- */
const len = c => c.type === 'video' ? c.out - c.in : c.still;
const total = () => state.clips.reduce((s, c) => s + len(c), 0);
const startOf = i => state.clips.slice(0, i).reduce((s, c) => s + len(c), 0);
function locate(t) {
  for (let i = 0; i < state.clips.length; i++) {
    const d = len(state.clips[i]);
    if (t < d || i === state.clips.length - 1) return { i, local: Math.max(0, Math.min(t, d - 0.01)) };
    t -= d;
  }
  return null;
}
const selected = () => state.clips.find(c => c.id === state.selected);
const clock = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

let toastTimer;
function toast(message) {
  $('toast').textContent = message;
  $('toast').hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { $('toast').hidden = true; }, 5000);
}

/* ---------- Audio ---------- */
let audio, recordOut;
function connect(item, volume) {
  if (!audio) {
    audio = new (window.AudioContext || window.webkitAudioContext)();
    recordOut = audio.createMediaStreamDestination();
  }
  if (!item.gain) {
    item.gain = audio.createGain();
    item.source = audio.createMediaElementSource(item.el);
    item.source.connect(item.gain);
    item.gain.connect(audio.destination);
    item.gain.connect(recordOut);
  }
  item.gain.gain.value = volume;
}
function release(item) {
  if (item.type !== 'image') item.el.pause();
  if (item.gain) { item.source.disconnect(); item.gain.disconnect(); }
  if (item.type !== 'image') { item.el.removeAttribute('src'); item.el.load(); }
  if (![...state.clips, state.music].some(o => o && o !== item && o.url === item.url)) URL.revokeObjectURL(item.url);
}

/* ---------- Media ---------- */
const once = (el, ok) => new Promise((resolve, reject) => {
  const done = () => { el.removeEventListener('error', bad); resolve(); };
  const bad = () => { el.removeEventListener(ok, done); reject(new Error('unreadable')); };
  el.addEventListener(ok, done, { once: true });
  el.addEventListener('error', bad, { once: true });
});
async function loadVideo(url) {
  const el = document.createElement('video');
  el.playsInline = true;
  el.preload = 'auto';
  const ready = once(el, 'loadeddata');
  el.src = url;
  await ready;
  if (!el.videoWidth) throw new Error('unreadable');
  if (!Number.isFinite(el.duration)) { // Browser-recorded files only learn their length after a long seek.
    const sought = once(el, 'seeked');
    el.currentTime = 1e7;
    await sought;
    if (!Number.isFinite(el.duration)) throw new Error('unreadable');
  }
  return el;
}
async function seekTo(el, t) {
  if (!el.seeking && Math.abs(el.currentTime - t) < 0.03) return;
  const sought = once(el, 'seeked');
  el.currentTime = t;
  await sought;
}
function thumbnail(el) {
  const c = document.createElement('canvas');
  c.width = 120; c.height = 80;
  cover(c.getContext('2d'), el, 0, 0, 120, 80);
  return c.toDataURL('image/jpeg', 0.7);
}
async function makeClip(file) {
  const url = URL.createObjectURL(file);
  const base = { id: crypto.randomUUID?.() || String(Math.random()), name: file.name, url, text: '', pos: 'bottom', fit: 'cover' };
  try {
    if (file.type.startsWith('image/')) {
      const el = new Image();
      el.src = url;
      await el.decode();
      return { ...base, type: 'image', el, still: 3, thumb: thumbnail(el) };
    }
    const el = await loadVideo(url);
    await seekTo(el, 0);
    return { ...base, type: 'video', el, in: 0, out: el.duration, volume: 1, thumb: thumbnail(el) };
  } catch (e) {
    URL.revokeObjectURL(url);
    throw e;
  }
}
async function addFiles(files) {
  stop();
  const failed = [];
  for (const file of files) {
    try {
      const clip = await makeClip(file);
      state.clips.push(clip);
      state.selected ??= clip.id;
      render();
    } catch { failed.push(file.name); }
  }
  if (failed.length) toast(`This browser can't open ${failed.join(', ')}. Try an MP4 (H.264) or JPG version.`);
  await seek(position);
}

/* ---------- Drawing ---------- */
const size = el => [el.videoWidth || el.naturalWidth, el.videoHeight || el.naturalHeight];
function place(g, el, x, y, w, h, scale) {
  const [mw, mh] = size(el), dw = mw * scale, dh = mh * scale;
  g.drawImage(el, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
}
function cover(g, el, x, y, w, h, zoom = 1) {
  const [mw, mh] = size(el);
  place(g, el, x, y, w, h, Math.max(w / mw, h / mh) * zoom);
}
const templates = {
  clean: { label: 'Clean', bg: '#111', rect: (w, h) => [0, 0, w, h], font: s => `700 ${s}px system-ui, sans-serif`, color: '#fff', shadow: true },
  print: { label: 'Print', bg: '#f3eee2', rect: (w, h) => [w * .07, h * .07, w * .86, h * .7], font: s => `italic 500 ${s}px Georgia, serif`, color: '#2a2622', caption: .87 },
  bold: { label: 'Bold', bg: '#111', rect: (w, h) => [0, 0, w, h], font: s => `900 ${s * 1.25}px Impact, "Arial Black", sans-serif`, color: '#111', block: '#ffd92e', upper: true },
  film: { label: 'Film', bg: '#0c0c0c', rect: (w, h) => [w * .04, h * .13, w * .92, h * .67], font: s => `500 ${s * .8}px "Courier New", monospace`, color: '#f4e9d0', caption: .885 },
};
const grades = {
  none: [],
  warm: [['soft-light', 'rgba(255,150,50,.45)']],
  cool: [['soft-light', 'rgba(40,120,255,.45)']],
  faded: [['lighten', 'rgba(70,62,80,1)'], ['soft-light', 'rgba(230,200,170,.3)']],
  mono: [['saturation', '#808080']],
};
function drawText(clip) {
  if (!clip.text.trim()) return;
  const t = templates[state.template], W = canvas.width, H = canvas.height;
  const px = Math.min(W, H) * .068;
  ctx.save();
  ctx.font = t.font(px);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const max = W * .8, lines = [];
  for (const para of (t.upper ? clip.text.toUpperCase() : clip.text).split('\n')) {
    let line = '';
    for (let word of para.split(/\s+/)) {
      if (line && ctx.measureText(`${line} ${word}`).width > max) { lines.push(line); line = ''; }
      while (ctx.measureText(word).width > max) { // Break words that are wider than the frame.
        let n = word.length - 1;
        while (n > 1 && ctx.measureText(word.slice(0, n)).width > max) n--;
        lines.push(word.slice(0, n));
        word = word.slice(n);
      }
      line = line ? `${line} ${word}` : word;
    }
    lines.push(line);
  }
  const lh = px * (t.block ? 1.6 : 1.25), height = lines.length * lh;
  // Top and bottom stay clear of the buttons that social apps draw over the video.
  const centre = t.caption ? H * t.caption
    : clip.pos === 'top' ? H * .14 + height / 2 : clip.pos === 'middle' ? H / 2 : H * .8 - height / 2;
  if (t.caption) { // Captions have a fixed strip, so shrink long ones to fit it.
    const scale = Math.min(1, H * .15 / height);
    ctx.translate(W / 2, centre); ctx.scale(scale, scale); ctx.translate(-W / 2, -centre);
  }
  lines.forEach((line, i) => {
    const y = centre - height / 2 + lh * (i + .5);
    if (t.block && line) {
      const w = ctx.measureText(line).width + px * .7;
      ctx.fillStyle = t.block;
      ctx.fillRect((W - w) / 2, y - lh / 2, w, lh + 1);
    }
    if (t.shadow) { ctx.shadowColor = 'rgba(0,0,0,.65)'; ctx.shadowBlur = px * .35; }
    ctx.fillStyle = t.color;
    ctx.fillText(line, W / 2, y);
  });
  ctx.restore();
}
function drawClip(clip, local) {
  const t = templates[state.template], W = canvas.width, H = canvas.height;
  const [x, y, w, h] = t.rect(W, H), el = clip.el;
  ctx.fillStyle = t.bg;
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  if (clip.fit === 'contain') {
    // Scaling up a tiny copy gives a soft background without canvas filters, which Safari lacks.
    tiny.width = 24; tiny.height = Math.max(1, Math.round(24 * h / w));
    cover(tiny.getContext('2d'), el, 0, 0, tiny.width, tiny.height);
    ctx.drawImage(tiny, x, y, w, h);
    const [mw, mh] = size(el);
    place(ctx, el, x, y, w, h, Math.min(w / mw, h / mh));
  } else {
    cover(ctx, el, x, y, w, h, clip.type === 'image' ? 1 + .06 * local / len(clip) : 1);
  }
  for (const [mode, color] of grades[state.grade]) {
    ctx.globalCompositeOperation = mode;
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }
  ctx.restore();
  drawText(clip);
}
function drawTransition(local) {
  if (!hasSnap || state.transition === 'cut' || local >= TRANSITION) return;
  const p = local / TRANSITION, e = 1 - (1 - p) ** 3, W = canvas.width, H = canvas.height;
  ctx.save();
  if (state.transition === 'slide') {
    ctx.drawImage(snap, -W * e, 0);
  } else if (state.transition === 'flash') {
    ctx.globalAlpha = 1 - p; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
  } else {
    const z = state.transition === 'zoom' ? 1 + e * .5 : 1;
    ctx.globalAlpha = 1 - e;
    ctx.drawImage(snap, W * (1 - z) / 2, H * (1 - z) / 2, W * z, H * z);
  }
  ctx.restore();
}
function redraw() {
  if (playing) return;
  const at = locate(position);
  if (at) drawClip(state.clips[at.i], at.local);
  else ctx.clearRect(0, 0, canvas.width, canvas.height);
}

/* ---------- Playback ---------- */
function showTime() {
  $('seek').value = position;
  $('time').textContent = `${clock(position)} / ${clock(total())}`;
}
async function seek(t) {
  stop();
  const mine = ++run;
  position = Math.max(0, Math.min(t, total()));
  showTime();
  const at = locate(position);
  if (at) {
    const c = state.clips[at.i];
    if (c.type === 'video') await seekTo(c.el, c.in + at.local).catch(() => {});
  }
  if (mine === run) redraw();
}
async function startClip(i, local, mine) {
  busy = true;
  cur = i;
  const c = state.clips[i], next = state.clips[i + 1];
  if (c.type === 'video') {
    connect(c, c.volume);
    await seekTo(c.el, c.in + local);
    if (mine !== run) return;
    await c.el.play();
    if (mine !== run) return void c.el.pause();
  } else {
    imageStart = performance.now() - local * 1000;
  }
  if (next?.type === 'video') seekTo(next.el, next.in).catch(() => {});
  busy = false;
}
async function play() {
  if (!state.clips.length || playing) return;
  if (position >= total() - .05) position = 0;
  const mine = ++run, at = locate(position);
  playing = true;
  hasSnap = false;
  $('play').textContent = 'Pause';
  try {
    if (state.music) {
      const m = state.music;
      connect(m, +$('musicVolume').value);
      m.el.currentTime = position % m.el.duration;
    }
    if (audio) await audio.resume();
    await startClip(at.i, at.local, mine);
    if (mine !== run) return;
    if (state.music) await state.music.el.play();
    if (mine !== run) return void state.music?.el.pause();
    raf = requestAnimationFrame(() => tick(mine));
  } catch { if (mine === run) fail(); }
}
function fail() {
  if (exporting) finishExport(true);
  stop();
  toast('Playback stopped because a clip could not be played.');
}
function stop() {
  if (!playing) return;
  playing = false;
  busy = false;
  run++;
  cancelAnimationFrame(raf);
  state.clips.forEach(c => c.type === 'video' && c.el.pause());
  state.music?.el.pause();
  $('play').textContent = 'Play';
}
function tick(mine) {
  if (mine !== run) return;
  if (!busy) {
    const c = state.clips[cur], d = len(c);
    const local = c.type === 'video' ? c.el.currentTime - c.in : (performance.now() - imageStart) / 1000;
    if (local >= d || (c.type === 'video' && c.el.ended)) {
      if (c.type === 'video') c.el.pause();
      if (cur === state.clips.length - 1) {
        position = total();
        showTime();
        stop();
        if (exporting) finishExport(false);
        return;
      }
      snap.width = canvas.width; snap.height = canvas.height;
      snap.getContext('2d').drawImage(canvas, 0, 0);
      hasSnap = true;
      startClip(cur + 1, 0, mine).catch(() => { if (mine === run) fail(); });
    } else {
      position = startOf(cur) + Math.max(0, local);
      drawClip(c, Math.max(0, local));
      drawTransition(Math.max(0, local));
      if (state.music) state.music.gain.gain.value = +$('musicVolume').value * Math.min(1, total() - position);
      showTime();
      if (exporting) $('progress').value = position / total();
    }
  }
  raf = requestAnimationFrame(() => tick(mine));
}

/* ---------- Export ---------- */
function recordingType() {
  return ['video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4;codecs=avc1.42E028,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm']
    .find(t => MediaRecorder.isTypeSupported(t));
}
async function startExport() {
  const mimeType = window.MediaRecorder && canvas.captureStream && recordingType();
  if (!mimeType) return toast("This browser can't export video. Try a current version of Chrome, Edge or Safari.");
  $('working').hidden = false;
  $('done').hidden = true;
  $('progress').value = 0;
  $('dialog').showModal();
  await seek(0);
  if (!$('dialog').open) return;
  state.clips.filter(c => c.type === 'video').forEach(c => connect(c, c.volume));
  if (state.music) connect(state.music, +$('musicVolume').value);
  const stream = canvas.captureStream(30);
  if (recordOut) stream.addTrack(recordOut.stream.getAudioTracks()[0]);
  const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 10e6, audioBitsPerSecond: 192e3 });
  const chunks = [], job = { recorder, cancelled: false };
  recorder.ondataavailable = e => e.data.size && chunks.push(e.data);
  recorder.onstop = () => {
    stream.getVideoTracks().forEach(t => t.stop());
    if (!job.cancelled) showResult(new Blob(chunks, { type: recorder.mimeType.split(';')[0] }), recorder.mimeType);
  };
  exporting = job;
  recorder.start(1000);
  play();
}
function finishExport(cancelled) {
  const job = exporting;
  exporting = null;
  if (!job) return;
  job.cancelled = cancelled;
  if (job.recorder.state !== 'inactive') job.recorder.stop();
  if (cancelled) $('dialog').close();
}
let resultUrl;
function showResult(blob, mime) {
  const mp4 = blob.type === 'video/mp4', file = new File([blob], `hypeframe.${mp4 ? 'mp4' : 'webm'}`, { type: blob.type });
  if (resultUrl) URL.revokeObjectURL(resultUrl);
  resultUrl = URL.createObjectURL(blob);
  $('result').src = resultUrl;
  $('download').href = resultUrl;
  $('download').download = file.name;
  $('resultInfo').textContent = `${(blob.size / 1e6).toFixed(1)} MB, ${mp4 ? 'MP4' : 'WebM'}.` +
    (mp4 && /avc1/.test(mime) ? '' : " This browser can't record H.264 video, which some social apps require. Export from Chrome, Edge or Safari if your upload is rejected.");
  $('share').hidden = !navigator.canShare?.({ files: [file] });
  $('share').onclick = () => navigator.share({ files: [file] }).catch(e => { if (e.name !== 'AbortError') $('resultInfo').textContent = 'Sharing failed. Download the video instead.'; });
  $('working').hidden = true;
  $('done').hidden = false;
}
function closeDialog() {
  if (exporting) { stop(); finishExport(true); toast('Export cancelled.'); }
  $('result').pause();
  $('dialog').close();
}

/* ---------- Interface ---------- */
function render() {
  const any = state.clips.length > 0, c = selected();
  $('empty').hidden = any;
  for (const id of ['play', 'seek', 'export']) $(id).disabled = !any;
  $('seek').max = total();
  position = Math.min(position, total());
  showTime();
  $('strip').replaceChildren(...state.clips.map((clip, i) => {
    const b = document.createElement('button'), s = document.createElement('span');
    b.style.width = `${Math.min(240, Math.max(68, len(clip) * 18))}px`;
    b.style.backgroundImage = `url(${clip.thumb})`;
    b.setAttribute('aria-pressed', clip === c);
    b.setAttribute('aria-label', `Clip ${i + 1}, ${clip.name}`);
    s.textContent = `${len(clip).toFixed(1)}s`;
    b.append(s);
    b.onclick = () => { state.selected = clip.id; render(); seek(startOf(i)); };
    return b;
  }));
  $('clipPanel').hidden = !c;
  if (!c) return;
  const video = c.type === 'video', i = state.clips.indexOf(c);
  $('clipName').textContent = c.name;
  $('trim').hidden = $('split').hidden = !video;
  $('stillField').hidden = video;
  if (video) {
    $('in').max = $('out').max = c.el.duration;
    $('in').value = c.in; $('out').value = c.out; $('volume').value = c.volume;
    $('inOut').textContent = `${c.in.toFixed(1)}s`; $('outOut').textContent = `${c.out.toFixed(1)}s`;
  } else if (document.activeElement !== $('still')) $('still').value = c.still;
  if (document.activeElement !== $('text')) $('text').value = c.text;
  $('pos').value = c.pos; $('fit').value = c.fit;
  $('pos').disabled = !!templates[state.template].caption;
  $('left').disabled = i === 0;
  $('right').disabled = i === state.clips.length - 1;
}
function edit(change, at) { // Apply a change to the selected clip and show the frame it affects.
  const c = selected();
  if (!c) return;
  stop();
  change(c);
  render();
  const start = startOf(state.clips.indexOf(c));
  const inside = position >= start && position < start + len(c);
  seek(at ? start + at(c) : inside ? position : start);
}
const MIN = 0.3;
$('in').oninput = e => edit(c => { c.in = Math.max(0, Math.min(+e.target.value, c.out - MIN)); }, () => 0);
$('out').oninput = e => edit(c => { c.out = Math.min(c.el.duration, Math.max(+e.target.value, c.in + MIN)); }, c => len(c) - .05);
$('still').oninput = e => { const v = +e.target.value; if (v >= .5 && v <= 30) edit(c => { c.still = v; }); };
$('still').onblur = () => render();
$('volume').oninput = e => { const c = selected(); c.volume = +e.target.value; if (c.gain) c.gain.gain.value = c.volume; };
$('text').oninput = e => edit(c => { c.text = e.target.value; });
$('pos').onchange = e => edit(c => { c.pos = e.target.value; });
$('fit').onchange = e => edit(c => { c.fit = e.target.value; });
function move(step) {
  edit(c => {
    const i = state.clips.indexOf(c);
    state.clips.splice(i, 1);
    state.clips.splice(i + step, 0, c);
  }, () => 0);
}
$('left').onclick = () => move(-1);
$('right').onclick = () => move(1);
$('remove').onclick = () => {
  stop();
  const c = selected(), i = state.clips.indexOf(c);
  state.clips.splice(i, 1);
  release(c);
  state.selected = (state.clips[i] || state.clips[i - 1])?.id ?? null;
  render();
  seek(position);
};
$('split').onclick = async () => {
  stop();
  const c = selected(), cut = c.in + position - startOf(state.clips.indexOf(c));
  if (cut < c.in + MIN || cut > c.out - MIN) return toast('Move the playhead to the middle of this clip, then split.');
  $('split').disabled = true;
  try {
    const el = await loadVideo(c.url);
    await seekTo(el, cut);
    const i = state.clips.indexOf(c);
    if (i < 0) return;
    const part = { ...c, id: c.id + cut, el, in: cut, gain: null, source: null, text: '', thumb: thumbnail(el) };
    c.out = cut;
    state.clips.splice(i + 1, 0, part);
    state.selected = part.id;
    render();
    seek(startOf(i + 1));
  } catch { toast('This clip could not be split.'); } finally { $('split').disabled = false; }
};

for (const [key, t] of Object.entries(templates)) {
  const b = document.createElement('button');
  b.textContent = t.label;
  b.setAttribute('aria-pressed', key === state.template);
  b.onclick = () => {
    state.template = key;
    [...$('templates').children].forEach(o => o.setAttribute('aria-pressed', o === b));
    render();
    redraw();
  };
  $('templates').append(b);
}
$('transition').onchange = e => { state.transition = e.target.value; };
$('grade').onchange = e => { state.grade = e.target.value; redraw(); };
$('format').onchange = e => { stop(); [canvas.width, canvas.height] = e.target.value.split('x').map(Number); seek(position); };
$('play').onclick = () => playing ? stop() : play();
$('seek').oninput = e => seek(+e.target.value);
$('files').onchange = async e => { const files = [...e.target.files]; e.target.value = ''; await addFiles(files); };
$('musicFile').onchange = async e => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  stop();
  const url = URL.createObjectURL(file), el = new Audio();
  try {
    const ready = once(el, 'loadedmetadata');
    el.src = url;
    await ready;
    if (!Number.isFinite(el.duration)) throw new Error('unreadable');
  } catch { URL.revokeObjectURL(url); return toast(`This browser can't open ${file.name}. Try an MP3 or M4A.`); }
  el.loop = true;
  const old = state.music;
  state.music = { el, url, type: 'audio' };
  if (old) release(old);
  $('musicName').textContent = file.name;
  $('musicClear').hidden = false;
};
$('musicClear').onclick = () => {
  stop();
  const old = state.music;
  state.music = null;
  release(old);
  $('musicName').textContent = 'No track added';
  $('musicClear').hidden = true;
};
$('musicVolume').oninput = e => { if (state.music?.gain) state.music.gain.gain.value = +e.target.value; };
$('export').onclick = startExport;
$('cancel').onclick = $('close').onclick = closeDialog;
$('dialog').oncancel = e => { e.preventDefault(); closeDialog(); };
document.addEventListener('dragover', e => e.preventDefault());
document.addEventListener('drop', e => { e.preventDefault(); if (!$('dialog').open) addFiles([...e.dataTransfer.files]); });
document.addEventListener('visibilitychange', () => { // Hidden tabs stop drawing, which would freeze the picture.
  if (!document.hidden || !playing) return;
  if (exporting) { stop(); finishExport(true); toast('Export stopped because this tab went into the background. Start it again and keep the tab in front.'); }
  else stop();
});
window.addEventListener('beforeunload', e => { if (state.clips.length) e.preventDefault(); });
render();
