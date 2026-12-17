const fs = require("node:fs");
const data = (file, type) => "data:image/" + type + ";base64," + fs.readFileSync(file).toString("base64");
const read = (file) => fs.readFileSync(file, "utf8").trim();
const art = data("assets/title.png", "png");
const icon = data("assets/star.svg", "svg+xml");
const css =
  read("src/style.css").replaceAll("url(../assets/title.png)", "none") +
  "\nbody,#title,.credits{background-image:url(" +
  art +
  ")}";
const bundle = read("index.html")
  .replace("assets/star.svg", () => icon)
  .replace('<link rel="stylesheet" href="src/style.css">', () => "<style>\n" + css + "\n</style>")
  .replace(
    /<script src="(src\/[a-z]+\.js)"><\/script>/g,
    (_, file) => "<script>\n" + read(file) + "\n</script>",
  );
if (/\b(?:src|href)="(?:src|assets)\//.test(bundle)) throw Error("Unbundled resource");
fs.writeFileSync("星汐之歌.html", bundle);
console.log("Offline edition ready · " + Math.round(Buffer.byteLength(bundle) / 1024) + " KiB");
