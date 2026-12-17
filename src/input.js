"use strict";
let portrait = false;
function resize() {
  const w = innerWidth,
    h = innerHeight;
  portrait = w < h;
  document.documentElement.style.setProperty(
    "--scale",
    portrait ? Math.min(h / 1280, w / 720) : Math.min(w / 1280, h / 720),
  );
  document.documentElement.style.setProperty("--angle", portrait ? "90deg" : "0deg");
  $("fx").width = w;
  $("fx").height = h;
}
function back() {
  if (!modal) {
    if (mode === "field") panel("menu");
    if (mode === "battle" && !b.busy && b.menu !== "main") {
      b.menu = ["target", "ally"].includes(b.menu) ? b.previous : "main";
      battleView();
    }
    return;
  }
  const { type, arg } = modal;
  if (["lost", "choice", "reward"].includes(type)) return;
  if (type === "item") return panel("bag", arg);
  if (type === "confirm") return arg[3]();
  if (["settings", "bag", "save", "load", "log", "travel"].includes(type) && mode === "field")
    return panel("menu", type);
  closePanel();
}
function action(key) {
  const [a, v, r] = key.split(":"),
    i = Number(v),
    arg = modal?.arg;
  if (b?.busy && !modal) return;
  sfx("tap");
  if (a === "new") {
    if (read("save0"))
      return panel("confirm", ["开启新的旅程", "将更新自动存档。三个手动档会保留。", () => play(), title]);
    play();
  }
  if (a === "back" || a === "no") back();
  if (a === "yes") {
    closePanel();
    arg[2]();
  }
  if (a === "close") closePanel();
  if (a === "title") title();
  if (a === "return")
    panel("confirm", [
      "回到标题",
      "将保存当前进度并回到标题画面。",
      () => {
        autoSave();
        title();
      },
      () => panel("menu", "return"),
    ]);
  if (a === "mute") {
    prefs.mute = !prefs.mute;
    write("settings", prefs);
    mix();
    quick();
    if (modal) panel("settings", a);
  }
  if (a === "full") {
    try {
      (document.fullscreenElement
        ? document.exitFullscreen()
        : document.documentElement.requestFullscreen()
      ).catch(() => toast("当前浏览器不支持全屏"));
    } catch {
      toast("当前浏览器不支持全屏");
    }
  }
  if (a === "adjust") {
    prefs[v] = v === "easy" ? !prefs[v] : clamp(prefs[v] + Number(r), 0, v === "speed" ? 2 : 10);
    write("settings", prefs);
    mix();
    panel("settings", key);
  }
  if (["bag", "log", "save", "menu", "load", "travel", "settings"].includes(a)) panel(a);
  if (a === "write") {
    const storeSlot = () => {
      saveTo(i);
      panel("menu", "save");
      toast(storageOK ? "已保存到存档 0" + i : "存档仅本次有效");
    };
    if (read("save" + i))
      panel("confirm", ["覆盖存档", "确定覆盖存档 0" + i + " 中的旅程吗？", storeSlot, () => panel("save")]);
    else storeSlot();
  }
  if (a === "read") {
    const d = read("save" + i);
    closePanel();
    play(d);
  }
  if (a === "go") {
    closePanel();
    enter(i);
  }
  if (a === "buy") buy(v);
  if (a === "equip") {
    equip(v);
    sfx("coin");
    autoSave();
    panel("bag");
    toast("已装备" + goods[v].name);
  }
  if (a === "item") panel("item", v);
  if (a === "use" && consume(arg, i)) {
    sfx("heal");
    autoSave();
    panel("bag", arg);
    hud();
    toast(heroes[i].name + "使用了" + goods[arg].name);
  }
  if (a === "letter") {
    closePanel();
    readLetter(i);
  }
  if (a === "interact") interact(closest());
  if (a === "skills" || a === "items") {
    b.menu = a;
    battleView();
  }
  if (a === "order") {
    b.previous = b.menu;
    order(v);
  }
  if (a === "target") act(i);
  if (a === "retry" || a === "retreat" || a === "flee") {
    g = b.before;
    if (a === "flee") g.pos = [...maps[g.map].spawn];
    closePanel();
    exitBattle(a === "retry" ? "retry" : a === "retreat" ? "lost" : "");
  }
  if (a === "won") {
    closePanel();
    exitBattle(arg.id);
  }
  if (a === "end") {
    closePanel();
    ending(v);
  }
  if (a === "explore") {
    closePanel();
    g.flags.returning = true;
    enter(3);
    toast("随时回到王座前敲响潮钟");
  }
  if (a === "again") {
    endKey = "";
    enter(3);
    chooseEnd();
  }
}
function buttonGroup() {
  if (modal) return $("overlay");
  if (mode === "title") return $("start");
  if (mode === "battle") return $("battle");
  if (mode === "end") return $("story");
}
function change(key) {
  const group = buttonGroup();
  if (!group) return;
  const list = [...group.querySelectorAll("button:enabled:not(.round)")];
  if (!list.length) return;
  const idx = list.indexOf(active);
  let next;
  if (
    modal?.type === "settings" &&
    active?.dataset.do.startsWith("adjust:") &&
    ["arrowright", "arrowleft", "a", "d"].includes(key)
  ) {
    action("adjust:" + active.dataset.do.split(":")[1] + ":" + (["arrowright", "d"].includes(key) ? 1 : -1));
    return;
  }
  if (idx >= 0 && (mode !== "title" || modal)) {
    const dx = ["d", "arrowright"].includes(key) ? 1 : ["a", "arrowleft"].includes(key) ? -1 : 0;
    const dy = ["w", "arrowup"].includes(key) ? -1 : ["s", "arrowdown"].includes(key) ? 1 : 0;
    let best = Infinity;
    for (const el of list) {
      const x = el.offsetLeft + el.offsetWidth / 2 - active.offsetLeft - active.offsetWidth / 2;
      const y = el.offsetTop + el.offsetHeight / 2 - active.offsetTop - active.offsetHeight / 2;
      const ahead = x * dx + y * dy,
        offset = Math.abs(y * dx - x * dy);
      if (ahead > 5 && ahead + offset * 2 < best) {
        next = el;
        best = ahead + offset * 2;
      }
    }
  }
  const inc = ["w", "a", "arrowleft", "arrowup"].includes(key) ? -1 : 1;
  pick(next || list[(idx + inc + list.length) % list.length], true);
  updateTip();
}
document.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey) return;
  const k = e.key.toLowerCase();
  const arrow = ["w", "s", "a", "d", "arrowleft", "arrowright", "arrowup", "arrowdown"].includes(k);
  if (!arrow && ![" ", "enter", "escape", "e", "x", "b", "m", "z"].includes(k)) return;
  e.preventDefault();
  unlock();
  if (e.repeat && !arrow) return;
  if (mode === "battle" && b.busy && !modal) return;
  if (arrow) {
    if (mode === "field" && !modal) walk.held.add(k);
    else change(k);
    return;
  }
  if (k === "escape" || k === "x" || k === "m") return back();
  if (k === "b") {
    if (mode === "field" && !modal) panel("bag");
    return;
  }
  if (modal || buttonGroup()) {
    if (active?.isConnected && !active.disabled) action(active.dataset.do);
    return;
  }
  if (mode === "talk") advance();
  else if (mode === "field") {
    const p = closest();
    if (p) interact(p);
    else toast("走近标记后互动，或直接点击标记");
  }
});
document.addEventListener("keyup", (e) => walk.held.delete(e.key.toLowerCase()));
window.addEventListener("blur", resetWalk);
document.addEventListener("pointerover", (e) => {
  const el = e.target.closest("button");
  if (el && buttonGroup()?.contains(el) && !el.classList.contains("round")) {
    pick(el, true);
    updateTip();
  }
});
document.addEventListener("pointerdown", unlock);
document.addEventListener("click", (e) => {
  const el = e.target.closest("button");
  if (el && !el.disabled) {
    if (!modal || $("overlay").contains(el)) action(el.dataset.do);
    return;
  }
  if (modal) return;
  if (mode === "talk") return advance();
  if (mode === "battle" && b.menu === "target" && !b.busy) {
    const enemy = e.target.closest(".foe");
    if (enemy) act(+enemy.id.slice(5));
    return;
  }
  if (mode !== "field" || e.target !== $("field")) return;
  const r = $("field").getBoundingClientRect(),
    px = (e.clientX - r.left) / r.width,
    py = (e.clientY - r.top) / r.height;
  const x = 1280 * (portrait ? py : px),
    y = 720 * (portrait ? 1 - px : py);
  const target = nodes()
    .filter(
      (n) =>
        Math.abs(x - n[2]) < Math.max(51, n[1].length * 10 + 20) &&
        y >= n[3] - (n[4] === "boss" ? 142 : ["fight", "npc"].includes(n[4]) ? 115 : 94) &&
        y <= n[3] + 18,
    )
    .sort((a, d) => gap(loc(a), [x, y + 39]) - gap(loc(d), [x, y + 39]))[0];
  if (target) moveTo(...loc(target), target);
  else moveTo(x, y, null);
});
window.addEventListener("resize", resize);
document.addEventListener("fullscreenchange", () => {
  quick();
  resize();
  if (modal?.type === "settings") panel("settings", "full");
});
window.addEventListener("pagehide", () => {
  if (g && mode === "field") autoSave();
});
resize();
title();
requestAnimationFrame(animate);
