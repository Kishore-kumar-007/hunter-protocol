// Network gate: CI enforces that no code outside src/updateCheck.ts opens a
// network connection. The MVP has no backend, analytics, or network fetch.
//
// Passes if every file (excluding node_modules, .expo, android, ios, docs)
// has no network primitives except src/updateCheck.ts.
// Fails (exit 1) otherwise.
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const SKIP = new Set(['node_modules', '.git', '.expo', 'android', 'ios', 'docs', '.superpowers']);
const NETWORK = ['fetch(', 'XMLHttpRequest', 'WebSocket', 'EventSource', 'sendBeacon('];
// The gate itself names the primitives it looks for, and the update check is the
// single sanctioned network entry point.
const ALLOWED = new Set(['src/updateCheck.ts', 'scripts/check-network.mjs']);

let failures = 0;

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full);
    } else if (entry.isFile() && /\.[cm]?[jt]sx?$/.test(entry.name)) {
      const rel = path.relative(root, full).split(path.sep).join('/');
      if (ALLOWED.has(rel)) continue;
      const src = fs.readFileSync(full, 'utf8');
      let lineNo = 0;
      for (const line of src.split('\n')) {
        lineNo++;
        for (const pat of NETWORK) {
          if (line.includes(pat)) {
            console.error(
              `${rel}:${lineNo}: network primitive ${pat} is not allowed outside src/updateCheck.ts`,
            );
            failures++;
          }
        }
      }
    }
  }
}

walk(root);

if (failures > 0) {
  console.error(`\n${failures} network-primitive violation(s) found.`);
  process.exit(1);
}

console.log('No network primitives outside src/updateCheck.ts');
