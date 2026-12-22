#!/bin/sh
# Universal Git Pre-Push Hook — Stack-Aware CI Parity Gatekeeper
# Catches full static analysis errors (e.g. unmatched phpstan-baseline.neon),
# analyzer suppressions, and SlopCodeBench erosion before pushing to remote CI.

echo "🚀 [Pre-Push Hook] Running CI parity gates before push..."

BASE_REF=""
if git rev-parse --abbrev-ref --symbolic-full-name @{u} >/dev/null 2>&1; then
    BASE_REF=$(git rev-parse --abbrev-ref --symbolic-full-name @{u})
elif git rev-parse --verify origin/main >/dev/null 2>&1; then
    BASE_REF="origin/main"
elif git rev-parse --verify origin/master >/dev/null 2>&1; then
    BASE_REF="origin/master"
elif git rev-parse --verify HEAD~1 >/dev/null 2>&1; then
    BASE_REF="HEAD~1"
fi

# 1. Gatekeeper: CI Anti-Cheat Integrity (Suppression Pragmas & Baseline Padding)
if [ -f "scripts/audit_ci_integrity.mjs" ]; then
    if [ -n "$BASE_REF" ]; then
        node scripts/audit_ci_integrity.mjs --base "$BASE_REF"
    else
        node scripts/audit_ci_integrity.mjs
    fi
    if [ $? -ne 0 ]; then
        echo "❌ [Pre-Push FAILED]: CI integrity violation detected. Push aborted."
        exit 1
    fi
fi

# 2. Gatekeeper: SlopCodeBench Anti-Erosion Ratchet
if [ -f "scripts/audit_code_slop.mjs" ] && [ -n "$BASE_REF" ]; then
    node scripts/audit_code_slop.mjs --base "$BASE_REF"
    if [ $? -ne 0 ]; then
        echo "❌ [Pre-Push FAILED]: SlopCodeBench ratchet violation detected. Push aborted."
        exit 1
    fi
fi

# 3. Stack Static Analysis: PHP / Laravel (PHPStan / Larastan)
if [ -f "vendor/bin/phpstan" ] && { [ -f "phpstan.neon" ] || [ -f "phpstan.neon.dist" ]; } && command -v php >/dev/null 2>&1; then
    echo "🔎 [Pre-Push] Running PHPStan / Larastan full check..."
    php vendor/bin/phpstan analyse --memory-limit=1G --no-progress
    if [ $? -ne 0 ]; then
        echo "❌ [Pre-Push FAILED]: PHPStan / Larastan errors detected (including unmatched baseline entries). Push aborted."
        exit 1
    fi
fi

# 4. Stack Static Analysis: TypeScript (tsc --noEmit)
if [ -f "tsconfig.json" ] && [ -f "node_modules/.bin/tsc" ]; then
    echo "🔎 [Pre-Push] Running TypeScript typecheck..."
    ./node_modules/.bin/tsc --noEmit
    if [ $? -ne 0 ]; then
        echo "❌ [Pre-Push FAILED]: TypeScript type errors detected. Push aborted."
        exit 1
    fi
fi

# 5. Stack Static Analysis: Python (ruff / mypy when installed)
if [ -f "pyproject.toml" ] || [ -f "mypy.ini" ] || [ -f "setup.cfg" ]; then
    if command -v ruff >/dev/null 2>&1; then
        echo "🔎 [Pre-Push] Running ruff check..."
        ruff check .
        if [ $? -ne 0 ]; then
            echo "❌ [Pre-Push FAILED]: Ruff lint errors detected. Push aborted."
            exit 1
        fi
    fi
    if command -v mypy >/dev/null 2>&1 && { [ -f "mypy.ini" ] || grep -q "\[tool\.mypy\]" pyproject.toml 2>/dev/null; }; then
        echo "🔎 [Pre-Push] Running mypy static check..."
        mypy .
        if [ $? -ne 0 ]; then
            echo "❌ [Pre-Push FAILED]: Mypy type errors detected. Push aborted."
            exit 1
        fi
    fi
fi

# 6. Stack Static Analysis: Go (go vet)
if [ -f "go.mod" ] && command -v go >/dev/null 2>&1; then
    echo "🔎 [Pre-Push] Running go vet..."
    go vet ./...
    if [ $? -ne 0 ]; then
        echo "❌ [Pre-Push FAILED]: go vet failed. Push aborted."
        exit 1
    fi
fi

echo "✨ [Pre-Push PASS] All CI parity gates passed cleanly."
exit 0
