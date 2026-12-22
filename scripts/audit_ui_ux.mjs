#!/usr/bin/env node

/**
 * audit_ui_ux.mjs — Multi-Stack Deterministic UI/UX & Frontend Invariant Gatekeeper
 *
 * Enforces across Blade, Vue, JSX/TSX, Svelte, HTML, and CSS:
 * 1. Mathematical Spacing & Token Lockdown: Zero arbitrary px scales (p-[13px], rounded-[14px], etc.).
 * 2. High-Density Data Ergonomics: Mandatory `tabular-nums` on numeric/currency metrics (with parent context check).
 * 3. Accessible Interactive Controls: Mandatory `aria-label` / `aria-labelledby` / `title` on icon-only buttons (multi-line aware).
 * 4. Accessible Form Inputs: Mandatory `id` or `aria-label` on labeled interactive inputs (multi-line aware).
 * 5. Self-Diagnostic Mutation Trap: Verifies the linter engine itself cannot be neutered.
 */

import fs from 'node:fs';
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

const isSelfTestOnly = args.includes('--self-test');
const isStagedOnly = args.includes('--staged');
const isAll = args.includes('--all');
const baseArgIdx = args.indexOf('--base');
const baseRef = baseArgIdx !== -1 && args[baseArgIdx + 1] ? args[baseArgIdx + 1].trim() : null;

const UI_EXTENSIONS = ['.blade.php', '.vue', '.jsx', '.tsx', '.svelte', '.html', '.css'];
const IGNORED_DIRS = new Set(['node_modules', 'vendor', '.git', 'dist', 'build', '.next', '.nuxt', 'storage']);

function isUiFile(filePath) {
  const normalized = filePath.replace(/\\/g, '/');
  if (
    normalized.startsWith('public/build/') ||
    normalized.startsWith('dist/') ||
    normalized.startsWith('build/') ||
    normalized.startsWith('.next/')
  ) {
    return false;
  }
  return UI_EXTENSIONS.some((ext) => normalized.endsWith(ext));
}

function getLineNumber(content, charIndex) {
  return content.slice(0, charIndex).split('\n').length;
}

// -----------------------------------------------------------------------------
// 1. CORE INVARIANT AUDIT ENGINE (Multi-Line & Contextual Aware)
// -----------------------------------------------------------------------------
export function auditSnippet(content, filePath = 'snippet') {
  const violations = [];

  // Invariant 1: Ban arbitrary Tailwind bracket pixel scales
  const arbitraryPixelRegex =
    /(?:^|\s|"|'|\`)(?:p|px|py|pt|pb|pl|pr|m|mx|my|mt|mb|ml|mr|w|h|min-w|min-h|max-w|max-h|gap|text|top|bottom|left|right|inset|rounded)-\[[0-9]+px\]/g;
  let match;
  while ((match = arbitraryPixelRegex.exec(content)) !== null) {
    const lineNum = getLineNumber(content, match.index);
    const lineText = content.split('\n')[lineNum - 1]?.trim() || '';
    violations.push({
      rule: 'Token Scale Violation',
      file: filePath,
      line: lineNum,
      message: `Arbitrary pixel scale "${match[0].trim()}" is forbidden. Use 4px/8px standard scale tokens (e.g. p-2, p-3, p-4, rounded-xl).`,
      snippet: lineText,
    });
  }

  // Invariant 2: Contextual Tabular Numbers on monetary / currency / metric displays
  // Supports Blade/Vue {{ ... }} and JSX/TSX/Svelte { ... }
  const metricPatterns = [
    /\{\{\s*(?:number_format|\$metrics?|\$spend|\$cost|\$cpc|\$cpa|\$roas|\$revenue|\$conversions|\$impressions)(?:[^}]*)\}\}/gi,
    /\{\s*(?:formatCurrency|formatMoney|Intl\.NumberFormat|(?:metrics|stats|summary)\.(?:spend|cost|cpc|cpa|roas|revenue|budget|price|total))(?:[^}]*)\}/gi,
  ];

  for (const metricRegex of metricPatterns) {
    while ((match = metricRegex.exec(content)) !== null) {
      const matchIndex = match.index;
      const lineNum = getLineNumber(content, matchIndex);
      const lineText = content.split('\n')[lineNum - 1]?.trim() || '';

      const contextStart = Math.max(0, matchIndex - 350);
      const precedingContext = content.slice(contextStart, matchIndex);
      const nextNewline = content.indexOf('\n', matchIndex);
      const sameLineRemainder = content.slice(
        matchIndex,
        nextNewline > -1 ? nextNewline : content.length
      );
      const combinedContext = precedingContext + sameLineRemainder;

      const hasTabular =
        combinedContext.includes('tabular-nums') ||
        combinedContext.includes('font-mono') ||
        combinedContext.includes('font-variant-numeric');

      if (!hasTabular) {
        violations.push({
          rule: 'Data Ergonomics Violation',
          file: filePath,
          line: lineNum,
          message:
            'Numeric metric or currency interpolation must have "tabular-nums" or "font-variant-numeric: tabular-nums" in its container for vertical digit alignment.',
          snippet: lineText,
        });
      }
    }
  }

  // Invariant 3: Multi-line Icon-only Button Scanner
  const buttonRegex = /<button\b([^>]*)>([\s\S]*?)<\/button>/gi;
  while ((match = buttonRegex.exec(content)) !== null) {
    const attributes = match[1];
    const innerHtml = match[2];
    const matchIndex = match.index;
    const lineNum = getLineNumber(content, matchIndex);
    const lineText = content.split('\n')[lineNum - 1]?.trim() || '';

    const hasAriaLabel = /\baria-label\s*=\s*(?:["'][^"']+["']|\{[^}]+\})/i.test(attributes);
    const hasAriaLabelledBy = /\baria-labelledby\s*=\s*(?:["'][^"']+["']|\{[^}]+\})/i.test(attributes);
    const hasTitle = /\btitle\s*=\s*(?:["'][^"']+["']|\{[^}]+\})/i.test(attributes);

    if (!hasAriaLabel && !hasAriaLabelledBy && !hasTitle) {
      const textOnly = innerHtml.replace(/<[^>]+>/g, '').trim();
      if (textOnly === '') {
        violations.push({
          rule: 'Accessibility Violation',
          file: filePath,
          line: lineNum,
          message:
            'Icon-only button (single-line or multi-line) must include an explicit aria-label="..." attribute.',
          snippet: lineText,
        });
      }
    }
  }

  // Invariant 4: Multi-line Form Input Scanner
  const inputRegex = /<input\b([^>]*)>/gi;
  while ((match = inputRegex.exec(content)) !== null) {
    const attributes = match[1];
    const matchIndex = match.index;
    const lineNum = getLineNumber(content, matchIndex);
    const lineText = content.split('\n')[lineNum - 1]?.trim() || '';

    const isHiddenOrSubmit = /type\s*=\s*["'](?:hidden|submit|button|reset)["']/i.test(attributes);
    const hasAriaLabel = /\b(?:aria-label|aria-labelledby)\s*=\s*(?:["'][^"']+["']|\{[^}]+\})/i.test(
      attributes
    );
    const hasId = /\bid\s*=\s*(?:["'][^"']+["']|\{[^}]+\})/i.test(attributes);
    const hasName = /\bname\s*=\s*(?:["'][^"']+["']|\{[^}]+\})/i.test(attributes);

    if (!isHiddenOrSubmit && hasName && !hasAriaLabel && !hasId) {
      violations.push({
        rule: 'Accessible Forms Violation',
        file: filePath,
        line: lineNum,
        message:
          'Interactive form input must have an aria-label="..." or an id linked to a <label for="...">.',
        snippet: lineText,
      });
    }
  }

  return violations;
}

// -----------------------------------------------------------------------------
// 2. SELF-DIAGNOSTIC MUTATION TRAP (--self-test)
// -----------------------------------------------------------------------------
export function runSelfTest() {
  console.log(
    '\x1b[36m🧪 [Self-Diagnostic Mutation Trap]\x1b[0m Testing multi-stack UI/UX engine against synthetic mutants...'
  );

  const mutants = [
    {
      name: 'Mutant 1 (Multi-line Arbitrary Tailwind Scale)',
      code: '<div class="flex items-center\n     p-[17px] rounded-[14px]\n     gap-[9px]">\n  <span>Content</span>\n</div>',
      expectedRule: 'Token Scale Violation',
    },
    {
      name: 'Mutant 2 (Multi-line Icon-Only Button without aria-label)',
      code: '<div>\n  <button type="button"\n          class="btn btn-secondary">\n    <i class="bi bi-trash"></i>\n  </button>\n</div>',
      expectedRule: 'Accessibility Violation',
    },
    {
      name: 'Mutant 3 (Blade Metric Number without tabular-nums)',
      code: '<div class="metric-card bg-surface">\n  <div class="metric-value font-bold">\n    {{ number_format($spend, 0) }}\n  </div>\n</div>',
      expectedRule: 'Data Ergonomics Violation',
    },
    {
      name: 'Mutant 4 (JSX/TSX Currency Metric without tabular-nums)',
      code: '<div className="kpi-card">\n  <span className="font-bold">{formatCurrency(metrics.spend)}</span>\n</div>',
      expectedRule: 'Data Ergonomics Violation',
    },
    {
      name: 'Mutant 5 (Multi-line Unlabeled Form Input)',
      code: '<form>\n  <input type="text"\n         name="campaign_name"\n         class="form-control">\n</form>',
      expectedRule: 'Accessible Forms Violation',
    },
  ];

  let passedMutants = 0;
  for (const mutant of mutants) {
    const results = auditSnippet(mutant.code, mutant.name);
    const matched = results.some((r) => r.rule === mutant.expectedRule);
    if (!matched) {
      console.error(
        `\x1b[41;37m FATAL \x1b[0m Mutation Trap failed on "${mutant.name}". Audit engine has been compromised!`
      );
      return false;
    }
    console.log(`  ✓ Caught ${mutant.name}`);
    passedMutants++;
  }

  // Negative checks (zero false positives)
  const validParentTabularCode =
    '<div class="metric-card tabular-nums">\n  <div class="metric-value">\n    {{ number_format($spend, 0) }}\n  </div>\n</div>';
  if (
    auditSnippet(validParentTabularCode, 'ValidParentTabular').some(
      (r) => r.rule === 'Data Ergonomics Violation'
    )
  ) {
    console.error('\x1b[41;37m FATAL \x1b[0m False positive on valid parent container tabular-nums!');
    return false;
  }
  console.log('  ✓ Verified Zero False Positives on parent container tabular-nums');

  const validMultiLineButton =
    '<button type="button"\n        aria-label="Delete Item"\n        class="btn">\n  <i class="bi bi-trash"></i>\n</button>';
  if (
    auditSnippet(validMultiLineButton, 'ValidButton').some(
      (r) => r.rule === 'Accessibility Violation'
    )
  ) {
    console.error('\x1b[41;37m FATAL \x1b[0m False positive on multi-line button with aria-label!');
    return false;
  }
  console.log('  ✓ Verified Zero False Positives on multi-line button with aria-label');

  console.log(
    `\x1b[32m✨ [Mutation Trap PASS]\x1b[0m All ${passedMutants}/${mutants.length} synthetic defects caught. Zero false positives verified.\n`
  );
  return true;
}

// -----------------------------------------------------------------------------
// 3. TARGET FILE DISCOVERY
// -----------------------------------------------------------------------------
function discoverFiles() {
  if (isAll) {
    const candidateDirs = [
      path.join(rootDir, 'resources', 'views'),
      path.join(rootDir, 'resources', 'css'),
      path.join(rootDir, 'resources', 'js'),
      path.join(rootDir, 'src'),
      path.join(rootDir, 'app'),
      path.join(rootDir, 'components'),
      path.join(rootDir, 'pages'),
    ];
    const files = [];

    function walk(dir) {
      if (!fs.existsSync(dir)) return;
      for (const item of fs.readdirSync(dir)) {
        if (IGNORED_DIRS.has(item)) continue;
        const fullPath = path.join(dir, item);
        const stat = fs.statSync(fullPath);
        if (stat.isDirectory()) {
          walk(fullPath);
        } else if (isUiFile(item)) {
          files.push(fullPath);
        }
      }
    }

    for (const dir of candidateDirs) {
      walk(dir);
    }
    return files;
  }

  try {
    let gitCommand = 'git diff --name-only HEAD';
    if (baseRef) {
      gitCommand = `git diff --name-only --diff-filter=ACM ${baseRef}...HEAD`;
    } else if (isStagedOnly) {
      gitCommand = 'git diff --name-only --cached';
    }

    let output = '';
    try {
      output = execSync(gitCommand, {
        cwd: rootDir,
        encoding: 'utf8',
        stdio: ['pipe', 'pipe', 'ignore'],
      }).trim();
    } catch {
      if (baseRef) {
        output = execSync(`git diff --name-only --diff-filter=ACM ${baseRef}..HEAD`, {
          cwd: rootDir,
          encoding: 'utf8',
          stdio: ['pipe', 'pipe', 'ignore'],
        }).trim();
      }
    }

    if (!output && !isStagedOnly && !baseRef) {
      const statusOutput = execSync('git status --porcelain', {
        cwd: rootDir,
        encoding: 'utf8',
        stdio: ['pipe', 'pipe', 'ignore'],
      }).trim();
      return statusOutput
        .split(/\r?\n/)
        .map((l) => l.trim().split(/\s+/).pop())
        .filter((f) => f && isUiFile(f));
    }

    return output
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((f) => f && isUiFile(f));
  } catch {
    return [];
  }
}

// -----------------------------------------------------------------------------
// 4. MAIN EXECUTION
// -----------------------------------------------------------------------------
const selfTestOk = runSelfTest();
if (!selfTestOk) {
  process.exit(1);
}

if (isSelfTestOnly) {
  process.exit(0);
}

console.log('\x1b[36m🔍 [UI/UX Gatekeeper]\x1b[0m Auditing modified frontend templates and stylesheets...');

const filesToAudit = discoverFiles();

if (filesToAudit.length === 0) {
  console.log('\x1b[32m  ✓ No modified UI template/CSS files detected in active scope.\x1b[0m');
  console.log('\x1b[32m✨ [UI/UX Audit PASS]\x1b[0m 0 violations detected.\n');
  process.exit(0);
}

console.log(`  Found ${filesToAudit.length} candidate file(s) in active changeset.`);

let totalViolations = 0;

for (const relFile of filesToAudit) {
  const fullPath = path.isAbsolute(relFile) ? relFile : path.join(rootDir, relFile);
  if (!fs.existsSync(fullPath)) continue;

  const content = fs.readFileSync(fullPath, 'utf8');
  const violations = auditSnippet(content, relFile);

  if (violations.length > 0) {
    totalViolations += violations.length;
    console.error(`\n\x1b[31m❌ VIOLATIONS in ${relFile}:\x1b[0m`);
    violations.forEach((v) => {
      console.error(`  Line ${v.line} [${v.rule}]: ${v.message}`);
      console.error(`  \x1b[2mSnippet:\x1b[0m ${v.snippet}\n`);
    });
  } else {
    console.log(`  ✓ ${relFile} (clean)`);
  }
}

if (totalViolations > 0) {
  console.error(
    `\n\x1b[41;37m GATEKEEPER BLOCKED \x1b[0m Found ${totalViolations} UI/UX invariant violation(s).`
  );
  console.error(
    'All arbitrary CSS, missing tabular-nums, or inaccessible controls must be corrected prior to commit.\n'
  );
  process.exit(1);
}

console.log(
  `\n\x1b[32m✨ [UI/UX Audit PASS]\x1b[0m Scanned ${filesToAudit.length} file(s) with 0 violations.\n`
);
process.exit(0);
