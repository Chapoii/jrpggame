const { chromium } = require("playwright-core");
const fs = require("node:fs"),
  path = require("node:path"),
  { pathToFileURL } = require("node:url");
const root = path.resolve(__dirname, "..");
const out = path.join(__dirname, "work");
fs.mkdirSync(out, { recursive: true });
const entry = pathToFileURL(path.join(root, "index.html")).href;
async function game(browser, w = 1280, h = 720) {
  const p = await browser.newPage({ viewport: { width: w, height: h } });
  p.on("pageerror", (err) => {
    throw err;
  });
  await p.addInitScript(() => {
    window.requestAnimationFrame = () => 0;
  });
  await p.goto(entry);
  return p;
}
async function titleLogo(browser) {
  const p = await game(browser, 1920, 1080);
  await p.addStyleTag({
    content:
      "body,#title,#world{background:none!important;backdrop-filter:none!important} #start,.night,.hints,.quick,#fx{visibility:hidden}",
  });
  const bounds = await p.locator(".logo").boundingBox();
  await p.screenshot({
    path: out + "/logo.png",
    omitBackground: true,
    clip: { x: 0, y: Math.floor(bounds.y) - 60, width: 930, height: 500 },
  });
  fs.writeFileSync(out + "/themes.json", JSON.stringify(await p.evaluate(() => tunes)));
  await p.close();
}
// Step browser timers and CSS effects against a frame clock instead of the speed of the encoder.
async function fight(browser, id, m, start, end, events) {
  const p = await game(browser);
  await p.evaluate(
    ([id, m]) => {
      let now = 0,
        pending = [],
        timings = new WeakMap();
      window.setTimeout = (fn, ms) => pending.push({ fn, at: now + ms });
      $("title").hidden = true;
      $("stage").hidden = false;
      g = fresh();
      g.map = m;
      g.q = m;
      g.xp = [0, 46, 155, 270][m];
      g.sync = m === 3 ? 78 : 25;
      if (m > 1) {
        add("lute");
        equip("lute");
      }
      if (m === 3) {
        add("blade");
        equip("blade");
      }
      rest();
      terrain();
      startBattle(nodes().find((n) => n[0] === id));
      frameField(0);
      if (m === 2) {
        b.actor = 1;
        b.enemies[0].hp -= 83;
        b.menu = "skills";
        battleView();
      }
      window.advanceFrame = async (ms, event) => {
        while (pending.some((j) => j.at <= ms + 0.01)) {
          pending.sort((x, y) => x.at - y.at);
          const j = pending.shift();
          now = j.at;
          j.fn();
          await Promise.resolve();
        }
        now = ms;
        if (event) {
          if (event[0] === "@") {
            const el = document.querySelector('[data-do="' + event.slice(1) + '"]');
            if (!el || el.disabled) throw Error(event + " unavailable!");
            pick(el);
            updateTip();
          } else {
            if (b.busy) throw Error("premature action " + event);
            action(event);
          }
        }
        for (let anim of document.getAnimations()) {
          if (!timings.has(anim)) {
            anim.pause();
            timings.set(anim, now);
          }
          anim.currentTime = now - timings.get(anim);
        }
        effects(ms + 4400);
        await Promise.all([...document.images].map((el) => el.decode()));
      };
    },
    [id, m],
  );
  for (let frame = start; frame < end; frame++) {
    const local = frame - start;
    await p.evaluate((args) => window.advanceFrame(...args), [(local * 1000) / 30, events[local]]);
    await p.screenshot({ path: out + "/" + frame + ".jpg", type: "jpeg", quality: 98 });
  }
  console.log("Battle captured", id);
  await p.close();
}
async function capture() {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    await Promise.all([
      titleLogo(browser),
      fight(browser, "hart", 1, 720, 825, {
        0: "@skills",
        12: "skills",
        25: "order:fire",
        47: "@skills",
        52: "skills",
        59: "@order:ice",
        63: "order:ice",
      }),
      fight(browser, "drake", 2, 825, 900, { 0: "@order:ice", 16: "order:ice", 62: "@skills", 70: "skills" }),
      fight(browser, "king", 3, 960, 1080, {
        1: "@skills",
        8: "skills",
        14: "@order:sun",
        25: "order:sun",
        52: "@order:duet",
        85: "order:duet",
      }),
    ]);
  } finally {
    await browser.close();
  }
}
if (require.main === module)
  capture().catch((e) => {
    console.error(e);
    process.exitCode = 1;
  });
module.exports = { chromium, game, root, out, titleLogo };
