const fs = require("node:fs"),
  path = require("node:path"),
  { once } = require("node:events");
const { spawn, execFileSync } = require("node:child_process");
const { chromium, game, root, out } = require("./capture.cjs");
const ff = execFileSync("python", ["-c", "import imageio_ffmpeg as f;print(f.get_ffmpeg_exe())"], {
  encoding: "utf8",
}).trim();
const preview = process.argv.includes("--preview");
const frames = preview
  ? [59, 165, 287, 366, 431, 523, 664, 745, 850, 924, 1031, 1056, 1191, 1376]
  : Array.from({ length: 1440 }, (_, n) => n);
function photo(file, type = "png") {
  return "data:image/" + type + ";base64," + fs.readFileSync(file).toString("base64");
}
async function run() {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  let ffmpeg;
  try {
    const p = await game(browser);
    const assets = {
      logo: photo(path.join(out, "logo.png")),
      title: photo(path.join(root, "assets/title.png")),
    };
    for (const name of ["port", "letter", "king", "heroes"])
      assets[name] = photo(path.join(root, "assets", name + "-pv.png"));
    await p.addScriptTag({ path: path.join(__dirname, "director.js") });
    await p.evaluate(async (images) => {
      window.renderPV = await prepareTrailer(images);
    }, assets);
    if (!preview) {
      ffmpeg = spawn(
        ff,
        [
          "-y",
          "-loglevel",
          "error",
          "-f",
          "image2pipe",
          "-framerate",
          "30",
          "-vcodec",
          "mjpeg",
          "-i",
          "pipe:0",
          "-vf",
          "scale=in_color_matrix=bt601:out_color_matrix=bt709:out_range=tv,format=yuv420p",
          "-c:v",
          "libx264",
          "-threads",
          "6",
          "-crf",
          "16",
          "-preset",
          "fast",
          "-g",
          "60",
          "-color_primaries",
          "bt709",
          "-colorspace",
          "bt709",
          "-color_trc",
          "bt709",
          path.join(out, "film.mp4"),
        ],
        { stdio: ["pipe", "ignore", "inherit"] },
      );
    }
    for (const f of frames) {
      const inBattle = (f >= 720 && f < 900) || (f >= 960 && f < 1080);
      const jpg = inBattle ? photo(path.join(out, f + ".jpg"), "jpeg") : null;
      const buf = Buffer.from(await p.evaluate(([i, src]) => window.renderPV(i, src), [f, jpg]), "base64");
      if (preview || f === 1376) fs.writeFileSync(path.join(out, "sample-" + f + ".jpg"), buf);
      if (ffmpeg && !ffmpeg.stdin.write(buf)) await once(ffmpeg.stdin, "drain");
      if (f % 120 === 0) console.log("Video", f / 30, "s");
    }
    if (ffmpeg) {
      ffmpeg.stdin.end();
      const [code] = await once(ffmpeg, "exit");
      if (code) throw Error("Encoder failure");
    }
  } finally {
    await browser.close();
    if (ffmpeg && !ffmpeg.stdin.writableEnded) ffmpeg.stdin.end();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
