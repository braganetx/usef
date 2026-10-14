#!/usr/bin/env bash
# ============================================================
# Coverage Report Aggregator — USEF Pilar 3: Due Diligence
# ============================================================
# Detecta e agrega relatórios de cobertura de testes em
# ecossistemas JavaScript/TypeScript, Python e Go.
# ============================================================

set -euo pipefail

TARGET="${1:-$(pwd)}"

echo ""
echo "📊 USEF — Test Coverage Aggregator"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📁 Diretório Alvo: $TARGET"
echo "📅 Data: $(date '+%Y-%m-%d %H:%M:%S')"
echo ""

# 1. Checagem de relatórios LCOV / Coverage XML
LCOV_FILES=$(find "$TARGET" -name "lcov.info" -o -name "coverage.xml" -o -name "coverage.out" 2>/dev/null | grep -v "node_modules" | grep -v ".venv" || true)

if [ -n "$LCOV_FILES" ]; then
    echo "✅ Relatórios de cobertura encontrados:"
    echo "$LCOV_FILES"
    echo ""
else
    echo "⚠️ Nenhum arquivo de cobertura consolidado pré-existente encontrado."
    SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
    if [ -f "$TARGET/package.json" ] && grep -q '"test:coverage"' "$TARGET/package.json" 2>/dev/null; then
        echo "▶ Executando suíte com cobertura: npm run test:coverage..."
        (cd "$TARGET" && npm run test:coverage 2>&1) || true
    elif command -v node &>/dev/null && [ -f "$SCRIPT_DIR/build_test_runner.js" ]; then
        echo "▶ Executando build_test_runner determinístico para checagem ativa..."
        node "$SCRIPT_DIR/build_test_runner.js" "$TARGET" || true
    fi
    LCOV_FILES=$(find "$TARGET" -name "lcov.info" -o -name "coverage.xml" -o -name "coverage.out" 2>/dev/null | grep -v "node_modules" | grep -v ".venv" || true)
    if [ -n "$LCOV_FILES" ]; then
        echo "✅ Relatórios gerados durante a execução:"
        echo "$LCOV_FILES"
    fi
fi

# 2. Resumo de testes unitários existentes
UNIT_TESTS=$(find "$TARGET" -type f \( -name "*test*.py" -o -name "*_test.go" -o -name "*.spec.ts" -o -name "*.test.ts" -o -name "*.spec.js" -o -name "*.test.js" \) 2>/dev/null | grep -v "node_modules" | grep -v ".venv" | wc -l)

echo "📈 Estatística Estrutural:"
echo " • Total de Arquivos de Teste Detectados: $UNIT_TESTS"

if [ "$UNIT_TESTS" -eq 0 ]; then
    echo "🔴 REPROVADO NO QUALITY GATE: Zero arquivos de teste encontrados."
    exit 1
else
    echo "✅ Testes automatizados presentes no repositório."
fi
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
