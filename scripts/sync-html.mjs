// Copia index.html e video.html para as constantes APP_HTML e VIDEO_HTML (linhas 1 e 2) de worker.js.
// Uso: node scripts/sync-html.mjs
import { readFileSync, writeFileSync } from "node:fs";
const read = n => readFileSync(new URL("../" + n, import.meta.url), "utf8");
const worker = read("worker.js").split("\n");
while (worker.length && /^const (APP_HTML|VIDEO_HTML) = /.test(worker[0])) worker.shift();
const head = "const APP_HTML = " + JSON.stringify(read("index.html")) + ";\n" + "const VIDEO_HTML = " + JSON.stringify(read("video.html")) + ";\n";
writeFileSync(new URL("../worker.js", import.meta.url), head + worker.join("\n"));
console.log("worker.js atualizado a partir de index.html e video.html");
