// Headless screenshot of one plate:  node shot.mjs <id> [--vb x,y,w,h] [--scale 2] [--v 0] [--out name]
// Writes shots/<id>.png (or shots/<name>.png). --vb crops to a region of the plate; --scale magnifies it for close inspection.
import { spawnSync } from "node:child_process";
import { readFileSync, mkdtempSync, rmSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2), id = args[0];
const opt = (k) => { const i = args.indexOf("--" + k); return i >= 0 ? args[i + 1] : null; };
if (!id) { console.error("usage: node shot.mjs <id> [--vb x,y,w,h] [--scale n] [--v n] [--out name]"); process.exit(2); }
const src = readFileSync(join(here, "plates", id + ".js"), "utf8");
const m = src.match(/W:\s*(\d+),\s*H:\s*(\d+)/);
if (!m) { console.error("plate must declare W: <n>, H: <n>"); process.exit(2); }
let w = +m[1], h = +m[2];
const vb = opt("vb"), scale = +(opt("scale") || 1), v = opt("v");
if (vb) { const b = vb.split(",").map(Number); w = b[2]; h = b[3]; }
const url = pathToFileURL(join(here, "plate.html")).href + `?p=${id}` + (v != null ? `&v=${v}` : "") + (vb ? `&vb=${vb}` : "") + (scale !== 1 ? `&scale=${scale}` : "");
const out = join(here, "shots", (opt("out") || id) + ".png");
const chrome = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find(existsSync);
const profile = mkdtempSync(join(tmpdir(), "lcars-shot-"));
const r = spawnSync(chrome, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files", "--force-device-scale-factor=1",
  `--user-data-dir=${profile}`, `--window-size=${Math.ceil(w * scale)},${Math.ceil(h * scale)}`, "--virtual-time-budget=6000", `--screenshot=${out}`, url], { encoding: "utf8" });
try { rmSync(profile, { recursive: true, force: true }); } catch {}
if (r.status !== 0) { console.error(r.stderr); process.exit(1); }
console.log(out);
