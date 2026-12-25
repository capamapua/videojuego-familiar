"use strict";
/* Caja de música y efectos, todo sintetizado: no hay archivos de audio. */
const Son = (() => {
  let ac, sal, eco, on = true, ambTimer = 0, loop = 0;
  const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const f = n => 440 * Math.pow(2, ((N[n[0]] + (+n.slice(-1) + 1) * 12) - 69) / 12);
  function iniciar() {
    if (ac) { ac.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext;
    if (!A) return;
    ac = new A(); sal = ac.createGain(); sal.gain.value = on ? .8 : 0; sal.connect(ac.destination);
    eco = ac.createDelay(1); eco.delayTime.value = .27;
    const r = ac.createGain(); r.gain.value = .32;
    eco.connect(r); r.connect(eco); r.connect(sal); ac.resume();
  }
  function caja(n, t = 0, d = 1.6, v = .16) {
    if (!ac) return;
    const w = ac.currentTime + t, fr = typeof n === "number" ? n : f(n);
    [[1, v], [2.01, v * .35], [4.1, v * .12]].forEach(([m, g], i) => {
      const o = ac.createOscillator(), a = ac.createGain();
      o.frequency.value = fr * m; a.gain.setValueAtTime(0, w);
      a.gain.linearRampToValueAtTime(g, w + .008);
      a.gain.exponentialRampToValueAtTime(.0004, w + d / (1 + i * .8));
      o.connect(a); a.connect(sal); a.connect(eco); o.start(w); o.stop(w + d + .05);
    });
  }
  function barrido(a, b, d, v = .15, tipo = "sine", t = 0) {
    if (!ac) return;
    const w = ac.currentTime + t, o = ac.createOscillator(), g = ac.createGain();
    o.type = tipo; o.frequency.setValueAtTime(a, w); o.frequency.exponentialRampToValueAtTime(b, w + d);
    g.gain.setValueAtTime(v, w); g.gain.exponentialRampToValueAtTime(.0005, w + d);
    o.connect(g); g.connect(sal); o.start(w); o.stop(w + d);
  }
  function ruido(d = .5, v = .3, fc = 900, t = 0) {
    if (!ac) return;
    const w = ac.currentTime + t, b = ac.createBuffer(1, ac.sampleRate * d, ac.sampleRate), x = b.getChannelData(0);
    for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / x.length, 2.4);
    const s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = b; q.type = "lowpass"; q.frequency.value = fc; g.gain.value = v;
    s.connect(q); q.connect(g); g.connect(sal); s.start(w);
  }
  const NOCHE = "G4:1.5 A4:.5 G4:1 E4:3 G4:1.5 A4:.5 G4:1 E4:3 D5:2 D5:1 B4:3 C5:2 C5:1 G4:3 A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3 A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3 D5:2 D5:1 F5:1.5 D5:.5 B4:1 C5:3 E5:3 C5:1.5 G4:.5 E4:1 G4:1.5 F4:.5 D4:1 C4:6"
    .split(" ").map(s => s.split(":"));
  const BAJO = "C C C C G G C C F F C C F F C C G G C C C G C C".split(" ");
  function noche(v = .15, p = .5) {
    let t = .1; NOCHE.forEach(([n, d]) => { caja(n, t, 2.2, v); t += d * p; });
    BAJO.forEach((n, i) => [n + "3", n + "4"].forEach((q, j) => caja(q, .1 + (i * 3 + j) * p, 1.8, v * .4)));
    return t;
  }
  const CUMPLE = "G4:.75 G4:.25 A4:1 G4:1 C5:1 B4:2 G4:.75 G4:.25 A4:1 G4:1 D5:1 C5:2 G4:.75 G4:.25 G5:1 E5:1 C5:1 B4:1 A4:2 F5:.75 F5:.25 E5:1 C5:1 D5:1 C5:3".split(" ").map(s => s.split(":"));
  const ALEGRE = "C5:.5 E5:.5 G5:1 E5:.5 G5:.5 C5:1 A4:.5 C5:.5 F5:1 E5:.5 D5:.5 D5:1 G4:.5 B4:.5 D5:1 G5:.5 F5:.5 E5:1 C5:.5 D5:.5 E5:.5 D5:.5 C5:2".split(" ").map(s => s.split(":"));
  // la canción del final: "noche" (Noche de paz), "cumple" o "alegre"
  function cancion(cual, v = .15, p = .5) { if (cual === "noche") return noche(v, p); let t = .1; const L = cual === "cumple" ? CUMPLE : [...ALEGRE, ...ALEGRE]; L.forEach(([n, d]) => { caja(n, t, 1.8, v); caja(n.replace(/\d/, k => k - 1), t, 1.4, v * .35); t += d * p; }); return t; }
  function ambiente() {
    clearTimeout(ambTimer);
    const ac1 = [["C4", "E4", "G4", "C5"], ["A3", "C4", "E4", "A4"], ["F3", "A3", "C4", "F4"], ["G3", "B3", "D4", "G4"]][loop++ % 4];
    [0, 1, 2, 3, 2, 1].forEach((k, i) => caja(ac1[k], i * .45, 2, .035));
    if (Math.random() < .7) caja(["E5", "G5", "C5", "D5"][Math.random() * 4 | 0], 1.1 + (Math.random() * 3 | 0) * .45, 2.4, .04);
    ambTimer = setTimeout(ambiente, 2700);
  }
  return {
    iniciar, caja, barrido, ruido, cancion, ambiente,
    guau(grave) { [0, .2].forEach(t => barrido(grave ? 420 : 640, grave ? 150 : 260, .13, .13, "sawtooth", t)); },
    bee() { for (let i = 0; i < 5; i++) barrido(430 - i * 12, 370 - i * 12, .075, .09, "sawtooth", i * .075); },
    callar() { clearTimeout(ambTimer); },
    bien(i = 0) { caja(["C5", "D5", "E5", "G5", "A5", "C6"][i % 6], 0, 1, .16); },
    ups() { barrido(300, 170, .25, .1, "triangle"); },
    gana() { ["C5", "E5", "G5", "C6", "E6"].forEach((n, i) => caja(n, i * .1, 1.6, .16)); },
    boom() { ruido(.7, .7, 700); barrido(160, 40, .5, .5); },
    pop() { ruido(.09, .3, 3000); barrido(700, 300, .08, .12); },
    encaje() { ruido(.4, .5, 260); barrido(110, 55, .4, .5); caja("C5", .12, 3, .14); caja("G5", .2, 3, .1); },
    alterna() { on = !on; if (sal) sal.gain.value = on ? .8 : 0; return on; },
    get on() { return on; }
  };
})();
