/* Асық ату. The knock of the bones is the one from the first version, kept as it was at the player's wish (burst, ping, clack, rock).
   Every other sound is computed into plain arrays, so node can check it, and then only played. A level ends with a quiet two-string dombra. */
(function (root) {
  "use strict";
  const TAU = Math.PI * 2;
  function rnd(seed) { let s = seed || 1; return () => (s = (s * 16807) % 2147483647) / 2147483647 * 2 - 1; }
  const lowpass = (d, sr, f) => { const k = 1 - Math.exp(-TAU * f / sr); let y = 0; for (let i = 0; i < d.length; i++) d[i] = y += (d[i] - y) * k; return d; };
  function peak(d, to) { let m = 0; for (const x of d) m = Math.max(m, Math.abs(x)); if (m) for (let i = 0; i < d.length; i++) d[i] *= to / m; return d; }

  /* a dull round knock: a low falling tone and a breath of filtered noise */
  function knock(sr, f, len, hiss, seed) {
    const n = Math.floor(sr * len), d = new Float32Array(n), r = rnd(seed), nz = new Float32Array(n); for (let i = 0; i < n; i++) nz[i] = r();
    lowpass(lowpass(nz, sr, 1500), sr, 1500); let ph = 0, ph2 = 0;
    for (let i = 0; i < n; i++) {
      const t = i / sr, on = Math.min(1, t / .0025), off = Math.min(1, (len - t) / .01); ph += TAU * f * (1 + .35 * Math.exp(-t * 90)) / sr; ph2 += TAU * f * 1.62 / sr;
      d[i] = on * off * (Math.sin(ph) * Math.exp(-t * 34) + .28 * Math.sin(ph2) * Math.exp(-t * 60) + nz[i] * hiss * Math.exp(-t * 110));
    }
    return peak(d, .8);
  }
  function breath(sr, len) {                           // the сақа leaves the hand
    const n = Math.floor(sr * len), d = new Float32Array(n), r = rnd(5); for (let i = 0; i < n; i++) d[i] = r(); lowpass(lowpass(d, sr, 520), sr, 520);
    for (let i = 0; i < n; i++) d[i] *= Math.sin(Math.PI * Math.pow(i / n, .6)) ** 2; return peak(d, .8);
  }

  /* One soft gut string: a rounded pluck going round a delay line that loses its highs */
  function string(out, sr, at, f, vel, ring, seed) {
    const r = rnd(seed), P = sr / f - .5, n = Math.floor(P), fr = P - n, buf = new Float32Array(n + 2), L = Math.min(out.length - at, Math.floor(sr * ring));
    for (let i = 0; i < buf.length; i++) buf[i] = r();
    lowpass(lowpass(buf, sr, 900 + 900 * vel), sr, 2200); let mean = 0; for (const x of buf) mean += x / buf.length; let e = 0; for (let i = 0; i < buf.length; i++) { buf[i] -= mean; e += buf[i] * buf[i]; } e = Math.sqrt(e / buf.length) || 1;
    const comb = Math.floor(n * .27), first = buf.map((x, i) => (x - buf[(i + comb) % buf.length] * .7) / e * .5), g = Math.pow(.001, 1 / (f * ring)); buf.set(first);
    let p = 0, last = 0; const m = buf.length;
    for (let i = 0; i < L; i++) {
      const a = buf[p % m], b = buf[(p + 1) % m], x = a * fr + b * (1 - fr), y = (x + last) * .5 * g; last = x; buf[(p + n + 1) % m] = y; p++;
      out[at + i] += x * vel * Math.min(1, i / (sr * .004)) * Math.min(1, (L - i) / (sr * .08));
    }
  }
  function body(d, sr) {                               // the wooden box of the instrument
    const out = new Float32Array(d.length);
    for (const [f, q, g] of [[190, 3, .55], [370, 3.5, .5], [640, 4, .28]]) {
      const w = TAU * f / sr, al = Math.sin(w) / 2 / q, a0 = 1 + al, b0 = al / a0, a1 = -2 * Math.cos(w) / a0, a2 = (1 - al) / a0; let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
      for (let i = 0; i < d.length; i++) { const x = d[i], y = b0 * (x - x2) - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; out[i] += y * g; }
    }
    for (let i = 0; i < d.length; i++) out[i] += d[i] * .45;
    return lowpass(out, sr, 3200);
  }
  const N = { D: 146.83, G: 196, A: 220, B: 233.08, c: 261.63, d: 293.66, e: 329.63, f: 349.23, g: 392, a: 440 };
  /* "d2 c1 -1" : top-string note and its length in eighths; a small v plays it lighter. The low string answers on the long ones. */
  const TUNES = {
    win: ["d1 d1v c1 d1 f2 d1 c1 A1 c1 d4", "A1 c1 d2 f1 e1v d1 c1 d1 A1 d4", "g1 f1v d1 f1 d1 c1 A2 c1 d1 d4"],
    crown: ["d1 d1v c1 d1 f2 g1 f1 d1 f1 a2 g1 f1v d1 c1 A1 c1 d1 d1v c1 A1 d5"],
    lose: ["d2 c1 A1 B1 A1 G4"],
  };
  function dombra(sr, tune, beat, loud) {
    const notes = tune.split(" "); let t = .03, total = .03; for (const s of notes) total += parseFloat(s.slice(1)) * beat;
    const d = new Float32Array(Math.floor(sr * (total + 1.5))), j = rnd(notes.length * 97 + 3);
    notes.forEach((s, i) => {
      const f = N[s[0]], len = parseFloat(s.slice(1)), v = (s.endsWith("v") ? .5 : .78) * (1 + j() * .08), at = Math.floor(sr * (t + Math.abs(j()) * .008)), end = i === notes.length - 1;
      string(d, sr, at, f, v, end ? 2.6 : 1.1 + len * .25, i * 31 + 7);
      if (len >= 2 || i === 0 || end) string(d, sr, at + Math.floor(sr * (end ? .03 : .016)), s[0] === "G" ? N.G / 2 : N.D, v * .55, end ? 2.6 : 1.3, i * 31 + 19);
      t += len * beat * (end ? 1 : 1 + (i / notes.length) * .06);
    });
    return peak(body(d, sr), loud);
  }
  const single = (sr, f, ring) => { const d = new Float32Array(Math.floor(sr * ring)); string(d, sr, 0, f, .5, ring, Math.round(f)); return peak(body(d, sr), .8); };

  const MAKE = {
    tap: sr => knock(sr, 310, .07, .1, 15), air: sr => breath(sr, .28),
    o0: sr => single(sr, N.d, .8), o1: sr => single(sr, N.f, .8), o2: sr => single(sr, N.g, .8), o3: sr => single(sr, N.a, .8), o4: sr => single(sr, 523.25, .8),
    win0: sr => dombra(sr, TUNES.win[0], .2, .8), win1: sr => dombra(sr, TUNES.win[1], .2, .8), win2: sr => dombra(sr, TUNES.win[2], .2, .8), crown: sr => dombra(sr, TUNES.crown[0], .2, .8), lose: sr => dombra(sr, TUNES.lose[0], .27, .8),
  };
  root.SndMake = MAKE; if (typeof window === "undefined") return;

  let ac, out, hard, noise, on = true, lastKnock = 0, song = null, turn = Math.floor(Math.random() * 3); const bank = {};
  function get(k) { if (!bank[k]) { const d = MAKE[k](ac.sampleRate); bank[k] = ac.createBuffer(1, d.length, ac.sampleRate); bank[k].getChannelData(0).set(d); } return bank[k]; }
  function wake() {
    if (!ac) {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); out = ac.createGain(); out.gain.value = .8; out.connect(ac.destination);
      hard = ac.createDynamicsCompressor(); const v = ac.createGain(); v.gain.value = .9; hard.connect(v); v.connect(ac.destination);      // the first version's own path, so the knock is as loud as it was
      noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      Object.keys(MAKE).forEach((k, i) => setTimeout(() => { try { get(k); } catch (e) {} }, 60 + i * 45));       // a little at a time, so the first throw does not wait
    }
    if (ac.state !== "running") { const p = ac.resume(); if (p && p.catch) p.catch(() => {}); }
  }
  const ready = () => on && ac && ac.state === "running";
  function play(k, vol, rate, at) { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = get(k); s.playbackRate.value = rate || 1; g.gain.value = vol; s.connect(g); g.connect(out); s.start(ac.currentTime + (at || 0)); return { s, g }; }
  function burst(f, q, len, vol, type, f2) {
    const t = ac.currentTime, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noise; s.loop = true; b.type = type || "bandpass"; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + len); b.Q.value = q;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + len); s.connect(b); b.connect(g); g.connect(hard); s.start(t, Math.random() * .8); s.stop(t + len + .02);
  }
  function ping(f, len, vol, at = 0, type = "sine") {
    const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .002); g.gain.exponentialRampToValueAtTime(.0006, t + len); o.connect(g); g.connect(hard); o.start(t); o.stop(t + len + .03);
  }
  function hush() { if (!song) return; const { s, g } = song; song = null; try { g.gain.setTargetAtTime(0, ac.currentTime, .09); s.stop(ac.currentTime + .6); } catch (e) {} }
  root.Snd = {
    wake, hush, set on(v) { on = v; if (!v) hush(); }, get on() { return on; },
    clack(v) { if (!ready() || ac.currentTime - lastKnock < .012) return; lastKnock = ac.currentTime; const k = Math.min(1, v / 130), p = .92 + Math.random() * .18; burst(2600 * p, 1.4, .035 + k * .03, .25 + k * .75); ping(1480 * p, .06, .1 + .2 * k); ping(2350 * p, .035, .08 + .14 * k); },
    gate() { if (!ready()) return; burst(420, 2.4, .16, .5); ping(330, .18, .16); ping(520, .22, .12); },
    note(n) { if (!ready()) return; const f = [262, 294, 330, 392, 440, 524, 588][(n - 1) % 7]; ping(f, 1.1, .2); ping(f * 2, .7, .07); },
    /* a spark jumps: a dry crack and a low roll after it */
    zap(rod) { if (!ready()) return; for (let i = 0; i < 6; i++) ping(2400 - i * 330 + Math.random() * 300, .05, .05, i * .018, "sawtooth"); ping(rod ? 70 : 88, .5, .16, .05, "triangle"); ping(rod ? 52 : 61, .7, .12, .09, "sine"); },
    /* the low string of the qobyz, soft: it only keeps time */
    beat() { if (!ready()) return; ping(98, .34, .10, 0, "triangle"); ping(147, .22, .05, .01); },
    train() { if (!ready()) return; for (let i = 0; i < 6; i++) burst(240 + (i & 1) * 90, 1.4, .08, .3, "bandpass"), ping(92, .1, .16, i * .11, "triangle"); ping(392, .5, .06, .05, "triangle"); ping(494, .5, .05, .05, "triangle"); },
    click(on) { if (!ready()) return; burst(on ? 2600 : 1500, 2, .03, .18); if (on) ping(120, .3, .05, .01, "triangle"); },
    bass(k = 1) { if (!ready()) return; ping(54, .30, .34 * k, 0, "sine"); ping(82, .16, .2 * k, 0, "triangle"); burst(120, 1, .09, .3 * k); },
    hum(push) { if (!ready()) return; ping(push ? 220 : 165, .22, .10, 0, "triangle"); ping(push ? 330 : 247, .18, .06, .03, "sine"); },
    alarm() { if (!ready()) return; for (let i = 0; i < 4; i++) ping(i & 1 ? 660 : 880, .16, .10, i * .17, "triangle"); },
    /* a call: two voices that open up */
    /* the night city begins: a soft chord that opens upwards */
    city() { if (!ready()) return; [131, 196, 233, 294, 392].forEach((f, i) => ping(f, 1.5 - i * .12, .07 - i * .006, i * .09, i ? "triangle" : "sine")); },
    call() { if (!ready()) return; ping(220, .42, .16, 0, "triangle"); ping(330, .5, .13, .07, "triangle"); ping(440, .6, .07, .12); burst(500, 1.6, .2, .35); },
    horn() { if (!ready()) return; for (const [at, len] of [[0, .16], [.24, .42]]) for (const [f, v] of [[415, .10], [523, .08]]) { ping(f, len, v, at, "square"); ping(f * 1.004, len, v * .7, at, "sawtooth"); } },
    boom() { if (!ready()) return; burst(160, .8, .28, 1.1); burst(2400, .7, .22, .45); ping(90, .22, .4); },
    drum(v) { if (!ready()) return; const k = Math.min(1, v / 130); ping(118, .26, .35 + .3 * k); ping(176, .14, .2 * k + .08); burst(300, 1.2, .07, .3 + .3 * k); },
    rock(v) { if (!ready()) return; const k = Math.min(1, v / 130); burst(700, .9, .09, .3 + .7 * k); ping(210, .1, .3 * k + .1); },
    throw(p) { if (ready()) play("air", .1 + .12 * p, .9 + .3 * p); },
    splash(k) { if (!ready()) return; burst(620, .8, .30, .26, "bandpass", 2400); burst(3200, .6, k ? .5 : .24, k ? .20 : .10, "highpass"); ping(210, .10, .16); },
    strum() { if (!ready()) return; [147, 220, 294, 440].forEach((f, i) => { ping(f, .9 - i * .1, .15, i * .045, "triangle"); ping(f * 2.01, .4, .05, i * .045); }); },
    out(i) { if (ready()) play("o" + Math.min(i, 4), .3); },
    tap() { if (ready()) play("tap", .16); },
    bonus() { if (ready()) { play("o0", .2); play("o2", .2, 1, .13); } },
    win(crown) { if (ready()) { hush(); song = play(crown ? "crown" : "win" + turn++ % 3, .5, 1, .1); } },
    lose() { if (ready()) { hush(); song = play("lose", .4, 1, .1); } },
  };
})(typeof module !== "undefined" ? module.exports : window);
