#!/usr/bin/env node
// 對 docs/、scripts/、tests/ 內所有 JS 執行 node --check。
import { execFileSync } from 'node:child_process';
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const walk = (dir) => readdirSync(dir).flatMap((name) => {
  const path = join(dir, name);
  return statSync(path).isDirectory() ? walk(path) : [path];
});
const files = ['docs', 'scripts', 'tests'].flatMap(walk).filter((p) => /\.m?js$/.test(p));
let failed = 0;
for (const file of files) {
  try {
    execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
  } catch (e) {
    failed++;
    console.error(`✗ ${file}\n${e.stderr}`);
  }
}
console.log(`語法檢查：${files.length - failed} / ${files.length} 通過`);
process.exit(failed ? 1 : 0);
