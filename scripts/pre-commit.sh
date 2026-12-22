#!/bin/sh
# Universal Git Pre-Commit Hook — Physical Mechanical Gatekeeper
# Enforces bounded TASK_STATE.md, UI/UX invariants, structural graph grounding, and staged syntax checks.

echo "🔍 [Pre-Commit Hook] Running physical quality gates..."

# 1. Gatekeeper: Task State Memory & Git Synchronization
if [ -f "scripts/audit_task_state.mjs" ] && [ -f "TASK_STATE.md" ]; then
    node scripts/audit_task_state.mjs --pre-commit
    if [ $? -ne 0 ]; then
        echo "❌ [Pre-Commit FAILED]: TASK_STATE.md invariants violated. Commit aborted."
        exit 1
    fi
fi

# 2. Gatekeeper: UI/UX & Frontend Invariant Linter
if [ -f "scripts/audit_ui_ux.mjs" ]; then
    node scripts/audit_ui_ux.mjs --staged
    if [ $? -ne 0 ]; then
        echo "❌ [Pre-Commit FAILED]: UI/UX tokens, tabular-nums, or accessibility violated. Commit aborted."
        exit 1
    fi
fi

# 3. Gatekeeper: Structural Knowledge Graph Reference Integrity
if [ -f "scripts/audit_arch_graph.mjs" ]; then
    node scripts/audit_arch_graph.mjs --pre-commit
    if [ $? -ne 0 ]; then
        echo "❌ [Pre-Commit FAILED]: Structural graph reference integrity violated. Commit aborted."
        exit 1
    fi
fi

# 3.5. Gatekeeper: SlopCodeBench Anti-Erosion Ratchet & Debug Clutter
if [ -f "scripts/audit_code_slop.mjs" ]; then
    node scripts/audit_code_slop.mjs --staged
    if [ $? -ne 0 ]; then
        echo "❌ [Pre-Commit FAILED]: File ceiling, God-File ratchet, function length, or debug clutter violated. Commit aborted."
        exit 1
    fi
fi

# 4. Gatekeeper: PHP Syntax Check on Staged Files
STAGED_PHP=$(git diff --cached --name-only --diff-filter=ACM | grep '\.php$')
if [ -n "$STAGED_PHP" ] && command -v php >/dev/null 2>&1; then
    for file in $STAGED_PHP; do
        if [ -f "$file" ]; then
            php -l "$file" > /dev/null 2>&1
            if [ $? -ne 0 ]; then
                echo "❌ [Pre-Commit FAILED]: PHP syntax error in $file. Commit aborted."
                exit 1
            fi
        fi
    done
fi

# 5. Gatekeeper: Python Syntax Check on Staged Files
STAGED_PY=$(git diff --cached --name-only --diff-filter=ACM | grep '\.py$')
if [ -n "$STAGED_PY" ]; then
    PY_BIN=""
    if command -v python3 >/dev/null 2>&1; then
        PY_BIN="python3"
    elif command -v python >/dev/null 2>&1; then
        PY_BIN="python"
    fi
    if [ -n "$PY_BIN" ]; then
        for file in $STAGED_PY; do
            if [ -f "$file" ]; then
                $PY_BIN -m py_compile "$file" > /dev/null 2>&1
                if [ $? -ne 0 ]; then
                    echo "❌ [Pre-Commit FAILED]: Python syntax error in $file. Commit aborted."
                    exit 1
                fi
            fi
        done
    fi
fi

# 6. Gatekeeper: TypeScript Type Check (when tsconfig.json + local tsc exist)
STAGED_TS=$(git diff --cached --name-only --diff-filter=ACM | grep -E '\.(ts|tsx)$')
if [ -n "$STAGED_TS" ] && [ -f "tsconfig.json" ] && [ -x "node_modules/.bin/tsc" ]; then
    ./node_modules/.bin/tsc --noEmit
    if [ $? -ne 0 ]; then
        echo "❌ [Pre-Commit FAILED]: TypeScript type check failed. Commit aborted."
        exit 1
    fi
fi

echo "✨ [Pre-Commit PASS] All physical gates verified cleanly."
exit 0
