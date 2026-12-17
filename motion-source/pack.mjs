import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from "node:fs";
const target = "../public/motion";
mkdirSync(target, { recursive: true });
const groups = { key: [], even: [], odd: [], fine: [] };
for (let i = 0; i < 121; i++) {
  const group =
    i % 8 === 0 ? "key" : i % 4 === 0 ? "even" : i % 2 === 0 ? "odd" : "fine";
  const file = readFileSync("frames/" + String(i).padStart(4, "0") + ".webp");
  const hd = Buffer.alloc(5);
  hd.writeUInt8(i, 0);
  hd.writeUInt32LE(file.length, 1);
  groups[group].push(hd, file);
}
for (const [group, buffers] of Object.entries(groups))
  writeFileSync(target + "/" + group + ".bin", Buffer.concat(buffers));
copyFileSync("frames/0065.webp", target + "/truck.webp");
copyFileSync("frames/0120.webp", target + "/overhead.webp");
