// Renders plates to shots/<id>.png:   node shoot.mjs 01 02 ...   (no arguments: every plate in plates/)
// Needs Chrome or Edge. Starts a headless one with a debugging port and drives it over that port.
import { spawn } from "node:child_process";
import { readdirSync, writeFileSync, existsSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const port = +(process.env.CDP_PORT || 9333);
// --screens: write only the LCARS screen of each plate (no caption) to page/plates/<id>.png, for the published page
const screensOnly = process.argv.includes("--screens"), named = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const arg = (k, d) => (process.argv.find((a) => a.startsWith(`--${k}=`)) || `--${k}=${d}`).slice(k.length + 3);
const dir = arg("dir", "plates"), outDir = arg("out", "../plates"), htmlFile = arg("html", "plate.html"), prefix = arg("prefix", "");   // --html=FILE: another sheet template; --prefix=: before the id in the PNG name   // --out=DIR: where --screens writes   // --dir=studies: side studies, kept out of the published page
const ids = named.length ? named : readdirSync(join(here, dir)).filter((f) => f.endsWith(".js")).map((f) => f.slice(0, -3)).sort();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function targets() { try { return await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); } catch { return null; } }
let list = await targets();
if (!list) {
  const exe = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find(existsSync);
  spawn(exe, ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), "obl-shot-"))}`, "--hide-scrollbars", "--allow-file-access-from-files", "about:blank"], { detached: true, stdio: "ignore" }).unref();
  for (let i = 0; i < 40 && !list; i++) { await sleep(250); list = await targets(); }
}
const ws = new WebSocket(list.find((t) => t.type === "page").webSocketDebuggerUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let n = 0; const pending = new Map();
ws.onmessage = (e) => { const m = JSON.parse(e.data); const p = pending.get(m.id); if (p) { pending.delete(m.id); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result); } };
const send = (method, params = {}) => new Promise((res, rej) => { const id = ++n; pending.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params })); });
const evalJs = async (expression) => (await send("Runtime.evaluate", { expression, returnByValue: true })).result.value;

for (const id of ids) {
  await send("Emulation.setDeviceMetricsOverride", { width: 1080, height: 1200, deviceScaleFactor: 1, mobile: false });
  await send("Page.navigate", { url: pathToFileURL(join(here, htmlFile)).href + `?p=${id}&d=${dir}` });
  let title = ""; for (let i = 0; i < 60 && title !== "ready" && title !== "error"; i++) { await sleep(150); title = await evalJs("document.title"); }
  const h = await evalJs("Math.ceil(document.documentElement.scrollHeight)");
  await send("Emulation.setDeviceMetricsOverride", { width: 1080, height: h, deviceScaleFactor: 1, mobile: false });
  await sleep(150);
  let box = { x: 0, y: 0, width: 1080, height: h };
  if (screensOnly) {   // the screen alone, at its own size (it may be wider than the 1080 px caption page)
    const svgBox = "JSON.stringify(document.querySelector('#o svg').getBoundingClientRect())";
    box = JSON.parse(await evalJs(svgBox));
    await send("Emulation.setDeviceMetricsOverride", { width: Math.max(1080, Math.ceil(box.width)), height: Math.ceil(box.y + box.height), deviceScaleFactor: 1, mobile: false });
    await sleep(150); box = JSON.parse(await evalJs(svgBox));
  }
  const shot = await send("Page.captureScreenshot", { format: "png", clip: { x: box.x, y: box.y, width: box.width, height: box.height, scale: 1 } });
  const name = id.replace("@", "-");   // a variant id (lcars-conning@day) is written as lcars-conning-day.png
  const out = screensOnly ? join(here, outDir, `${name}.png`) : join(here, "shots", `${prefix}${name}.png`);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, Buffer.from(shot.data, "base64"));
  console.log(title === "ready" ? "ok   " : "ERROR", out, `1080x${h}`);
}
ws.close();
