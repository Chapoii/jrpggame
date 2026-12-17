const { chromium } = require("playwright-core");
const assert = require("node:assert/strict"),
  path = require("node:path"),
  { pathToFileURL } = require("node:url");
(async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  let changedWeakness = false;
  page.on("pageerror", (err) => {
    errors.push(String(err));
    console.error(err);
  });
  page.setDefaultTimeout(4500);
  const state = () =>
    page.evaluate(() => ({
      mode,
      modal: modal?.type,
      q: g?.q,
      map: g?.map,
      pos: g?.pos,
      hp: g?.hp,
      mp: g?.mp,
      battle: b?.node[0],
      target: walk.target?.[0],
      message: $("toast").textContent,
    }));
  const command = async (key) => {
    await page
      .locator('button[data-do="' + key + '"]:visible')
      .first()
      .click();
  };
  const wait = async (fn) => page.waitForFunction(fn);
  const screenshot = async (name) => {
    if (process.env.SHOTS) {
      await page.waitForTimeout(420);
      await page.screenshot({ path: "tests/" + name + ".png" });
    }
  };
  async function talkThrough() {
    for (let n = 0; n < 20 && (await page.evaluate(() => mode === "talk")); n++)
      await page.keyboard.press("Enter");
  }
  async function visit(id) {
    const [x, y] = await page.evaluate((id) => loc(nodes().find((n) => n[0] === id)), id);
    await page.mouse.click(x, y - 20);
    await page.waitForFunction(() => mode !== "field" || modal || (!walk.target && !walk.path.length));
    await talkThrough();
    console.log(id, await page.evaluate(() => [mode, modal?.type, g.map, g.q, g.hp, g.gold]));
  }
  async function fight(id) {
    await visit(id);
    assert.equal((await state()).battle, id);
    if (id === "king") await screenshot("king");
    for (let t = 0; t < 50; t++) {
      await wait(() => modal || !b.busy);
      const next = await page.evaluate(() => {
        if (modal) return modal.type;
        const j = b.enemies.findIndex((e) => e.hp),
          target = b.enemies[j];
        const move = legal("duet")
          ? "duet"
          : b.enemies.some((e) => e.charge)
            ? "guard"
            : b.actor === 1 && g.hp.some((v, i) => v < stat(i, "hp") * 0.55) && legal("heal")
              ? "heal"
              : heroes[b.actor].skills.find((k) => skills[k].type === target.weak && legal(k)) ||
                (b.actor === 0 && legal("sun") ? "sun" : b.actor === 1 && legal("ice") ? "ice" : "hit");
        return [move, j];
      });
      if (id === "king" && (await page.evaluate(() => b.enemies[0].phase > 0))) changedWeakness = true;
      if (next === "reward") {
        await command("won");
        await talkThrough();
        return;
      }
      assert.notEqual(next, "lost");
      const [move, j] = next;
      if (!["duet", "guard", "hit"].includes(move)) await command("skills");
      await command("order:" + move);
      if (await page.evaluate(() => b.menu === "target")) await command("target:" + j);
    }
    throw new Error("Too many turns");
  }
  try {
    // Only shorten waits for animations. Movement and combat commands still go through the page.
    await page.addInitScript(() => {
      const delay = window.setTimeout.bind(window);
      window.setTimeout = (fn, ms, ...args) => delay(fn, ms >= 150 && ms <= 700 ? 20 : ms, ...args);
    });
    await page.goto(pathToFileURL(path.resolve(process.argv[2] || "index.html")).href);
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    assert.equal((await state()).modal, "settings");
    await command("adjust:speed:1");
    await screenshot("settings");
    await page.keyboard.press("Escape");
    await page.keyboard.press("Enter");
    await talkThrough();
    await command("close");
    await page.keyboard.down("w");
    await page.waitForTimeout(240);
    await page.keyboard.up("w");
    assert((await state()).pos[1] < 500);
    await visit("kid");
    await visit("ch0");
    await visit("elder");
    await visit("store");
    await screenshot("shop");
    await command("back");
    await command("menu");
    await screenshot("menu");
    await command("save");
    await command("write:1");
    await command("close");
    await page.reload();
    await command("load");
    await command("read:1");
    assert.equal((await state()).q, 1);
    await visit("port");
    await fight("slime");
    await visit("letter1");
    await fight("fox");
    await visit("shell");
    await command("menu");
    await command("travel");
    await command("go:0");
    await visit("kid");
    await visit("store");
    await command("buy:sword");
    await command("close");
    await command("menu");
    await command("travel");
    await command("go:1");
    await visit("spring1");
    await fight("hart");
    await visit("forest");
    await screenshot("cave");
    await fight("bat");
    await visit("letter2");
    await visit("poem");
    await visit("r0");
    await visit("r2");
    await visit("r1");
    await visit("r0");
    assert(await page.evaluate(() => flags("puzzle")));
    await fight("stone");
    await visit("ch2");
    await visit("spring2");
    await fight("drake");
    await visit("cave");
    await screenshot("crown");
    await visit("letter3");
    await fight("angel");
    await visit("spring3");
    await fight("king");
    await screenshot("choice");
    assert.equal((await state()).modal, "choice");
    for (const k of ["home", "wait", "dawn"]) {
      await command("end:" + k);
      await talkThrough();
      assert.equal((await state()).mode, "end");
      await screenshot("end-" + k);
      await command("again");
      await talkThrough();
    }
    await command("explore");
    await visit("bell");
    assert.equal((await state()).modal, "choice");
    assert(changedWeakness, "Final boss phase was not triggered");
    assert.deepEqual(errors, []);
    console.log("PASS - three endings, all battles, item quests, saving, UI and travel.");
  } catch (e) {
    console.error(await state());
    await page.screenshot({ path: "tests/problem.png" });
    throw e;
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
