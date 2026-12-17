"use strict";
const paths = {
  sword: "M8 16 2 22m1-9 8 8M6 14 17 3l5-1-1 5-11 11M3 19l2 2M16 8l-5 5",
  book: "M12 6C9 3 5 3 2 4v15c4-1 7-1 10 2 3-3 6-3 10-2V4c-3-1-7-1-10 2v15M5 8l4 1m-4 3 4 1m6-4 4-1m-4 5 4-1",
  gear: "M10 2h4l.7 2.6 2.55 1.45 2.6-.75 2.05 3.5-1.95 2v2.7l1.95 2-2.05 3.5-2.6-.75-2.55 1.4L14 22h-4l-.7-2.5-2.55-1.4-2.6.75-2.05-3.5 1.95-2v-2.7l-1.95-2 2.05-3.5 2.6.75L9.3 4.6ZM15.7 12a3.7 3.7 0 1 1-7.4 0 3.7 3.7 0 1 1 7.4 0",
  music: "M9 18V6l12-3v12M9 18c0 4-7 5-7 1s7-5 7-1m12-3c0 4-7 5-7 1s7-5 7-1M9 9l12-3",
  sound: "M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14",
  mute: "M3 9h4l5-5v16l-5-5H3zM16 9l6 6m-6 0 6-6",
  full: "M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6",
  small: "M9 3v6H3m12-6v6h6m0 6h-6v6M3 15h6v6",
  shield: "M12 2 3 6v6q1 7 9 10 8-3 9-10V6zM12 6v12",
  menu: "M3 6h18M3 12h18M3 18h18",
  close: "M5 5l14 14M19 5 5 19",
  star: "M12 1q1 10 10 11-9 1-10 11Q11 13 2 12 11 11 12 1ZM20 2v4m-2-2h4M4 17v4m-2-2h4",
  bag: "M8 6V4q4-4 8 0v2M4 20V10q0-4 4-4h8q4 0 4 4v10q0 2-2 2H6q-2 0-2-2M4 11q8 4 16 0M12 13v3",
  coin: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6l4 6-4 6-4-6z",
  potion: "M8 2h8v3H8zM9 6v3a7 7 0 1 0 6 0V6M6 14q3-2 6 0t6 0",
  drop: "M12 2C8 8 5 11 5 15a7 7 0 0 0 14 0c0-4-3-7-7-13ZM9 15q0 3 3 3",
  leaf: "M5 18C-1 3 15 7 21 2q0 22-16 16ZM3 21l12-11",
  pin: "M12 22Q4 14 4 10a8 8 0 1 1 16 0q0 4-8 12ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  save: "M3 3h14l4 4v14H3zM8 3v6h8V3M7 21v-8h10v8",
  back: "M9 5l-7 7 7 7m-7-7h13q6 0 6 7",
  play: "M7 4v16l12-8z",
  flag: "M5 22V3q4-2 8 0t8 0v11q-4 2-8 0t-8 0",
};
function icon(id) {
  return (
    '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="' +
    paths[id] +
    '"/></svg>'
  );
}
function btn(key, label, ico = "", disabled = false, cls = "opt") {
  return (
    '<button data-do="' +
    key +
    '" class="' +
    cls +
    '" ' +
    (disabled ? "disabled" : "") +
    ">" +
    (ico ? icon(ico) : "") +
    label +
    "</button>"
  );
}
const backBtn = () => btn("back", "返回", "back");
const money = () => '<span class="gold">' + icon("coin") + " " + g.gold + "</span>";
const round = (key, ico, title) =>
  '<button class="round" data-do="' +
  key +
  '" aria-label="' +
  title +
  '" title="' +
  title +
  '">' +
  icon(ico) +
  "</button>";
let active = null;
function pick(el, sound = false) {
  if (!el || el.disabled || active === el) return;
  if (sound && active) sfx("select");
  active?.classList.remove("on");
  active = el;
  el.classList.add("on");
}
function focusFirst(parent, key) {
  const list = parent.querySelectorAll("button:enabled:not(.round)");
  pick([...list].find((el) => el.dataset.do === key) || list[0]);
}
function quick() {
  const fs = document.fullscreenElement;
  $("quick").innerHTML =
    round("mute", prefs.mute ? "mute" : "sound", prefs.mute ? "开启声音" : "静音") +
    round("full", fs ? "small" : "full", fs ? "退出全屏" : "全屏");
}
function title() {
  hideToast();
  g = null;
  mode = "title";
  modal = null;
  b = null;
  talk = null;
  endKey = "";
  resetWalk();
  $("stage").hidden = true;
  $("overlay").hidden = true;
  $("title").hidden = false;
  music("port");
  const hasSave = [0, 1, 2, 3].some((i) => read("save" + i)?.v === 1);
  $("start").innerHTML = [
    ["new", "新的旅程", "sword"],
    ["load", "继续旅程", "book"],
    ["settings", "游戏设置", "gear"],
  ]
    .map(
      ([k, label, ic]) =>
        '<div class="start-row">' +
        btn(k, "<b>" + icon(ic) + label + "</b>", "", k === "load" && !hasSave, "start-option") +
        "</div>",
    )
    .join("");
  focusFirst($("start"), hasSave ? "load" : "new");
  quick();
}
let toastTimer;
function hideToast() {
  clearTimeout(toastTimer);
  $("toast").classList.remove("show");
}
function toast(text) {
  $("toast").textContent = text;
  $("toast").classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("toast").classList.remove("show"), 2600);
}
function closePanel() {
  modal = null;
  $("overlay").hidden = true;
  $("overlay").innerHTML = "";
  if (mode === "title") focusFirst($("start"));
  if (mode === "field") hud();
}
function bar(val, max, cls = "") {
  return '<span class="track ' + cls + '"><i style="width:' + (100 * val) / max + '%"></i></span>';
}
function vitals(i) {
  return (
    '<div class="vitals">' +
    ["hp", "mp"]
      .map(
        (a) =>
          "<div><b>" +
          a.toUpperCase() +
          "</b>" +
          bar(g[a][i], stat(i, a), a) +
          "<small>" +
          g[a][i] +
          " / " +
          stat(i, a) +
          "</small></div>",
      )
      .join("") +
    "</div>"
  );
}
function hud() {
  if (!g || mode === "battle") return;
  $("hud").innerHTML =
    '<div class="location">' +
    icon("pin") +
    maps[g.map].name +
    '</div><div class="objective">' +
    icon("flag") +
    currentGoal() +
    '</div><div class="fieldactions">' +
    round("bag", "bag", "背包 (B)") +
    round("menu", "menu", "菜单 (Esc)") +
    '</div><div class="party">' +
    heroes.map((h, i) => "<div><b>" + h.name + "</b>" + vitals(i) + "</div>").join("") +
    '</div><div class="near"></div>';
  $("hud").hidden = mode !== "field";
}
function guide() {
  panel("guide");
}
function gearLine(i) {
  return g.gear[i]
    .map(
      (k, j) =>
        icon(j ? "shield" : i ? "music" : "sword") +
        " " +
        (goods[k]?.name || (j ? "旅行外套" : i ? "木琴" : "铁剑")),
    )
    .join("　");
}
function card(h, i) {
  return (
    '<div class="card"><div class="flex"><strong>' +
    h.name +
    "</strong> " +
    h.job +
    " <small>Lv. " +
    level() +
    "</small></div>" +
    vitals(i) +
    "<p>攻击 " +
    stat(i, "atk") +
    "　 防御 " +
    stat(i, "def") +
    '</p><div class="gold">' +
    gearLine(i) +
    "</div></div>"
  );
}
function panel(type, arg) {
  if (!modal) hideToast();
  resetWalk();
  modal = { type, arg };
  const ov = $("overlay");
  ov.hidden = false;
  let head = "",
    body = "",
    foot = "",
    wide = false,
    sel = "";
  if (type === "guide") {
    head = "启程之前";
    body =
      "<p>" +
      icon("pin") +
      " 点击地面移动，点击人物或标记可自动走近并互动。也可用方向键或 WASD 移动，空格或 E 互动。</p><p>" +
      icon("sword") +
      " 接近魔物会触发战斗。击中弱点可以积攒共鸣。月泉和旅店能免费恢复全队状态。</p><p>" +
      icon("save") +
      " 进度会自动保存。按 Esc 或点右上角菜单，可随时查看任务、传送或手动存档。</p>";
    foot = btn("close", "出发", "play");
  }
  if (type === "menu") {
    head = "旅途手记";
    wide = true;
    const xp = xpSteps[level() + 1];
    body =
      '<div class="flex">' +
      money() +
      "<span>经验 " +
      g.xp +
      " / " +
      (xp || "MAX") +
      "</span><span>共鸣 " +
      g.sync +
      "%</span><span>" +
      clockText(elapsed()) +
      '</span></div><div class="grid cards">' +
      heroes.map(card).join("") +
      '</div><div class="grid four">' +
      [
        ["bag", "背包", "bag"],
        ["log", "任务", "book"],
        ["travel", "传送", "pin"],
        ["save", "存档", "save"],
        ["load", "读档", "play"],
        ["settings", "设置", "gear"],
        ["return", "回到标题", "back"],
        ["close", "继续探索", "flag"],
      ]
        .map((a) => btn(...a))
        .join("") +
      "</div>";
    sel = arg;
  }
  if (type === "bag" || type === "shop") {
    const shop = type === "shop";
    head = shop ? "海风杂货铺" : "旅行背包";
    wide = true;
    body =
      '<div class="flex">' +
      money() +
      "<small>" +
      (shop ? "购入更强的装备后将自动穿戴" : "选择道具使用，或切换武器与防具") +
      '</small></div><div class="grid">' +
      Object.entries(goods)
        .filter(([id, it]) => (shop ? it.price : it.hero == null || g.bag[id]))
        .map(([id, it]) => {
          const eq = it.hero != null,
            worn = eq && g.gear[it.hero].includes(id),
            owned = eq && g.bag[id];
          return btn(
            (shop ? "buy:" : eq ? "equip:" : "item:") + id,
            "<div>" +
              it.name +
              "<small>" +
              it.tip +
              "</small></div><em>" +
              (shop
                ? owned
                  ? "已购"
                  : it.price + " 金"
                : eq
                  ? worn
                    ? "已装备"
                    : "装备"
                  : "× " + (g.bag[id] || 0)) +
              "</em>",
            it.ico,
            shop ? g.gold < it.price || owned : worn || !g.bag[id],
            "opt product",
          );
        })
        .join("") +
      "</div>";
    if (!shop)
      body +=
        "<small>七彩贝壳　" +
        (flags("gift") ? "已交付" : flags("shell") ? "× 1" : "未取得") +
        "　　　漂流信　" +
        lettersFound() +
        " / 3</small>";
    foot = shop ? btn("close", "离开", "back") : backBtn();
    sel = (shop ? "buy:" : "item:") + arg;
  }
  if (type === "item") {
    head = goods[arg].name + "  × " + g.bag[arg];
    body =
      "<p>" +
      goods[arg].tip +
      "</p>" +
      heroes.map((h, i) => btn("use:" + i, h.name + vitals(i), "", !canUse(arg, i), "opt use")).join("");
    foot = backBtn();
  }
  if (type === "log") {
    head = "任务与信件";
    body =
      '<div class="journal"><b>主线　' +
      maps[Math.min(g.q, 3)].sub +
      "</b><p>" +
      currentGoal() +
      "</p><b>支线　贝壳里的海</b><p>" +
      (flags("gift")
        ? "已完成 · 获得海螺琴"
        : flags("shell")
          ? "把七彩贝壳带回晚钟港给小满"
          : "前往森林东南边寻找七彩贝壳") +
      "</p><b>支线　漂流信　" +
      lettersFound() +
      ' / 3</b><p>森林、晶窟、王城各有一封信，收集后可改变结局。</p></div><div class="grid three">' +
      ["雾萤之森", "回音晶窟", "月冠王城"]
        .map((s, i) => btn("letter:" + i, s, "book", !flags("letter" + (i + 1))))
        .join("") +
      "</div>";
    foot = backBtn();
  }
  if (type === "travel") {
    head = "星路传送";
    body =
      "<p>沿着潮声，回到已经到达过的地方。</p><div class='grid'>" +
      maps.map((m, i) => btn("go:" + i, m.name, "pin", g.map === i || !flags("area" + i))).join("") +
      "</div>";
    foot = backBtn();
  }
  if (type === "load" || type === "save") {
    const save = type === "save";
    head = save ? "保存旅程" : "继续旅程";
    body = [0, 1, 2, 3]
      .map((i) => {
        const d = read("save" + i);
        if (save && !i) return "";
        return btn(
          (save ? "write:" : "read:") + i,
          "<span>" +
            (i ? "存档 0" + i : "自动存档") +
            "</span><span>" +
            (d?.v === 1
              ? maps[d.map].name +
                "　Lv. " +
                level(d.xp) +
                "　" +
                clockText(d.seconds) +
                "<small>" +
                new Date(d.date).toLocaleString("zh-CN") +
                "</small>"
              : "空档位") +
            "</span>",
          "",
          !save && d?.v !== 1,
          "opt slot",
        );
      })
      .join("");
    foot = backBtn();
  }
  if (type === "settings") {
    head = "游戏设置";
    body =
      [
        ["music", "音乐音量"],
        ["sfx", "音效音量"],
        ["speed", "对话速度"],
        ["easy", "战斗难度"],
      ]
        .map(([key, label]) => {
          const v = prefs[key],
            val =
              key === "easy"
                ? v
                  ? "轻松"
                  : "标准"
                : key === "speed"
                  ? ["舒缓", "正常", "瞬间"][v]
                  : '<span class="ticks">' + "▮".repeat(v) + "<i>" + "▮".repeat(10 - v) + "</i></span> " + v;
          return (
            '<div class="setting"><span>' +
            label +
            "</span>" +
            btn("adjust:" + key + ":-1", "‹") +
            "<div>" +
            val +
            "</div>" +
            btn("adjust:" + key + ":1", "›") +
            "</div>"
          );
        })
        .join("") +
      '<div class="grid">' +
      btn("mute", prefs.mute ? "开启声音" : "静音", prefs.mute ? "mute" : "sound") +
      btn("full", document.fullscreenElement ? "退出全屏" : "全屏显示", "full") +
      "</div>";
    foot = backBtn();
    sel = arg;
  }
  if (type === "confirm") {
    head = arg[0];
    body = "<p>" + arg[1] + "</p>";
    foot = btn("yes", "确定") + btn("no", "取消");
    sel = "no";
  }
  if (type === "lost") {
    head = "潮水退去";
    body = "<p>旅途还没有结束。可以恢复全队状态再战一次，或返回此地入口准备补给。</p>";
    foot = btn("retry", "恢复再战", "sword") + btn("retreat", "返回入口", "back");
  }
  if (type === "reward") {
    head = "战斗胜利";
    body =
      '<div class="rewards">经验 +' +
      arg.xp +
      "　　 " +
      icon("coin") +
      " 金币 +" +
      arg.gold +
      "</div><p>" +
      (arg.old < level()
        ? "升至 Lv. " +
          level() +
          "，全队状态恢复！" +
          (arg.old < 3 && level() >= 3 ? " 学会破晓、星雨。" : "")
        : "战斗结束，队员恢复 5 点灵力。") +
      "</p>";
    foot = btn("won", "继续", "play");
  }
  if (type === "choice") {
    head = "最后一响";
    body =
      "<p>潮钟将在你的手里，奏出哪一首歌？</p>" +
      [
        ["dawn", "让大海重新涨潮"],
        ["wait", "放下钟舌，去寻找船队"],
        ["home", lettersFound() === 3 ? "唱出三封信的故事" : "集齐三封漂流信后解锁"],
      ]
        .map(([k, t]) => btn("end:" + k, t, "star", k === "home" && lettersFound() < 3, "opt use"))
        .join("");
    foot = btn("explore", "再去看看", "pin");
  }
  const canClose = !["choice", "lost", "reward", "guide", "confirm"].includes(type);
  ov.innerHTML =
    '<section class="panel ' +
    (wide ? "wide" : "") +
    '">' +
    (canClose ? round("back", "close", "返回") : "") +
    "<h2>" +
    head +
    "</h2>" +
    body +
    (foot ? "<footer>" + foot + "</footer>" : "") +
    "</section>";
  focusFirst(ov, sel || (type === "menu" && "bag") || "");
}
function dialogue() {
  const [name, line] = talk.lines[talk.i];
  const face = { 岚: 0, 弥音: 1, 守灯人: 2, 小满: 6, 王后的残影: 7, 潮王: 15, 长夜禁卫: 14 }[name];
  $("hud").hidden = true;
  $("story").innerHTML =
    '<div class="dialogue">' +
    (face != null ? '<img src="' + sprites[face] + '">' : "") +
    "<div><b>" +
    name +
    "</b><p></p></div><small>" +
    (talk.i + 1) +
    " / " +
    talk.lines.length +
    "　▼</small></div>";
  const dest = $("story").querySelector("p"),
    begin = performance.now(),
    speed = [63, 28, 0][prefs.speed];
  function finish() {
    dest.textContent = line;
    talk.reveal = null;
  }
  talk.reveal = finish;
  function tick() {
    if (talk?.reveal !== finish) return;
    const n = Math.floor((performance.now() - begin) / speed) + 1;
    if (!speed || n >= line.length) return finish();
    dest.textContent = line.slice(0, n);
    requestAnimationFrame(tick);
  }
  tick();
}
function credits() {
  $("hud").hidden = true;
  $("story").innerHTML =
    '<div class="credits"><h3>星 汐 之 歌</h3><h2>' +
    endings[endKey][0] +
    "</h2><p>旅途时长 " +
    clockText(elapsed()) +
    "　 战斗胜利 " +
    g.wins +
    " 场　 漂流信 " +
    lettersFound() +
    " / 3</p><p>已见证结局 " +
    Object.keys(endings).filter((k) => read("ending-" + k)).length +
    " / 3</p><footer>" +
    btn("title", "返回标题", "back") +
    btn("again", "重新选择", "book") +
    "</footer></div>";
  focusFirst($("story"));
}
function battleView() {
  const i = b.actor,
    actor = heroes[i];
  const side = heroes
    .map(
      (h, j) =>
        '<div id="hero' +
        j +
        '" class="fighter hero hero' +
        j +
        (g.hp[j] ? "" : " down") +
        (i === j ? " turn" : "") +
        '"><img src="' +
        sprites[j] +
        '">' +
        (b.guard[j] ? icon("shield") : "") +
        "</div>",
    )
    .join("");
  const foes = b.enemies
    .map(
      (e, j) =>
        '<div id="enemy' +
        j +
        '" class="fighter foe ' +
        (b.enemies.length === 1 ? "single " : "duo foe" + j + " ") +
        (e.burst ? "boss " : "") +
        (e.phase ? "phase " : "") +
        (e.hp ? "" : "dead") +
        '"><div class="etag">' +
        e.name +
        " <small>" +
        (e.charge ? "蓄力中" : "弱 · " + elements[e.weak]) +
        "</small>" +
        bar(e.hp, e.max, "life") +
        "<span>" +
        e.hp +
        " / " +
        e.max +
        '</span></div><img src="' +
        sprites[e.pic] +
        '"></div>',
    )
    .join("");
  const statBox = heroes
    .map(
      (h, j) =>
        '<div class="member ' + (i === j ? "current" : "") + '"><b>' + h.name + "</b>" + vitals(j) + "</div>",
    )
    .join("");
  let menu = "";
  function cmd(k, ic) {
    const s = skills[k] || goods[k];
    return btn(
      "order:" + k,
      s.name +
        (s.level > level()
          ? " · Lv." + s.level
          : s.cost
            ? " · " + s.cost
            : items.includes(k)
              ? " ×" + (g.bag[k] || 0)
              : ""),
      ic,
      !legal(k),
    );
  }
  switch (b.menu) {
    case "main":
      menu =
        cmd("hit", "sword") +
        btn("skills", "技能", "star") +
        btn("items", "道具", "bag") +
        cmd("guard", "shield") +
        cmd("duet", "music") +
        btn("flee", "撤退", "back");
      break;
    case "skills":
      menu =
        actor.skills.map((k) => cmd(k, skills[k].type === "heal" ? "music" : "star")).join("") + backBtn();
      break;
    case "items":
      menu = items.map((k) => cmd(k, goods[k].ico)).join("") + backBtn();
      break;
    case "target":
      menu = b.enemies.map((e, j) => btn("target:" + j, e.name, "sword", !e.hp)).join("") + backBtn();
      break;
    case "ally":
      menu =
        heroes.map((h, j) => btn("target:" + j, h.name, "potion", !canUse(b.key, j))).join("") + backBtn();
  }
  $("battle").innerHTML =
    '<div class="arena"><div class="battlebar"><span>第 ' +
    b.round +
    " 回合</span>" +
    b.log +
    "</div>" +
    side +
    foes +
    '<div class="dashboard"><div class="team">' +
    statBox +
    '<div class="sync">共鸣 ' +
    bar(g.sync, 100, "res") +
    g.sync +
    '%</div></div><div class="command"><div class="prompt">' +
    actor.name +
    ' 的行动</div><div class="actions grid three ' +
    (b.busy ? "busy" : "") +
    '">' +
    menu +
    '</div><div class="tip"></div></div></div></div>';
  if (!b.busy) focusFirst($("battle"));
  updateTip();
}
function updateTip() {
  if (mode !== "battle" || !b || b.busy || modal) return;
  const [k, v] = (active?.dataset.do || "").split(":");
  const hints = {
    skills: "消耗灵力施放技能。技能数值为灵力消耗。",
    items: "对一名同伴使用道具。",
    flee: "退回本区入口，恢复战前状态，保留所有药品。",
    target: "选择目标并确认。",
    back: "返回上一层指令。",
  };
  const it = skills[v] || goods[v];
  $("battle").querySelector(".tip").textContent =
    k === "order" ? (elements[it.type] ? "【" + elements[it.type] + "】" : "") + it.tip : hints[k] || "";
}
function fighter(j, enemy) {
  return $((enemy ? "enemy" : "hero") + j);
}
function animateActor(j, enemy) {
  const dx = enemy ? -74 : 74;
  fighter(j, enemy).animate(
    [
      { transform: "translate(0)" },
      { transform: "translate(" + dx + "px,-18px)" },
      { transform: "translate(0)" },
    ],
    { duration: 360 },
  );
}
function impact(j, msg, enemy, type) {
  const el = fighter(j, enemy);
  if (!el) return;
  const color = {
    ice: "#68e6ff",
    light: "#ffdf7b",
    metal: "#fff",
    hit: "#ff8779",
    fire: "#ff9535",
    heal: "#65ffd1",
  }[type];
  const img = el.querySelector("img");
  img.animate(
    [
      { filter: "brightness(3)", translate: "-12px 0" },
      { filter: "brightness(1.6)", translate: "12px 0" },
      { translate: "0 0" },
    ],
    { duration: 240 },
  );
  const wave = document.createElement("div");
  wave.className = "wave " + type;
  wave.style.color = color;
  el.append(wave);
  const pop = document.createElement("strong");
  pop.className = "hurt";
  pop.style.color = color;
  pop.textContent = msg;
  el.append(pop);
  for (let k = 0; k < 12; k++) {
    const piece = document.createElement("i");
    el.append(piece);
    piece.style.background = color;
    piece.style.boxShadow = "0 0 12px " + color;
    piece.animate(
      [
        { transform: "rotate(" + k * 30 + "deg) translateY(-14px)" },
        { transform: "rotate(" + k * 30 + "deg) translateY(-128px)", opacity: 0 },
      ],
      { duration: 420, fill: "forwards" },
    );
  }
}
