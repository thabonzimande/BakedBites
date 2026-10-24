import fs from "fs";
import path from "path";

const IMAGE_EXT = /\.(jpe?g|png|webp|gif|svg|heic)$/i;
const PUBLIC_ROOT = path.join(process.cwd(), "public");
const OUT_FILE = path.join(process.cwd(), "lib", "public-asset-manifest.json");

function walk(dir) {
  const names = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const entry of names) {
    const abs = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walk(abs));
      continue;
    }
    if (IMAGE_EXT.test(entry.name)) {
      files.push(path.relative(PUBLIC_ROOT, abs).split(path.sep).join("/"));
    }
  }
  return files;
}

const files = walk(PUBLIC_ROOT).sort((left, right) => left.localeCompare(right));
fs.writeFileSync(OUT_FILE, `${JSON.stringify({ files }, null, 2)}\n`);
console.log(`Wrote ${files.length} public image paths`);
