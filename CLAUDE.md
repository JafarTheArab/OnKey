# OnKey: notes for Claude

Singing practice web app for one user's iPhone (landscape, Home Screen app). Static site, no build step,
no server, no dependencies yet. Hosted on GitHub Pages from `main`: https://jafarthearab.github.io/OnKey/
(pushing to `main` publishes in ~1 minute; the phone may cache for up to ~10 minutes).

The full product spec is the user's "OnKey build instructions" document. Ask the user to attach it at the
start of a session if it isn't in the conversation. Follow its hard rules (mic privacy, public-domain songs
only, no scraping, static app, stages with check-ins, ask before choosing libraries).
The user is not a developer: plain language, exact taps, no jargon.

## Status
- **Step 0: done and confirmed on the user's iPhone** (2026-11-08). Pitch check screen works with and without
  Bluetooth headphones. User approved building from scratch (AllKaraoke has no license; others too small).
- **Stage 1a: done and confirmed on the user's iPhone** (2026-11-22, after mic/range/octave fixes).
  Home screen, range test (auto-opens on first visit), timing check ("ta" on clicks -> delay), practice screen
  (bars, voice line, lyrics, names toggle, count-in + starting note, metronome, speed +/- and auto speed,
  part = whole/verse/line + repeat, trouble spots), forgiving score with Gentle/Normal/Strict that tightens
  as you improve, exact breakdown (overall lean, long-note drift, after jumps, high/low notes, scoops, misses,
  hardest/strongest line, note-by-note cents). Song: Amazing Grace, 3 verses. Octave down/as written/up is
  already in Options (default picked from the range). Guide melody is a simple built-in synth (no library).
- **Stage 1b: built 2026-11-22, waiting for the user to try it on the iPhone** (don't start Stage 2 until confirmed).
  Sounds: Fluid R3 piano / Voice Oohs (your guide) / Choir Aahs (other voices), every 3rd note, in `sounds/`
  (CC BY 3.0, credit in sounds/CREDITS.md and on the home screen); own player `js/audio/sampler.js`
  (crossfades long voice notes). User approved option A (Fluid + own player) 2026-11-22.
  Your part: Melody / Harmony above / Harmony below (diatonic 3rds in key, `js/music/harmony.js`);
  other voices = the other parts at the written octave, plus "melody as written (like the leader)" when you
  sing the melody in another octave. Piano accompaniment from chord symbols (`js/music/accomp.js`; song
  files have `chords`). Fit my voice = whole song moves key (bestShift over ±12). Octave Auto/Down/Written/Up
  moves only your part. Options: your part sung for you / other voices / piano toggles. "Hear my part": one
  pass per step (sung for you -> on your own -> + one voice -> + all voices), moves on at >= 60 or after 2 tries.
  History is kept per part (store.song('amazing-grace:below')).
  2026-12-08 feedback: piano/oohs/harmony-below/Fit my voice all worked and sounded OK. With Other voices on,
  OnKey barely heard him (screenshot: only a dot, no line, score 1, "Sharp"). Likely the iPhone mic hearing
  the voices leak from his Sony headphones (his voice is quiet at the mic). Added: hearingReport() in
  practice.js (heard-clearly %, quiet vs unclear, and LEAK = his frames matching another voice's note, not
  his) shown at the top of results; a leaking run isn't saved. Other voices: per-voice switches
  (settings.voicesOff) and volume Soft/Medium/Full (default Soft). Hear my part lists its steps up front.
  He wants full-band sound (guitar, bass, drums) for imported modern songs: Stage 2, check free drum sounds.
- **His song list (2026-12-09)**, to bring in through Stage 2 import (copyrighted: never built in, never scraped):
  Teddy Swims: Mr. Know-It-All, Gone Gone Gone, All That Really Matters, Hammer to the Heart, The Door, Funeral,
  You've Got Another Thing Coming, Goodbye's Been Good to You, Bad Dreams, What More Can I Say, Lose Control,
  If You Ever Change Your Mind, Break Up in Reverse, Some Things I'll Never Know. Also: Elements (John Michael
  Howell), Unethical (Faouzia), Love Psychosis (Jutes), Senses (Mico?), Fur Elise (Faouzia), Risk It All (Bruno
  Mars), Her (JVKE), Voilà (Barbara Pravi), Tout c'est mon (Faouzia, title as he gave it), Let the World Burn (Chris
  Grey), My Mind (Yebba), Wildflower (Billie Eilish), Die With a Smile (Lady Gaga & Bruno Mars), I Lost a Friend
  (FINNEAS), Alchemy (Johnnyswim), Engravings (Ethan Bortnick), Dear Growing Up (John Michael Howell), Body
  (Rosenfeld), All of Human Knowledge Made Us Dumb (Sophia Isella), Bleed (Connor Kauffman), Love Is Banned
  (Gemini, as given), Golden Hour (JVKE). Plan offered: a "My songs to find" list in the app with a Find button
  per song (opens a normal Safari search for a MIDI file), MIDI import first in Stage 2.
- Stage 2 next after 1b is confirmed (songs, MIDI import, lessons, tools). Imported MIDI harmony parts plug into
  `others`/part choice.
- Stage 1 was estimated at 2-3 sessions; check in after 1a.
- **User's wish list for later (2026-11-21), agreed, not scheduled yet:** (1) "Voice qualities": on-device
  description of his tone: breathiness (harmonics vs noise), brightness/"brass"/shrillness (energy around
  2-4 kHz), depth (strength of low harmonics), steadiness and vibrato. Be honest: the iPhone mic, distance
  and room colour these; strain can't be detected, only signs. Proposed as its own stage after Stage 3,
  with steadiness/breathiness pieces folded into the Stage 2 breath lessons. (2) "Does this song fit my
  voice": compare an imported song's melody range to his comfortable range (Stage 2 import). Artist
  look-alike suggestions are NOT feasible honestly (no reference voices; no scraping) - explained to him.
  His priority order is unchanged: holding his part among other voices first (Stage 1b).

## Code map
- `js/audio/pitch.js`: YIN + `PitchTracker` (adaptive noise gate, hysteresis while holding a note,
  octave-jump guard, median + light smoothing). No DOM, reusable by Keyfall. Its smoothing delays the
  pitch by ~0.12 s (`PITCH_LAG` in practice.js compensates).
- `js/audio/engine.js`: shared AudioContext and iOS workarounds; all app sound must go through `output()`.
- `js/audio/mic.js`: mic lifecycle and privacy; prefers the iPhone mic; frames carry `t` (performance.now)
  and `ct` (engine clock); `mic.ctx` is the fresh AudioContext of the current mic session.
- `js/main.js`: screens/navigation (home is in here). `#check`, `#range`, `#timing` in the URL open those screens.
- `js/screens/practice.js`: practice screen. Timing = list of anchors mapping engine time -> song beats
  (new anchor on speed change or repeat). Display/scoring use engine time minus the measured delay.
- `js/screens/range.js`, `timing.js`, `check.js` (the Step 0 mic check).
- `js/audio/sampler.js` (recorded sounds), `js/music/harmony.js` (3rds in key, keys, bestShift), `js/music/accomp.js` (piano).
- `js/practice/scoring.js` (pure: per-note judging on the steady middle, octave-folded score, findings),
  `js/practice/sounds.js` (click + guide voice). `js/music/song.js` (prepare/transposition/count-in),
  `js/music/range.js` (holds, voice type), `js/music/notes.js`. `js/songs/amazing-grace.js` (PD, own arrangement).
- `js/store.js`: localStorage (`onkey.v1`): range, latency, settings, per-song runs/noteHist/lastLine/best.
- Planned: `js/songimport/` as a self-contained module (MIDI, "find this song", audio-to-notes) for Keyfall reuse.

## Hard-won iPhone facts (verified on the user's phone)
- With auto-gain off, the iPhone mic delivers a voice at only ~0.007 RMS (peak ~0.02). Gates must be low;
  the noise floor must learn only from non-musical frames (an earlier bug locked quiet voices out).
- Starting the mic switches iOS to play-and-record and can freeze an existing AudioContext; `resume()` can
  hang forever. Create a fresh context per mic session inside the tap; never `await resume()` without a timeout.
- While the mic is on, web audio sent straight to `destination` is silent; route through
  MediaStreamDestination -> `<audio>` element (engine `setRoute('element')`). Plays in headphones fine.
- Bluetooth headset mic = call mode = unusable for pitch. Re-open with the "iPhone Microphone" deviceId after
  permission; output stays on the headphones. Keep this the default.
- Show the mic badge the moment getUserMedia resolves; on any later failure stop the tracks and say why.
- 2026-11-10 (user's phone, Sony headphones): Step 0's Mic check used to SAVE "use headphones mic"; the new
  screens obeyed it, so the range test cut out and probably measured the range wrong (song came out too high).
  Now practice/range/timing always use the iPhone mic, the Mic check switch isn't remembered, and every
  "Mic on" badge names the mic. A just-switched mic can deliver silence for a while: mic.js re-opens it once.
- User: singing high strains his voice (as-written Amazing Grace was too high; he chose Octave: Down).
  Octave choice now counts notes above the range double, then aims at the middle of the range (a bit low).
- 2026-11-10 retest (iPhone mic): A2 to E♭5; he says E♭5 was "popped up" without control. Range test now keeps
  REACH (anything hit) apart from COMFORTABLE (holds >= 1.8 s with little wander/shake, see isSteadyHold),
  and the result screen (also Home › Adjust) has −/+ for the comfortable low/high. He likes singing high;
  don't call his high notes wrong, just keep songs inside the comfortable range.
- 2026-11-21: his comfortable range B2 to C5 (says C5 is easy to hold, he likes singing high) = "tenor".
  Voice type now: low end <= E3 means a man's voice; then the comfortable top picks tenor/baritone/bass.
  Octave option has "Auto" (default, from the range); a manual Down/As written/Up overrides it.
  He likes Teddy Swims' songs (fit his voice).
- 282 ms timing delay measured twice with his Sony Bluetooth headphones (consistent).
- A TV or other voices nearby confuse detection (they're pitched too). "Learn the room" is a future idea.

## Tests (run from repo root; serve with `python3 -m http.server 8765` for browser tests)
See `tests/README.md`. Synthetic-voice unit tests, real-level + TV test, Playwright e2e with a fake mic,
stuck-engine privacy test, mic-choice test. `tests/out/` is gitignored and holds the user's real voice samples:
never commit them (the repo is public). Take screenshots at 844x390 and look at them before reporting a stage.

## Conventions
- Commit as the user (`Justin <justfar@live.com>`), with the Co-Authored-By/Claude-Session trailers.
- Keep `[hidden]{display:none!important}`; avoid stacked pop-ups.
- **Never show "cents" to the user** (settled in Step 0). Say "On it ✓ / A bit flat ↓ / Sharp ↑" and amounts as
  "30% of a step" (100% = one piano key). Helpers: `offWords()` and `stepPct()` in `js/music/notes.js`.
  Cents are fine inside the code only.
