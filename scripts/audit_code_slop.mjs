#!/usr/bin/env node

/**
 * audit_code_slop.mjs — SlopCodeBench Anti-Erosion Ratchet & Debug Clutter Gatekeeper
 *
 * Mechanically enforces 4 structural maintainability invariants (zero dependencies, < 0.3s):
 * 1. New File Ceiling          : Newly added production source files must be <= 400 lines.
 * 2. Legacy God-File Ratchet   : Existing source files > 500 lines must NOT grow (net delta <= 0).
 * 3. New Function Ceiling      : Newly introduced functions/methods must be <= 65 lines.
 * 4. Zero Debug & Stray Scripts: Blocks newly added dd()/var_dump()/console.log()/debugger/breakpoint()
 *                                in production code and blocks ad-hoc debug scripts in scripts/ or root.
 */

import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);

function getFlagValue(name, fallback) {
  const eqArg = args.find((a) => a.startsWith(`--${name}=`));
  if (eqArg) return eqArg.slice(name.length + 3).trim();
  const idx = args.indexOf(`--${name}`);
  if (idx !== -1 && args[idx + 1] && !args[idx + 1].startsWith('--')) return args[idx + 1].trim();
  return fallback;
}

const isSelfTestOnly = args.includes('--self-test');
const isStagedMode = args.includes('--staged');
const rootDir = path.resolve(getFlagValue('root', path.resolve(__dirname, '..')));
const baseRef = getFlagValue('base', null);
const MAX_NEW_FILE_LINES = parseInt(getFlagValue('max-new-lines', '400'), 10);
const GOD_FILE_THRESHOLD = parseInt(getFlagValue('god-file-threshold', '500'), 10);
const MAX_NEW_FN_LINES = parseInt(getFlagValue('max-fn-lines', '65'), 10);

const IGNORED_PATH_REGEX =
  /^(?:vendor|node_modules|public\/build|dist|build|\.next|\.nuxt|storage|bootstrap\/cache|tests?|__tests__|spec|migrations|database\/(?:migrations|factories|seeders))\//i;
const GUARDRAIL_TOOL_REGEX = /^scripts\/(?:audit_[^/]+\.mjs|bootstrap\.mjs|install_hooks\.mjs)$/i;
const IGNORED_FILE_REGEX =
  /(?:\.min\.|\.map$|\.d\.ts$|\.lock$|package-lock\.json$|pnpm-lock\.yaml$|yarn\.lock$|composer\.lock$|phpstan-baseline\.neon$)/i;
const SOURCE_EXT_REGEX =
  /\.(?:php|js|mjs|cjs|ts|jsx|tsx|vue|svelte|py|go|rs|java|kt|rb|cs|css|scss)$/i;
const FUNCTION_LANG_EXT_REGEX = /\.(?:php|js|mjs|cjs|ts|jsx|tsx|py|go|rs|java|kt|cs)$/i;
const STRAY_SCRIPT_REGEX =
  /^(?:scripts\/(?:inspect|find|check|debug|test|tmp|temp|read_steps|get_step|list_media|print_actions|sum_|reprocess_|investigate_|probe_|scratch_)[^/]*|(?:tmp|temp|debug|scratch|probe|test_oneoff)[_-][^/]+)$/i;

export function normalizeRelPath(filePath) {
  return filePath.replace(/\\/g, '/').replace(/^\.\//, '');
}

export function isProductionSourceFile(relPath) {
  const norm = normalizeRelPath(relPath);
  if (IGNORED_PATH_REGEX.test(norm) || GUARDRAIL_TOOL_REGEX.test(norm) || IGNORED_FILE_REGEX.test(norm)) {
    return false;
  }
  return SOURCE_EXT_REGEX.test(norm);
}

export function countLines(text) {
  if (!text) return 0;
  const trimmed = text.endsWith('\n') ? text.slice(0, -1) : text;
  return trimmed.length === 0 ? 0 : trimmed.split(/\r?\n/).length;
}

export function auditFileSizeRatchet(relPath, status, baseContent, headContent, opts = {}) {
  const maxNew = opts.maxNewLines ?? MAX_NEW_FILE_LINES;
  const godThreshold = opts.godFileThreshold ?? GOD_FILE_THRESHOLD;
  if (!isProductionSourceFile(relPath)) return [];

  const headLines = countLines(headContent);
  if (status === 'A') {
    if (headLines <= maxNew) return [];
    return [{
      rule: 'New File Ceiling Violation',
      file: relPath,
      message: `New production file has ${headLines} lines (limit <= ${maxNew}). Extract cohesive services, components, or partials.`,
    }];
  }

  if (status === 'M' && baseContent !== null) {
    const baseLines = countLines(baseContent);
    if (baseLines > godThreshold && headLines > baseLines) {
      return [{
        rule: 'God-File Growth Violation',
        file: relPath,
        message: `Legacy God File (${baseLines} > ${godThreshold} lines) grew to ${headLines} lines (+${headLines - baseLines}). God Files may only shrink or stay flat.`,
      }];
    }
  }
  return [];
}

export function auditStrayScriptPath(relPath, status) {
  if (status !== 'A') return [];
  const norm = normalizeRelPath(relPath);
  if (!STRAY_SCRIPT_REGEX.test(norm)) return [];
  return [{
    rule: 'Stray Debug Script Violation',
    file: norm,
    message: 'Ad-hoc diagnostic/debug script cannot be committed. Put temporary probes in scratch dir or write a test under tests/.',
  }];
}

export function parseAddedLinesFromDiff(unifiedDiffText) {
  const map = new Map();
  let currentFile = null;
  let newLineNum = 0;

  for (const line of unifiedDiffText.split(/\r?\n/)) {
    if (line.startsWith('+++ b/')) {
      currentFile = normalizeRelPath(line.slice(6).trim());
      if (!map.has(currentFile)) map.set(currentFile, []);
      continue;
    }
    if (line.startsWith('@@ ')) {
      const m = line.match(/\+(\d+)(?:,(\d+))?/);
      if (m) newLineNum = parseInt(m[1], 10);
      continue;
    }
    if (!currentFile || line.startsWith('+++') || line.startsWith('---')) continue;
    if (line.startsWith('+')) {
      map.get(currentFile).push({ lineNum: newLineNum, text: line.slice(1) });
      newLineNum += 1;
    } else if (!line.startsWith('-')) {
      newLineNum += 1;
    }
  }
  return map;
}

export function auditDebugClutter(relPath, addedEntries) {
  const norm = normalizeRelPath(relPath);
  if (!isProductionSourceFile(norm) || /^scripts\//i.test(norm)) return [];

  const isPhp = /\.php$/i.test(norm);
  const isJsLike = /\.(?:js|mjs|cjs|ts|jsx|tsx|vue|svelte|blade\.php|html)$/i.test(norm);
  const isPy = /\.py$/i.test(norm);
  const violations = [];

  for (const entry of addedEntries) {
    const trimmed = entry.text.trim();
    if (!trimmed || /^(\/\/|\/\*|\*|#|<!--|\{\{--)/.test(trimmed)) continue;

    let match = null;
    if (isPhp) match = trimmed.match(/\b(?:dd|dump|var_dump|print_r|ray)\s*\(/);
    if (!match && isJsLike) match = trimmed.match(/\bconsole\.(?:log|debug)\s*\(|\bdebugger\b/);
    if (!match && isPy) match = trimmed.match(/\b(?:breakpoint|pdb\.set_trace|ipdb\.set_trace)\s*\(/);

    if (match) {
      violations.push({
        rule: 'Debug Clutter Violation',
        file: norm,
        message: `Line ${entry.lineNum}: Forbidden debug statement "${match[0].trim()}" added -> ${trimmed.slice(0, 80)}`,
      });
    }
  }
  return violations;
}

function stripLineStringsAndComments(line, state) {
  let out = '';
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    const next = line[i + 1];
    if (state.inBlockComment) {
      if (ch === '*' && next === '/') { state.inBlockComment = false; i += 1; }
      continue;
    }
    if (state.quote) {
      if (ch === '\\') i += 1;
      else if (ch === state.quote) state.quote = null;
      continue;
    }
    if (ch === '/' && next === '/') break;
    if (ch === '/' && next === '*') { state.inBlockComment = true; i += 1; continue; }
    if (ch === "'" || ch === '"' || ch === '`') { state.quote = ch; continue; }
    out += ch;
  }
  if (state.quote && state.quote !== '`') state.quote = null;
  return out;
}

function detectFunctionStart(line, ext) {
  if (ext === '.py') {
    const m = line.match(/^(\s*)(?:async\s+)?def\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(/);
    return m ? { name: m[2], indent: m[1].length, kind: 'py' } : null;
  }
  if (ext === '.php') {
    const m = line.match(/^\s*(?:(?:public|protected|private|static|final|abstract)\s+)*function\s+&?([A-Za-z_][A-Za-z0-9_]*)\s*\(/);
    return m ? { name: m[1], kind: 'brace' } : null;
  }
  if (ext === '.go') {
    const m = line.match(/^\s*func\s+(?:\([^)]+\)\s*)?([A-Za-z_][A-Za-z0-9_]*)\s*\(/);
    return m ? { name: m[1], kind: 'brace' } : null;
  }
  if (ext === '.rs') {
    const m = line.match(/^\s*(?:pub(?:\([^)]*\))?\s+)?(?:async\s+)?fn\s+([A-Za-z_][A-Za-z0-9_]*)/);
    return m ? { name: m[1], kind: 'brace' } : null;
  }
  const jsFn =
    line.match(/^\s*(?:export\s+)?(?:default\s+)?(?:async\s+)?function\s+([A-Za-z_$][A-Za-z0-9_$]*)\s*\(/) ||
    line.match(/^\s*(?:export\s+)?(?:const|let|var)\s+([A-Za-z_$][A-Za-z0-9_$]*)\s*=\s*(?:async\s+)?(?:\([^)]*\)|[A-Za-z_$][A-Za-z0-9_$]*)\s*(?::\s*[^=]+)?=>\s*\{/) ||
    line.match(/^\s*(?:(?:public|protected|private|static|async|override|readonly)\s+)+([A-Za-z_$][A-Za-z0-9_$]*)\s*\([^;]*\)\s*(?::\s*[^{;]+)?\{/);
  return jsFn ? { name: jsFn[1], kind: 'brace' } : null;
}

function findFunctionEndIndex(lines, startIdx, fn) {
  if (fn.kind === 'py') {
    let endIdx = startIdx;
    for (let j = startIdx + 1; j < lines.length; j += 1) {
      const trimmed = lines[j].trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      if (lines[j].match(/^(\s*)/)[1].length <= fn.indent) break;
      endIdx = j;
    }
    return endIdx;
  }
  const scanState = { inBlockComment: false, quote: null };
  let depth = 0;
  let opened = false;
  let endIdx = startIdx;
  for (let j = startIdx; j < lines.length; j += 1) {
    const clean = stripLineStringsAndComments(lines[j], scanState);
    for (const ch of clean) {
      if (ch === '{') { depth += 1; opened = true; }
      else if (ch === '}') depth -= 1;
    }
    if (!opened && clean.includes(';') && j > startIdx) return -1;
    endIdx = j;
    if (opened && depth <= 0) break;
  }
  return opened ? endIdx : -1;
}

export function auditNewFunctionLengths(relPath, content, addedLineNumbers, maxFnLines = MAX_NEW_FN_LINES) {
  const norm = normalizeRelPath(relPath);
  if (!isProductionSourceFile(norm) || /\.blade\.php$/i.test(norm) || !FUNCTION_LANG_EXT_REGEX.test(norm)) {
    return [];
  }
  const ext = path.extname(norm).toLowerCase();
  const lines = content.split(/\r?\n/);
  const addedSet = new Set(addedLineNumbers);
  const violations = [];

  for (let idx = 0; idx < lines.length; idx += 1) {
    const lineNum = idx + 1;
    if (!addedSet.has(lineNum)) continue;
    const fn = detectFunctionStart(lines[idx], ext);
    if (!fn) continue;
    const endIdx = findFunctionEndIndex(lines, idx, fn);
    if (endIdx < idx) continue;
    const fnLength = endIdx - idx + 1;
    if (fnLength > maxFnLines) {
      violations.push({
        rule: 'New Function Ceiling Violation',
        file: norm,
        message: `New function "${fn.name}()" at line ${lineNum} is ${fnLength} lines (limit <= ${maxFnLines}). Decompose into smaller helpers.`,
      });
    }
  }
  return violations;
}

export function runSelfTest() {
  console.log('\x1b[36m🧪 [Code Slop Self-Test]\x1b[0m Verifying SlopCodeBench anti-erosion guardrails...');
  const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('\n');
  const godBase = repeat(600, (i) => `// line ${i}`);

  const checks = [
    ['Mutant 1 (New file 450 > 400L)', auditFileSizeRatchet('src/MegaService.ts', 'A', null, repeat(450, (i) => `const x${i}=${i};`)).some((v) => v.rule === 'New File Ceiling Violation')],
    ['Mutant 2 (God-File growth 600->620)', auditFileSizeRatchet('app/Services/God.php', 'M', godBase, repeat(620, (i) => `// line ${i}`)).some((v) => v.rule === 'God-File Growth Violation')],
    ['Mutant 3 (New fn 80 > 65L)', auditNewFunctionLengths('app/Services/Demo.php', `<?php\nclass D {\npublic function big(): void {\n${repeat(78, (i) => `$a${i}=${i};`)}\n}\n}`, [3]).some((v) => v.rule === 'New Function Ceiling Violation')],
    ['Mutant 4 (dd() + stray script)', auditDebugClutter('app/Http/OrderController.php', [{ lineNum: 12, text: 'dd($x);' }]).length > 0 && auditStrayScriptPath('scripts/inspect_6978.php', 'A').length > 0],
  ];

  for (const [label, ok] of checks) {
    if (!ok) {
      console.error(`\x1b[41;37m FATAL \x1b[0m Self-test failed to catch ${label}!`);
      return false;
    }
    console.log(`  ✓ Caught ${label}`);
  }

  const falsePositives = [
    ...auditFileSizeRatchet('app/Services/God.php', 'M', godBase, repeat(580, (i) => `// line ${i}`)),
    ...auditFileSizeRatchet('src/Clean.ts', 'A', null, repeat(280, (i) => `const y${i}=${i};`)),
    ...auditNewFunctionLengths('src/calc.ts', `export function ok(a: number) {\n${repeat(20, (i) => `  const v${i}=a+${i};`)}\n  return a;\n}`, [1]),
    ...auditDebugClutter('scripts/audit_ui_ux.mjs', [{ lineNum: 5, text: 'console.log("CLI ok");' }]),
    ...auditFileSizeRatchet('scripts/audit_code_slop.mjs', 'A', null, repeat(450, (i) => `// ${i}`)),
    ...auditStrayScriptPath('scripts/audit_code_slop.mjs', 'A'),
  ];
  if (falsePositives.length > 0) {
    console.error('\x1b[41;37m FATAL \x1b[0m False positive detected:', falsePositives);
    return false;
  }
  console.log('  ✓ Verified Zero False Positives (God-File shrink, <=400L file, <=65L fn, guardrail CLI scripts)');
  console.log('\x1b[32m✨ [Code Slop Self-Test PASS]\x1b[0m Anti-erosion ratchet verified.\n');
  return true;
}

function runGit(cmd) {
  try {
    return execSync(`git -c core.quotepath=false ${cmd}`, {
      cwd: rootDir,
      encoding: 'utf8',
      stdio: ['pipe', 'pipe', 'ignore'],
      maxBuffer: 25 * 1024 * 1024,
    });
  } catch {
    return null;
  }
}

function collectGitDiffData() {
  if (isStagedMode) {
    return {
      effectiveBase: 'HEAD',
      nameStatusRaw: runGit('diff --cached --name-status --diff-filter=AM') ?? '',
      unifiedDiff: runGit('diff --cached -U0 --diff-filter=AM') ?? '',
    };
  }
  const effectiveBase = baseRef || (runGit('rev-parse --verify HEAD~1') ? 'HEAD~1' : null);
  if (!effectiveBase || /^0+$/.test(effectiveBase)) return null;
  return {
    effectiveBase,
    nameStatusRaw:
      runGit(`diff --name-status --diff-filter=AM ${effectiveBase}...HEAD`) ??
      runGit(`diff --name-status --diff-filter=AM ${effectiveBase}..HEAD`) ?? '',
    unifiedDiff:
      runGit(`diff -U0 --diff-filter=AM ${effectiveBase}...HEAD`) ??
      runGit(`diff -U0 --diff-filter=AM ${effectiveBase}..HEAD`) ?? '',
  };
}

function runLiveAudit() {
  console.log('\x1b[36m🔍 [Code Slop Gatekeeper]\x1b[0m Checking file ceilings, God-File ratchet, fn lengths & debug clutter...');
  const diffData = collectGitDiffData();
  if (!diffData) {
    console.log('\x1b[33m  ℹ No valid base ref (initial commit). Skipping range check.\x1b[0m\n');
    process.exit(0);
  }

  const changedFiles = diffData.nameStatusRaw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [status, ...rest] = line.split(/\t+/);
      return { status: status[0], file: normalizeRelPath(rest[rest.length - 1] || '') };
    })
    .filter((item) => item.file);

  const addedByFile = parseAddedLinesFromDiff(diffData.unifiedDiff);
  const violations = [];

  for (const { status, file } of changedFiles) {
    violations.push(...auditStrayScriptPath(file, status));
    if (!isProductionSourceFile(file)) continue;

    const safeFile = file.replace(/"/g, '\\"');
    const headContent = runGit(isStagedMode ? `show ":${safeFile}"` : `show "HEAD:${safeFile}"`);
    if (headContent === null) continue;
    const baseContent = status === 'M' ? runGit(`show "${diffData.effectiveBase}:${safeFile}"`) : null;

    violations.push(...auditFileSizeRatchet(file, status, baseContent, headContent));
    const addedEntries = addedByFile.get(file) || [];
    violations.push(...auditDebugClutter(file, addedEntries));
    violations.push(...auditNewFunctionLengths(file, headContent, addedEntries.map((e) => e.lineNum)));
  }

  if (violations.length > 0) {
    console.error(`\n\x1b[41;37m CODE SLOP BLOCKED \x1b[0m Found ${violations.length} maintainability violation(s):`);
    for (const v of violations) console.error(`  ❌ [${v.rule}] (${v.file}): ${v.message}`);
    console.error('');
    process.exit(1);
  }

  console.log(`\x1b[32m✨ [Code Slop PASS]\x1b[0m Audited ${changedFiles.length} file(s) — zero God-File growth, oversized modules, or debug clutter.\n`);
  process.exit(0);
}

if (!runSelfTest()) process.exit(1);
if (isSelfTestOnly) process.exit(0);
runLiveAudit();
