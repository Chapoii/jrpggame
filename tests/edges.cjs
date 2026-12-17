const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url"),
  path = require("node:path");
(async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const p = await browser.newPage();
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.toString()));
    await p.goto(pathToFileURL(path.resolve(process.argv[2] || "index.html")).href);
    const shot = async (name) => {
      if (process.env.SHOTS) await p.screenshot({ path: "tests/" + name + ".png" });
    };
    assert(
      await p.evaluate(async () => {
        const image = new Image();
        const url = getComputedStyle($("title")).backgroundImage;
        if (!url.startsWith("url(")) return false;
        image.src = url.slice(5, -2);
        await image.decode();
        return image.naturalWidth > 1000;
      }),
      "Missing title art",
    );
    for (const [width, height] of [
      [1024, 768],
      [390, 844],
      [1536, 864],
    ]) {
      await p.setViewportSize({ width, height });
      await p.waitForTimeout(100);
      await shot("title" + width);
    }
    await p.click('[data-do="new"]');
    await p.evaluate(() => {
      prefs.speed = 2;
      while (talk) advance();
      closePanel();
    });
    await p.waitForTimeout(500);
    await shot("harbor");
    const findings = await p.evaluate(() => {
      let result = [];
      for (let i = 0; i < 4; i++) {
        enter(i);
        for (let n of nodes()) {
          const route = pathTo(...loc(n));
          if (!route.length || gap(route.at(-1), loc(n)) > 69) result.push(n[0]);
        }
      }
      g.hp = [1, 0];
      startBattle(maps[3].nodes.at(-1));
      return result;
    });
    assert.deepEqual(findings, []);
    await p.click('[data-do="order:hit"]');
    await p.waitForFunction(() => modal?.type === "lost");
    await p.keyboard.press("Enter");
    assert(await p.evaluate(() => b && !modal && g.hp[0] === stat(0, "hp")));
    await p.evaluate(() => {
      g.hp[1] = 0;
      battleView();
    });
    await p.click('[data-do="items"]');
    await p.click('[data-do="order:leaf"]');
    await p.click('[data-do="target:1"]');
    await p.waitForFunction(() => !b.busy);
    assert(await p.evaluate(() => g.hp[1] > 0 && !g.bag.leaf));
    await p.click('[data-do="flee"]');
    assert(await p.evaluate(() => mode === "field" && g.bag.leaf === 1));
    await p.evaluate(() => {
      g.flags.king = true;
      g.q = 4;
      chooseEnd();
      while (talk) advance();
    });
    assert(await p.locator('[data-do="end:home"]').isDisabled());
    await p.click('[data-do="explore"]');
    await p.keyboard.press("Escape");
    await p.click('[data-do="save"]');
    await p.click('[data-do="write:2"]');
    await p.click('[data-do="save"]');
    await p.click('[data-do="write:2"]');
    await p.keyboard.press("Enter");
    assert(await p.evaluate(() => modal.type === "save"));
    await p.evaluate(() => {
      closePanel();
      title();
    });
    await p.setViewportSize({ width: 390, height: 844 });
    await p.click('[data-do="new"]');
    await p.click('[data-do="yes"]');
    await p.evaluate(() => {
      while (talk) advance();
      closePanel();
    });
    const xy = await p.evaluate(() => {
      const r = $("field").getBoundingClientRect();
      return [r.right - (330 * r.width) / 720, r.top + (831 * r.height) / 1280];
    });
    await p.mouse.click(...xy);
    await p.waitForFunction(() => mode === "talk", {}, { timeout: 4000 });
    assert.equal(await p.evaluate(() => g.q), 1);
    assert.deepEqual(errors, []);
    console.log(
      "PASS - reachability, loss, retry, revive, flee, locked ending, overwrite cancellation and portrait controls",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
