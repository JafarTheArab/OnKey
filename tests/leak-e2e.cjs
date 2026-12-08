// Headphone leak: you're on the harmony below with the melody voice on, and the iPhone mic hears the melody
// (leaking from the headphones) instead of you. The results must say so in plain words.
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const { synthSong } = await import('./song-voice.mjs');
  const { prepareSong } = await import('../js/music/song.js');
  const raw = (await import('../js/songs/amazing-grace.js')).default;
  const song = prepareSong(raw, { part: 'below', transpose: -12 });
  const melody = song.others.find((o) => o.id === 'melody');
  const spb = 60 / raw.bpm, LEAD = 1.2, L = song.lines[0];
  const notes = song.notes.slice(L.firstNote, L.lastNote + 1).map((n) => ({ start: LEAD + (5 + n.beat - L.start) * spb, dur: n.dur * spb, midi: melody.midis[n.i] }));
  fs.writeFileSync(__dirname + '/out/leak.wav', synthSong(48000, notes, { amp: 0.3, total: LEAD + 20 * spb + 3 }));
  const b = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream',
    '--use-file-for-fake-audio-capture=' + __dirname + '/out/leak.wav', '--autoplay-policy=no-user-gesture-required'] });
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, permissions: ['microphone'] });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.addInitScript(() => localStorage.setItem('onkey.v1', JSON.stringify({ range: { low: 45, high: 64 }, latency: 0.03, octaveAutoV1: true,
    settings: { part: 'below', othersOn: true, voicesOff: { above: true }, guide: false } })));
  await p.goto('http://localhost:8765/');
  await p.click('#homeSing');
  await p.click('#pOptBtn'); await p.selectOption('#oPart', '0-0');
  await p.screenshot({ path: __dirname + '/out/shot-voice-options.png' });
  await p.click('#pOptClose');
  await p.click('#pMsg .btn.primary');
  await p.waitForSelector('#pResults:not([hidden])', { timeout: 40000 });
  await p.screenshot({ path: __dirname + '/out/shot-leak-results.png' });
  const findings = await p.$$eval('#rFindings li', (l) => l.map((x) => x.textContent));
  findings.forEach((f) => console.log('  · ' + f)); console.log({ errs });
  const ok = findings.some((f) => /hearing the other voices from your headphones/.test(f)) && !errs.length;
  console.log(ok ? 'PASS  headphone leak is detected and explained' : 'FAIL  headphone leak');
  await b.close(); process.exit(ok ? 0 : 1);
})();
