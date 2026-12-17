const fs = require("node:fs");
const path = require("node:path");
const { chromium, game, root, out, titleLogo } = require("./capture.cjs");

function png(file) {
  return "data:image/png;base64," + fs.readFileSync(file).toString("base64");
}

async function renderCover() {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    await titleLogo(browser);
    const page = await game(browser);
    await page.addScriptTag({ path: path.join(__dirname, "director.js") });
    const data = await page.evaluate((assets) => prepareTrailer(assets, true), {
      logo: png(path.join(out, "logo.png")),
      title: png(path.join(root, "assets", "title.png")),
    });
    const target = path.join(root, "星汐之歌-PV封面-4x3.jpg");
    fs.writeFileSync(target, Buffer.from(data, "base64"));
    console.log(target);
  } finally {
    await browser.close();
  }
}

renderCover().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
