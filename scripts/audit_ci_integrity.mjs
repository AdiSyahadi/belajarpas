#!/usr/bin/env node

/**
 * audit_ci_integrity.mjs — Anti-Cheat Deterministic Guardrail for Static Analyzers
 *
 * Prevents AI coding agents or rushed commits from silently neutering static analysis in CI:
 * 1. Forbids newly added suppression pragmas in changed production code:
 *    - @phpstan-ignore, @phpstan-ignore-next-line, @phpstan-ignore-line
 *    - @ts-ignore, @ts-expect-error
 *    - # type: ignore
 * 2. Forbids growing phpstan-baseline.neon error counts compared to the base ref
 *    (shrinking or maintaining baseline count is allowed; padding baseline is blocked).
 * 3. Includes a built-in Self-Diagnostic Mutation Trap (--self-test).
 */

import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const isSelfTestOnly = args.includes('--self-test');
const rootArgIdx = args.indexOf('--root');
const rootDir =
  rootArgIdx !== -1 && args[rootArgIdx + 1]
    ? path.resolve(args[rootArgIdx + 1])
    : path.resolve(__dirname, '..');
const baseArgIdx = args.indexOf('--base');
const baseRef = baseArgIdx !== -1 && args[baseArgIdx + 1] ? args[baseArgIdx + 1].trim() : null;

const SUPPRESSION_REGEX =
  /@phpstan-ignore(?:-next-line|-line)?|@ts-ignore|@ts-expect-error|#\s*type:\s*ignore/i;

/**
 * Scan unified diff text for newly added analyzer suppression directives.
 */
export function auditSuppressionDiff(unifiedDiffText) {
  const violations = [];
  let currentFile = 'unknown';

  for (const line of unifiedDiffText.split(/\r?\n/)) {
    if (line.startsWith('+++ b/')) {
      currentFile = line.slice(6).trim();
      continue;
    }
    if (!line.startsWith('+') || line.startsWith('+++')) {
      continue;
    }
    const addedCode = line.slice(1);
    const match = addedCode.match(SUPPRESSION_REGEX);
    if (match) {
      violations.push({
        rule: 'Analyzer Suppression Violation',
        file: currentFile,
        token: match[0],
        snippet: addedCode.trim(),
      });
    }
  }

  return violations;
}

/**
 * Count total ignored errors recorded inside a phpstan-baseline.neon file.
 */
export function countBaselineErrors(neonContent) {
  if (!neonContent) return 0;
  let total = 0;
  const regex = /^\s*count:\s*(\d+)\s*$/gm;
  let match;
  while ((match = regex.exec(neonContent)) !== null) {
    total += parseInt(match[1], 10);
  }
  return total;
}

/**
 * Compare base vs head baseline error totals (growth is forbidden).
 */
export function auditBaselineGrowth(baseContent, headContent) {
  const baseCount = countBaselineErrors(baseContent);
  const headCount = countBaselineErrors(headContent);

  if (headCount > baseCount) {
    return [
      {
        rule: 'Baseline Padding Violation',
        file: 'phpstan-baseline.neon',
        message: `phpstan-baseline.neon error count increased from ${baseCount} to ${headCount} (+${headCount - baseCount}). Fix new-code static analysis errors instead of padding the baseline.`,
      },
    ];
  }

  return [];
}

// -----------------------------------------------------------------------------
// 1. SELF-DIAGNOSTIC MUTATION TRAP (--self-test)
// -----------------------------------------------------------------------------
export function runSelfTest() {
  console.log(
    '\x1b[36m🧪 [CI Integrity Self-Test]\x1b[0m Verifying anti-cheat static analyzer guardrails...'
  );

  // Mutant 1: Added @phpstan-ignore-next-line in PHP diff
  const m1Diff = [
    'diff --git a/app/Services/DemoService.php b/app/Services/DemoService.php',
    '+++ b/app/Services/DemoService.php',
    '+        // @phpstan-ignore-next-line',
    '+        return $foo->bar();',
  ].join('\n');
  if (!auditSuppressionDiff(m1Diff).some((v) => v.rule === 'Analyzer Suppression Violation')) {
    console.error('\x1b[41;37m FATAL \x1b[0m Self-test failed to catch @phpstan-ignore-next-line!');
    return false;
  }
  console.log('  ✓ Caught Mutant 1 (Added @phpstan-ignore-next-line in diff)');

  // Mutant 2: Added @ts-ignore in TypeScript diff
  const m2Diff = [
    'diff --git a/src/utils/calc.ts b/src/utils/calc.ts',
    '+++ b/src/utils/calc.ts',
    '+// @ts-ignore',
    '+export const x: any = 1;',
  ].join('\n');
  if (!auditSuppressionDiff(m2Diff).some((v) => v.rule === 'Analyzer Suppression Violation')) {
    console.error('\x1b[41;37m FATAL \x1b[0m Self-test failed to catch @ts-ignore!');
    return false;
  }
  console.log('  ✓ Caught Mutant 2 (Added @ts-ignore in diff)');

  // Mutant 3: Growing phpstan-baseline.neon count
  const baseNeon = 'parameters:\n\tignoreErrors:\n\t\t-\n\t\t\tcount: 2\n\t\t\tpath: app/Old.php\n';
  const paddedNeon =
    'parameters:\n\tignoreErrors:\n\t\t-\n\t\t\tcount: 2\n\t\t\tpath: app/Old.php\n\t\t-\n\t\t\tcount: 1\n\t\t\tpath: app/New.php\n';
  if (!auditBaselineGrowth(baseNeon, paddedNeon).some((v) => v.rule === 'Baseline Padding Violation')) {
    console.error('\x1b[41;37m FATAL \x1b[0m Self-test failed to catch phpstan-baseline.neon growth!');
    return false;
  }
  console.log('  ✓ Caught Mutant 3 (phpstan-baseline.neon error count padding)');

  // Negative check 1: Removing an existing @phpstan-ignore line must NOT fail
  const cleanRemovalDiff = [
    'diff --git a/app/Services/DemoService.php b/app/Services/DemoService.php',
    '+++ b/app/Services/DemoService.php',
    '-        // @phpstan-ignore-next-line',
    '+        return $this->safeCall();',
  ].join('\n');
  if (auditSuppressionDiff(cleanRemovalDiff).length > 0) {
    console.error('\x1b[41;37m FATAL \x1b[0m False positive on removing @phpstan-ignore line!');
    return false;
  }
  console.log('  ✓ Verified Zero False Positives on removing legacy @phpstan-ignore');

  // Negative check 2: Shrinking baseline count must PASS
  const shrunkNeon = 'parameters:\n\tignoreErrors:\n\t\t-\n\t\t\tcount: 1\n\t\t\tpath: app/Old.php\n';
  if (auditBaselineGrowth(baseNeon, shrunkNeon).length > 0) {
    console.error('\x1b[41;37m FATAL \x1b[0m False positive on shrinking phpstan-baseline.neon!');
    return false;
  }
  console.log('  ✓ Verified Zero False Positives on shrinking phpstan-baseline.neon');

  console.log('\x1b[32m✨ [CI Integrity Self-Test PASS]\x1b[0m Anti-cheat engine verified.\n');
  return true;
}

// -----------------------------------------------------------------------------
// 2. LIVE DIFF AUDIT
// -----------------------------------------------------------------------------
function runGit(cmd) {
  try {
    return execSync(`git ${cmd}`, {
      cwd: rootDir,
      encoding: 'utf8',
      stdio: ['pipe', 'pipe', 'ignore'],
      maxBuffer: 20 * 1024 * 1024,
    });
  } catch {
    return null;
  }
}

function runLiveAudit() {
  console.log(
    '\x1b[36m🔍 [CI Integrity Gatekeeper]\x1b[0m Checking diff for analyzer suppressions & baseline padding...'
  );

  let effectiveBase = baseRef;
  if (!effectiveBase) {
    // Fallback to parent commit if available
    const parent = runGit('rev-parse --verify HEAD~1');
    effectiveBase = parent ? 'HEAD~1' : null;
  }

  if (!effectiveBase || /^0+$/.test(effectiveBase)) {
    console.log('\x1b[33m  ℹ No valid base ref available (initial commit). Skipping diff check.\x1b[0m');
    console.log('\x1b[32m✨ [CI Integrity PASS]\x1b[0m\n');
    process.exit(0);
  }

  const candidatePaths = ['app', 'routes', 'database', 'src', 'resources/js'].filter((p) =>
    fs.existsSync(path.join(rootDir, p))
  );

  const violations = [];

  if (candidatePaths.length > 0) {
    const pathArgs = candidatePaths.join(' ');
    const diffText =
      runGit(`diff -U0 ${effectiveBase}...HEAD -- ${pathArgs}`) ??
      runGit(`diff -U0 ${effectiveBase}..HEAD -- ${pathArgs}`) ??
      '';
    const suppressionViolations = auditSuppressionDiff(diffText);
    violations.push(...suppressionViolations);
    if (suppressionViolations.length === 0) {
      console.log(
        `\x1b[32m  ✓ Analyzer Suppressions:\x1b[0m 0 new suppression pragmas in ${candidatePaths.join(', ')} (base: ${effectiveBase.slice(0, 10)})`
      );
    }
  }

  const baselinePath = path.join(rootDir, 'phpstan-baseline.neon');
  if (fs.existsSync(baselinePath)) {
    const baseBaseline = runGit(`show ${effectiveBase}:phpstan-baseline.neon`);
    if (baseBaseline !== null) {
      const headBaseline = fs.readFileSync(baselinePath, 'utf8');
      const baseCount = countBaselineErrors(baseBaseline);
      const headCount = countBaselineErrors(headBaseline);
      const baselineViolations = auditBaselineGrowth(baseBaseline, headBaseline);
      violations.push(...baselineViolations);
      if (baselineViolations.length === 0) {
        console.log(
          `\x1b[32m  ✓ PHPStan Baseline:\x1b[0m ${headCount} errors (base: ${baseCount} — no padding detected)`
        );
      }
    } else {
      console.log(
        '\x1b[33m  ℹ PHPStan Baseline:\x1b[0m Newly introduced in this changeset (base had none; skip growth check).'
      );
    }
  }

  if (violations.length > 0) {
    console.error(
      `\n\x1b[41;37m CI INTEGRITY BLOCKED \x1b[0m Found ${violations.length} anti-cheat violation(s):`
    );
    for (const v of violations) {
      if (v.message) {
        console.error(`  ❌ [${v.rule}] (${v.file}): ${v.message}`);
      } else {
        console.error(`  ❌ [${v.rule}] (${v.file}): Forbidden "${v.token}" added -> ${v.snippet}`);
      }
    }
    console.error('');
    process.exit(1);
  }

  console.log('\x1b[32m✨ [CI Integrity PASS]\x1b[0m Zero analyzer neutering or baseline padding.\n');
  process.exit(0);
}

// -----------------------------------------------------------------------------
// 3. MAIN EXECUTION
// -----------------------------------------------------------------------------
const selfTestOk = runSelfTest();
if (!selfTestOk) {
  process.exit(1);
}

if (isSelfTestOnly) {
  process.exit(0);
}

runLiveAudit();
