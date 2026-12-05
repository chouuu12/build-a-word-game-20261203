// Word Ascent — end-to-end check in headless Chrome via CDP (Node stdlib only).
// Plays a full climb with real keyboard events, checks feedback/score/summit,
// then takes the three staged screenshots at 1280x800.
//
// Usage: node e2e.mjs [shots|play]   (default: both)
// Requires: the game served on http://localhost:8080 (node serve.ts 8080)
// Writes: screenshots/1-start.jpg, 2-play.jpg, 3-end.jpg

import { writeFileSync, mkdirSync } from 'node:fs';
import { spawn } from 'node:child_process';

const CHROME = `${process.env.HOME}/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome`;
const BASE = 'http://localhost:8080';
const MODE = process.argv[2] ?? 'both';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let failures = 0;
function check(name, ok, detail = '') {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failures++;
}

async function launchChrome() {
  const proc = spawn(CHROME, [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--window-size=1280,800',
    '--remote-debugging-port=9223',
    '--user-data-dir=/tmp/word-ascent-e2e-profile',
    'about:blank',
  ], { stdio: 'ignore' });
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch('http://localhost:9223/json/version');
      if (res.ok) return proc;
    } catch { /* not up yet */ }
    await sleep(250);
  }
  throw new Error('chrome did not start');
}

async function connectTarget() {
  const targets = await (await fetch('http://localhost:9223/json')).json();
  const page = targets.find((t) => t.type === 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r));
  let id = 0;
  const pending = new Map();
  const events = [];
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      pending.get(msg.id)(msg);
      pending.delete(msg.id);
    } else if (msg.method) {
      events.push(msg);
    }
  });
  const send = (method, params = {}) => new Promise((resolve) => {
    const mid = ++id;
    pending.set(mid, resolve);
    ws.send(JSON.stringify({ id: mid, method, params }));
  });
  return { ws, send, events };
}

async function evalJs(send, expr) {
  const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
  if (r.result?.exceptionDetails) throw new Error(`page JS threw: ${JSON.stringify(r.result.exceptionDetails.exception?.description ?? r.result.exceptionDetails.text)}`);
  return r.result?.result?.value;
}

async function key(send, type, keyName, code, keyCode) {
  await send('Input.dispatchKeyEvent', { type, key: keyName, code, windowsVirtualKeyCode: keyCode, nativeVirtualKeyCode: keyCode });
}

async function typeText(send, text) {
  await send('Input.insertText', { text });
}

async function pressEnter(send) {
  await key(send, 'keyDown', 'Enter', 'Enter', 13);
  await key(send, 'keyUp', 'Enter', 'Enter', 13);
}

async function click(send, selector) {
  await evalJs(send, `document.querySelector(${JSON.stringify(selector)}).click()`);
}

async function shot(send, name, quality = 80) {
  const r = await send('Page.captureScreenshot', { format: 'jpeg', quality });
  const buf = Buffer.from(r.result.data, 'base64');
  writeFileSync(`screenshots/${name}`, buf);
  return buf.length;
}

async function main() {
  const chrome = await launchChrome();
  const { ws, send, events } = await connectTarget();
  await send('Runtime.enable');
  await send('Page.enable');
  await send('Network.enable');
  await send('Log.enable');
  // A true 1280x800 viewport: --window-size alone leaves a 600px viewport
  // in headless Chrome, which would crop the play screen.
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });

  // ---------- screenshots ----------
  if (MODE === 'both' || MODE === 'shots') {
    mkdirSync('screenshots', { recursive: true });
    for (const [name, query] of [['1-start.jpg', '?shot=start'], ['2-play.jpg', '?shot=play'], ['3-end.jpg', '?shot=end']]) {
      await send('Page.navigate', { url: `${BASE}/${query}` });
      await sleep(900);
      const bytes = await shot(send, name);
      check(`screenshot ${name} <= 256 KiB`, bytes <= 262144, `${bytes} bytes`);
      console.log(`      ${name}: ${bytes} bytes`);
    }
  }

  // ---------- full playthrough ----------
  if (MODE === 'both' || MODE === 'play') {
    await send('Page.navigate', { url: `${BASE}/` });
    await sleep(800);

    check('title screen visible', await evalJs(send, `!document.getElementById('screen-title').classList.contains('hidden')`));
    check('how-to-play lists the SUN rule', await evalJs(send, `document.querySelector('.rules').textContent.includes('SUN')`));

    await click(send, '#btn-start');
    await sleep(400);
    check('play screen visible after Start', await evalJs(send, `!document.getElementById('screen-play').classList.contains('hidden')`));
    check('trail starts with SUN', await evalJs(send, `document.querySelectorAll('#trail li').length === 8 && document.querySelector('#trail li').textContent.includes('SUN')`));
    check('target asks for a 4-letter N word', await evalJs(send, `document.getElementById('target-info').textContent.includes('4-letter') && document.getElementById('target-info').textContent.includes('“N”')`));

    // Invalid word first: wrong length + wrong letter.
    await click(send, '#word-input');
    await typeText(send, 'CAT');
    await pressEnter(send);
    await sleep(300);
    check('rejects CAT (wrong length/letter)', await evalJs(send, `document.getElementById('feedback').className.includes('bad')`));
    check('score still 0 after rejection', await evalJs(send, `document.getElementById('hud-score').textContent === '0'`));

    // The full climb: SUN -> NEST -> TIGER -> ROCKET -> TORNADO -> OVERCOAT -> TELESCOPE -> EVERYTHING
    const chain = ['NEST', 'TIGER', 'ROCKET', 'TORNADO', 'OVERCOAT', 'TELESCOPE', 'EVERYTHING'];
    for (const word of chain) {
      await click(send, '#word-input');
      await typeText(send, word);
      await pressEnter(send);
      await sleep(350);
      const onTrail = await evalJs(send, `[...document.querySelectorAll('#trail li')].some(li => li.textContent.includes(${JSON.stringify(word)}))`);
      check(`"${word}" lands on the trail`, onTrail);
    }
    await sleep(1200);
    check('summit screen visible', await evalJs(send, `!document.getElementById('screen-end').classList.contains('hidden')`));
    check('end title says SUMMIT', await evalJs(send, `document.getElementById('end-title').textContent.includes('SUMMIT')`));
    const score = await evalJs(send, `Number(document.getElementById('end-score').textContent)`);
    check('final score > 4000 (grade S band)', score > 4000, `score=${score}`);
    check('grade is S', await evalJs(send, `document.getElementById('end-grade').textContent === 'S'`));
    check('end trail lists 8 words', await evalJs(send, `document.querySelectorAll('#end-trail li').length === 8`));

    // Restart works.
    await click(send, '#btn-again');
    await sleep(400);
    check('Climb again restarts at SUN', await evalJs(send, `!document.getElementById('screen-play').classList.contains('hidden') && document.querySelector('#trail li').textContent.includes('SUN') && document.getElementById('hud-score').textContent === '0'`));

    // Hint: fills a fitting word and costs points.
    await click(send, '#btn-hint');
    await sleep(300);
    const hintVal = await evalJs(send, `document.getElementById('word-input').value`);
    check('hint fills a 4-letter N word', hintVal.length === 4 && hintVal.startsWith('N'), `hint=${hintVal}`);
    check('hint feedback shown', await evalJs(send, `document.getElementById('feedback').className.includes('hint')`));
  }

  // ---------- console / network audit ----------
  const jsErrors = events.filter((e) =>
    (e.method === 'Runtime.exceptionThrown') ||
    (e.method === 'Runtime.consoleAPICalled' && e.params.type === 'error') ||
    (e.method === 'Log.entryAdded' && e.params.entry.level === 'error'));
  check('0 JS errors / console errors', jsErrors.length === 0, jsErrors.length ? JSON.stringify(jsErrors.slice(0, 2)) : '');
  const requests = events.filter((e) => e.method === 'Network.requestWillBeSent').map((e) => e.params.request.url);
  const offSite = requests.filter((u) => !u.startsWith(BASE) && !u.startsWith('data:') && !u.startsWith('about:'));
  const uniqueReqs = [...new Set(requests)];
  check('0 off-site requests', offSite.length === 0, offSite.length ? offSite.join(', ') : `${uniqueReqs.length} local requests`);
  check('only local files loaded', uniqueReqs.every((u) => u.startsWith(BASE)), uniqueReqs.join(', '));

  ws.close();
  chrome.kill();
  console.log(failures === 0 ? '\nE2E: ALL CHECKS PASSED' : `\nE2E: ${failures} CHECK(S) FAILED`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((err) => {
  console.error('E2E crashed:', err);
  process.exit(2);
});
