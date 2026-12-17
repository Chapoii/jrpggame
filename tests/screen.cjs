const pw = require("playwright-core"),
  path = require("node:path");
(async () => {
  const browser = await pw.chromium.launch({ channel: "chrome", headless: true });
  try {
    const p = await browser.newPage({ viewport: { width: 1366, height: 768 } });
    p.on("pageerror", (e) => console.error(e));
    p.on("console", (msg) => console.log(msg.text()));
    await p.goto(require("node:url").pathToFileURL(path.resolve(process.argv[2] || "index.html")).href);
    const shot = async (name) => {
      await p.waitForTimeout(400);
      await p.screenshot({ path: "tests/" + name + ".png" });
    };

    await shot("start");

    await p.locator('[data-do="new"]').click();
    await shot("dialog");
    await p.evaluate(() => {
      while (talk) advance();
    });
    await shot("guide");
    await p.locator('[data-do="close"]').click();
    await shot("port");
    await p.evaluate(() => {
      g.q = 1;
      enter(1);
    });
    await shot("wood");
    await p.evaluate(() => startBattle(nodes()[1]));
    await shot("battle");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
