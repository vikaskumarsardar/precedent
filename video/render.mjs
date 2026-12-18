// Render an HTML scene to a frame sequence, deterministically.
//
// The naive way to film an HTML animation is to play it and grab the screen,
// which couples the output to how fast this machine happens to be. Instead we
// pause every animation and set its currentTime by hand, one frame at a time.
// The result is identical on any machine and never drops a frame.
//
// No npm dependencies: node 24 ships a global WebSocket, so a CDP client is
// about thirty lines.
import { spawn } from 'node:child_process';
import { mkdir, writeFile, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

const [, , sceneArg, secondsArg] = process.argv;
if (!sceneArg || !secondsArg) {
  console.error('usage: node render.mjs <scene-name> <seconds>');
  process.exit(1);
}
const HERE = path.dirname(new URL(import.meta.url).pathname);
const FPS = 30;
const W = 1920;
const H = 1080;
const total = Math.round(parseFloat(secondsArg) * FPS);
const scene = path.join(HERE, 'scenes', `${sceneArg}.html`);
if (!existsSync(scene)) {
  console.error(`no such scene: ${scene}`);
  process.exit(1);
}
const frameDir = path.join(HERE, 'frames', sceneArg);
await rm(frameDir, { recursive: true, force: true });
await mkdir(frameDir, { recursive: true });

const PORT = 9222 + (process.pid % 500);
const chrome = spawn('google-chrome', [
  '--headless=new',
  `--remote-debugging-port=${PORT}`,
  `--window-size=${W},${H}`,
  '--hide-scrollbars',
  '--force-device-scale-factor=1',
  '--no-first-run',
  '--no-default-browser-check',
  '--disable-gpu',
  // A fresh profile each run, so nothing from a previous render leaks in.
  `--user-data-dir=/tmp/precedent-render-${process.pid}`,
  'about:blank',
], { stdio: 'ignore' });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Chrome needs a moment before its debugging port answers.
let targets = null;
for (let i = 0; i < 100; i++) {
  try {
    const res = await fetch(`http://127.0.0.1:${PORT}/json/list`);
    targets = await res.json();
    if (targets.length) break;
  } catch { /* not up yet */ }
  await sleep(100);
}
if (!targets || !targets.length) {
  chrome.kill();
  throw new Error('chrome debugging port never came up');
}

const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r, { once: true }));

let nextId = 1;
const pending = new Map();
const events = new Map();
ws.addEventListener('message', (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject } = pending.get(msg.id);
    pending.delete(msg.id);
    if (msg.error) reject(new Error(msg.error.message));
    else resolve(msg.result);
  } else if (msg.method && events.has(msg.method)) {
    events.get(msg.method)();
    events.delete(msg.method);
  }
});
const send = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const id = nextId++;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
const once = (method) => new Promise((r) => events.set(method, r));

await send('Page.enable');
// --window-size leaves room for browser chrome even headless, which gave a
// 1920x993 viewport and an odd height that libx264 refuses. Pin the metrics
// so the capture is exactly the frame size we are cutting at.
await send('Emulation.setDeviceMetricsOverride', {
  width: W, height: H, deviceScaleFactor: 1, mobile: false,
});
const loaded = once('Page.loadEventFired');
await send('Page.navigate', { url: `file://${scene}` });
await loaded;
// Web fonts and layout settle; this is the only wall-clock wait in the render.
await sleep(400);

process.stdout.write(`${sceneArg}: ${total} frames `);
for (let f = 0; f < total; f++) {
  const t = f / FPS;
  await send('Runtime.evaluate', {
    expression: `window.setFrame(${t})`,
    awaitPromise: true,
  });
  const { data } = await send('Page.captureScreenshot', {
    format: 'png',
    captureBeyondViewport: false,
  });
  await writeFile(
    path.join(frameDir, `${String(f).padStart(5, '0')}.png`),
    Buffer.from(data, 'base64'),
  );
  if (f % 30 === 0) process.stdout.write('.');
}
process.stdout.write(' done\n');

ws.close();
chrome.kill();
// Chrome is still flushing its profile when kill() returns, so a delete
// straight away loses a race with it. Wait for the process, then clean up -
// and do not let a leftover temp directory fail a render that succeeded.
await new Promise((r) => chrome.on('exit', r));
try {
  await rm(`/tmp/precedent-render-${process.pid}`, { recursive: true, force: true });
} catch { /* a temp profile left behind is not worth failing over */ }

// Frames to a clip. yuv420p and an even size, or half the players in the world
// refuse it.
const out = path.join(HERE, 'out', `${sceneArg}.mp4`);
await new Promise((resolve, reject) => {
  const ff = spawn('ffmpeg', [
    '-y', '-framerate', String(FPS),
    '-i', path.join(frameDir, '%05d.png'),
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '17',
    '-pix_fmt', 'yuv420p', out,
  ], { stdio: 'ignore' });
  ff.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg ${code}`))));
});
console.log(`  wrote ${out}`);
