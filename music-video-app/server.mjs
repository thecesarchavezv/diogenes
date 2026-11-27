// Tonada: prototype of an AI song + AI music video app (Donna-style).
// Zero dependencies. Node 18+. Run: node server.mjs  (reads .env if present)
//
// Pipeline
//   1. /api/lyrics  Claude writes title, style tags and lyrics (from a description, user lyrics, or an image)
//   2. /api/song    ElevenLabs Music renders the full song (vocals + instruments)
//   3. /api/video   fal.ai audio-driven avatar model animates the user's photo singing a chorus clip
// Any provider without an API key falls back to a local mock so the whole flow runs offline.

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

const ROOT = path.dirname(new URL(import.meta.url).pathname);
loadEnv(path.join(ROOT, '.env'));
const PORT = +process.env.PORT || 3000;
const DATA = path.join(ROOT, 'data');
for (const d of ['songs', 'videos', 'photos']) fs.mkdirSync(path.join(DATA, d), { recursive: true });

const CFG = {
  anthropicKey: process.env.ANTHROPIC_API_KEY,
  lyricsModel: process.env.LYRICS_MODEL || 'claude-sonnet-5-5',
  elevenKey: process.env.ELEVENLABS_API_KEY,
  falKey: process.env.FAL_KEY,
  videoModel: process.env.FAL_VIDEO_MODEL || 'fal-ai/bytedance/omnihuman',
};
const HAS_FFMPEG = (() => { try { execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' }); return true; } catch { return false; } })();
const jobs = new Map(); // video jobs: id -> {status, provider, requestId, songId, url, error}

function loadEnv(file) {
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}
const id = () => crypto.randomBytes(6).toString('hex');
const send = (res, code, body) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(body)); };
async function readJson(req) {
  let s = ''; for await (const c of req) { s += c; if (s.length > 25e6) throw new Error('payload too large'); }
  return s ? JSON.parse(s) : {};
}
function dataUrlToBuffer(u) {
  const m = /^data:([^;]+);base64,(.*)$/.exec(u || ''); if (!m) throw new Error('expected a base64 data URL');
  return { mime: m[1], buf: Buffer.from(m[2], 'base64') };
}

// ---------- 1. Lyrics ----------
const LYRICS_SYSTEM = `You are a hit songwriter. Return ONLY JSON: {"title": string, "style": string, "lyrics": string}.
"style" is a comma-separated music prompt (genre, tempo in BPM, instruments, vocal type, mood, production) usable by a text-to-music model.
"lyrics" uses section tags on their own line: [Verse 1], [Pre-Chorus], [Chorus], [Verse 2], [Bridge], [Outro]. Singable, rhymed, natural for the requested language. The chorus is short and catchy and repeats.`;

async function lyrics(b) {
  const brief = [
    b.mode === 'lyrics' ? `The user wrote these lyrics. Keep them; only fix structure and add section tags:\n${b.lyrics}` : '',
    b.mode !== 'lyrics' && b.description ? `Song idea: ${b.description}` : '',
    b.mode === 'image' ? 'Write a song inspired by the attached image: its people, place, mood and story.' : '',
    b.genre ? `Genre: ${b.genre}` : '', b.mood ? `Mood: ${b.mood}` : '',
    b.vocal && b.vocal !== 'auto' ? `Vocals: ${b.vocal}` : '', b.recording ? `Recording style: ${b.recording}` : '',
    `Language: ${b.language || 'Spanish'}`, `Target length: about ${b.duration || 90} seconds.`,
  ].filter(Boolean).join('\n');
  if (!CFG.anthropicKey) return mockLyrics(b);
  const content = [];
  if (b.mode === 'image' && b.image) {
    const { mime, buf } = dataUrlToBuffer(b.image);
    content.push({ type: 'image', source: { type: 'base64', media_type: mime, data: buf.toString('base64') } });
  }
  content.push({ type: 'text', text: brief });
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': CFG.anthropicKey, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({ model: CFG.lyricsModel, max_tokens: 2000, system: LYRICS_SYSTEM, messages: [{ role: 'user', content }] }),
  });
  if (!r.ok) throw new Error(`Claude ${r.status}: ${await r.text()}`);
  const j = await r.json();
  const text = j.content.map(c => c.text || '').join('');
  return JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1));
}
function mockLyrics(b) {
  const idea = (b.description || 'una noche en la ciudad').slice(0, 60);
  return {
    title: idea.split(' ').slice(0, 4).join(' ').replace(/^./, c => c.toUpperCase()),
    style: `${b.genre || 'pop'}, ${b.mood || 'upbeat'}, 110 bpm, ${b.vocal === 'female' ? 'female' : 'male'} vocals, ${b.recording === 'live' ? 'live band' : 'polished studio'} production`,
    lyrics: b.mode === 'lyrics' && b.lyrics ? b.lyrics :
      `[Verse 1]\nDesperté pensando en ${idea}\nLa radio encendida y el café sin azúcar\n\n[Chorus]\nCanta conmigo, que la noche es nuestra\nCanta conmigo, abre la ventana\n\n[Verse 2]\nLas luces del centro dibujan tu nombre\nY el ritmo me lleva sin preguntar\n\n[Chorus]\nCanta conmigo, que la noche es nuestra\nCanta conmigo, abre la ventana`,
    mock: true,
  };
}

// ---------- 2. Song ----------
async function song(b) {
  const sid = id(); const duration = Math.max(15, Math.min(180, +b.duration || 90));
  if (!CFG.elevenKey) {
    fs.writeFileSync(path.join(DATA, 'songs', sid + '.wav'), mockSong(duration));
    return { id: sid, url: `/media/songs/${sid}.wav`, duration, mock: true };
  }
  const prompt = `${b.style}\nTitle: ${b.title}\n\nLyrics:\n${b.lyrics}`.slice(0, 4000);
  const r = await fetch('https://api.elevenlabs.io/v1/music?output_format=mp3_44100_128', {
    method: 'POST',
    headers: { 'xi-api-key': CFG.elevenKey, 'content-type': 'application/json' },
    body: JSON.stringify({ prompt, music_length_ms: duration * 1000, model_id: 'music_v1' }),
  });
  if (!r.ok) throw new Error(`ElevenLabs ${r.status}: ${await r.text()}`);
  fs.writeFileSync(path.join(DATA, 'songs', sid + '.mp3'), Buffer.from(await r.arrayBuffer()));
  return { id: sid, url: `/media/songs/${sid}.mp3`, duration };
}
// Offline stand-in: a short synth melody as 16-bit mono WAV.
function mockSong(sec) {
  const sr = 22050, n = sr * sec, buf = Buffer.alloc(44 + n * 2);
  const notes = [0, 4, 7, 9, 7, 4, 2, 4, 0, 4, 7, 12, 11, 7, 4, 2];
  for (let i = 0; i < n; i++) {
    const t = i / sr, beat = Math.floor(t * 4), f = 220 * 2 ** (notes[beat % 16] / 12), env = Math.exp(-((t * 4) % 1) * 3);
    const bass = Math.sin(2 * Math.PI * 55 * 2 ** (notes[Math.floor(beat / 4) * 4 % 16] / 12) * t) * 0.25;
    buf.writeInt16LE(Math.round((Math.sin(2 * Math.PI * f * t) * 0.35 * env + bass) * 20000), 44 + i * 2);
  }
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22); buf.writeUInt32LE(sr, 24); buf.writeUInt32LE(sr * 2, 28);
  buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(n * 2, 40);
  return buf;
}

// ---------- 3. Music video ----------
function songFile(songId) {
  const f = fs.readdirSync(path.join(DATA, 'songs')).find(x => x.startsWith(songId + '.'));
  if (!f) throw new Error('song not found'); return path.join(DATA, 'songs', f);
}
function clipAudio(file, start, len) {
  if (!HAS_FFMPEG) return { buf: fs.readFileSync(file), mime: file.endsWith('.wav') ? 'audio/wav' : 'audio/mpeg' };
  const out = path.join(DATA, 'songs', `clip-${id()}.mp3`);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(start), '-t', String(len), '-i', file, '-ac', '2', '-b:a', '160k', out]);
  const buf = fs.readFileSync(out); fs.unlinkSync(out); return { buf, mime: 'audio/mpeg' };
}
async function video(b) {
  const vid = id(); const { mime, buf } = dataUrlToBuffer(b.photo);
  fs.writeFileSync(path.join(DATA, 'photos', vid + '.' + (mime.split('/')[1] || 'jpg')), buf);
  const start = Math.max(0, +b.start || 0), len = Math.max(5, Math.min(30, +b.length || 15));
  const job = { id: vid, songId: b.songId, start, len, status: 'queued' };
  jobs.set(vid, job);
  if (!CFG.falKey) { Object.assign(job, { status: 'done', mock: true, photo: `/media/photos/${path.basename(fs.readdirSync(path.join(DATA, 'photos')).find(x => x.startsWith(vid)))}` }); return job; }
  const audio = clipAudio(songFile(b.songId), start, len);
  const r = await fetch(`https://queue.fal.run/${CFG.videoModel}`, {
    method: 'POST',
    headers: { authorization: `Key ${CFG.falKey}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      image_url: `data:${mime};base64,${buf.toString('base64')}`,
      audio_url: `data:${audio.mime};base64,${audio.buf.toString('base64')}`,
      prompt: b.prompt || 'The person sings passionately into a microphone on a warm, smoky concert stage, cinematic lighting, music video',
    }),
  });
  if (!r.ok) throw new Error(`fal ${r.status}: ${await r.text()}`);
  const q = await r.json();
  Object.assign(job, { status: 'running', statusUrl: q.status_url, responseUrl: q.response_url });
  return job;
}
async function pollVideo(vid) {
  const job = jobs.get(vid); if (!job) throw new Error('unknown job');
  if (job.status !== 'running') return job;
  const h = { authorization: `Key ${CFG.falKey}` };
  const s = await (await fetch(job.statusUrl, { headers: h })).json();
  if (s.status === 'COMPLETED') {
    const out = await (await fetch(job.responseUrl, { headers: h })).json();
    const remote = out.video?.url || out.output?.video?.url;
    if (!remote) { Object.assign(job, { status: 'error', error: 'no video in response' }); return job; }
    const file = path.join(DATA, 'videos', vid + '.mp4');
    fs.writeFileSync(file, Buffer.from(await (await fetch(remote)).arrayBuffer()));
    Object.assign(job, { status: 'done', url: `/media/videos/${vid}.mp4` });
  } else if (s.status === 'FAILED' || s.error) Object.assign(job, { status: 'error', error: s.error || 'failed' });
  else job.queuePosition = s.queue_position;
  return job;
}

// ---------- HTTP ----------
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.mp4': 'video/mp4', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };
function serveFile(res, base, rel) {
  const f = path.normalize(path.join(base, rel));
  if (!f.startsWith(base) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('not found'); }
  res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
}
http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x');
  try {
    if (req.method === 'GET' && u.pathname === '/api/config')
      return send(res, 200, { lyrics: CFG.anthropicKey ? 'claude' : 'mock', song: CFG.elevenKey ? 'elevenlabs' : 'mock', video: CFG.falKey ? CFG.videoModel : 'mock', ffmpeg: HAS_FFMPEG });
    if (req.method === 'POST' && u.pathname === '/api/lyrics') return send(res, 200, await lyrics(await readJson(req)));
    if (req.method === 'POST' && u.pathname === '/api/song') return send(res, 200, await song(await readJson(req)));
    if (req.method === 'POST' && u.pathname === '/api/video') return send(res, 200, await video(await readJson(req)));
    if (req.method === 'GET' && u.pathname.startsWith('/api/video/')) return send(res, 200, await pollVideo(u.pathname.split('/').pop()));
    if (req.method === 'GET' && u.pathname.startsWith('/media/')) return serveFile(res, DATA, u.pathname.slice(7));
    if (req.method === 'GET') return serveFile(res, path.join(ROOT, 'public'), u.pathname === '/' ? 'index.html' : u.pathname);
    send(res, 404, { error: 'not found' });
  } catch (e) { console.error(e); send(res, 500, { error: e.message }); }
}).listen(PORT, () => console.log(`Tonada on http://localhost:${PORT}  (lyrics: ${CFG.anthropicKey ? 'Claude' : 'mock'}, song: ${CFG.elevenKey ? 'ElevenLabs' : 'mock'}, video: ${CFG.falKey ? CFG.videoModel : 'mock'})`));
