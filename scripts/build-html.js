#!/usr/bin/env node
/**
 * Assembles HTML pages from src/*.html and partials/*.html.
 * Usage: node scripts/build-html.js
 *
 * Include syntax:
 *   <!-- @include partials/header.html -->
 *   <!-- @include partials/header.html base="index.html" nav="values" -->
 *
 * Inside a partial:
 *   {{base}}        → replaced by the value of the `base` attribute ("" if absent)
 *   {{nav:values}}  → ` aria-current="page"` when nav="values", otherwise ""
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const SRC = path.join(ROOT, "src");
const INCLUDE_RE = /<!--\s*@include\s+([^\s]+)((?:\s+[\w-]+="[^"]*")*)\s*-->/g;
const ATTR_RE = /([\w-]+)="([^"]*)"/g;
const MAX_DEPTH = 12;

function parseAttrs(str = "") {
  const attrs = {};
  for (const [, key, value] of str.matchAll(ATTR_RE)) attrs[key] = value;
  return attrs;
}

function applyVars(content, vars) {
  return content
    .replace(/\{\{nav:([\w-]+)\}\}/g, (_, key) => (vars.nav === key ? ' aria-current="page"' : ""))
    .replace(/\{\{([\w-]+)\}\}/g, (_, key) => vars[key] ?? "");
}

function resolveIncludes(content, depth = 0, inherited = {}) {
  if (depth > MAX_DEPTH) {
    throw new Error("Include depth exceeded (possible circular include)");
  }
  return content.replace(INCLUDE_RE, (_, relPath, attrStr) => {
    const fullPath = path.join(ROOT, relPath);
    if (!fs.existsSync(fullPath)) {
      throw new Error(`Partial not found: ${relPath}`);
    }
    const vars = { ...inherited, ...parseAttrs(attrStr) };
    const partial = fs.readFileSync(fullPath, "utf8");
    return applyVars(resolveIncludes(partial, depth + 1, vars), vars);
  });
}

function build() {
  if (!fs.existsSync(SRC)) {
    console.error("src/ directory not found");
    process.exit(1);
  }

  const files = fs.readdirSync(SRC).filter((f) => f.endsWith(".html"));
  if (files.length === 0) {
    console.error("No .html files in src/");
    process.exit(1);
  }

  for (const file of files) {
    const raw = fs.readFileSync(path.join(SRC, file), "utf8");
    const built = resolveIncludes(raw);
    fs.writeFileSync(path.join(ROOT, file), built);
    console.log(`Built ${file}`);
  }
}

build();
