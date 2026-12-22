#!/usr/bin/env node

/**
 * install_hooks.mjs — Automatic Git Pre-Commit & Pre-Push Hook Installer
 * Runs during `npm install` (via "prepare" script) or standalone to guarantee
 * physical pre-commit and pre-push gates are installed across all clones.
 *
 * Flags:
 *   --root <dir>         Target repository root (defaults to parent of scripts/)
 *   --preserve-existing  Do not overwrite an existing non-guardrails hook (team-safe mode)
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const rootArgIdx = args.indexOf('--root');
const rootDir =
  rootArgIdx !== -1 && args[rootArgIdx + 1]
    ? path.resolve(args[rootArgIdx + 1])
    : path.resolve(__dirname, '..');
const preserveExisting = args.includes('--preserve-existing');

const gitHooksDir = path.join(rootDir, '.git', 'hooks');
const hooksToInstall = [
  {
    name: 'pre-commit',
    source: path.join(rootDir, 'scripts', 'pre-commit.sh'),
    marker: 'Universal Git Pre-Commit Hook',
  },
  {
    name: 'pre-push',
    source: path.join(rootDir, 'scripts', 'pre-push.sh'),
    marker: 'Universal Git Pre-Push Hook',
  },
];

if (!fs.existsSync(path.join(rootDir, '.git'))) {
  console.log('ℹ️  No .git directory found. Skipping hook installation.');
  process.exit(0);
}

try {
  if (!fs.existsSync(gitHooksDir)) {
    fs.mkdirSync(gitHooksDir, { recursive: true });
  }

  for (const hook of hooksToInstall) {
    if (!fs.existsSync(hook.source)) {
      console.warn(`⚠️  [Git Hooks] Source scripts/${hook.name}.sh not found.`);
      continue;
    }

    const hookDest = path.join(gitHooksDir, hook.name);
    if (preserveExisting && fs.existsSync(hookDest)) {
      const existingContent = fs.readFileSync(hookDest, 'utf8');
      if (!existingContent.includes(hook.marker)) {
        console.log(
          `ℹ️  [Git Hooks] Existing team .git/hooks/${hook.name} preserved (--preserve-existing).`
        );
        continue;
      }
    }

    fs.copyFileSync(hook.source, hookDest);
    try {
      fs.chmodSync(hookDest, 0o755);
    } catch {
      // Windows does not require POSIX chmod
    }
    console.log(`✅ [Git Hooks] ${hook.name} hook installed at .git/hooks/${hook.name}`);
  }
} catch (err) {
  console.error('⚠️  [Git Hooks] Could not install git hooks:', err.message);
}
