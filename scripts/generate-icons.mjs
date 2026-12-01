import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { Resvg } from "@resvg/resvg-js";

const pub = join(process.cwd(), "public");
const svg = readFileSync(join(pub, "favicon.svg"), "utf8");

const sizes = [
  ["favicon-32x32.png", 32],
  ["apple-touch-icon.png", 180],
  ["icon-192.png", 192],
  ["icon-512.png", 512],
];

for (const [name, width] of sizes) {
  const resvg = new Resvg(svg, { fitTo: { mode: "width", value: width } });
  writeFileSync(join(pub, name), resvg.render().asPng());
}
console.log("Generated PNG icons from public/favicon.svg");
