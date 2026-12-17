// Offline edit decision list. The game page provides the field renderer and canvas sprites.
async function prepareTrailer(assets, cover43 = false) {
  const W = 1920,
    H = cover43 ? 1440 : 1080,
    FPS = 30,
    film = sheet(W, H),
    d = film.getContext("2d", { alpha: false });
  const A = {};
  for (const [name, source] of Object.entries(assets)) {
    const img = new Image();
    img.src = source;
    await img.decode();
    A[name] = img;
  }
  const { sin, cos, PI, exp } = Math,
    tau = 2 * PI;
  const sat = (x) => Math.min(1, Math.max(0, x)),
    smooth = (p) => sat(p) ** 2 * (3 - 2 * sat(p)),
    fade = (t, span, rise = 0.5, fall = 0.45) => smooth(t / rise) * smooth((span - t) / fall);
  let rng = 527;
  function random() {
    rng = (Math.imul(rng, 1664525) + 1013904223) >>> 0;
    return rng / 4294967296;
  }
  const particles = Array.from({ length: 268 }, () => [random(), random(), random(), random()]);
  const ivory = "#fff4d2",
    amber = "#ffd480",
    night = "#020b21";
  const art = (img, z = 1, x = 0.5, y = 0.5) =>
    d.drawImage(img, W * (1 - z) * x, H * (1 - z) * y, W * z, H * z);
  function paint(color, a = 1) {
    d.save();
    d.globalAlpha *= sat(a);
    d.fillStyle = color;
    d.fillRect(0, 0, W, H);
    d.restore();
  }
  function shade(color, from, to, horizontal = false) {
    const grad = horizontal ? d.createLinearGradient(from, 0, to, 0) : d.createLinearGradient(0, from, 0, to);
    grad.addColorStop(0, color);
    grad.addColorStop(1, color.slice(0, 7) + "00");
    paint(grad);
  }
  function bloom(x, y, r, color, a = 1) {
    const grad = d.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, color);
    grad.addColorStop(0.35, color + "73");
    grad.addColorStop(1, color + "00");
    d.save();
    d.globalCompositeOperation = "lighter";
    d.globalAlpha *= sat(a);
    d.fillStyle = grad;
    d.fillRect(x - r, y - r, 2 * r, 2 * r);
    d.restore();
  }
  function star(x, y, r, col = ivory) {
    d.beginPath();
    d.moveTo(x, y - r);
    for (let k = 0; k < 4; k++) {
      let a = ((k - 1) * PI) / 2;
      d.quadraticCurveTo(
        x + r * 0.13 * (cos(a) - sin(a)),
        y + r * 0.13 * (sin(a) + cos(a)),
        x - sin(a) * r,
        y + cos(a) * r,
      );
    }
    d.fillStyle = col;
    d.fill();
  }
  function motes(t, count = 74, speed = 1, col = amber, wind = 0) {
    d.save();
    d.globalCompositeOperation = "lighter";
    for (const [a, b1, p, s] of particles.slice(0, count)) {
      const y = (b1 * H + H * 40 - t * (10 + 70 * p) * speed) % H,
        x = (a * W + W * 40 + sin(t * 0.8 + p * 38) * 27 - t * wind * (p + 0.2)) % W;
      const f = 0.52 + 0.48 * sin(t * (1 + s * 3) + a * 314);
      d.globalAlpha = f * 0.8;
      const w = 1 + p * p * 5;
      if (s > 0.82) star(x, y, w * 2, col);
      else {
        d.fillStyle = col;
        d.fillRect(x, y, w, w);
      }
      if (p > 0.74) bloom(x, y, w * 3, col, 0.37);
    }
    d.restore();
  }
  function ripple(x, y, w, h, t) {
    d.save();
    for (const [a, b1, p, s] of particles.slice(0, 80)) {
      d.globalAlpha = Math.max(0, sin(s * 37 + t * (1.6 + p * 4))) * 0.74;
      d.fillStyle = ivory;
      d.fillRect(x + (a - 0.5) * w + sin(t + p * 6) * 8, y + h * b1, 5 + p * 16, 1 + p * 2);
    }
    d.restore();
  }
  function line2(x, y, u, v, col = amber, width = 2) {
    d.strokeStyle = col;
    d.lineWidth = width;
    d.beginPath();
    d.moveTo(x, y);
    d.lineTo(u, v);
    d.stroke();
  }
  function rule(x, y, w) {
    const grad = d.createLinearGradient(x - w, y, x + w, y);
    grad.addColorStop(0, "#edaf4600");
    grad.addColorStop(0.48, amber);
    grad.addColorStop(0.52, amber);
    grad.addColorStop(1, "#edaf4600");
    line2(x - w, y, x - 22, y, grad);
    line2(x + 22, y, x + w, y, grad);
    star(x, y, 15, amber);
  }
  function type(str, x, y, size, alpha = 1, col = ivory, spacing = 5, font = "KaiTi", align = "center") {
    if (alpha <= 0) return;
    d.save();
    d.globalAlpha *= sat(alpha);
    d.textBaseline = "middle";
    d.textAlign = align;
    d.font = "bold " + size + "px " + font + ",serif";
    d.letterSpacing = spacing + "px";
    d.fillStyle = col;
    d.shadowColor = "#01071a";
    d.shadowBlur = 12;
    d.shadowOffsetY = 4;
    d.fillText(str, x, y);
    d.restore();
  }
  function clock(t) {
    d.save();
    paint("#020a20");
    bloom(960, 540, 1010, "#123d74", 0.82);
    motes(t, 200, 0.5, "#9dc4ff");
    d.translate(960, 540);
    d.scale(1.18 - 0.048 * t, 1.18 - 0.048 * t);
    function ring(r, w, opacity) {
      d.strokeStyle = "rgba(255,206,126," + opacity + ")";
      d.lineWidth = w;
      d.beginPath();
      d.arc(0, 0, r, 0, tau);
      d.stroke();
    }
    for (let [r, w, o] of [
      [316, 1, 0.55],
      [329, 4, 0.45],
      [361, 1, 0.35],
      [433, 2, 0.7],
      [440, 6, 0.4],
      [457, 1, 0.68],
      [520, 1, 0.4],
      [620, 2, 0.28],
    ])
      ring(r, w, o);
    for (let k = 0; k < 3; k++) {
      const N = [120, 12, 36][k];
      d.save();
      d.rotate([t * 0.05, 0, -0.17 * t][k] - 0.025);
      for (let i = 0; i < N; i++) {
        d.rotate(tau / N);
        if (k === 0) line2(0, 330, 0, i % 5 ? 342 : 360, "#ffd9899a", i % 5 ? 1.5 : 4);
        if (k === 1) {
          type(
            ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"][i],
            0,
            -395,
            41,
            0.9,
            amber,
            1,
            "Georgia",
          );
          star(0, -452, 20, amber);
        }
        if (k === 2) {
          star(0, -520, i % 3 ? 5 : 15, amber);
          line2(0, -519, 520 * sin(PI / 6), -520 * cos(PI / 6), "#ffda8654", 1);
        }
      }
      d.restore();
    }
    for (let j = 0; j < 2; j++) {
      d.save();
      d.rotate((j ? 4.15 : 0.72) + 0.16 * Math.min(2, Math.floor(t * 2)) - 0.025 * exp(-t * 10));
      d.globalAlpha = 0.5;
      line2(0, 50, 0, j ? -209 : -303, amber, 5);
      star(0, j ? -194 : -276, 24, ivory);
      d.restore();
    }
    d.restore();
    const lineA = smooth((t - 0.08) / 0.6),
      lineB = smooth((t - 1.02) / 0.7);
    const band = d.createLinearGradient(0, 172, 0, 886);
    band.addColorStop(0, "#02091e00");
    band.addColorStop(0.5, "#02091edc");
    band.addColorStop(1, "#02091e00");
    paint(band);
    type("潮钟碎了。", 980, 455 + 20 * (1 - lineA), 92, lineA, amber, 14);
    type("海上的船，再也等不到涨潮。", 960, 611 + 16 * (1 - lineB), 62, lineB);
    d.save();
    d.globalAlpha = lineB;
    rule(960, 696, 236);
    d.restore();
    motes(t, 50, 0.9);
    paint("#ffde8c", Math.max(0, 1 - Math.abs(t - 1) * 9) * 0.18);
  }
  function first(t) {
    const z = 1.105 - 0.025 * t;
    art(A.port, z, 0.21, 0.2);
    const lx = W * (0.19 * z + (1 - z) * 0.21),
      ly = H * (0.136 * z + (1 - z) * 0.2),
      sx = W * (0.72 * z + (1 - z) * 0.21);
    bloom(lx, ly, 195, "#ff9e37", 0.4 + 0.22 * sin(t * 2.7));
    bloom(sx, 745, 170, "#ff9d47", 0.36);
    ripple(sx, 790, 202, 270, t);
    d.save();
    d.globalAlpha = 0.28 + 0.2 * cos(t * 1.7);
    d.globalCompositeOperation = "lighter";
    let g1 = d.createLinearGradient(lx, 0, lx + 700, 0);
    g1.addColorStop(0, "#ffca65");
    g1.addColorStop(1, "#ffc46900");
    d.fillStyle = g1;
    d.beginPath();
    d.moveTo(lx, ly);
    d.lineTo(lx + 700, ly - 92);
    d.lineTo(lx + 700, ly + 84);
    d.closePath();
    d.fill();
    d.restore();
    for (let i = 0; i < 5; i++) {
      const x = 735 + i * 77 + t * 88,
        y = 280 + sin(i * 7) * 69 + 32 * cos(i * 9 + t);
      const q = 10 + cos(i) * 5,
        k = sin(5 * t + i * 7);
      d.strokeStyle = "#211c39";
      d.lineWidth = 3;
      d.beginPath();
      d.moveTo(x - q, y + q * k);
      d.quadraticCurveTo(x - 5, y - 5, x, y + 4);
      d.quadraticCurveTo(x + 5, y - 5, x + q, y + q * k);
      d.stroke();
    }
    shade("#020819f7", 1080, 677);
    motes(t, 62, 0.65);
    const a = fade(t - 0.23, 3.71, 0.68, 0.42);
    d.save();
    d.globalAlpha = a;
    rule(960, 842, 307);
    d.restore();
    type("晚钟港的黄昏，已经重复了三十次。", 960, 925 + 13 * (1 - a), 61, a);
    paint(night, 1 - smooth(t / 0.6));
    paint(night, smooth((t - 3.68) / 0.32));
  }
  function faces(t) {
    const z = 1.14 - 0.14 * (1 - (1 - t / 3) ** 2);
    art(A.heroes, z, 0.55, 0.33);
    shade("#000a21fa", 1057, 530);
    const x = W * (0.85 * z + (1 - z) * 0.55),
      y = H * (0.41 * z + (1 - z) * 0.33);
    bloom(x, y, 171, "#ff9f24", 0.47 + 0.27 * cos(t * 3));
    star(x, y, 30 + 17 * cos(t * 3));
    motes(t, 94, 1.3, amber, 148);
    for (let i = 0; i < 2; i++) {
      const x = i ? 1370 : 550,
        a = fade(t - 0.12 - i * 0.3, 2.84 - i * 0.3, 0.45, 0.33);
      d.save();
      d.globalAlpha = a;
      d.translate(0, (1 - a) * 20);
      type(heroes[i].job, x, 788, 43, 1, ivory, 10, "SimSun");
      rule(x, 845, 242);
      type(heroes[i].name, x, 940, 107, 1, ivory, 13);
      d.restore();
    }
    paint("#fff8df", 0.9 * (1 - smooth(t / 0.33)));
  }
  function mail(t) {
    const z = 1.018 + 0.084 * smooth(t / 5);
    art(A.letter, z, 0.5, 0.35);
    shade("#00091bbc", 1080, 551);
    d.save();
    d.globalCompositeOperation = "lighter";
    for (let i = 0; i < 4; i++) {
      const q = (t * 0.34 + i / 4) % 1;
      d.globalAlpha = sin(q * PI) * 0.4;
      d.strokeStyle = "#85fff8";
      d.lineWidth = 3;
      d.beginPath();
      d.ellipse(950, 348, 345 + 610 * q, 132 + 264 * q, -0.018, 0.18, 2.98);
      d.stroke();
    }
    d.restore();
    bloom(950, 340, 137, "#ffb852", 0.5 * (0.6 + sin(t * 2.4) * 0.4));
    motes(t + 1, 92, 0.8, ivory);
    const a = fade(t - 0.1, 4.65, 0.6, 0.4),
      a2 = fade(t - 1.25, 3.55, 0.68, 0.4);
    type("爸爸，记得敲钟。", 962, 696 + 16 * (1 - a), 75, a, amber, 8);
    type("涨潮的时候，我们就能回家。", 962, 827 + 20 * (1 - a2), 65, a2, ivory, 6);
    d.save();
    d.globalAlpha = a2;
    rule(960, 930, 270);
    d.restore();
    paint("#fff9d8", 0.82 * (1 - smooth(t / 0.45)));
  }
  function tower(t) {
    const z = 1.105 - 0.1 * smooth(t / 6);
    art(A.king, z, 0.78, 0.48);
    const x = W * (0.827 * z + (1 - z) * 0.78),
      y = H * (0.29 * z + (1 - z) * 0.48);
    bloom(x, y, 215, "#ff9726", 0.35 + 0.2 * sin(t * 3));
    bloom(975, 128, 144, "#79aaff", 0.3);
    shade("#01081f88", 0, 930, true);
    motes(t + 3, 135, 0.85, amber, 24);
    ripple(219, 780, 148, 52, t);
    const a = fade(t - 0.36, 5.44, 0.75, 0.4),
      a2 = fade(t - 2.15, 3.7, 0.68, 0.42);
    d.save();
    d.globalAlpha = a;
    rule(507, 327, 290);
    d.restore();
    type("若潮水会带走你最爱的人，", 500, 462 + 16 * (1 - a), 56, a, ivory, 4);
    type("你还会敲响潮钟吗？", 510, 615 + 23 * (1 - a2), 78, a2, amber, 4);
    paint("#040a22", 1 - smooth(t / 0.44));
    paint("#020a20", smooth((t - 5.65) / 0.35));
  }
  function finale(t) {
    const z = 1.09 - 0.09 * smooth(t / 6);
    art(A.title, z, 0.74, 0.47);
    shade("#020821a3", 0, 1010, true);
    motes(t, 128, 0.63);
    const a = smooth((t - 0.17) / 0.95),
      sub = smooth((t - 1.5) / 0.72);
    d.save();
    d.globalAlpha = a;
    d.translate(475, 440 + 25 * (1 - a));
    d.scale(0.94 + 0.06 * a, 0.94 + 0.06 * a);
    d.drawImage(A.logo, -465, -250);
    d.restore();
    d.save();
    d.globalAlpha = sub;
    rule(470, 691, 237);
    d.restore();
    type("像素冒险  ·  回合制战斗  ·  三种结局", 470, 774, 36, sub, ivory, 2, "SimSun");
    type("即 刻 启 程", 472, 887, 46, sub, amber, 7, "SimSun");
    bloom(1250, 232, 142, "#ffbd56", 0.18 + 0.18 * sin(t * 3));
    if (t > 0.7 && t < 2.4) {
      const a = (t - 0.7) / 1.7,
        x = 94 + a * 733,
        y = 398 - 132 * sin(a * 2.6);
      bloom(x, y, 105, amber, 0.7 * sin(a * PI));
      star(x, y, sin(a * PI) * 42);
    }
    if (t > 1.55 && t < 2.5) {
      const p = (t - 1.55) / 0.95,
        x = 1490 - p * 668,
        y = -100 + p * 439;
      const beam = d.createLinearGradient(x, y, x + 245, y - 160);
      beam.addColorStop(0, ivory);
      beam.addColorStop(1, "#87c2ff00");
      d.save();
      d.globalAlpha = sin(p * PI);
      line2(x, y, x + 245, y - 160, beam, 4);
      star(x, y, 14);
      d.restore();
    }
    paint(night, 1 - smooth(t / 0.42));
    paint(night, smooth((t - 5.35) / 0.65));
  }
  const oldTag = tag;
  // Location captions replace the exploration HUD in the tracking shots.
  tag = (x, y, name, col) => {
    if (g.map === 2 && name.includes("之石")) oldTag(x, y, name, col);
  };
  let lastMap = -1;
  function fieldScene(index, t, duration) {
    const p = t / duration;
    if (lastMap !== index) {
      g = fresh();
      g.map = index;
      g.q = index === 0 ? 1 : index;
      mode = "field";
      g.flags = { slime: true, fox: true, angel: true, bat: true };
      terrain();
      lastMap = index;
    }
    const tracks = [
      [
        [0, 373, 510],
        [0.3, 565, 454],
        [0.68, 914, 422],
        [1, 1024, 210],
      ],
      [
        [0, 210, 486],
        [0.34, 450, 360],
        [0.78, 732, 353],
        [1, 893, 291],
      ],
      [
        [0, 842, 285],
        [0.18, 724, 287],
        [0.45, 557, 254],
        [0.69, 383, 277],
        [1, 223, 262],
      ],
      [
        [0, 634, 591],
        [0.87, 640, 309],
        [1, 640, 309],
      ],
    ];
    function position(u) {
      const track = tracks[index];
      u = Math.min(1, u);
      let k = 1;
      while (track[k][0] < u) k++;
      const [a, x, y] = track[k - 1],
        [b0, x1, y1] = track[k],
        f = (u - a) / (b0 - a);
      return [x + f * (x1 - x), y + f * (y1 - y)];
    }
    const [x, y] = position(p),
      companion = position(p - (index === 3 ? 0.22 : 0.107));
    g.pos = [x, y];
    walk.face = index === 2 ? -1 : 1;
    walk.moving = p < 0.985;
    walk.back = index === 3 || (index === 0 && p > 0.68);
    walk.trail = [companion];
    if (index === 2) g.runes = [2, 1, 0].slice(0, [0.5, 1.33, 2.06].filter((k) => t >= k).length);
    frameField(t * 1000 + 712);
    const z = [1.34 - 0.24 * p, 1.43 - 0.11 * p, 1.39 + 0.1 * p, 1.03 + 0.59 * p * p][index];
    const centerX = clamp(640 + (x - 640) * 0.75, 644 / z, 1280 - 644 / z);
    const centerY = clamp(y - (index === 3 ? 175 : 73), 364 / z, 720 - 364 / z);
    d.save();
    d.imageSmoothingEnabled = false;
    d.drawImage(
      $("field"),
      Math.round(960 - centerX * z * 1.5),
      Math.round(540 - centerY * z * 1.5),
      Math.ceil(W * z),
      Math.ceil(H * z),
    );
    d.restore();
    shade("#0616358c", 0, 229);
    shade("#061635a0", 1080, 910);
    motes(t, 70, 1, index ? "#9afcff" : ivory);
    if (index === 2) {
      for (const [time, u, v] of [
        [0.5, 724, 196],
        [1.33, 557, 159],
        [2.06, 383, 189],
      ]) {
        const q = t - time;
        if (q < 0 || q > 0.7) continue;
        const xx = 960 + 1.5 * z * (u - centerX),
          yy = 540 + 1.5 * z * (v - centerY);
        bloom(xx, yy, 162, amber, 1 - q / 0.7);
        star(xx, yy, 50 * (1 - q / 0.7));
      }
    }
    d.save();
    const a = fade(t, duration, 0.26, 0.32);
    d.globalAlpha = a;
    d.translate(-67 * (1 - a), 0);
    const grad = d.createLinearGradient(0, 0, 575, 0);
    grad.addColorStop(0, "#01102af1");
    grad.addColorStop(0.59, "#041633d3");
    grad.addColorStop(1, "#020c2200");
    d.fillStyle = grad;
    d.fillRect(0, 79, 575, 113);
    star(100, 134, 24, amber);
    type(maps[index].name, 153, 137, 55, 1, ivory, 9, "KaiTi", "left");
    line2(57, 188, 382, 188, amber, 2);
    d.restore();
    if (index === 2) paint("#fff9d8", 0.82 * smooth((t - 2.78) / 0.22));
  }
  function duel(t, shot) {
    const hit = [25, 26.27, 27, 28.2, 28.93, 33, 35].find((time) => t >= time && t < time + 0.46);
    let z = 1;
    if (hit) {
      const u = t - hit;
      z += 0.035 * exp(-u * 7);
      d.save();
      const push = exp(-u * 10) * 14;
      d.translate(Math.round(sin(115 * u) * push), Math.round(cos(92 * u) * push * 0.54));
      art(shot, z);
      d.restore();
    } else art(shot);
    if (t >= 33.92 && t < 34.85) {
      const u = (t - 33.92) / 0.93;
      d.save();
      d.beginPath();
      const top = 335 + 264 * (1 - smooth(u / 0.25)),
        bottom = 863 - 264 * (1 - smooth(u / 0.25));
      d.moveTo(0, top);
      d.lineTo(W, top - 210);
      d.lineTo(W, bottom - 210);
      d.lineTo(0, bottom);
      d.closePath();
      d.clip();
      d.drawImage(A.heroes, -98 + u * 88, 149, 2080, 1170);
      shade("#081838dc", 745, 406);
      motes(t, 160, 1.1, amber, 672);
      type("星汐合鸣", 970, 634, 118, smooth(u * 5), ivory, 21);
      d.restore();
      line2(0, top, W, top - 210, amber, 4);
      line2(0, bottom, W, bottom - 210, amber, 4);
    }
    if (hit) {
      let q = (t - hit) / 0.46;
      const hero = hit === 27 || hit === 28.93;
      const x = hero ? 310 : 1420,
        y = 432;
      const col = hero ? "#ff835b" : hit === 25 ? "#ff893f" : hit < 30 ? "#61e8ff" : "#ffda72";
      d.save();
      d.globalCompositeOperation = "lighter";
      for (let j = 0; j < (hit === 35 ? 65 : 26); j++) {
        let [a, b1, p, s] = particles[j],
          r = (hit === 35 ? 640 : 286) * Math.sqrt(q) * (0.38 + 0.85 * s);
        let dx = cos(tau * a) * r,
          dy = sin(tau * a) * r;
        d.globalAlpha = (1 - q) ** 1.5;
        line2(x + dx * 0.7, y + dy * 0.7, x + dx, y + dy, col, 2 + 6 * p);
        if (j % 4 === 0) star(x + dx, y + dy, 19 * b1, ivory);
      }
      d.restore();
      bloom(x, y, 310, col, 0.51 * (1 - q));
    }
    paint(ivory, 0.33 * Math.max(0, 1 - (t - 24) / 0.15));
    if (t > 35.35) paint("#fff9de", smooth((t - 35.35) / 0.52));
  }
  if (cover43) {
    // Anchor the title art on the right so both heroes stay in frame.
    const width = (A.title.naturalWidth * H) / A.title.naturalHeight;
    d.drawImage(A.title, W - width, 0, width, H);
    shade("#020821ce", 50, 1010, true);
    d.save();
    d.translate(480, 841);
    d.scale(1, 0.55);
    const veil = d.createRadialGradient(0, 0, 120, 0, 0, 618);
    veil.addColorStop(0, "#020c28ab");
    veil.addColorStop(1, "#020c2800");
    d.fillStyle = veil;
    d.fillRect(-620, -620, 1240, 1240);
    d.restore();
    motes(3.5, 94, 0.63);
    d.drawImage(A.logo, 18, 107, 781.2, 420);
    rule(409, 730, 248);
    type("像素冒险  ·  回合制战斗  ·  三种结局", 409, 844, 33, 1, ivory, 2, "SimSun");
    type("即 刻 启 程", 411, 1002, 48, 1, amber, 7, "SimSun");
    return film.toDataURL("image/jpeg", 0.96).split(",")[1];
  }
  async function frame(f, jpeg) {
    const t = f / FPS;
    d.save();
    paint(night);
    if (t < 4) first(t);
    else if (t < 8) clock(t - 4);
    else if (t < 11) faces(t - 8);
    else if (t < 13.5) fieldScene(0, t - 11, 2.5);
    else if (t < 16) fieldScene(1, t - 13.5, 2.5);
    else if (t < 19) fieldScene(2, t - 16, 3);
    else if (t < 24) mail(t - 19);
    else if (t >= 30 && t < 32) fieldScene(3, t - 30, 2);
    else if (t < 36) {
      const shot = new Image();
      shot.src = jpeg;
      await shot.decode();
      duel(t, shot);
    } else if (t < 42) {
      tower(t - 36);
      paint("#fff9de", 1 - smooth((t - 36) / 0.45));
    } else finale(t - 42);
    for (const cut of [11, 13.5, 16, 24, 27.5, 30, 32]) {
      const diff = t - cut;
      if (Math.abs(diff) > 0.18) continue;
      const x = W * ((diff + 0.18) / 0.36) * 1.6 - 550;
      d.save();
      d.transform(1, 0, -0.32, 1, x, 0);
      const grad = d.createLinearGradient(-330, 0, 390, 0);
      grad.addColorStop(0, "#09418900");
      grad.addColorStop(0.48, "#112447d1");
      grad.addColorStop(0.5, "#fff2b3");
      grad.addColorStop(0.52, "#ffc666c4");
      grad.addColorStop(1, "#eab44300");
      d.fillStyle = grad;
      d.fillRect(-330, 0, 720, H);
      d.restore();
    }
    d.restore();
    return film.toDataURL("image/jpeg", 0.972).split(",")[1];
  }
  return frame;
}
