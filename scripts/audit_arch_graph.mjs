#!/usr/bin/env node

/**
 * audit_arch_graph.mjs — Structural Knowledge Graph & Reference Integrity Gatekeeper (SHACL-inspired)
 *
 * Verifies that architectural references in working memory and active tickets stay
 * grounded in physical repository reality:
 * 1. TASK_STATE.md Touchpoint Whitelist paths physically exist (unless marked new/create/planned).
 * 2. Active scrum/TASK-*.md tickets (READY / IN_PROGRESS) obey the <= 8 touchpoint cap and
 *    reference only existing paths (unless explicitly marked new/create/optional).
 * 3. Optional Laravel Route <-> Navigation sanity report (advisory by default; fails only with --strict-routes).
 * 4. Built-in Self-Diagnostic Mutation Trap (--self-test).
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

const isSelfTestOnly = args.includes('--self-test');
const isStrictRoutes = args.includes('--strict-routes');
const MAX_TICKET_TOUCHPOINTS = 8;

const NEW_FILE_MARKER = /\((?:new|create|created|planned|optional|baru|to create)\)|\[new\]/i;

/**
 * Extract file paths from a numbered or bulleted Touchpoint section.
 */
export function extractTouchpoints(markdown, sectionRegex) {
  const match = markdown.match(sectionRegex);
  if (!match) return [];

  const body = match[1];
  const entries = [];

  for (const rawLine of body.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    // Match lines like: "1. `app/Models/User.php` — desc" or "- `src/index.ts` (new)"
    const itemMatch = line.match(/^(?:\d+\.|[-*])\s+`([^`]+)`(.*)$/);
    if (!itemMatch) continue;

    const rawPath = itemMatch[1].trim();
    const trailing = itemMatch[2] || '';

    // Skip glob patterns or non-file placeholders like "None"
    if (
      !rawPath ||
      /^(?:none|n\/a|tbd|idle)$/i.test(rawPath) ||
      rawPath.includes('*') ||
      rawPath.includes('<') ||
      rawPath.includes('{')
    ) {
      continue;
    }

    const isMarkedNew = NEW_FILE_MARKER.test(trailing) || NEW_FILE_MARKER.test(rawPath);
    const cleanPath = rawPath.replace(/\s*\([^)]*\)\s*$/, '').trim();

    entries.push({
      path: cleanPath,
      isMarkedNew,
      rawLine: line,
    });
  }

  return entries;
}

/**
 * Audit a markdown document's touchpoints against a custom file-existence resolver.
 */
export function auditTouchpointList(entries, existsFn, sourceLabel, maxFiles = MAX_TICKET_TOUCHPOINTS) {
  const violations = [];

  if (entries.length > maxFiles) {
    violations.push({
      rule: 'Graph Scope Bound Violation',
      source: sourceLabel,
      message: `${entries.length} touchpoints listed (Max: ${maxFiles}). Slice into smaller vertical units.`,
    });
  }

  for (const entry of entries) {
    if (entry.isMarkedNew) continue;
    if (!existsFn(entry.path)) {
      violations.push({
        rule: 'Phantom Path Violation',
        source: sourceLabel,
        message: `Referenced path "${entry.path}" does not physically exist on disk (mark as "(new)" if intentionally uncreated).`,
      });
    }
  }

  return violations;
}

// -----------------------------------------------------------------------------
// 1. SELF-DIAGNOSTIC MUTATION TRAP (--self-test)
// -----------------------------------------------------------------------------
export function runSelfTest() {
  console.log(
    '\x1b[36m🧪 [Arch Graph Self-Test]\x1b[0m Verifying structural reference grounding engine...'
  );

  const mockExisting = new Set(['app/Models/User.php', 'routes/web.php']);
  const mockExists = (p) => mockExisting.has(p);

  // Mutant 1: Phantom path in TASK_STATE whitelist
  const brokenState = `## 1. ACTIVE RUNTIME\n- **Touchpoint Whitelist**:\n  1. \`app/Models/User.php\`\n  2. \`app/Models/HallucinatedGhost.php\`\n---`;
  const m1Entries = extractTouchpoints(
    brokenState,
    /Touchpoint Whitelist[^\n]*\n([\s\S]*?)(?=\n---|\n##|$)/i
  );
  const m1Violations = auditTouchpointList(m1Entries, mockExists, 'TASK_STATE.md');
  if (!m1Violations.some((v) => v.rule === 'Phantom Path Violation')) {
    console.error('\x1b[41;37m FATAL \x1b[0m Arch Graph self-test failed to catch Phantom Path!');
    return false;
  }
  console.log('  ✓ Caught Mutant 1 (Phantom Path in TASK_STATE Whitelist)');

  // Mutant 2: Scope explosion (> 8 files in active ticket)
  const bloatedTicket = `**3. File Touchpoints**:\n${Array.from(
    { length: 9 },
    (_, i) => `${i + 1}. \`app/Models/User.php\` (ref ${i + 1})`
  ).join('\n')}\n**4. Acceptance Criteria**:`;
  const m2Entries = extractTouchpoints(
    bloatedTicket,
    /File Touchpoints[^\n]*\n([\s\S]*?)(?=\n\*\*|\n##|$)/i
  );
  const m2Violations = auditTouchpointList(m2Entries, mockExists, 'scrum/TASK-999.md');
  if (!m2Violations.some((v) => v.rule === 'Graph Scope Bound Violation')) {
    console.error('\x1b[41;37m FATAL \x1b[0m Arch Graph self-test failed to catch >8 touchpoints!');
    return false;
  }
  console.log('  ✓ Caught Mutant 2 (Touchpoint Scope Explosion > 8 files)');

  // Negative check: Valid existing path + intentionally marked (new) path
  const validTicket = `**3. File Touchpoints**:\n1. \`app/Models/User.php\`\n2. \`app/Services/BrandNewService.php\` (new)\n**4. Acceptance Criteria**:`;
  const validEntries = extractTouchpoints(
    validTicket,
    /File Touchpoints[^\n]*\n([\s\S]*?)(?=\n\*\*|\n##|$)/i
  );
  const validViolations = auditTouchpointList(validEntries, mockExists, 'scrum/TASK-100.md');
  if (validViolations.length > 0) {
    console.error('\x1b[41;37m FATAL \x1b[0m False positive on valid existing + (new) touchpoints!');
    return false;
  }
  console.log('  ✓ Verified Zero False Positives on existing + (new) touchpoints');

  console.log('\x1b[32m✨ [Arch Graph Self-Test PASS]\x1b[0m Structural grounding engine verified.\n');
  return true;
}

// -----------------------------------------------------------------------------
// 2. LIVE REPOSITORY STRUCTURAL AUDIT
// -----------------------------------------------------------------------------
function runRepositoryAudit() {
  console.log(
    '\x1b[36m🔍 [Arch Graph Gatekeeper]\x1b[0m Validating structural references against physical disk...'
  );

  const existsOnDisk = (relPath) => fs.existsSync(path.join(rootDir, relPath));
  const violations = [];
  const warnings = [];

  // Check A: TASK_STATE.md Touchpoint Whitelist
  const taskStatePath = path.join(rootDir, 'TASK_STATE.md');
  if (fs.existsSync(taskStatePath)) {
    const content = fs.readFileSync(taskStatePath, 'utf8');
    const entries = extractTouchpoints(
      content,
      /Touchpoint Whitelist[^\n]*\n([\s\S]*?)(?=\n---|\n##|$)/i
    );
    const stateViolations = auditTouchpointList(entries, existsOnDisk, 'TASK_STATE.md');
    violations.push(...stateViolations);
    if (stateViolations.length === 0) {
      console.log(
        `\x1b[32m  ✓ TASK_STATE.md:\x1b[0m ${entries.length} touchpoint reference(s) physically grounded.`
      );
    }
  } else {
    console.log('\x1b[33m  ℹ TASK_STATE.md:\x1b[0m Not present in workspace (skipped).');
  }

  // Check B: Active scrum/TASK-*.md tickets (READY or IN_PROGRESS only)
  const scrumDir = path.join(rootDir, 'scrum');
  if (fs.existsSync(scrumDir) && fs.statSync(scrumDir).isDirectory()) {
    const ticketFiles = fs
      .readdirSync(scrumDir)
      .filter((f) => /^TASK-.*\.md$/i.test(f))
      .sort();

    let activeChecked = 0;
    for (const file of ticketFiles) {
      const fullPath = path.join(scrumDir, file);
      const content = fs.readFileSync(fullPath, 'utf8');
      const statusMatch = content.match(/(?:Status|State)\*?\*?:\s*`?([A-Z_ -]+)`?/i);
      const status = statusMatch ? statusMatch[1].toUpperCase() : '';

      // Skip completed/archived/merged tickets whose files may legitimately evolve later
      if (/(?:DONE|MERGED|CLOSED|ARCHIVED|COMPLETED|CANCELLED)/i.test(status)) {
        continue;
      }

      const entries = extractTouchpoints(
        content,
        /File Touchpoints[^\n]*\n([\s\S]*?)(?=\n\*\*|\n##|$)/i
      );
      if (entries.length === 0) continue;

      activeChecked++;
      const ticketViolations = auditTouchpointList(entries, existsOnDisk, `scrum/${file}`);
      violations.push(...ticketViolations);
    }
    console.log(
      `\x1b[32m  ✓ Active Scrum Graph:\x1b[0m Audited ${activeChecked} active ticket(s) in scrum/.`
    );
  }

  // Check C: Optional Laravel Web Route <-> Dashboard Layout Sanity Check
  const webRoutesPath = path.join(rootDir, 'routes', 'web.php');
  const dashboardLayoutPath = path.join(
    rootDir,
    'resources',
    'views',
    'layouts',
    'dashboard.blade.php'
  );
  if (fs.existsSync(webRoutesPath) && fs.existsSync(dashboardLayoutPath)) {
    const routesText = fs.readFileSync(webRoutesPath, 'utf8');
    const layoutText = fs.readFileSync(dashboardLayoutPath, 'utf8');

    // Find named top-level dashboard GET routes without route params or action suffixes
    const routeRegex = /Route::get\(\s*['"]([^'"]+)['"][^;]*?->name\(\s*['"]([^'"]+)['"]\s*\)/g;
    const ignoredRouteName =
      /(?:^|\.)(?:login|logout|register|password|verification|callback|oauth|webhook|export|pdf|csv|json|download|create|edit|show|store|update|destroy|sync|poll|status|health|home|welcome|landing|pricing|checkout|success|cancel|privacy|terms|onboarding|select-plan)/i;

    let rMatch;
    const unlinkedRoutes = [];
    while ((rMatch = routeRegex.exec(routesText)) !== null) {
      const uri = rMatch[1];
      const name = rMatch[2];
      if (uri.includes('{') || uri === '/' || uri.startsWith('/api')) continue;
      if (ignoredRouteName.test(name)) continue;

      if (!layoutText.includes(`'${name}'`) && !layoutText.includes(`"${name}"`)) {
        unlinkedRoutes.push({ uri, name });
      }
    }

    if (unlinkedRoutes.length > 0) {
      const msg = `Detected ${unlinkedRoutes.length} named GET route(s) not directly linked in layouts/dashboard.blade.php: ${unlinkedRoutes
        .slice(0, 5)
        .map((r) => r.name)
        .join(', ')}${unlinkedRoutes.length > 5 ? '...' : ''}`;
      if (isStrictRoutes) {
        violations.push({ rule: 'Orphaned Route Violation', source: 'routes/web.php', message: msg });
      } else {
        warnings.push(msg);
      }
    } else {
      console.log(
        '\x1b[32m  ✓ Laravel Route Graph:\x1b[0m All primary named GET routes are linked in dashboard layout.'
      );
    }
  }

  for (const w of warnings) {
    console.log(`\x1b[33m  ℹ [Advisory Route Graph]:\x1b[0m ${w}`);
  }

  if (violations.length > 0) {
    console.error(
      `\n\x1b[41;37m ARCH GRAPH BLOCKED \x1b[0m Found ${violations.length} structural graph violation(s):`
    );
    for (const v of violations) {
      console.error(`  ❌ [${v.rule}] (${v.source}): ${v.message}`);
    }
    console.error('');
    process.exit(1);
  }

  console.log('\x1b[32m✨ [Arch Graph PASS]\x1b[0m Structural knowledge graph verified cleanly.\n');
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

runRepositoryAudit();
