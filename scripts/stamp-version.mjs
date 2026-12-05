#!/usr/bin/env node
// 依 docs/ 內容計算版本雜湊，寫入所有本地 import、樣式與入口的 ?v= 標記。
// 內容不變時雜湊不變；任何 JS/CSS/HTML 改動都會換新版本，避免瀏覽器混用新舊快取。
//   node scripts/stamp-version.mjs          更新版本標記
//   node scripts/stamp-version.mjs --check  只檢查；標記過期或缺漏時以非零結束（CI 使用）
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../docs/', import.meta.url));
const VERSION = /\?v=[\w.-]*/g;
const JS_SPECIFIER = /((?:\bfrom|\bimport)\s*\(?\s*)(['"])(\.{1,2}\/[^'"?]+\.m?js)(?:\?v=[\w.-]*)?\2/g;
const HTML_ASSET = /\b(href|src)="((?!https?:|data:|#|\/\/)[^"?]+\.(?:css|m?js))(?:\?v=[\w.-]*)?"/g;

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

const files = walk(root).filter((p) => /\.(m?js|css|html)$/.test(p)).sort();
const rel = (p) => relative(root, p).split(sep).join('/');

export function contentHash() {
  const hash = createHash('sha256');
  for (const file of files) {
    hash.update(rel(file)).update('\0').update(readFileSync(file, 'utf8').replace(VERSION, '')).update('\0');
  }
  return hash.digest('hex').slice(0, 10);
}

function stamp(text, file, version) {
  if (file.endsWith('.html')) return text.replace(HTML_ASSET, (_, attr, path) => `${attr}="${path}?v=${version}"`);
  if (/\.m?js$/.test(file)) return text.replace(JS_SPECIFIER, (_, lead, q, path) => `${lead}${q}${path}?v=${version}${q}`);
  return text;
}

const version = contentHash();
const check = process.argv.includes('--check');
const stale = [];
for (const file of files) {
  const before = readFileSync(file, 'utf8');
  const after = stamp(before, file, version);
  if (after === before) continue;
  stale.push(rel(file));
  if (!check) writeFileSync(file, after);
}

if (check && stale.length) {
  console.error(`版本標記過期（應為 ?v=${version}）：\n  ${stale.join('\n  ')}\n請執行 npm run stamp 後再提交。`);
  process.exit(1);
}
console.log(check ? `版本標記正確：?v=${version}` : `已更新 ${stale.length} 個檔案為 ?v=${version}`);
