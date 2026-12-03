// Builds every published format of the Nomalos rules from two sources:
//   RULES.md              -> dist/nomalos-rules.{md,html,txt,pdf}
//   quick-reference.html  -> dist/nomalos-quick-reference.{html,pdf}
//
// Usage:  node build.mjs [--site <folder>]
//   --site copies dist/ into another folder (for example the website's public folder).
//
// No dependencies. PDFs are printed with headless Chrome or Edge; set CHROME to its
// path if it is not in a standard place.

import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { resolve, join } from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = resolve(import.meta.dirname);
const DIST = join(ROOT, "dist");
mkdirSync(DIST, { recursive: true });

const FILES = {
  md: "nomalos-rules.md",
  html: "nomalos-rules.html",
  txt: "nomalos-rules.txt",
  pdf: "nomalos-rules.pdf",
  quickHtml: "nomalos-quick-reference.html",
  quickPdf: "nomalos-quick-reference.pdf",
};

// ---------------------------------------------------------------- parsing

// The subset of Markdown RULES.md uses: headings, paragraphs, "-" and "1." lists,
// fenced code, rules (---), footnotes, and inline bold, italics, code and links.
function parse(md) {
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  const blocks = [];
  const footnotes = new Map();
  let para = null, list = null;
  const flush = () => {
    if (para) blocks.push({ type: "p", text: para.join(" ") });
    if (list) blocks.push(list);
    para = list = null;
  };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    let m;
    if (line.startsWith("```")) {
      flush();
      const code = [];
      while (++i < lines.length && !lines[i].startsWith("```")) code.push(lines[i]);
      blocks.push({ type: "code", text: code.join("\n") });
    } else if ((m = line.match(/^(#{1,4}) (.*)$/))) {
      flush();
      blocks.push({ type: "h", level: m[1].length, text: m[2] });
    } else if (/^---\s*$/.test(line)) {
      flush();
      blocks.push({ type: "hr" });
    } else if ((m = line.match(/^\[\^([\w-]+)\]: (.*)$/))) {
      flush();
      const text = [m[2]];
      while (i + 1 < lines.length && lines[i + 1].trim() !== "") text.push(lines[++i].trim());
      footnotes.set(m[1], text.join(" "));
    } else if ((m = line.match(/^(-|\d+\.) (.*)$/))) {
      const kind = m[1] === "-" ? "ul" : "ol";
      if (para) flush();
      if (!list || list.type !== kind) { flush(); list = { type: kind, items: [] }; }
      list.items.push(m[2]);
    } else if (line.trim() === "") {
      flush();
    } else if (list && /^\s+/.test(line)) {
      list.items[list.items.length - 1] += " " + line.trim();
    } else {
      if (list) flush();
      (para ??= []).push(line.trim());
    }
  }
  flush();
  return { blocks, footnotes };
}

// A rule paragraph starts with its number in bold: **402.3.** or **402.3a**
const RULE_RE = /^\*\*(\d{3}\.\d+[a-z]?)\.?\*\*\s*/;
const SECTION_RE = /^(\d{3})\. /;

// ---------------------------------------------------------------- HTML

const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function inlineHtml(text, ctx) {
  const codes = [];
  let s = esc(text).replace(/`([^`]+)`/g, (_, c) => `\u0000${codes.push(c) - 1}\u0000`);
  s = s.replace(/\[\^([\w-]+)\]/g, (_, id) => {
    const n = ctx.noteNumber(id);
    return `<sup class="fnref"><a href="#fn-${id}" id="fnref-${id}-${n.ref}">${n.n}</a></sup>`;
  });
  s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
  s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  s = s.replace(/\*([^*]+)\*/g, "<em>$1</em>");
  // Link rule references like 402, 402.3 or 402.3a to their anchors, outside tags.
  s = s.replace(/(<[^>]*>)|\b(\d{3}(?:\.\d+[a-z]?)?)\b/g, (all, tag, ref) =>
    tag ? tag : ctx.ids.has("r" + ref) && ctx.current !== "r" + ref ? `<a class="ref" href="#r${ref}">${ref}</a>` : all);
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${codes[+i]}</code>`);
}

function slug(text) {
  return text.toLowerCase().replace(/<[^>]+>/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function toHtml({ blocks, footnotes }) {
  // First pass: collect anchor ids so references only link to rules that exist.
  const ids = new Set();
  for (const b of blocks) {
    if (b.type === "h" && SECTION_RE.test(b.text)) ids.add("r" + b.text.match(SECTION_RE)[1]);
    if (b.type === "p" && RULE_RE.test(b.text)) ids.add("r" + b.text.match(RULE_RE)[1]);
  }
  const order = [], refs = new Map();
  const ctx = {
    ids, current: null,
    noteNumber(id) {
      if (!order.includes(id)) order.push(id);
      refs.set(id, (refs.get(id) ?? 0) + 1);
      return { n: order.indexOf(id) + 1, ref: refs.get(id) };
    },
  };
  const out = [];
  let title = "Nomalos";
  for (const b of blocks) {
    if (b.type === "h") {
      const sec = b.text.match(SECTION_RE);
      const id = sec ? "r" + sec[1] : slug(b.text);
      ctx.current = id;
      if (b.level === 1) title = b.text;
      out.push(`<h${b.level} id="${id}">${inlineHtml(b.text, ctx)}</h${b.level}>`);
      ctx.current = null;
    } else if (b.type === "p") {
      const rule = b.text.match(RULE_RE);
      if (rule) {
        const num = rule[1];
        ctx.current = "r" + num;
        const sub = /[a-z]$/.test(num);
        out.push(`<p id="r${num}" class="rule${sub ? " sub" : ""}"><a class="num" href="#r${num}">${num}${sub ? "" : "."}</a> ${inlineHtml(b.text.slice(rule[0].length), ctx)}</p>`);
        ctx.current = null;
      } else {
        out.push(`<p>${inlineHtml(b.text, ctx)}</p>`);
      }
    } else if (b.type === "ul" || b.type === "ol") {
      out.push(`<${b.type}>${b.items.map(i => `<li>${inlineHtml(i, ctx)}</li>`).join("")}</${b.type}>`);
    } else if (b.type === "code") {
      out.push(`<pre><code>${esc(b.text)}</code></pre>`);
    } else if (b.type === "hr") {
      out.push("<hr>");
    }
  }
  if (order.length) {
    out.push(`<section class="footnotes"><ol>${order.map(id =>
      `<li id="fn-${id}">${inlineHtml(footnotes.get(id) ?? "", { ...ctx, noteNumber: () => ({ n: "", ref: 0 }) })} ` +
      Array.from({ length: refs.get(id) }, (_, k) => `<a class="back" href="#fnref-${id}-${k + 1}">↩</a>`).join(" ") +
      `</li>`).join("")}</ol></section>`);
  }
  return page(title, out.join("\n"));
}

function page(title, body) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="author" content="Davis Murphy">
<meta name="description" content="The complete, numbered rules of Nomalos, an abstract strategy game created by Davis Murphy in July 2020.">
<style>
  :root { color-scheme: light; }
  body { margin: 0; background: #fff; color: #111; font: 16px/1.55 Cambria, Georgia, serif; }
  main { max-width: 46rem; margin: 0 auto; padding: 2rem 1.25rem 4rem; }
  nav.formats { font-size: 0.9rem; color: #555; border: 1px solid #ddd; border-radius: 6px; padding: 0.5rem 0.75rem; margin: 0 0 1.5rem; }
  nav.formats a { color: #111; }
  h1 { font-size: 2rem; margin: 0 0 0.25rem; }
  h2 { font-size: 1.35rem; margin: 2.2rem 0 0.5rem; border-bottom: 1px solid #ccc; padding-bottom: 0.2rem; }
  h3 { font-size: 1.05rem; margin: 1.5rem 0 0.4rem; }
  p { margin: 0.45rem 0; }
  p.rule .num { font-weight: bold; color: #111; text-decoration: none; margin-right: 0.15rem; }
  p.rule.sub { margin-left: 1.75rem; }
  a.ref { color: inherit; text-decoration: underline dotted; }
  :target { background: #fff6cc; }
  code { font: 0.92em Consolas, monospace; background: #f3f3f3; padding: 0 0.2em; border-radius: 3px; }
  pre { background: #f3f3f3; padding: 0.75rem 1rem; border-radius: 6px; overflow-x: auto; }
  pre code { background: none; padding: 0; }
  hr { border: 0; border-top: 1px solid #ddd; margin: 2rem 0; }
  .footnotes { font-size: 0.92rem; border-top: 1px solid #ccc; margin-top: 2.5rem; padding-top: 0.5rem; }
  .footnotes a.back { text-decoration: none; }
  sup.fnref a { text-decoration: none; }
  @media print {
    @page { size: letter; margin: 0.7in 0.75in; }
    body { font-size: 11pt; }
    main { max-width: none; padding: 0; }
    nav.formats { display: none; }
    a, a.ref { color: inherit; text-decoration: none; }
    .footnotes a.back { display: none; }
    h2, h3 { break-after: avoid; }
    p, pre, li { break-inside: avoid; }
    :target { background: none; }
  }
</style>
</head>
<body>
<main>
<nav class="formats">Also available as
  <a href="${FILES.pdf}">PDF</a> ·
  <a href="${FILES.md}">Markdown</a> ·
  <a href="${FILES.txt}">plain text</a> ·
  <a href="${FILES.quickPdf}">one-page quick reference (PDF)</a>
</nav>
${body}
</main>
</body>
</html>
`;
}

// ---------------------------------------------------------------- plain text

const WIDTH = 78;

function inlineText(text, noteNumber) {
  return text
    .replace(/\[\^([\w-]+)\]/g, (_, id) => `[${noteNumber(id)}]`)
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1 <$2>")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1");
}

function wrap(text, indent = "", first = indent) {
  const words = text.split(/\s+/).filter(Boolean);
  const lines = [];
  let line = first;
  for (const w of words) {
    const lead = lines.length ? indent : first;
    if (line.length > lead.length && line.length + 1 + w.length > WIDTH) {
      lines.push(line);
      line = indent + w;
    } else {
      line += (line.length > lead.length ? " " : "") + w;
    }
  }
  if (line.trim()) lines.push(line);
  return lines.join("\n");
}

function toText({ blocks, footnotes }) {
  const order = [];
  const noteNumber = id => { if (!order.includes(id)) order.push(id); return order.indexOf(id) + 1; };
  const out = [];
  for (const b of blocks) {
    if (b.type === "h") {
      const t = inlineText(b.text, noteNumber);
      if (b.level === 1) out.push(t.toUpperCase() + "\n" + "=".repeat(t.length));
      else if (b.level === 2) out.push(t.toUpperCase() + "\n" + "-".repeat(t.length));
      else out.push(t);
    } else if (b.type === "p") {
      const rule = b.text.match(RULE_RE);
      if (rule) {
        const num = rule[1];
        const sub = /[a-z]$/.test(num);
        const label = sub ? `    ${num} ` : `${num}. `;
        out.push(wrap(inlineText(b.text.slice(rule[0].length), noteNumber), " ".repeat(sub ? 6 : 4), label));
      } else {
        out.push(wrap(inlineText(b.text, noteNumber)));
      }
    } else if (b.type === "ul" || b.type === "ol") {
      out.push(b.items.map((item, k) => {
        const mark = b.type === "ul" ? "  - " : `  ${k + 1}. `;
        return wrap(inlineText(item, noteNumber), " ".repeat(mark.length), mark);
      }).join("\n"));
    } else if (b.type === "code") {
      out.push(b.text.split("\n").map(l => "    " + l).join("\n"));
    } else if (b.type === "hr") {
      out.push("");
    }
  }
  if (order.length) {
    out.push("NOTES\n-----");
    order.forEach((id, k) => out.push(wrap(inlineText(footnotes.get(id) ?? "", noteNumber), "    ", `[${k + 1}] `)));
  }
  return out.join("\n\n").replace(/\n{3,}/g, "\n\n") + "\n";
}

// ---------------------------------------------------------------- PDF

function findChrome() {
  const candidates = [
    process.env.CHROME,
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
  ].filter(Boolean);
  return candidates.find(p => existsSync(p));
}

function printPdf(htmlPath, pdfPath) {
  const chrome = findChrome();
  if (!chrome) { console.warn(`! No Chrome or Edge found; skipped ${pdfPath}. Set CHROME to its path.`); return; }
  execFileSync(chrome, [
    "--headless=new", "--disable-gpu", "--no-pdf-header-footer", "--virtual-time-budget=5000",
    `--print-to-pdf=${pdfPath}`, pathToFileURL(htmlPath).href,
  ], { stdio: "ignore" });
}

// ---------------------------------------------------------------- build

const md = readFileSync(join(ROOT, "RULES.md"), "utf8");
const doc = parse(md);

writeFileSync(join(DIST, FILES.md), md);
writeFileSync(join(DIST, FILES.html), toHtml(doc));
writeFileSync(join(DIST, FILES.txt), "﻿" + toText(doc)); // BOM: lets browsers and Notepad read it as UTF-8
copyFileSync(join(ROOT, "quick-reference.html"), join(DIST, FILES.quickHtml));
printPdf(join(DIST, FILES.html), join(DIST, FILES.pdf));
printPdf(join(DIST, FILES.quickHtml), join(DIST, FILES.quickPdf));

for (const f of Object.values(FILES)) {
  if (!existsSync(join(DIST, f))) throw new Error(`missing dist/${f}`);
}
console.log("Built dist/: " + readdirSync(DIST).join(", "));

const siteAt = process.argv.indexOf("--site");
if (siteAt > -1) {
  const target = resolve(process.argv[siteAt + 1] ?? "");
  mkdirSync(target, { recursive: true });
  for (const f of Object.values(FILES)) copyFileSync(join(DIST, f), join(target, f));
  console.log("Copied to " + target);
}
