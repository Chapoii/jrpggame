"use strict";
// Low resolution pixel canvases share integer drawing primitives.
function sheet(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}
const ctx = $("field").getContext("2d"),
  ground = sheet(640, 360),
  fx = $("fx").getContext("2d");
let c,
  seed = 1;
function rnd(n) {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
  return Math.floor((seed / 4294967296) * n);
}
function rect(x, y, w, h, col) {
  c.fillStyle = col;
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
function oval(x, y, w, h, col) {
  for (let i = -h; i <= h; i++) {
    let r = Math.round(w * Math.sqrt(1 - (i * i) / ((h + 0.4) * (h + 0.4))));
    rect(x - r, y + i, 2 * r + 1, 1, col);
  }
}
function line(x, y, u, v, col, size = 1) {
  let n = Math.max(Math.abs(x - u), Math.abs(y - v), 1);
  for (let t = 0; t <= n; t++) rect(x + ((u - x) * t) / n, y + ((v - y) * t) / n, size, size, col);
}
function poly(col, ...points) {
  const ys = points.filter((_, i) => i % 2);
  for (let y = Math.min(...ys); y <= Math.max(...ys); y++) {
    const xs = [];
    for (let j = 0; j < points.length; j += 2) {
      const k = (j + 2) % points.length,
        a = points[j + 1],
        d = points[k + 1];
      if ((a <= y && d > y) || (a > y && d <= y))
        xs.push(Math.round(points[j] + ((y - a) * (points[k] - points[j])) / (d - a)));
    }
    xs.sort((a, b) => a - b);
    for (let i = 0; i < xs.length; i += 2) rect(xs[i], y, xs[i + 1] - xs[i] + 1, 1, col);
  }
}
const ink = "#10132d",
  white = "#fff8db",
  gold = "#ffcb56",
  red = "#ed3c45",
  navy = "#233766",
  teal = "#138592",
  ice = "#7bf7ff",
  skin = "#ffd09a";
function outline(can) {
  const copy = sheet(can.width, can.height),
    d = copy.getContext("2d");
  for (const [x, y] of [
    [0, 1],
    [1, 0],
    [-1, 0],
    [0, -1],
  ])
    d.drawImage(can, x, y);
  d.globalCompositeOperation = "source-in";
  d.fillStyle = ink;
  d.fillRect(0, 0, can.width, can.height);
  d.globalCompositeOperation = "source-over";
  d.drawImage(can, 0, 0);
  return copy;
}
function person(n) {
  let back = n === 4 || n === 5;
  if (back) n -= 4;
  const girl = n === 1 || n === 6 || n === 7,
    mage = n === 1 || n === 7,
    old = n === 2,
    small = n === 6;
  const [shade, base, hi, hair, hairLite, trim] = {
    0: ["#17204e", "#284882", "#4778b8", "#101633", "#324474", red],
    1: ["#144365", teal, "#55d5bc", "#b29abc", "#fff7da", white],
    2: ["#192957", "#285992", "#67a4cc", "#9cb3c7", white, "#904b38"],
    6: ["#ab5040", "#f49b3e", "#ffe978", "#793345", "#d1753f", white],
    7: ["#4a306b", "#9360c7", "#deb6ff", "#3e4e99", "#80c7ed", gold],
  }[n] || ["#784437", red, gold, "#763836", gold, white];
  if (small) c.translate(0, 4);
  if (mage) oval(20, 20, 11, 12, hair);
  if (!n) {
    poly("#972649", 17, 17, 10, 19, 3, 16, 6, 20, 1, 21, 11, 24);
    line(4, 19, 12, 21, red, 2);
  }
  for (const x of [14, 22]) {
    rect(x, 29, 5, 8, ink);
    rect(x + 1, 33, 4, 3, "#924631");
    rect(x, 33, 5, 1, gold);
    rect(x + 1, 36, 5, 2, "#572e36");
  }
  poly(shade, 15, 17, 25, 17, 32, 33, 11, 33);
  poly(base, 16, 17, 24, 18, 28, 32, 13, 31);
  poly(hi, 23, 20, 24, 21, 26, 30, 25, 31);
  if (girl) poly(white, 20, 20, 24, 21, 29, 32, 17, 32);
  rect(13, 31, 15, 1, gold);
  if (!girl) {
    rect(15, 26, 12, 3, "#663431");
    rect(21, 26, 3, 2, gold);
    line(16, 20, 23, 26, "#b27545", 2);
  }
  for (const x of [12, 26]) {
    oval(x, 24, 3, 4, shade);
    rect(x - 2, 22, 5, 4, base);
    rect(x - 2, 22, 4, 1, hi);
    rect(x - 2, 26, 5, 1, gold);
    rect(x - 1, 27, 4, 3, skin);
  }
  if (!n && !back) {
    line(27, 30, 37, 18, navy, 3);
    line(27, 29, 37, 17, "#95d9f5", 2);
    line(29, 27, 38, 16, white);
    line(25, 25, 30, 30, gold, 2);
  }
  if (mage && !back) {
    rect(32, 13, 2, 23, "#af7032");
    rect(32, 15, 1, 19, gold);
    oval(33, 11, 4, 5, gold);
    oval(33, 11, 3, 4, shade);
    oval(33, 11, 2, 2, ice);
    rect(33, 5, 1, 3, white);
  }
  oval(20, 19, 7, 2, trim);
  rect(17, 21, 6, 1, n === 0 ? "#921f36" : gold);
  rect(21, 19, 2, 2, gold);
  oval(20, 11, 10, 8, hair);
  oval(21, 10, 9, 7, hairLite);
  if (!back) {
    oval(21, 13, 8, 5, "#d67f6e");
    oval(22, 14, 7, 4, skin);
    for (const x of [19, 26]) {
      rect(x, 12, 2, 4, ink);
      rect(x, 12, 1, 1, white);
      rect(x - 2, 16, 2, 1, "#ee937c");
    }
    rect(12, 11, 3, 5, hairLite);
    if (old) {
      oval(22, 18, 5, 3, white);
      rect(21, 17, 3, 1, hair);
    }
  }
  for (let j = 0; j < 5; j++) {
    const x = j * 4 + 12,
      y = 13 - (j % 3) * 2;
    poly(hairLite, x - 1, 7, x + 4, 6, x - 1, y, x - 2, y - 2);
  }
  if (mage) {
    line(12, 8, 21, 10, gold);
    line(21, 10, 29, 8, gold);
    rect(21, 9, 2, 2, "#42b7e4");
    for (const x of [11, 29]) line(x, 10, x - 1, 21, hairLite, 2);
  }
  if (!n) {
    for (const [x, y] of [
      [8, 7],
      [14, 2],
      [20, 1],
      [28, 3],
      [33, 9],
    ])
      poly(hair, x, y, 22, 7, 18, 13);
    oval(21, 8, 8, 3, hair);
    line(15, 6, 20, 4, hairLite, 2);
    line(24, 5, 27, 7, hairLite);
    line(18, 9, 16, 14, hair, 2);
    if (!back)
      for (const x of [19, 26]) {
        rect(x, 13, 2, 3, ink);
        rect(x, 13, 1, 1, white);
      }
  }
  if (old) {
    oval(19, 6, 10, 5, base);
    rect(10, 7, 22, 3, shade);
    rect(10, 7, 19, 1, hi);
    rect(20, 4, 3, 3, gold);
  }
  if (small) {
    for (let x of [10, 30]) {
      oval(x, 16, 2, 5, hair);
      rect(x - 1, 13, 4, 2, red);
    }
  }
}
function beast(n) {
  const bat = n === 10,
    dragon = n === 13,
    boss = n === 15,
    knight = n === 14,
    stag = n === 12,
    fox = n === 9;
  const dark = dragon || bat || boss ? "#4f277c" : fox ? "#9a3441" : "#245583",
    main = dragon || bat || boss ? "#9050b6" : fox ? "#ef5c31" : "#45aacc",
    hi = dragon || bat ? "#e688ee" : fox ? gold : ice;
  if (bat || dragon || knight) {
    for (let j = 0; j < 2; j++) {
      c.save();
      if (j) {
        c.translate(39, 0);
        c.scale(-1, 1);
      }
      poly(knight ? "#afa6d6" : dark, 19, 17, 7, 5, 1, 3, 3, 11, 1, 21, 6, 18, 9, 24, 12, 21, 17, 26);
      for (let i = 0; i < 3; i++)
        poly(knight ? white : main, 17, 18, 3 + 4 * i, 6 + 3 * i, 4 + 3 * i, 16 + 2 * i);
      line(3, 5, 15, 15, knight ? gold : hi);
      c.restore();
    }
  }
  if (n === 8 || bat) {
    oval(20, 27, bat ? 9 : 15, 10, dark);
    oval(20, 25, bat ? 9 : 12, 9, main);
    oval(18, 23, bat ? 7 : 9, 7, hi);
    if (!bat) {
      line(20, 17, 19, 12, "#21674d", 2);
      oval(15, 11, 5, 2, "#49b760");
      oval(23, 9, 4, 3, "#a6ec52");
      oval(12, 21, 2, 1, white);
    } else for (const x of [12, 25]) poly(main, x, 20, x - 1, 10, x + 6, 18);
    for (const x of [13, 21]) {
      rect(x, 24, 3, 4, ink);
      rect(x, 24, 1, 1, white);
    }
    rect(17, 29, 3, 1, dark);
    return;
  }
  if (fox || stag || dragon) {
    if (fox || dragon) {
      poly(dark, 22, 29, 30, 19, 34, 9, 38, 16, 38, 24, 31, 31);
      poly(main, 27, 27, 34, 15, 36, 12, 37, 22, 33, 26);
      poly(hi, 31, 20, 33, 11, 38, 5, 36, 16);
    }
    for (const x of [12, 16, 24, 28]) {
      rect(x, 27, 3, 10, dark);
      rect(x, 27, 2, 8, stag ? white : main);
    }
    oval(21, 25, 11, 6, stag ? "#9ac6c6" : dark);
    oval(21, 24, 10, 5, stag ? white : main);
    oval(13, 21, 6, 9, stag ? teal : main);
    oval(12, 23, 4, 8, stag ? ice : gold);
    if (stag) {
      for (const x of [8, 16]) {
        line(x, 13, x - 3, 4, gold, 2);
        line(x, 10, x + 5, 4, gold, 2);
        line(x, 8, x - 6, 6, gold);
        rect(x + 4, 2, 1, 4, white);
      }
    }
    poly(stag ? "#bfd9dc" : dark, 4, 19, 3, 8, 11, 13, 21, 8, 18, 20);
    oval(11, 17, 7, 5, stag ? white : main);
    oval(7, 20, 5, 2, stag ? white : hi);
    rect(2, 19, 3, 2, ink);
    rect(8, 15, 3, 3, ink);
    rect(8, 15, 2, 1, red);
    if (dragon) {
      line(10, 13, 22, 4, hi, 2);
      line(13, 15, 23, 12, gold);
      rect(10, 21, 3, 2, white);
    }
    return;
  }
  if (n === 11) {
    for (const [x, y] of [
      [20, 18],
      [7, 21],
      [31, 19],
      [13, 30],
      [26, 30],
    ]) {
      oval(x, y, 6, 7, dark);
      poly(main, x - 6, y - 3, x, y - 10, x + 5, y - 5, x + 3, y + 3, x - 6, y + 1);
      poly(hi, x - 6, y - 3, x, y - 10, x + 1, y - 2);
      line(x - 5, y - 4, x, y - 9, white);
    }
    oval(19, 14, 7, 5, ink);
    rect(14, 13, 9, 2, gold);
    rect(17, 12, 2, 4, white);
    return;
  }
  const armor = boss ? navy : white;
  poly(dark, 15, 12, 28, 13, 37, 36, 24, 33, 18, 37, 4, 35);
  for (let j = 0; j < 3; j++) line(18 + 3 * j, 17, 10 + 11 * j, 33, main, 2);
  oval(20, 23, 7, 10, ink);
  oval(20, 20, 7, 6, armor);
  for (const x of [11, 28]) {
    oval(x, 19, 5, 4, gold);
    oval(x, 18, 4, 3, armor);
    rect(x - 2, 23, 4, 5, armor);
  }
  oval(20, 10, 7, 7, armor);
  rect(14, 9, 11, 5, ink);
  rect(15, 11, 8, 1, boss ? red : ice);
  for (const x of [12, 18, 25]) poly(gold, x, 2, x + 1, 7, x + 4, 7);
  rect(13, 7, 14, 2, gold);
  rect(18, 6, 3, 3, red);
  oval(20, 19, 2, 3, boss ? red : teal);
  line(3, 9, 10, 31, boss ? red : ice, 3);
  line(3, 8, 9, 25, white);
  line(5, 27, 14, 24, gold, 2);
}
const spriteSheets = Array.from({ length: 16 }, (_, i) => {
  const temp = sheet(40, 40);
  c = temp.getContext("2d");
  i < 8 ? person(i) : beast(i);
  return outline(temp);
});
const sprites = spriteSheets.map((s) => s.toDataURL());
function tree(x, y, forest = false) {
  oval(x, y, 28, 9, "#06253559");
  rect(x - 5, y - 40, 11, 40, "#412f37");
  rect(x - 2, y - 32, 5, 31, "#7f513e");
  for (let j = -2; j <= 2; j++) line(x, y - 15, x + j * 6, y, "#563b38", 2);
  const greens = forest
    ? ["#092d46", "#094350", "#146457", "#238865", "#55ae5c", "#9ddf72"]
    : ["#163e4c", "#205446", "#31723d", "#52923a", "#8ab638", "#c6dc52"];
  for (let i = 0; i < 3; i++) {
    const a = x + (i === 0 ? -14 : i === 1 ? 13 : 0),
      b = y - 23 - (i === 2 ? 23 : 3);
    oval(a, b, 19, 17, greens[0]);
    for (let j = 0; j < 18; j++) {
      const u = a + rnd(29) - 14,
        v = b + rnd(22) - 14;
      oval(u, v, 8, 7, greens[1]);
      oval(u, v - 3, 7, 5, greens[2]);
      oval(u - 2, v - 5, 5, 3, greens[3]);
    }
    for (let j = 0; j < 50; j++) {
      const u = a + rnd(34) - 18,
        v = b + rnd(18) - 18;
      rect(u, v, rnd(5) + 2, 2, greens[3 + rnd(3)]);
      rect(u + 3, v - 2, 3, 2, greens[4]);
    }
  }
}
function water(x, y, w, h) {
  const grad = c.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, "#29c4bd");
  grad.addColorStop(0.3, "#118eaf");
  grad.addColorStop(1, "#164d8c");
  rect(x, y, w, h, grad);
  for (let i = 0; i < (w * h) / 40; i++) {
    const u = x + rnd(w - 10),
      v = y + rnd(h);
    rect(u, v, 3 + rnd(8), 1, ["#9aefdf99", "#09377277", "#a7f4ed44"][rnd(3)]);
  }
}
function windowArt(x, y) {
  rect(x - 2, y - 2, 19, 23, "#6a3b3e");
  rect(x, y, 15, 19, "#31304a");
  rect(x + 2, y + 2, 11, 15, "#ffab50");
  rect(x + 2, y + 2, 11, 10, "#ffe792");
  rect(x + 6, y, 2, 19, "#512b32");
  rect(x, y + 8, 15, 2, "#512b32");
  rect(x - 4, y + 18, 23, 3, "#a95435");
}
function house(x, y, store) {
  oval(x, y, 75, 10, "#37342c44");
  rect(x - 65, y - 57, 130, 56, "#7a4636");
  rect(x - 61, y - 48, 122, 43, "#edb572");
  rect(x - 61, y - 40, 122, 33, "#ffdd99");
  for (let a = -48; a <= 48; a += 24) rect(x + a, y - 47, 4, 43, "#a15e36");
  rect(x - 13, y - 32, 26, 32, "#4a2832");
  rect(x - 10, y - 30, 20, 29, "#743635");
  rect(x + 6, y - 16, 2, 3, gold);
  windowArt(x - 47, y - 32);
  windowArt(x + 33, y - 32);
  rect(x - 45, y - 105, 15, 44, "#71363b");
  rect(x - 47, y - 106, 19, 6, "#f19b5e");
  for (let i = 0; i < 7; i++) {
    const w = 48 + i * 4;
    rect(x - w, y - 90 + 6 * i, w * 2, 10, "#58273a");
    rect(x - w + 2, y - 90 + 6 * i, w * 2 - 4, 6, store ? "#176486" : "#bd4136");
    for (let j = 0; j < 2 * w - 6; j += 9) {
      rect(x - w + j + 2, y - 90 + 6 * i, 7, 4, store ? "#3091ab" : "#e96837");
      rect(x - w + j + 3, y - 90 + 6 * i, 5, 1, store ? "#77dcd9" : "#f89b4c");
    }
  }
  poly("#662c32", x - 29, y - 46, x, y - 79, x + 29, y - 46);
  poly("#ffcf79", x - 22, y - 48, x, y - 72, x + 22, y - 48);
  oval(x, y - 57, 6, 6, "#6b3836");
  oval(x, y - 57, 4, 4, "#f9b239");
  if (store) {
    for (let i = 0; i < 9; i++) {
      rect(x - 45 + 10 * i, y - 42, 10, 14, i % 2 ? "#d33632" : white);
      oval(x - 40 + i * 10, y - 29, 5, 3, i % 2 ? "#af282f" : "#fad998");
    }
  } else {
    line(x - 23, y - 46, x, y - 74, "#cb4635", 3);
    line(x, y - 74, x + 23, y - 46, "#e96036", 3);
  }
  for (const a of [-60, 54]) {
    rect(x + a, y - 12, 12, 12, "#af5436");
    oval(x + a + 5, y - 12, 9, 5, "#578e37");
    for (let k = 0; k < 12; k++) rect(x + a - 2 + rnd(14), y - rnd(7) - 12, 3, 3, k % 2 ? red : white);
  }
}
function stone(x, y, h, purple = false) {
  const pal = purple
    ? ["#382c75", "#763ca7", "#aa63c5", "#ffbefa"]
    : ["#134274", "#17699e", "#39ccdc", "#c6fff9"];
  let w = Math.round(h / 4);
  poly(pal[0], x - w, y - 5, x - w, y - h * 0.7, x, y - h, x + w, y - h * 0.7, x + w, y - 6, x, y);
  poly(pal[1], x, y - 3, x, y - h + 2, x + w - 2, y - h * 0.7, x + w - 2, y - 7);
  poly(pal[2], x - w + 1, y - 6, x - w + 1, y - h * 0.7, x, y - h + 2, x - 2, y - 4);
  line(x - w + 1, y - h * 0.7, x, y - h, pal[3], 2);
  line(x - w + 1, y - 9, x - w + 1, y - h * 0.7, pal[2]);
}
function arch(x, y, palace = false) {
  const co = palace ? "#b9c7eb" : "#668882",
    lit = palace ? white : "#a2b797";
  oval(x, y - 24, 36, 34, co);
  rect(x - 36, y - 24, 73, 25, co);
  oval(x, y - 23, 25, 25, ink);
  rect(x - 25, y - 23, 51, 24, ink);
  for (let i = 0; i < 18; i++) {
    const a = (Math.PI * i) / 17;
    line(
      x - 27 * Math.cos(a),
      y - 23 - 27 * Math.sin(a),
      x - 36 * Math.cos(a),
      y - 23 - 36 * Math.sin(a),
      lit,
      2,
    );
  }
  for (const u of [x - 37, x + 26]) {
    rect(u, y - 25, 12, 24, lit);
    rect(u - 2, y - 27, 16, 5, co);
    rect(u - 3, y - 6, 18, 7, co);
  }
  for (let i = 0; i < 6; i++) rect(x - 22 - i, y - i * 3, 45 + 2 * i, 2, i % 2 ? co : "#425373");
  oval(x, y - 52, 5, 7, gold);
  oval(x, y - 52, 3, 5, teal);
}
function flowers(x, y) {
  for (let i = 0; i < 5; i++) {
    let a = x + rnd(19) - 9,
      d = y - rnd(11);
    line(a, d, a - 2, d + 4, "#286245", 2);
    rect(a, d, 3, 2, rnd(2) ? white : gold);
  }
}
function terrain() {
  const m = g.map;
  seed = 33 + m;
  c = ground.getContext("2d");
  if (m <= 1) {
    rect(0, 0, 640, 360, m ? "#32865d" : "#7cad49");
    for (let j = 0; j < 2600; j++) {
      const x = rnd(640),
        y = rnd(360);
      rect(x, y, rnd(7) + 1, 2, m ? "#12534a52" : "#62834077");
      rect(x, y - 2, 2, 2, m ? "#73ca775e" : "#cee95e99");
    }
    if (!m) {
      for (let y = 48; y <= 272; y += 8)
        for (let x = 50 + rnd(10); x <= 560; x += 14) {
          if ((y < 126 && x > 350 && x < 488) || (x < 65 && y > 226) || (x > 495 && y > 219)) continue;
          rect(x, y, 14, 8, "#ba8650");
          rect(x, y, 13, 7, ["#e7b873", "#ebc682", "#e6bd79", "#deb171"][rnd(4)]);
          rect(x + 1, y, 10, 1, "#f4d895");
        }
      for (let i = 0; i < 60; i++) flowers(49 + rnd(508), 250 + rnd(35));
      for (let x = 5; x < 628; x += 35) tree(x, rnd(19) + 49);
      for (let y = 88; y < 259; y += 50) {
        tree(22, y);
        tree(611, y + 17);
      }
      house(120, 107, false);
      house(292, 106, true);
      arch(515, 75);
      // Harbour light
      oval(424, 115, 43, 9, "#46563370");
      poly("#b26653", 390, 114, 405, 29, 438, 29, 455, 114);
      poly("#ffe3ae", 392, 112, 406, 29, 430, 29, 441, 112);
      rect(399, 63, 45, 15, "#d94c36");
      rect(404, 14, 34, 24, ink);
      rect(407, 15, 27, 18, gold);
      rect(416, 15, 10, 18, white);
      poly("#b93735", 395, 16, 421, -4, 446, 16);
      rect(397, 35, 49, 5, "#72373b");
      windowArt(412, 85);
      water(0, 282, 640, 78);
      for (let x = 0; x < 640; x += 16) {
        rect(x, 275, 16, 14, "#673c35");
        rect(x, 275, 15, 9, "#986745");
        rect(x, 275, 14, 3, "#edbc71");
        rect(x, 289, rnd(15), 1, "#ffffffaa");
      }
      for (let i = 0; i < 12; i++) {
        rect(252, 269 + 8 * i, 111, 8, "#643532");
        rect(253, 269 + 8 * i, 109, 6, "#c58446");
        rect(256, 269 + 8 * i, rnd(58) + 28, 1, "#e7b56b");
      }
      for (let x = 20; x < 640; x += 32)
        if (x < 254 || x > 363) {
          rect(x, 266, 6, 16, "#754138");
          oval(x + 3, 266, 4, 2, "#ffbf76");
        }
      poly("#542c3b", 386, 309, 473, 309, 456, 330, 402, 330);
      rect(391, 310, 75, 5, "#c9873c");
      rect(423, 259, 3, 52, "#6e3738");
      poly(white, 420, 260, 392, 302, 420, 302);
      poly("#ec5745", 428, 266, 428, 302, 457, 302);
      for (let i = 0; i < 12; i++) flowers(375 + rnd(110), 113 + rnd(15));
    } else {
      for (let k = 0; k < 530; k++) {
        let x = rnd(610),
          y = rnd(305) + 50;
        if (x < 100 || x > 529 || y < 88 || y > 286) flowers(x, y);
      }
      for (let j = 0; j < 2; j++) for (let x = 5; x <= 660; x += 32) tree(x, 33 + j * 30 + rnd(20), true);
      for (let y = 60; y < 378; y += 32) {
        tree(17 + rnd(9), y, true);
        tree(609 + rnd(28), y, true);
      }
      rect(259, 0, 60, 360, "#163e41");
      water(264, 0, 50, 360);
      for (let j = 0; j < 90; j++) {
        const y = rnd(360),
          x = rnd(2) ? 263 : 314;
        oval(x, y, 5, 4, "#145352");
        oval(x - 1, y - 2, 4, 2, "#558067");
      }
      for (let x = 242; x < 330; x += 8) {
        rect(x, 144, 8, 60, "#433532");
        rect(x, 145, 7, 57, "#ac693a");
        rect(x, 146, 2, 55, "#dfa966");
      }
      for (const y of [145, 203]) {
        rect(242, y - 6, 87, 4, "#6b422e");
        for (let x = 242; x < 332; x += 21) rect(x, y - 12, 5, 14, "#875037");
      }
      arch(524, 58);
      for (let x = 0; x < 640; x += 30) if ((x > 100 && x < 254) || x > 320) tree(x, 382 + rnd(7), true);
      for (let x = 0; x < 9; x++) {
        const p = rnd(640);
        poly("#f2ff9a12", p, 0, p + 42, 0, p - 76, 320, p - 147, 320);
      }
    }
  } else if (m === 2) {
    rect(0, 0, 640, 360, "#121932");
    for (let i = 0; i < 450; i++) {
      let x = rnd(615),
        y = rnd(330);
      oval(x, y, rnd(36) + 6, 18, ["#232954", "#303367", "#192249"][rnd(3)]);
    }
    for (let y = 56; y < 330; y += 8)
      for (let x = 46 + rnd(16); x < 585; x += 20) {
        if ((y > 300 && x > 155) || (y < 84 && x < 459) || (x < 120 && y < 98)) continue;
        rect(x, y, 20, 8, "#343560");
        rect(x, y, 19, 7, ["#474570", "#4b477b", "#484277", "#534c7e"][rnd(4)]);
        rect(x + 2, y, 14, 1, "#676292");
      }
    for (let i = 0; i < 102; i++) {
      let x = rnd(640),
        y = rnd(72);
      if (x > 470 && x < 585) continue;
      stone(x, y, 18 + rnd(65), i % 2 === 0);
    }
    for (let y = 120; y < 380; y += 32) {
      stone(26, y, 47 + rnd(38), true);
      stone(600, y, 32 + rnd(68));
    }
    for (let x = 176; x < 622; x += 17) stone(x, 373 + rnd(25), 35 + rnd(49), x % 3 === 0);
    arch(534, 66);
  } else {
    rect(0, 0, 640, 360, "#142a61");
    for (let i = 0; i < 460; i++) rect(rnd(640), rnd(250), 1, 1, white);
    for (let i = 0; i < 210; i++) {
      let x = rnd(640),
        y = rnd(258) + 118;
      oval(x, y, 28, 20, "#355292");
      oval(x, y - 9, 26, 16, "#5476b5");
      oval(x - 3, y - 16, 20, 13, "#8db0d1");
    }
    for (let y = 52; y < 360; y += 16)
      for (let x = 64; x < 576; x += 32) {
        if ((y < 101 && x < 222) || (y < 101 && x > 414) || (y > 311 && (x < 248 || x > 366))) continue;
        rect(x, y, 32, 16, "#69759b");
        rect(x, y, 31, 15, (x / 32 + (y - 52) / 16) % 2 ? "#abb9dd" : "#9fadd1");
        rect(x + 1, y, 30, 1, "#cde1ec");
      }
    for (let i = 0; i < 9; i++) {
      const r = 105 - (i % 3) * 3 - Math.floor(i / 3) * 21;
      for (let a = 0; a < 6.29; a += 0.008)
        rect(320 + r * Math.cos(a), 195 + r * 0.66 * Math.sin(a), 1, 1, i % 3 === 0 ? "#8d6b58" : gold);
    }
    for (const x of [81, 558, 192, 447]) {
      for (const y of x === 81 || x === 558 ? [122, 222, 312] : [103]) {
        rect(x - 16, y - 8, 32, 10, navy);
        rect(x - 12, y - 98, 24, 92, "#7480ae");
        rect(x - 11, y - 97, 16, 90, "#dfe9ff");
        for (let j = -8; j < 10; j += 5) rect(x + j, y - 92, 2, 84, "#aab1cd");
        for (const v of [y - 11, y - 92]) {
          rect(x - 17, v, 34, 5, "#875431");
          rect(x - 16, v, 32, 3, gold);
        }
      }
    }
    for (let i = 0; i < 9; i++) {
      rect(226 - i, 48 + i * 6, 188 + 2 * i, 6, "#7279ab");
      rect(226 - i, 48 + i * 6, 188 + 2 * i, 2, "#dbc994");
    }
    arch(320, 66, true);
  }
  const shade = c.createRadialGradient(320, 180, 95, 320, 180, 363);
  shade.addColorStop(0, "#00000000");
  shade.addColorStop(1, m === 1 ? "#021332ad" : "#00153677");
  rect(0, 0, 640, 360, shade);
}
// Rectangles describe traversable floor, including narrow entrances and the bridge.
const floors = [
  [
    [99, 224, 1110, 541],
    [980, 140, 1083, 250],
    [514, 530, 718, 673],
  ],
  [
    [92, 177, 506, 587],
    [492, 305, 672, 390],
    [650, 160, 1150, 590],
    [991, 110, 1084, 186],
  ],
  [
    [100, 181, 1152, 580],
    [880, 128, 1134, 252],
    [95, 548, 266, 632],
  ],
  [
    [205, 218, 1076, 590],
    [440, 132, 840, 272],
    [558, 556, 746, 672],
  ],
];
function pass(x, y) {
  return floors[g.map].some(([l, t, r, d]) => x >= l && x <= r && y >= t && y <= d);
}
function clearWay(a, d) {
  const steps = Math.ceil(gap(a, d) / 6);
  for (let i = 1; i <= steps; i++)
    if (!pass(a[0] + ((d[0] - a[0]) * i) / steps, a[1] + ((d[1] - a[1]) * i) / steps)) return false;
  return true;
}
function pathTo(x, y) {
  let aim = [x, y],
    best = Infinity;
  for (const [l, t, r, d] of floors[g.map]) {
    const a = [clamp(x, l, r), clamp(y, t, d)],
      distance = gap(a, [x, y]);
    if (distance < best) {
      best = distance;
      aim = a;
    }
  }
  if (clearWay(g.pos, aim)) return [aim];
  const open = [{ point: g.pos }],
    seen = new Set();
  for (let h = 0; h < open.length; h++) {
    const from = open[h],
      p = from.point;
    if (clearWay(p, aim)) {
      const route = [aim];
      let via = from;
      while (via.from) {
        if (!clearWay(route[0], via.from.point)) route.unshift(via.point);
        via = via.from;
      }
      return route;
    }
    for (const [a, d] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
      [1, 1],
      [-1, 1],
      [1, -1],
      [-1, -1],
    ]) {
      const u = p[0] + a * 18,
        v = p[1] + d * 18,
        k = Math.round(u) + Math.round(v) * 1280;
      if (pass(u, v) && !seen.has(k) && clearWay(p, [u, v])) {
        seen.add(k);
        open.push({ point: [u, v], from });
      }
    }
  }
  return [];
}
const loc = (node) => [node[2], node[3]];
function closest() {
  const [p] = nodes().sort((a, b) => gap(loc(a), g.pos) - gap(loc(b), g.pos));
  return p && gap(loc(p), g.pos) < 101 ? p : null;
}
function moveTo(x, y, node) {
  walk.target = node;
  walk.path = pathTo(x, y);
}
let nearId;
function step(dt) {
  const held = walk.held;
  const axis = (k, v) => +(held.has(k) || held.has(v));
  let a = axis("d", "arrowright") - axis("a", "arrowleft"),
    d = axis("s", "arrowdown") - axis("w", "arrowup");
  const old = [...g.pos];
  let speed = dt * 330;
  if (a || d) {
    walk.target = null;
    walk.path = [];
  } else if (walk.path.length) {
    const dest = walk.path[0],
      dist = gap(g.pos, dest);
    if (walk.target && gap(loc(walk.target), g.pos) < 69 && clearWay(g.pos, dest) && walk.path.length === 1) {
      interact(walk.target);
      return;
    }
    a = dest[0] - old[0];
    d = dest[1] - old[1];
    if (dist <= speed) {
      speed = dist;
      walk.path.shift();
    }
  } else if (walk.target) {
    interact(walk.target);
    return;
  }
  const len = Math.hypot(a, d) || 1;
  const u = old[0] + (a * speed) / len,
    v = old[1] + (d * speed) / len;
  if (pass(u, v)) g.pos = [u, v];
  else if (pass(u, old[1])) g.pos[0] = u;
  else if (pass(old[0], v)) g.pos[1] = v;
  walk.moving = gap(old, g.pos) > 0.1;
  if (walk.moving) {
    if (Math.abs(a) > 0.1) walk.face = Math.sign(a);
    walk.back = d < 0 && Math.abs(d) > Math.abs(a);
    if (!walk.trail.length || gap(walk.trail[0], old) > 5) {
      walk.trail.unshift(old);
      walk.trail.length = Math.min(walk.trail.length, 11);
    }
    const contact = nodes().find(
      (n) =>
        ["fight", "boss"].includes(n[4]) &&
        gap(loc(n), g.pos) < 41 &&
        !((n[0] === "drake" && !flags("puzzle")) || (n[0] === "king" && !flags("angel"))),
    );
    if (contact) {
      interact(contact);
      return;
    }
  }
  const p = closest(),
    dest = $("hud").querySelector(".near");
  if (dest && (p?.[0] !== nearId || (p && !dest.innerHTML))) {
    nearId = p?.[0];
    dest.innerHTML = p ? btn("interact", "<kbd>E</kbd> " + p[1], "", false, "") : "";
  }
}
function shadow(x, y, r) {
  ctx.fillStyle = "#07122e66";
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 0.31, 0, 0, Math.PI * 2);
  ctx.fill();
}
function actor(pic, x, y, size, t, flip = 1, walking = false) {
  shadow(x, y, size * 0.28);
  const bob = walking ? Math.abs(Math.sin(t * 0.014)) * 8 : Math.sin(t * 0.003 + pic) * 2;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y - bob));
  ctx.scale(flip, 1);
  if (walking) ctx.rotate(Math.sin(t * 0.014) * 0.055);
  ctx.drawImage(spriteSheets[pic], -size / 2, -size + 4, size, size);
  ctx.restore();
}
function tag(x, y, name, col) {
  ctx.save();
  ctx.font = "bold 18px Microsoft YaHei,sans-serif";
  ctx.textAlign = "center";
  const w = ctx.measureText(name).width + 21;
  ctx.fillStyle = "#031328e8";
  ctx.strokeStyle = col;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - 23, w, 30, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = col;
  ctx.fillText(name, x, y - 1);
  ctx.restore();
}
function mark(n, t) {
  const [id, name, x, y, type, k] = n,
    dy = Math.sin(t * 0.004 + x) * 3;
  let h = 64,
    col = "#ffdfa0",
    label = name;
  const monster = type === "boss" || type === "fight";
  if (monster || type === "npc") {
    h = monster ? (type === "boss" ? 108 : 76) : 80;
    if (id === "king") h = 96;
    actor(monster ? foeTypes[k[0]][1] : k, x, y, h, t);
    if (monster) {
      col = "#ffb4a1";
      label = (type === "boss" ? "◆ " : "") + name;
    }
    if ((id === "elder" && !g.q) || (id === "kid" && !flags("gift"))) label = "！" + name;
  } else {
    shadow(x, y, 24);
    c = ctx;
    h = 48;
    if (type === "chest") {
      rect(x - 25, y - 30, 50, 32, ink);
      rect(x - 22, y - 29, 44, 28, "#ac4730");
      rect(x - 23, y - 26, 46, 8, "#ec7634");
      rect(x - 23, y - 18, 46, 4, ink);
      for (const j of [-21, 15]) rect(x + j, y - 30, 6, 30, gold);
      rect(x - 6, y - 20, 12, 10, gold);
      if (flags(id)) {
        rect(x - 22, y - 30, 44, 19, ink);
        return;
      }
      h = 42;
    } else if (type === "letter" || type === "shell") {
      oval(x, y - 20, 24, 18, "#ffffd24f");
      rect(x - 17, y - 28 + dy, 34, 22, white);
      line(x - 17, y - 28 + dy, x, y - 14 + dy, "#9b7545", 2);
      line(x + 16, y - 28 + dy, x, y - 14 + dy, "#9b7545", 2);
      oval(x, y - 15 + dy, 4, 4, red);
      if (type === "shell") {
        oval(x, y - 19, 22, 13, "#e385ad");
        for (let j = -2; j < 3; j++) line(x, y - 5, x + j * 8, y - 28, white, 3);
      }
      h = 45;
    } else if (type === "spring") {
      oval(x, y - 8, 36, 15, navy);
      oval(x, y - 12, 36, 15, "#adcae0");
      oval(x, y - 13, 29, 11, "#189abb");
      oval(x, y - 13, 24, 7, ice);
      stone(x, y - 18 + dy, 39);
      h = 65;
      col = ice;
    } else if (type === "rune" || type === "poem") {
      const lit = g.runes.includes(k);
      rect(x - 24, y - 8, 48, 10, navy);
      rect(x - 18, y - 45, 36, 40, "#1f284a");
      rect(x - 15, y - 42, 30, 34, "#535484");
      col = lit ? gold : ice;
      if (type === "rune") {
        oval(x, y - 24, 9, 9, col);
        if (k === 1) oval(x + 4, y - 28, 8, 7, "#535484");
        if (k === 2) {
          rect(x - 12, y - 25, 25, 3, col);
          rect(x - 2, y - 37, 4, 26, col);
        }
      } else for (let j = 0; j < 3; j++) rect(x - 9, y - 34 + j * 7, 18, 2, gold);
      h = 53;
    } else {
      col = type === "back" ? "#d6eafa" : gold;
      poly(col, x - 11, y - 23 + dy, x, y - 16 + dy, x + 11, y - 23 + dy, x, y - 6 + dy);
      h = 39;
    }
  }
  tag(x, Math.max(102, y - h - 8 + dy), label, col);
}
// Local light and ripples are rendered at screen resolution over the static tile layer.
function sceneLight(t) {
  function halo(x, y, r, col) {
    const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, col);
    grad.addColorStop(1, "#040e2100");
    ctx.fillStyle = grad;
    ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  if (g.map === 0) {
    halo(841, 42, 151, "#ffb43e88");
    for (const x of [161, 318, 507, 664]) halo(x, 170, 58, "#ff912745");
  }
  if (g.map < 2) {
    for (let i = 0; i < 60; i++) {
      let x, y;
      if (g.map === 0) {
        x = (i * 71) % 1280;
        y = 583 + ((i * 47) % 134);
        if (x > 496 && x < 962) continue;
      } else {
        x = 536 + ((i * 53) % 82);
        y = (i * 71 + t * 0.033) % 720;
        if (y > 258 && y < 405) continue;
      }
      ctx.fillStyle = "rgba(189,248,255," + (0.25 + 0.24 * Math.sin(t * 0.003 + i * 3)) + ")";
      ctx.fillRect(Math.floor(x + Math.sin(i + t * 0.002) * 4), Math.floor(y), 6 + (i % 15), 2);
    }
  }
  if (g.map === 1) halo(180, 230, 335, "#ffdf5526");
  if (g.map === 2) {
    for (let i = 0; i < 12; i++)
      halo(
        (i * 132) % 1280,
        i % 2 ? 32 : 690,
        110 + 20 * Math.sin(i + t * 0.0016),
        i % 3 ? "#7143fc3c" : "#07caf858",
      );
  }
  if (g.map === 3) halo(640, 180, 235, "#ffbc4c64");
  ctx.restore();
}
function frameField(t) {
  ctx.imageSmoothingEnabled = false;
  if (mode === "battle") {
    ctx.drawImage(ground, 83, 61, 472, 248, 0, 0, 1280, 720);
    return;
  }
  ctx.drawImage(ground, 0, 0, 1280, 720);
  sceneLight(t);
  const [x, y] = g.pos;
  if (walk.path.length) {
    const [u, v] = walk.path.at(-1);
    ctx.strokeStyle = white;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(u, v, 18, 8, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  const follow = walk.trail.at(-1) || [pass(x - 56, y + 22) ? x - 56 : x + 56, y + 22];
  const queue = nodes().map((n) => [n[3], () => mark(n, t)]);
  queue.push(
    [y, () => actor(walk.back ? 4 : 0, x, y, 86, t, walk.face, walk.moving)],
    [follow[1], () => actor(walk.back ? 5 : 1, ...follow, 78, t + 110, walk.face, walk.moving)],
  );
  queue.sort((a, d) => a[0] - d[0]).forEach((row) => row[1]());
  if (mode === "field") {
    c = ctx;
    poly("#102345", x - 11, y - 100, x + 11, y - 100, x, y - 87);
    poly("#fff6c1", x - 9, y - 100, x + 9, y - 100, x, y - 90);
  }
}
const sparks = Array.from({ length: 100 }, () => [
  Math.random(),
  Math.random(),
  Math.random(),
  Math.random(),
]);
function effects(t) {
  const w = fx.canvas.width,
    h = fx.canvas.height,
    home = mode === "title" || mode === "end";
  fx.clearRect(0, 0, w, h);
  if (modal) return;
  for (let i = 0; i < (home ? 96 : 40); i++) {
    let [x, y, s, p] = sparks[i];
    const glow = Math.sin(t * (0.0014 + s * 0.001) + p * 31);
    if (!home || y > 0.55) {
      y = (y + 1 - ((t * (s + 1) * 0.000018) % 1)) % 1;
      x += 0.015 * Math.sin(t * 0.001 + p * 33);
    }
    if (home && x < 0.43 && y > 0.14 && y < 0.86) continue;
    x *= w;
    y *= h;
    fx.globalAlpha = 0.44 + 0.4 * glow;
    const r = 1 + s * 2;
    fx.fillStyle = home || g?.map === 0 ? "#ffe8a2" : "#a0fff8";
    fx.fillRect(x, y, r, r);
    if (s > 0.78) {
      fx.fillRect(x + r * 0.32, y - r, r * 0.35, r * 3);
      fx.fillRect(x - r, y + r * 0.32, r * 3, r * 0.35);
    }
  }
  if (home) {
    const part = (t % 7100) / 1300;
    if (part < 1) {
      const x = w * (0.83 - part * 0.42),
        y = h * (part * 0.36 - 0.11);
      fx.globalAlpha = Math.sin(part * Math.PI);
      const grad = fx.createLinearGradient(x, y, x + w * 0.13, y - h * 0.11);
      grad.addColorStop(0, white);
      grad.addColorStop(1, "#70dfff00");
      fx.strokeStyle = grad;
      fx.beginPath();
      fx.moveTo(x, y);
      fx.lineTo(x + w * 0.13, y - h * 0.11);
      fx.lineWidth = 2;
      fx.stroke();
    }
  }
  fx.globalAlpha = 1;
}
let last = 0;
function animate(t) {
  const dt = Math.min(0.043, (t - last) / 1000);
  last = t;
  if (!modal && mode === "field") step(dt);
  if (mode !== "title" && mode !== "end" && !modal) frameField(t);
  effects(t);
  requestAnimationFrame(animate);
}
