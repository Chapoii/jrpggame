"use strict";
const $ = (id) => document.getElementById(id);
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
const gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const mem = {};
let storageOK = true;
function read(key) {
  if (key in mem) return structuredClone(mem[key]);
  try {
    return JSON.parse(localStorage.getItem("tide1." + key));
  } catch {
    storageOK = false;
    return mem[key] || null;
  }
}
function write(key, value) {
  mem[key] = JSON.parse(JSON.stringify(value));
  try {
    localStorage.setItem("tide1." + key, JSON.stringify(value));
  } catch {
    storageOK = false;
  }
}
const prefs = { music: 5, sfx: 6, speed: 1, easy: false, mute: false, ...read("settings") };
let mode = "title",
  g = null,
  talk = null,
  b = null,
  modal = null,
  endKey = "",
  startTime = 0;
const walk = { target: null, path: [], face: 1, back: false, moving: false, trail: [], held: new Set() };
const flags = (k) => !!g.flags[k];
function resetWalk() {
  walk.target = null;
  walk.path = [];
  walk.moving = false;
  walk.held.clear();
}
function fresh() {
  return {
    v: 1,
    q: 0,
    map: 0,
    pos: [...maps[0].spawn],
    flags: {},
    runes: [],
    gold: 42,
    xp: 0,
    hp: heroes.map((h) => h.hp),
    mp: heroes.map((h) => h.mp),
    sync: 0,
    bag: { berry: 4, dew: 2, leaf: 1 },
    gear: [
      ["", ""],
      ["", ""],
    ],
    wins: 0,
    seconds: 0,
  };
}
function play(save) {
  g = save || fresh();
  startTime = performance.now();
  $("title").hidden = true;
  $("stage").hidden = false;
  enter(g.map, g.pos);
  if (!save)
    say(prologue, () => {
      autoSave();
      guide();
    });
  else if (g.q === 4 && !flags("returning")) chooseEnd();
  else toast("已回到" + maps[g.map].name);
}
function elapsed() {
  return g.seconds + Math.floor((performance.now() - startTime) / 1000);
}
function clockText(t) {
  return [Math.floor(t / 60), t % 60].map((x) => String(x).padStart(2, "0")).join(":");
}
function saveTo(slot) {
  write("save" + slot, { ...g, seconds: elapsed(), date: Date.now() });
  if (!storageOK) toast("浏览器限制本地存储，存档仅本次有效");
}
function autoSave() {
  saveTo(0);
}
function level(xp = g.xp) {
  return xpSteps.reduce((l, n, i) => (xp >= n ? i : l), 1);
}
function stat(i, attr) {
  const rate = { hp: 15, mp: 4, atk: 4, def: 2 };
  return (
    heroes[i][attr] +
    rate[attr] * (level() - 1) +
    g.gear[i].reduce((s, id) => s + (goods[id]?.[attr] || 0), 0)
  );
}
function rest() {
  for (let i = 0; i < 2; i++) {
    g.hp[i] = stat(i, "hp");
    g.mp[i] = stat(i, "mp");
  }
}
function add(id, n = 1) {
  g.bag[id] = (g.bag[id] || 0) + n;
}
function canUse(id, i) {
  const item = goods[id];
  return (
    g.bag[id] > 0 &&
    (item.revive ? !g.hp[i] : g.hp[i] > 0 && (item.hp ? g.hp[i] < stat(i, "hp") : g.mp[i] < stat(i, "mp")))
  );
}
function consume(id, i) {
  if (!canUse(id, i)) return false;
  const item = goods[id];
  if (item.revive) g.hp[i] = Math.ceil(stat(i, "hp") / 2);
  if (item.hp) g.hp[i] = Math.min(g.hp[i] + item.hp, stat(i, "hp"));
  if (item.mp) g.mp[i] = Math.min(g.mp[i] + item.mp, stat(i, "mp"));
  add(id, -1);
  return true;
}
function equip(id) {
  const it = goods[id],
    hero = it.hero;
  g.gear[hero][it.atk ? 0 : 1] = id;
}
function buy(id) {
  const it = goods[id];
  if (g.gold < it.price || (it.hero != null && g.bag[id])) return;
  g.gold -= it.price;
  add(id);
  sfx("coin");
  if (it.hero != null) {
    const attr = it.atk ? "atk" : "def",
      old = goods[g.gear[it.hero][it.atk ? 0 : 1]];
    if (!old || old[attr] < it[attr]) {
      equip(id);
      toast(heroes[it.hero].name + "已装备" + it.name);
    }
  }
  autoSave();
  panel("shop", id);
}
function say(lines, after = null) {
  hideToast();
  resetWalk();
  mode = "talk";
  talk = { lines, i: 0, after };
  dialogue();
}
function advance() {
  if (!talk || modal) return;
  if (talk.reveal) {
    talk.reveal();
    return;
  }
  if (++talk.i < talk.lines.length) {
    sfx("tap");
    dialogue();
    return;
  }
  const cb = talk.after;
  talk = null;
  $("story").innerHTML = "";
  mode = "field";
  hud();
  if (cb) cb();
}
function enter(area, pos = maps[area].spawn) {
  hideToast();
  resetWalk();
  g.map = area;
  g.flags["area" + area] = true;
  g.pos = [...pos];
  walk.trail = [];
  walk.back = true;
  walk.face = 1;
  mode = "field";
  talk = null;
  b = null;
  $("story").innerHTML = $("battle").innerHTML = "";
  terrain();
  music(maps[area].theme);
  hud();
  autoSave();
  $("stage").animate([{ opacity: 0.3 }, { opacity: 1 }], { duration: 420 });
}
const lettersFound = () => [1, 2, 3].filter((n) => flags("letter" + n)).length;
function nodes() {
  const visible = maps[g.map].nodes.filter(
    ([id, , , , kind]) => !(["fight", "boss", "shell", "letter"].includes(kind) && flags(id)),
  );
  if (g.q === 4 && g.map === 3) visible.push(["bell", "潮钟", 640, 222, "bell"]);
  return visible;
}
function currentGoal() {
  if (g.q === 4 && flags("returning")) return "回到月冠王城，敲响潮钟";
  if (g.q === 2 && flags("puzzle")) return "击败晶窟深处的翼龙";
  if (g.q === 3 && !flags("angel")) return "突破长夜禁卫的防线";
  return goals[g.q];
}
function interact(node) {
  if (mode !== "field" || modal || !node) return;
  resetWalk();
  const [id, name, , , type, n] = node;
  sfx("tap");
  if (id === "bell") {
    chooseEnd();
    return;
  }
  if (id === "elder") {
    if (!g.q) {
      g.q = 1;
      autoSave();
      say(elderTalk);
    } else say([["守灯人", "信纸能浮在水上，思念也一样。若是捡到漂流信，可千万别丢。"]]);
  }
  if (id === "kid") {
    if (flags("gift")) return say([["小满", "我把耳朵贴在贝壳上……听见了！是妈妈在喊我回家吃饭。"]]);
    if (flags("shell")) {
      g.flags.gift = true;
      add("lute");
      equip("lute");
      autoSave();
      sfx("coin");
      say(
        [
          ["小满", "你们找到了！七种颜色，一种也没少。这个给你，奶奶说它能把声音送到海的另一边。"],
          ["弥音", "海螺琴……我听见它在跟着潮水呼吸。谢谢你，小满。"],
        ],
        () => toast("获得并装备 海螺琴  ·  攻击 +9"),
      );
    } else {
      g.flags.ask = true;
      autoSave();
      say([["小满", "浪一停，我就听不见妈妈的船笛了。能帮我去森林东南边，找一枚七彩贝壳吗？"]]);
    }
  }
  if (id === "queen")
    say([
      ["王后的残影", "我在海面漂了很久。每次醒来，女儿都在给她父亲写信。"],
      ["王后的残影", "最后一封在露台的西北角。让他看看吧，总有些话，是钟声没法替人说的。"],
    ]);
  if (type === "boat")
    say([
      ["岚", "缆绳绷得像一根琴弦。"],
      ["弥音", "等潮水回来，我们乘它去看更远的海吧。"],
    ]);
  if (type === "store") panel("shop");
  if (type === "spring" || type === "inn") {
    rest();
    sfx("heal");
    autoSave();
    hud();
    toast((type === "inn" ? "在旅店歇了一会儿" : "月泉涌动") + "  ·  全队生命和灵力已恢复");
  }
  if (type === "back") enter(g.map - 1, maps[g.map - 1].back);
  if (type === "next") {
    if (g.q <= g.map)
      return toast(["先向守灯人取得钥匙", "先唤醒守在出口的白鹿", "先夺回翼龙守护的钟身"][g.map]);
    enter(g.map + 1);
  }
  if (type === "shell") {
    g.flags.shell = true;
    sfx("coin");
    autoSave();
    toast("捡到七彩贝壳  ·  交给晚钟港的小满");
  }
  if (type === "chest") {
    if (flags(id)) return toast("箱子已经空了");
    g.flags[id] = true;
    const loot = [
      ["berry", 2, 18],
      ["dew", 2, 35],
      ["blade", 1, 40],
      ["leaf", 2, 60],
    ][g.map];
    add(loot[0], loot[1]);
    g.gold += loot[2];
    if (loot[0] === "blade") equip("blade");
    sfx("coin");
    hud();
    autoSave();
    toast(
      "获得 " +
        goods[loot[0]].name +
        " ×" +
        loot[1] +
        "  ·  " +
        loot[2] +
        " 金币" +
        (loot[0] === "blade" ? "  ·  已装备" : ""),
    );
  }
  if (type === "letter") {
    g.flags[id] = true;
    autoSave();
    sfx("coin");
    hud();
    readLetter(n);
  }
  if (type === "poem")
    say([
      ["石碑", "「暮星先点灯，弯月过长桥，最后晨曦照海潮。」"],
      ["弥音", "照诗里的次序触摸三块石头，应该就能解除封印。"],
    ]);
  if (type === "rune") {
    if (flags("puzzle")) return toast("封印已经解除");
    if (n === [2, 1, 0][g.runes.length]) {
      g.runes.push(n);
      sfx("coin");
      if (g.runes.length === 3) {
        g.flags.puzzle = true;
        toast("三石共鸣  ·  翼龙的封印解除了");
        hud();
      } else toast(name + "发出清音  ·  " + g.runes.length + " / 3");
    } else {
      g.runes = [];
      sfx("bad");
      toast("微光熄灭了  ·  阅读石碑，重新点亮三块石头");
    }
    autoSave();
  }
  if (type === "boss" || type === "fight") {
    if (id === "drake" && !flags("puzzle")) return toast("晶石封印  ·  按石碑的提示点亮三块石头");
    if (id === "king" && !flags("angel")) return toast("先击败长夜禁卫，解除王座结界");
    const pre = {
      slime: [["弥音", "看它头顶的弱点。用你的焰斩试试？击中弱点还能更快积攒共鸣。"]],
      hart: [
        ["岚", "它喉咙里卡着什么……是钟舌！"],
        ["弥音", "白鹿被迷雾困住了。它低头蓄力的时候，记得防御。"],
      ],
      drake: [
        ["弥音", "翼龙把钟身盘在翅膀底下，难怪它一动，就有雷声。"],
        ["岚", "等我把它引开。你还记得我们一起练的那首曲子吗？"],
        ["弥音", "当然。攒满共鸣的时候，一起唱吧。"],
      ],
      angel: [["长夜禁卫", "王令。今日不许落幕，明日不得入城。"]],
      king: [
        ["潮王", "你们要夺走我女儿最后的一分钟吗？"],
        ["岚", "陛下，您可曾去过码头？灯塔下站满了等船的人。"],
        ["潮王", "别敲钟……只要不敲钟，她就还活着！"],
        ["弥音", "他已经听不见了。岚，我们得把那团影子从他身上赶出去。"],
      ],
    };
    if (pre[id]) say(pre[id], () => startBattle(node));
    else startBattle(node);
  }
}
function readLetter(n) {
  const [title, ...lines] = letters[n];
  say(
    lines.map((s) => [title, s]),
    () => toast("漂流信  ·  " + lettersFound() + " / 3"),
  );
}
function chooseEnd() {
  say(
    [
      ["潮王", "好安静……我好像做了一个很长的梦。"],
      ["弥音", "钟修好了。只差最后一响。"],
      ["岚", lettersFound() === 3 ? "等等。有三封信，我们应该先让您看看。" : "我们真的要让这一分钟过去吗？"],
    ],
    () => panel("choice"),
  );
}
function ending(key) {
  endKey = key;
  write("ending-" + key, true);
  sfx("heal");
  music("ending");
  const [title, ...lines] = endings[key];
  say(
    lines.map((s) => [title, s]),
    () => {
      mode = "end";
      credits();
    },
  );
}
function startBattle(node) {
  hideToast();
  mode = "battle";
  resetWalk();
  autoSave();
  music(node[4] === "boss" ? "boss" : "battle");
  b = {
    node,
    actor: 0,
    round: 1,
    guard: [false, false],
    menu: "main",
    busy: false,
    before: structuredClone(g),
    enemies: node[5].map((id, index) => {
      const [name, pic, health, atk, weak, xp, gold, move, burst] = foeTypes[id];
      const max = Math.round(health * (prefs.easy ? 0.74 : 1));
      return {
        id,
        name: name + (node[5].filter((v) => v === id).length > 1 ? " " + "AB"[index] : ""),
        pic,
        hp: max,
        max,
        atk,
        weak,
        xp,
        gold,
        move,
        burst,
        charge: false,
      };
    }),
    log: "命中弱点可造成 1.6 倍伤害，并积攒更多共鸣。",
  };
  $("hud").innerHTML = "";
  battleView();
}
function sync(n) {
  g.sync = clamp(g.sync + n, 0, 100);
}
function legal(key) {
  if (items.includes(key)) return g.bag[key] > 0 && [0, 1].some((i) => canUse(key, i));
  const s = skills[key];
  return s.cost <= g.mp[b.actor] && (s.level || 1) <= level() && (key !== "duet" || g.sync === 100);
}
function order(key) {
  if (!b || b.busy || !legal(key)) return;
  b.key = key;
  if (items.includes(key)) {
    b.menu = "ally";
    battleView();
  } else if (key === "guard" || skills[key].all || b.enemies.filter((e) => e.hp).length === 1)
    act(b.enemies.findIndex((e) => e.hp));
  else {
    b.menu = "target";
    battleView();
  }
}
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function act(t) {
  if (b.busy) return;
  const i = b.actor,
    key = b.key,
    s = skills[key],
    item = goods[key];
  if (!legal(key) || (item && !canUse(key, t)) || (s && !s.all && !b.enemies[t]?.hp)) return;
  b.busy = true;
  b.menu = "main";
  b.log = heroes[i].name + "  ·  " + (item || s).name;
  battleView();
  animateActor(i, false);
  await pause(160);
  if (item) {
    consume(key, t);
    sfx("heal");
    impact(t, "恢复", false, "heal");
    sync(6);
  } else {
    g.mp[i] -= s.cost;
    if (key === "guard") {
      b.guard[i] = true;
      g.mp[i] = Math.min(stat(i, "mp"), g.mp[i] + 9);
      sync(14);
      sfx("shield");
      impact(i, "防御", false, "heal");
    } else if (key === "heal") {
      sfx("heal");
      sync(8);
      for (let j = 0; j < 2; j++) {
        const plus = Math.min(Math.round(stat(i, "atk") * s.power), stat(j, "hp") - g.hp[j]);
        g.hp[j] += plus;
        impact(j, "+" + plus, false, "heal");
      }
    } else {
      const ult = key === "duet";
      if (ult) {
        g.sync = 0;
        for (let j = 0; j < 2; j++) {
          g.hp[j] = Math.min(g.hp[j] + 45, stat(j, "hp"));
          impact(j, "+45", false, "heal");
        }
      }
      if (key === "hit") g.mp[i] = Math.min(stat(i, "mp"), g.mp[i] + 4);
      sfx(ult ? "duet" : s.type);
      let vulnerable = false;
      b.enemies.forEach((e, j) => {
        if (!e.hp || (!s.all && j !== t)) return;
        const weak = e.weak === s.type && !ult;
        if (weak) vulnerable = true;
        const dmg = Math.round(
          ult ? (stat(0, "atk") + stat(1, "atk")) * 2.4 : stat(i, "atk") * s.power * (weak ? 1.6 : 1),
        );
        e.hp = Math.max(0, e.hp - dmg);
        impact(j, (weak ? "弱点 " : "") + dmg, true, s.type);
      });
      if (!ult) sync(vulnerable ? 22 : 10);
    }
  }
  await pause(520);
  if (!b.enemies.some((e) => e.hp)) return victory();
  if (i === 0 && g.hp[1]) {
    b.actor = 1;
    ready();
    return;
  }
  for (let j = 0; j < b.enemies.length; j++) {
    const e = b.enemies[j];
    if (!e.hp) continue;
    const burst = e.charge;
    if (e.burst && !burst && b.round % 3 === 2) {
      e.charge = true;
      b.log = e.name + " 正在蓄力！下回合将发动「" + e.burst + "」，注意防御。";
      battleView();
      sfx("bad");
      await pause(660);
      continue;
    }
    e.charge = false;
    const target = g.hp[(b.round + j) % 2] ? (b.round + j) % 2 : 1 - ((b.round + j) % 2);
    b.log = e.name + "  ·  " + (burst ? e.burst : e.move);
    battleView();
    animateActor(j, true);
    await pause(220);
    sfx(burst ? "fire" : "metal");
    for (let h = 0; h < 2; h++) {
      if ((!burst && target !== h) || !g.hp[h]) continue;
      const force = e.atk * (burst ? 1.85 : 1) * (prefs.easy ? 0.66 : 1) - stat(h, "def");
      const damage = Math.max(2, Math.round(force * (b.guard[h] ? 0.25 : 1)));
      g.hp[h] = Math.max(0, g.hp[h] - damage);
      impact(h, (b.guard[h] ? "格挡 " : "") + damage, false, "hit");
      sync(5);
    }
    await pause(480);
    if (!g.hp.some(Boolean)) {
      sfx("bad");
      battleView();
      panel("lost");
      return;
    }
  }
  const king = b.enemies.find((e) => e.id === "king");
  if (king && king.hp <= king.max / 2) {
    king.phase = (king.phase || 0) + 1;
    king.weak = ["ice", "fire", "light"][(king.phase - 1) % 3];
    if (king.phase === 1) {
      king.name = "长夜之影";
      king.atk += 5;
      b.log = "弥音  ·  影子离开了潮王！它的弱点会随潮汐变化。";
      battleView();
      sfx("bad");
      await pause(1500);
    }
  }
  b.guard = [false, false];
  b.round++;
  b.actor = g.hp[0] ? 0 : 1;
  ready();
}
function ready() {
  b.busy = false;
  const e = b.enemies[0];
  b.log = b.enemies.some((e) => e.charge)
    ? "敌方蓄力中  ·  本回合建议防御，或抢先击倒它。"
    : e.phase
      ? "潮汐逆转  ·  本回合弱点为" + elements[e.weak] + "属性"
      : "选择行动";
  battleView();
}
function victory() {
  let xp = 0,
    gold = 0;
  const old = level(),
    id = b.node[0];
  for (const e of b.enemies) {
    xp += e.xp;
    gold += e.gold;
  }
  g.flags[id] = true;
  g.wins++;
  g.xp += xp;
  g.gold += gold;
  if (level() > old) rest();
  else
    for (let j = 0; j < 2; j++) {
      g.hp[j] = Math.max(1, g.hp[j]);
      g.mp[j] = Math.min(stat(j, "mp"), g.mp[j] + 5);
    }
  if (id === "hart") g.q = 2;
  if (id === "drake") g.q = 3;
  if (id === "king") g.q = 4;
  autoSave();
  battleView();
  sfx("win");
  panel("reward", { xp, gold, old, id });
}
function exitBattle(post) {
  const node = b.node;
  enter(g.map, g.pos);
  if (post === "retry") {
    rest();
    startBattle(node);
    return;
  }
  if (post === "lost") {
    rest();
    enter(g.map);
    return;
  }
  if (post === "king") chooseEnd();
  if (post === "hart")
    say([
      ["岚", "它吐出了钟舌，上面还有一道小小的刻痕。"],
      ["弥音", "是一条鱼。看，白鹿在给我们指路，穿过石拱门就到晶窟了。"],
    ]);
  if (post === "drake")
    say([
      ["弥音", "钟身好轻。它把这三十个黄昏，全都留在了山洞里。"],
      ["岚", "带上它，沿石阶上去。那座城里，还有人在等我们。"],
    ]);
}
