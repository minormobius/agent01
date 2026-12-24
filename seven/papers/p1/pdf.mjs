#!/usr/bin/env node
/* paper.html -> paper.pdf, by a headless browser's print.   node seven/papers/p1/pdf.mjs */
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";
const here = path.dirname(fileURLToPath(import.meta.url)), { chromium } = createRequire(import.meta.url)("playwright");
const b = await chromium.launch(), p = await b.newPage();
await p.goto(pathToFileURL(path.join(here, "paper.html")).href); await p.emulateMedia({ media: "print" });
await p.pdf({ path: path.join(here, "paper.pdf"), preferCSSPageSize: true, printBackground: true });   // paper.css sets the page and its margins
await b.close(); console.error("wrote paper.pdf");
