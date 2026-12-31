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
OUTPUT_DIR="$PROJECT/.due-diligence"
if [[ "${2:-}" == "--output" && -n "${3:-}" ]]; then
    OUTPUT_DIR="$3"
elif [[ "${2:-}" == --output=* ]]; then
    OUTPUT_DIR="${2#--output=}"
elif [[ -n "${2:-}" ]]; then
    OUTPUT_DIR="$2"
fi
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TIMESTAMP=$(date '+%Y%m%d_%H%M%S')

RED='\033[0;31m'; YELLOW='\033[1;33m'; GREEN='\033[0;32m'
BLUE='\033[0;34m'; BOLD='\033[1m'; NC='\033[0m'

echo ""
echo -e "${BOLD}🔬 Due Diligence Audit — Framework${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo -e "📁 Projeto:  ${BLUE}$PROJECT${NC}"
echo -e "📂 Output:   ${BLUE}$OUTPUT_DIR${NC}"
echo -e "📅 Data:     $(date '+%Y-%m-%d %H:%M:%S')"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

mkdir -p "$OUTPUT_DIR"

SCORE=100
CRITICAL_COUNT=0
WARNINGS=()
UNVERIFIED=()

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

if python3 "$SCRIPT_DIR/pog_scanner.py" "$PROJECT" > "$POG_REPORT" 2>&1; then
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
DEP_STATUS="ok"
DEPS_JS="$SCRIPT_DIR/../../../cli/commands/audit-deps.js"
: > "$DEP_REPORT"

# CVE não consultado não é aprovação: entra em UNVERIFIED e impede o resultado APROVADO.
unverified_cve() {
    UNVERIFIED+=("$1")
    DEP_STATUS="falhou"
    echo "NOT_VERIFIABLE: $1" >> "$DEP_REPORT"
    echo -e "${YELLOW}   ⚠️  NOT_VERIFIABLE: $1${NC}"
}

run_pip_audit() {
    (cd "$PROJECT" && pip-audit "$@" 2>&1) >> "$DEP_REPORT" || {
        CRITICAL_COUNT=$((CRITICAL_COUNT + 1))
        DEP_STATUS="falhou"
        echo -e "${RED}❌ pip-audit reprovou ou não pôde rodar — ver $DEP_REPORT${NC}"
    }
}

# Node.js
if [ -f "$PROJECT/package.json" ] && [ ! -f "$PROJECT/package-lock.json" ]; then
    NODE_DEPS=$(node -e 'console.log(require(process.argv[1]).nodeDeps(process.argv[2]).length)' "$DEPS_JS" "$PROJECT" 2>>"$DEP_REPORT") || NODE_DEPS="?"
    [ "$NODE_DEPS" = "0" ] || unverified_cve "CVEs Node.js: npm audit exige package-lock.json"
elif [ -f "$PROJECT/package.json" ]; then
    echo "→ Auditando dependências Node.js..."
    (cd "$PROJECT" && npm audit --audit-level=critical 2>&1) > "$DEP_REPORT" || {
        CRITICAL_COUNT=$((CRITICAL_COUNT + 1))
        DEP_STATUS="falhou"
        echo -e "${RED}❌ npm audit reprovou ou não pôde rodar — ver $DEP_REPORT${NC}"
    }
fi

# Python
# Sem alvo explícito o pip-audit examina o ambiente da máquina, não o projeto.
PY_REQ=false; PY_PROJECT=false
[ -f "$PROJECT/requirements.txt" ] && PY_REQ=true
grep -qE '^\[project\]' "$PROJECT/pyproject.toml" 2>/dev/null && PY_PROJECT=true
if $PY_REQ || $PY_PROJECT; then
    echo "→ Auditando dependências Python..."
    if command -v pip-audit &>/dev/null; then
        if $PY_REQ; then run_pip_audit -r requirements.txt; fi
        if $PY_PROJECT; then run_pip_audit .; fi
    else
        unverified_cve "CVEs Python: pip-audit não instalado"
    fi
fi
if grep -qE '^\[tool\.poetry\b.*dependencies\]' "$PROJECT/pyproject.toml" 2>/dev/null; then
    unverified_cve "CVEs Python: dependências do Poetry não são lidas pelo pip-audit"
fi

# Go, Rust, Java e outros: nenhuma ferramenta de CVE é executada aqui
OTHERS=$(node -e 'console.log(require(process.argv[1]).findUnverifiable(process.argv[2]).join(", "))' "$DEPS_JS" "$PROJECT" 2>>"$DEP_REPORT") || OTHERS="manifestos não puderam ser lidos"
[ -z "$OTHERS" ] || unverified_cve "CVEs sem ferramenta para: $OTHERS"

[ "$DEP_STATUS" = "ok" ] && echo -e "${GREEN}✅ Auditoria de dependências concluída${NC}"

# ── ETAPA 4: License Audit ────────────────────────────────
echo ""
echo -e "${BOLD}[4/6] ⚖️  License Audit (OSS)${NC}"
LICENSE_REPORT="$OUTPUT_DIR/${TIMESTAMP}_licenses.log"

LIC_EXIT=0
python3 "$SCRIPT_DIR/license_audit.py" "$PROJECT" > "$LICENSE_REPORT" 2>&1 || LIC_EXIT=$?
if [ "$LIC_EXIT" -eq 0 ]; then
    echo -e "${GREEN}✅ Licenças verificadas${NC}"
elif [ "$LIC_EXIT" -eq 2 ]; then
    UNVERIFIED+=("Licenças: ver $LICENSE_REPORT")
    echo -e "${YELLOW}   ⚠️  NOT_VERIFIABLE: Licenças — ver $LICENSE_REPORT${NC}"
else
    CRITICAL_COUNT=$((CRITICAL_COUNT + 1))
    echo -e "${RED}❌ Licença copyleft ou erro — ver $LICENSE_REPORT${NC}"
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
    ENV_IN_HISTORY=$(cd "$PROJECT" && (git log --all --oneline --name-only 2>/dev/null | grep -E "(^|/)\.env(\.[^/]+)?$" | grep -vE "\.(example|sample|template)$" || true) | wc -l | tr -d " ")
    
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
        echo -e "${GREEN}✅ Testes verificados com sucesso${NC}"
    else
        CRITICAL_COUNT=$((CRITICAL_COUNT + 1))
        echo -e "${RED}❌ Falha na execução de build/lint/testes — ver $BUILD_TEST_LOG${NC}"
    fi
else
    CRITICAL_COUNT=$((CRITICAL_COUNT + 1))
    echo -e "${RED}❌ NOT_VERIFIABLE: Node.js não disponível para executar os testes${NC}"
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
## Não verificado (NOT_VERIFIABLE): ${#UNVERIFIED[@]}
$(for item in ${UNVERIFIED[@]+"${UNVERIFIED[@]}"}; do echo "- $item"; done)
## Avisos: ${#WARNINGS[@]}
EOF

if [ "$CRITICAL_COUNT" -gt 0 ]; then
    echo -e "${RED}🔴 RESULTADO: REPROVADO${NC}"
    echo -e "   $CRITICAL_COUNT problema(s) crítico(s) detectado(s)"
    echo -e "   Remediação obrigatória antes de qualquer processo de M&A"
elif [ "${#UNVERIFIED[@]}" -gt 0 ]; then
    echo -e "${RED}❌ RESULTADO: NOT_VERIFIABLE${NC}"
    echo -e "   ${#UNVERIFIED[@]} verificação(ões) não executada(s): sem prova, não há aprovação"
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

[ "$CRITICAL_COUNT" -eq 0 ] || exit 1
[ "${#UNVERIFIED[@]}" -eq 0 ] || exit 2
