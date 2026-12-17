"use strict";
let ac,
  master,
  bgm,
  ticker,
  nextNote = 0,
  beat = 0,
  track = "port";
const tunes = {
  port: [0.32, [0, 3, 4, 1], [4, 7, 9, 11, 12, 11, 9, 7, 5, 9, 12, 14, 11, 9, 7, 2]],
  wood: [0.27, [2, 5, 0, 4], [12, 16, 19, 16, 14, 9, 11, 7, 9, 12, 14, 16, 12, 11, 7, 4]],
  cave: [0.39, [5, 3, 1, 2], [16, 12, 11, 7, 9, 5, 4, 0, 2, 5, 9, 12, 11, 7, 4, 7]],
  crown: [0.33, [3, 4, 5, 2], [9, 12, 16, 19, 17, 16, 14, 11, 12, 9, 7, 4, 5, 7, 11, 14]],
  battle: [0.158, [5, 3, 0, 4], [9, 9, 16, 12, 14, 16, 17, 16, 12, 12, 19, 17, 16, 14, 11, 7]],
  boss: [0.145, [5, 1, 3, 2], [16, 9, 12, 14, 16, 17, 16, 14, 9, 16, 21, 19, 17, 16, 14, 11]],
  ending: [0.42, [0, 4, 5, 3], [4, 7, 12, 14, 16, 14, 12, 7, 9, 12, 16, 19, 17, 16, 12, 0]],
};
function unlock() {
  try {
    if (!ac) {
      ac = new AudioContext();
      master = ac.createGain();
      master.connect(ac.destination);
      bgm = ac.createGain();
      bgm.connect(master);
      mix();
      ticker = setInterval(schedule, 80);
    }
    if (ac.state === "suspended") ac.resume().catch(() => {});
  } catch {}
}
function mix() {
  if (!ac) return;
  master.gain.setTargetAtTime(prefs.mute ? 0 : 0.48, ac.currentTime, 0.025);
  bgm.gain.setTargetAtTime(prefs.music * 0.09, ac.currentTime, 0.03);
}
function tone(midi, duration, amplitude, type, when, bus, slide = 0) {
  const o = ac.createOscillator(),
    v = ac.createGain(),
    freq = 440 * 2 ** ((midi - 69) / 12);
  o.type = type;
  o.frequency.value = freq;
  if (slide) o.frequency.exponentialRampToValueAtTime(freq * slide, when + duration);
  o.connect(v);
  v.connect(bus);
  v.gain.setValueAtTime(0.0001, when);
  v.gain.exponentialRampToValueAtTime(amplitude, when + 0.012);
  v.gain.exponentialRampToValueAtTime(0.0001, when + duration);
  o.start(when);
  o.stop(when + duration + 0.01);
}
function music(key) {
  if (key === track) return;
  track = key;
  beat = 0;
  nextNote = 0;
}
function schedule() {
  if (!ac || ac.state !== "running" || document.hidden || prefs.mute || !prefs.music) return;
  const [dt, seq, notes] = tunes[track],
    chords = [
      [48, 52, 55],
      [50, 53, 57],
      [52, 55, 59],
      [53, 57, 60],
      [43, 47, 50],
      [45, 48, 52],
    ];
  nextNote = Math.max(ac.currentTime, nextNote);
  while (nextNote < ac.currentTime + 0.25) {
    const chord = chords[seq[(beat >> 3) % 4]],
      t = nextNote;
    if (beat % 8 === 0) tone(chord[0] - 12, dt * 11, 0.35, "triangle", t, bgm);
    tone(chord[[0, 2, 1, 2, 0, 1, 2, 1][beat % 8]] + 12, dt * 4, 0.16, "sine", t, bgm);
    if (beat % 2 === 0) {
      const note = notes[(beat >> 1) % 16] + 60;
      tone(note, dt * 5, 0.25, "triangle", t, bgm);
      tone(note + 12, dt * 3, 0.045, "sine", t + 0.04, bgm);
      tone(note, dt * 3, 0.052, "sine", t + dt * 1.5, bgm);
    }
    if (dt < 0.2 && beat % 2 === 0) tone(47, 0.15, 0.36, "sine", t, bgm, 0.18);
    nextNote += dt;
    beat++;
  }
}
function sfx(key) {
  if (!ac || prefs.mute || !prefs.sfx) return;
  const sounds = {
    tap: [79],
    select: [83],
    coin: [76, 83, 88],
    heal: [67, 72, 76, 79, 84],
    win: [60, 64, 67, 72, 76, 79, 84],
    fire: [54, 48, 36],
    metal: [90, 70, 51],
    ice: [88, 95, 100],
    light: [74, 81, 86],
    bad: [52, 48, 41],
    shield: [67, 63],
    duet: [60, 67, 72, 76, 79, 84, 88, 91],
  };
  const notes = sounds[key] || sounds.tap;
  notes.forEach((n, i) =>
    tone(
      n,
      notes.length === 1 ? 0.11 : 0.37,
      prefs.sfx * 0.033,
      key === "fire" ? "sawtooth" : "triangle",
      ac.currentTime + 0.058 * i,
      master,
      ["metal", "fire"].includes(key) ? 0.2 : 0,
    ),
  );
}
document.addEventListener("visibilitychange", () => {
  if (ac) document.hidden ? ac.suspend() : ac.resume().catch(() => {});
});
