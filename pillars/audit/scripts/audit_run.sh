#!/usr/bin/env bash
# ============================================================
# audit_run.sh — Orquestrador de Due Diligence
# ============================================================
# Executa todos os scanners automatizados em sequência e
# gera um relatório consolidado.
#
# Uso: bash audit_run.sh /caminho/do/projeto [--output dir]
# ============================================================

set -euo pipefail

PROJECT="${1:-$(pwd)}"
OUTPUT_DIR="${2:-$PROJECT/.due-diligence}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TIMESTAMP=$(date '+%Y%m%d_%H%M%S')

RED='\033[0;31m'; YELLOW='\033[1;33m'; GREEN='\033[0;32m'
BLUE='\033[0;34m'; BOLD='\033[1m'; NC='\033[0m'

echo ""
echo -e "${BOLD}🔬 Due Diligence Audit — Framework v2.0${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo -e "📁 Projeto:  ${BLUE}$PROJECT${NC}"
echo -e "📂 Output:   ${BLUE}$OUTPUT_DIR${NC}"
echo -e "📅 Data:     $(date '+%Y-%m-%d %H:%M:%S')"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

mkdir -p "$OUTPUT_DIR"

SCORE=100
CRITICAL_COUNT=0
WARNINGS=()

# ── Verificar dependências ────────────────────────────────
check_cmd() {
    command -v "$1" &>/dev/null || echo "⚠️  $1 não encontrado — etapa será pulada"
}

# ── ETAPA 0: Commit & Environment Freeze (SLSA / IV&V) ────
echo ""
echo -e "${BOLD}[0/6] 🔒 Commit & Environment Freeze (SLSA / IV&V)${NC}"
FREEZE_REPORT="$OUTPUT_DIR/${TIMESTAMP}_freeze.md"
GIT_COMMIT=$(git -C "$PROJECT" rev-parse HEAD 2>/dev/null || echo "N/A")
GIT_BRANCH=$(git -C "$PROJECT" rev-parse --abbrev-ref HEAD 2>/dev/null || echo "N/A")
GIT_DIRTY=$(git -C "$PROJECT" status --porcelain 2>/dev/null || echo "")

cat > "$FREEZE_REPORT" << EOF
# 🔒 Due Diligence — Objeto Auditado (Commit & Environment Freeze)
**Data:** $(date '+%Y-%m-%d %H:%M:%S')  
**Projeto:** $PROJECT  

## Procedência do Código (SLSA)
- **Commit SHA (HEAD):** \`$GIT_COMMIT\`
- **Branch / Tag:** \`$GIT_BRANCH\`
- **Árvore de Trabalho:** $(if [ -z "$GIT_DIRTY" ]; then echo "✅ 100% Limpa (sem alterações voláteis)"; else echo "⚠️ Suja ($(echo "$GIT_DIRTY" | wc -l) arquivos pendentes)"; fi)
- **Host:** $(uname -s) $(uname -r) ($(uname -m))

## Hashes de Integridade de Dependências (Lockfiles)
EOF

for lf in package-lock.json yarn.lock pnpm-lock.yaml poetry.lock Pipfile.lock Cargo.lock go.sum; do
    if [ -f "$PROJECT/$lf" ]; then
        LF_SHA=$(sha256sum "$PROJECT/$lf" | awk '{print $1}')
        echo "- \`$lf\`: SHA-256 \`$LF_SHA\`" >> "$FREEZE_REPORT"
    fi
done

if [ -n "$GIT_DIRTY" ]; then
    WARNINGS+=("Árvore Git com modificações não-commitadas no momento da auditoria")
    echo -e "${YELLOW}⚠️  Árvore Git suja detectada — ver $FREEZE_REPORT${NC}"
else
    echo -e "${GREEN}✅ Commit congelado com sucesso (SHA: ${GIT_COMMIT:0:8})${NC}"
fi

# ── ETAPA 1: POG Scanner ─────────────────────────────────
echo ""
echo -e "${BOLD}[1/6] 🧹 POG Scanner (Anti-padrões)${NC}"
POG_REPORT="$OUTPUT_DIR/${TIMESTAMP}_pog_scan.md"

if python3 "$SCRIPT_DIR/pog_scanner.py" "$PROJECT" --output "$POG_REPORT" 2>/dev/null; then
    echo -e "${GREEN}✅ Sem POGs críticos detectados${NC}"
else
    CRITICAL_COUNT=$((CRITICAL_COUNT + 1))
    echo -e "${RED}❌ POGs críticos encontrados — ver $POG_REPORT${NC}"
fi

# ── ETAPA 2: Secret Leak Scan ─────────────────────────────
echo ""
echo -e "${BOLD}[2/6] 🔐 Secret Leak Scan${NC}"
SECRET_REPORT="$OUTPUT_DIR/${TIMESTAMP}_secrets.log"

if bash "$SCRIPT_DIR/secret_leak_scan.sh" "$PROJECT" > "$SECRET_REPORT" 2>&1; then
    echo -e "${GREEN}✅ Nenhum segredo exposto${NC}"
else
    CRITICAL_COUNT=$((CRITICAL_COUNT + 1))
    echo -e "${RED}❌ Segredos expostos — ver $SECRET_REPORT${NC}"
fi

# ── ETAPA 3: Dependency Audit ─────────────────────────────
echo ""
echo -e "${BOLD}[3/6] 📦 Dependency Audit (CVEs)${NC}"
DEP_REPORT="$OUTPUT_DIR/${TIMESTAMP}_dependencies.log"

# Node.js
if [ -f "$PROJECT/package.json" ]; then
    echo "→ Auditando dependências Node.js..."
    (cd "$PROJECT" && npm audit --audit-level=critical 2>&1) > "$DEP_REPORT" || {
        WARNINGS+=("Dependências Node.js com CVEs críticos detectadas")
        echo -e "${YELLOW}⚠️  Dependências vulneráveis — ver $DEP_REPORT${NC}"
    }
fi

# Python
if [ -f "$PROJECT/pyproject.toml" ] || [ -f "$PROJECT/requirements.txt" ]; then
    echo "→ Auditando dependências Python..."
    if command -v pip-audit &>/dev/null; then
        (cd "$PROJECT" && pip-audit 2>&1) >> "$DEP_REPORT" || {
            WARNINGS+=("Dependências Python com vulnerabilidades detectadas")
        }
    else
        echo "   ℹ️  pip-audit não instalado. Execute: pip install pip-audit"
    fi
fi

echo -e "${GREEN}✅ Auditoria de dependências concluída${NC}"

# ── ETAPA 4: License Audit ────────────────────────────────
echo ""
echo -e "${BOLD}[4/6] ⚖️  License Audit (OSS)${NC}"
LICENSE_REPORT="$OUTPUT_DIR/${TIMESTAMP}_licenses.log"

if [ -f "$PROJECT/package.json" ] && command -v npx &>/dev/null; then
    (cd "$PROJECT" && npx --yes license-checker --production --json 2>/dev/null) > "$LICENSE_REPORT" || true
    
    # Checar licenças GPL
    if grep -qi '"GPL"' "$LICENSE_REPORT" 2>/dev/null; then
        WARNINGS+=("Licenças GPL detectadas — verificar contaminação de código proprietário")
        echo -e "${YELLOW}⚠️  Licenças GPL detectadas — ver $LICENSE_REPORT${NC}"
    else
        echo -e "${GREEN}✅ Sem licenças GPL contaminantes detectadas${NC}"
    fi
else
    echo "   ℹ️  license-checker requer Node.js"
fi

# ── ETAPA 5: Git History Check ────────────────────────────
echo ""
echo -e "${BOLD}[5/6] 🗂️  Git History & Commit Quality${NC}"
GIT_REPORT="$OUTPUT_DIR/${TIMESTAMP}_git.log"

if [ -d "$PROJECT/.git" ]; then
    # Conventional commits check (últimos 20)
    NON_CONVENTIONAL=$(cd "$PROJECT" && (git log --oneline -50 2>/dev/null | grep -vE "^[a-f0-9]+ (feat|fix|chore|docs|test|refactor|style|ci|build|perf|revert)(\(.+\))?: .+" || true) | wc -l | tr -d " ")
    
    echo "→ Commits não-convencionais (últimos 50): $NON_CONVENTIONAL"
    if [ "$NON_CONVENTIONAL" -gt 10 ]; then
        WARNINGS+=("Maioria dos commits não segue Conventional Commits")
    fi
    
    # Check for .env in history
    ENV_IN_HISTORY=$(cd "$PROJECT" && (git log --all --oneline --name-only 2>/dev/null | grep -E "^\.env$" || true) | wc -l | tr -d " ")
    
    if [ "$ENV_IN_HISTORY" -gt 0 ]; then
        CRITICAL_COUNT=$((CRITICAL_COUNT + 1))
        echo -e "${RED}❌ CRÍTICO: Arquivo .env foi commitado no histórico!${NC}"
        echo "   Execute: git filter-repo --path .env --invert-paths"
    else
        echo -e "${GREEN}✅ Nenhum .env no histórico de commits${NC}"
    fi
else
    echo "   ℹ️  Não é um repositório Git"
fi

# ── ETAPA 6: Real Build, Lint & Test Execution (NASA IV&V) ───────
echo ""
echo -e "${BOLD}[6/6] 🧪 Verificação Real de Build, Lint & Testes (NASA IV&V)${NC}"
BUILD_TEST_LOG="$OUTPUT_DIR/${TIMESTAMP}_build_test.log"

if command -v node &>/dev/null && [ -f "$SCRIPT_DIR/build_test_runner.js" ]; then
    echo "→ Executando executor determinístico (build_test_runner.js)..."
    if node "$SCRIPT_DIR/build_test_runner.js" "$PROJECT" > "$BUILD_TEST_LOG" 2>&1; then
        if grep -q "NOT_VERIFIABLE" "$BUILD_TEST_LOG"; then
            WARNINGS+=("Nenhum toolchain executável de testes detectado — status NOT_VERIFIABLE")
            echo -e "${YELLOW}⚠️  Suíte de testes não encontrada — status NOT_VERIFIABLE${NC}"
        else
            echo -e "${GREEN}✅ Build, lint e testes verificados com sucesso${NC}"
        fi
    else
        CRITICAL_COUNT=$((CRITICAL_COUNT + 1))
        echo -e "${RED}❌ Falha na execução de build/lint/testes — ver $BUILD_TEST_LOG${NC}"
    fi
else
    echo "   ℹ️  Node.js não disponível para executar build_test_runner.js"
fi

# ── RELATÓRIO FINAL ───────────────────────────────────────
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo -e "${BOLD}📊 RELATÓRIO FINAL${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Gerar índice
INDEX="$OUTPUT_DIR/${TIMESTAMP}_INDEX.md"
cat > "$INDEX" << EOF
# Due Diligence Audit — Índice de Relatórios
**Projeto:** $PROJECT  
**Data:** $(date '+%Y-%m-%d %H:%M:%S')

## Relatórios Gerados
- [Commit & Environment Freeze](./${TIMESTAMP}_freeze.md)
- [POG Scanner](./${TIMESTAMP}_pog_scan.md)
- [Secret Leak](./${TIMESTAMP}_secrets.log)
- [Dependências](./${TIMESTAMP}_dependencies.log)
- [Licenças](./${TIMESTAMP}_licenses.log)
- [Git History](./${TIMESTAMP}_git.log)

## Problemas Críticos: $CRITICAL_COUNT
## Avisos: ${#WARNINGS[@]}
EOF

if [ "$CRITICAL_COUNT" -gt 0 ]; then
    echo -e "${RED}🔴 RESULTADO: REPROVADO${NC}"
    echo -e "   $CRITICAL_COUNT problema(s) crítico(s) detectado(s)"
    echo -e "   Remediação obrigatória antes de qualquer processo de M&A"
elif [ "${#WARNINGS[@]}" -gt 0 ]; then
    echo -e "${YELLOW}⚠️  RESULTADO: APROVADO COM RESSALVAS${NC}"
    echo -e "   ${#WARNINGS[@]} aviso(s) — veja os relatórios em $OUTPUT_DIR"
else
    echo -e "${GREEN}✅ RESULTADO: APROVADO${NC}"
    echo -e "   Nenhum problema crítico detectado"
fi

echo ""
echo "📁 Relatórios em: $OUTPUT_DIR"
echo ""

exit $CRITICAL_COUNT
