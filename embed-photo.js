#!/usr/bin/env node
// Bakes your photo into my-portrait.js so the page opens straight to your portrait.
//
//   node embed-photo.js my-photo.jpg
//
// No packages needed. The photo never leaves your computer.
// (Prefer no terminal? Open index.html, choose a photo, press C, then P instead.)

const fs = require("fs");
const path = require("path");

const input = process.argv[2];
const MIME = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".gif": "image/gif" };

if (!input) {
  console.error("Usage: node embed-photo.js <photo.jpg | photo.png | photo.webp>");
  process.exit(1);
}
const mime = MIME[path.extname(input).toLowerCase()];
if (!mime) { console.error("Unsupported file type. Use .jpg, .png, .webp or .gif"); process.exit(1); }
if (!fs.existsSync(input)) { console.error("File not found: " + input); process.exit(1); }

const root = __dirname;   // same folder as index.html and portrait.js
const out = path.join(root, "my-portrait.js");
const dataUrl = "data:" + mime + ";base64," + fs.readFileSync(input).toString("base64");

// Start from portrait.js (default settings + comments), swapping in the photo.
let text = fs.readFileSync(path.join(root, "portrait.js"), "utf8");
const line = "window.PORTRAIT_SRC = " + JSON.stringify(dataUrl) + ";";
if (/^window\.PORTRAIT_SRC\s*=.*$/m.test(text)) text = text.replace(/^window\.PORTRAIT_SRC\s*=.*$/m, () => line);
else text += "\n" + line + "\n";

if (fs.existsSync(out)) {
  fs.copyFileSync(out, path.join(root, "my-portrait.old.js"));
  console.log("Existing my-portrait.js backed up as my-portrait.old.js");
}
fs.writeFileSync(out, text);
console.log("Created my-portrait.js (" + Math.round(text.length / 1024) + " KB).");
console.log("Now open index.html, press C and click both eyes and the chin, then press P to save the settings too.");
