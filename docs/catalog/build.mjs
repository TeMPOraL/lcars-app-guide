// Builds the single-file catalog page:  node build.mjs  ->  dist/lcars-pattern-catalog.html
// Inlines kit.js, patterns.js and every plates/*.js into page.html. The output has no doctype or <html>: it is published as an Artifact, which adds them.
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const read = (f) => readFileSync(join(here, f), "utf8");
const plates = readdirSync(join(here, "plates")).filter((f) => /^[hs]\d+\.js$/.test(f)).sort();
const strip = (s) => s.replace(/^"use strict";\s*/m, "").replace(/^if \(typeof module !== "undefined"\).*$/m, "");
const scripts = [read("kit.js"), read("patterns.js"), ...plates.map((f) => read("plates/" + f))].map(strip).join("\n;\n").replace(/<\/script/gi, "<\\/script");
const page = read("page.html").replace("/*__SCRIPTS__*/", () => scripts);
mkdirSync(join(here, "dist"), { recursive: true });
writeFileSync(join(here, "dist", "lcars-pattern-catalog.html"), page);
console.log(`built ${plates.length} plates (${plates.map((f) => f.replace(".js", "")).join(" ")}), ${(page.length / 1024).toFixed(0)} KB`);
