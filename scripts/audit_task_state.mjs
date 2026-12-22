#!/usr/bin/env node

/**
 * audit_task_state.mjs — Deterministic Invariant & Physical Git Synchronizer Gatekeeper
 *
 * Enforces:
 * 1. O(1) Bounded Memory: Lines <= 80, Bytes <= 3500 (~500 tokens).
 * 2. Scope Locking: Active whitelist <= 8 files.
 * 3. Physical Git Synchronization:
 *    - Active Branch matches `git branch --show-current`.
 *    - Current Head matches `git rev-parse --short HEAD` (when repo has commits).
 *    - Safety Checkpoint commit physically exists in local git history.
 *    - Working tree clean when status claims VERIFIED.
 * 4. Circuit Breaker & Backup:
 *    - Tracks consecutive failures; trips at 3 failures to halt infinite loops.
 *    - Stores retry counter and known-good snapshot inside `.git/` (zero stray files).
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const rootArgIdx = args.indexOf('--root');
const rootDir =
  rootArgIdx !== -1 && args[rootArgIdx + 1]
    ? path.resolve(args[rootArgIdx + 1])
    : path.resolve(__dirname, '..');

const statePath = path.join(rootDir, 'TASK_STATE.md');
const gitDir = path.join(rootDir, '.git');
const hasGitDir = fs.existsSync(gitDir) && fs.statSync(gitDir).isDirectory();
const metaDir = hasGitDir ? gitDir : os.tmpdir();
const backupPath = path.join(metaDir, 'TASK_STATE.bak');
const retryCountPath = path.join(metaDir, '.audit_retry_count');

const MAX_LINES = 80;
const MAX_BYTES = 3500;
const MAX_WHITELIST_FILES = 8;
const MAX_RETRIES = 3;

const MANDATORY_SECTIONS = [
  '1. ACTIVE RUNTIME',
  '2. REPOSITORY KNOWLEDGE BANK',
  '3. DISCRETE STEP LEDGER',
  '4. SPRINT COMPACTED ARCHIVE',
];

function runGit(cmd) {
  try {
    return execSync(`git ${cmd}`, {
      cwd: rootDir,
      encoding: 'utf8',
      stdio: ['pipe', 'pipe', 'ignore'],
    }).trim();
  } catch {
    return null;
  }
}

// -----------------------------------------------------------------------------
// 1. CIRCUIT BREAKER CHECK (Prevent Infinite Loops)
// -----------------------------------------------------------------------------
let retryCount = 0;
if (fs.existsSync(retryCountPath)) {
  try {
    retryCount = parseInt(fs.readFileSync(retryCountPath, 'utf8').trim(), 10) || 0;
  } catch {
    retryCount = 0;
  }
}

if (args.includes('--reset-breaker')) {
  fs.writeFileSync(retryCountPath, '0', 'utf8');
  retryCount = 0;
  console.log('\x1b[32m  ✓ Circuit Breaker:\x1b[0m Retry counter reset to 0.');
}

if (retryCount >= MAX_RETRIES) {
  console.error('\x1b[41;37m CIRCUIT BREAKER TRIPPED \x1b[0m');
  console.error(
    `\x1b[31m[Infinite Loop Prevented]:\x1b[0m State validation has failed ${retryCount} consecutive times.`
  );
  console.error(
    '\x1b[33mACTION REQUIRED:\x1b[0m Autonomous self-healing HALTED. Request human intervention or run with --reset-breaker after fixing.'
  );
  process.exit(1);
}

console.log(
  '\x1b[36m🔍 [Audit Gatekeeper]\x1b[0m Inspecting TASK_STATE.md invariants & Git synchronization...'
);

if (!fs.existsSync(statePath)) {
  console.error('\x1b[31m❌ FATAL:\x1b[0m TASK_STATE.md not found at project root!');
  recordFailure();
  process.exit(1);
}

const content = fs.readFileSync(statePath, 'utf8');
const lines = content.split(/\r?\n/);
const bytes = Buffer.byteLength(content, 'utf8');
const words = content.trim().split(/\s+/).length;
const estimatedTokens = Math.round(words * 1.3);

let violations = 0;

// -----------------------------------------------------------------------------
// 2. O(1) BOUNDED MEMORY CHECKS
// -----------------------------------------------------------------------------
if (lines.length > MAX_LINES) {
  console.error(
    `\x1b[31m❌ VIOLATION [Line Bound]:\x1b[0m ${lines.length} lines detected (Max: ${MAX_LINES}). Compaction required!`
  );
  violations++;
} else {
  console.log(`\x1b[32m  ✓ Lines:\x1b[0m ${lines.length}/${MAX_LINES} (Bounded O(1) OK)`);
}

if (bytes > MAX_BYTES) {
  console.error(
    `\x1b[31m❌ VIOLATION [Size Bound]:\x1b[0m ${bytes} bytes detected (Max: ${MAX_BYTES} bytes). Token budget exceeded!`
  );
  violations++;
} else {
  console.log(
    `\x1b[32m  ✓ Size:\x1b[0m ${bytes} bytes (~${estimatedTokens} tokens, Budget: ${MAX_BYTES} bytes OK)`
  );
}

let missingSections = 0;
for (const section of MANDATORY_SECTIONS) {
  if (!content.includes(section)) {
    console.error(`\x1b[31m❌ VIOLATION [Structure]:\x1b[0m Missing mandatory section: "${section}"`);
    violations++;
    missingSections++;
  }
}
if (missingSections === 0) {
  console.log('\x1b[32m  ✓ Structure:\x1b[0m All 4 architectural sections verified.');
}

const whitelistMatch = content.match(/Touchpoint Whitelist[^\n]*\n([\s\S]*?)(?=\n---|\n##|$)/i);
if (whitelistMatch) {
  const whitelistLines = whitelistMatch[1]
    .split(/\r?\n/)
    .filter((l) => /^\s*\d+\.\s+`?[^`\n]+`?/.test(l));
  if (whitelistLines.length > MAX_WHITELIST_FILES) {
    console.error(
      `\x1b[31m❌ VIOLATION [Whitelist Bound]:\x1b[0m ${whitelistLines.length} files in active whitelist (Max: ${MAX_WHITELIST_FILES}). Scope creep detected!`
    );
    violations++;
  } else {
    console.log(
      `\x1b[32m  ✓ Whitelist:\x1b[0m ${whitelistLines.length}/${MAX_WHITELIST_FILES} files authorized (Scope locked OK)`
    );
  }
}

const isPreCommit = args.includes('--pre-commit');

// -----------------------------------------------------------------------------
// 3. PHYSICAL GIT REALITY SYNCHRONIZATION (Anti-Desync Guard)
// -----------------------------------------------------------------------------
const realBranch = runGit('branch --show-current');
const realHead = runGit('rev-parse --short HEAD');
const realDirty = isPreCommit ? runGit('diff --name-only') : runGit('status --porcelain');

const branchMatch = content.match(/\*\*Active Branch\*\*:\s*`?([a-zA-Z0-9_\-\/.]+)`?/i);
if (branchMatch && realBranch) {
  const statedBranch = branchMatch[1].trim();
  if (statedBranch !== realBranch) {
    console.error(
      `\x1b[31m❌ VIOLATION [Git Branch Desync]:\x1b[0m State claims branch "${statedBranch}", but physical Git is on "${realBranch}"!`
    );
    violations++;
  } else {
    console.log(`\x1b[32m  ✓ Git Branch:\x1b[0m Synchronized on "${realBranch}"`);
  }
}

const headMatch = content.match(/\*\*Current Head\*\*:\s*(?:Commit\s*)?`?([0-9a-fA-F]{7,40})`?/i);
if (headMatch && realHead) {
  const statedHead = headMatch[1].toLowerCase().slice(0, 7);
  const physicalHead = realHead.toLowerCase().slice(0, 7);
  if (statedHead !== physicalHead) {
    console.error(
      `\x1b[31m❌ VIOLATION [Git Commit Desync]:\x1b[0m State claims commit "${statedHead}", but physical Git HEAD is "${physicalHead}"!`
    );
    violations++;
  } else {
    console.log(`\x1b[32m  ✓ Git HEAD:\x1b[0m Synchronized at commit [${realHead}]`);
  }
} else if (!realHead) {
  console.log('\x1b[33m  ℹ Git HEAD:\x1b[0m Initial repository (no commits yet). Skipping HEAD hash sync.');
}

const checkpointMatch = content.match(
  /\*\*Safety Checkpoint\*\*:\s*(?:Commit\s*)?`?([0-9a-fA-F]{7,40})`?/i
);
if (checkpointMatch && realHead) {
  const checkpointHash = checkpointMatch[1].trim();
  const verifyHash = runGit(`rev-parse --verify ${checkpointHash}`);
  if (!verifyHash) {
    console.error(
      `\x1b[31m❌ VIOLATION [Phantom Checkpoint]:\x1b[0m Safety checkpoint "${checkpointHash}" does not exist in local Git history!`
    );
    violations++;
  } else {
    console.log(
      `\x1b[32m  ✓ Safety Checkpoint:\x1b[0m Valid commit hash verified in Git database [${checkpointHash}]`
    );
  }
}

const statusMatch = content.match(/\*\*Status\*\*:\s*`?([A-Z_]+)`?/i);
if (statusMatch) {
  const statedStatus = statusMatch[1].toUpperCase();
  if (statedStatus.includes('VERIFIED') && realDirty && realDirty.length > 0) {
    const dirtyFiles = realDirty.split(/\r?\n/).filter(Boolean);
    if (dirtyFiles.length > 0) {
      console.error(
        `\x1b[31m❌ VIOLATION [Dirty Tree Desync]:\x1b[0m State claims status "${statedStatus}", but Git working tree has uncommitted changes!`
      );
      violations++;
    }
  } else if (statedStatus.includes('VERIFIED')) {
    console.log(`\x1b[32m  ✓ Working Tree:\x1b[0m Clean tree verified for "${statedStatus}"`);
  }
}

// -----------------------------------------------------------------------------
// 4. RESULT & BACKUP EXECUTION
// -----------------------------------------------------------------------------
function recordFailure() {
  const nextRetries = retryCount + 1;
  try {
    fs.writeFileSync(retryCountPath, nextRetries.toString(), 'utf8');
  } catch {
    // Ignore write failure in read-only environments
  }
  if (fs.existsSync(backupPath)) {
    console.log(`\x1b[33m💡 RECOVERY HINT:\x1b[0m A known-good snapshot is available at "${backupPath}".`);
  }
}

if (violations > 0) {
  recordFailure();
  console.error(
    `\n\x1b[41;37m GATEKEEPER BLOCKED \x1b[0m Found ${violations} invariant violation(s). Attempt ${retryCount + 1}/${MAX_RETRIES}.`
  );
  process.exit(1);
}

try {
  fs.writeFileSync(retryCountPath, '0', 'utf8');
  fs.copyFileSync(statePath, backupPath);
  console.log(`\x1b[32m  ✓ State Snapshot:\x1b[0m Known-good backup saved to "${backupPath}"`);
} catch {
  // Ignore backup failure in read-only environments
}

console.log(
  '\x1b[32m✨ [Audit Gatekeeper PASS]\x1b[0m All memory invariants & Git physical state 100% synchronized.\n'
);
process.exit(0);
