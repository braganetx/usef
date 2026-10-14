#!/usr/bin/env bash
# ============================================================
# Secret Leak Scanner — Due Diligence Framework
# ============================================================
# Detecta segredos, tokens e credenciais expostas no código.
# Uso: bash secret_leak_scan.sh /caminho/do/projeto
# ============================================================

set -euo pipefail

PROJECT="${1:-$(pwd)}"
RED='\033[0;31m'
YELLOW='\033[1;33m'
GREEN='\033[0;32m'
NC='\033[0m' # No Color

echo ""
echo "🔐 Secret Leak Scanner — Due Diligence Framework"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📁 Projeto: $PROJECT"
echo "📅 Data: $(date '+%Y-%m-%d %H:%M:%S')"
echo ""

FOUND=0

# ── Função auxiliar ──────────────────────────────────────
scan() {
    local label="$1"
    local pattern="$2"
    local severity="${3:-HIGH}"

    results=$(grep -rn --include="*.ts" --include="*.tsx" --include="*.js" \
        --include="*.jsx" --include="*.py" --include="*.go" --include="*.java" \
        --include="*.rb" --include="*.php" --include="*.yaml" --include="*.yml" \
        --include="*.json" --include="*.env" \
        -E "$pattern" "$PROJECT" 2>/dev/null \
        | grep -v "node_modules" | grep -v ".venv" | grep -v "__pycache__" \
        | grep -v ".next" | grep -v "dist/" | grep -v "build/" \
        | grep -v ".env.example" | grep -v "pog_scanner" | grep -v "_test\." \
        | grep -v "\.spec\." || true)

    if [ -n "$results" ]; then
        FOUND=$((FOUND + 1))
        if [ "$severity" = "CRITICAL" ]; then
            echo -e "${RED}🔴 CRITICAL: $label${NC}"
        else
            echo -e "${YELLOW}🟠 HIGH: $label${NC}"
        fi
        echo "$results" | head -20
        echo ""
    fi
}

# ── Scans ────────────────────────────────────────────────

scan "AWS Access Key" \
    "(AKIA|AGPA|AIDA|AROA|AIPA|ANPA|ANVA|ASIA)[A-Z0-9]{16}" \
    "CRITICAL"

scan "AWS Secret Key" \
    "aws_secret_access_key\s*=\s*[A-Za-z0-9/+=]{40}" \
    "CRITICAL"

scan "Private Key / PEM" \
    "BEGIN (RSA |EC |DSA |OPENSSH )?PRIVATE KEY" \
    "CRITICAL"

scan "Google API Key" \
    "AIza[0-9A-Za-z\-_]{35}" \
    "CRITICAL"

scan "Stripe Secret Key" \
    "sk_(live|test)_[0-9A-Za-z]{24,}" \
    "CRITICAL"

scan "GitHub Personal Token" \
    "gh[pousr]_[0-9A-Za-z]{36}" \
    "CRITICAL"

scan "JWT Secret hardcoded" \
    "(jwt_secret|JWT_SECRET|auth_secret|AUTH_SECRET)\s*=\s*['\"][^'\"$\{]{10,}['\"]" \
    "CRITICAL"

scan "Database Password hardcoded" \
    "(DB_PASSWORD|database_password|db_pass)\s*=\s*['\"][^'\"$\{]{4,}['\"]" \
    "CRITICAL"

scan "Connection string com senha" \
    "(postgres|mysql|mongodb|redis)://[^:]+:[^@$\{]{4,}@" \
    "CRITICAL"

scan "SendGrid / Mailgun API Key" \
    "SG\.[0-9A-Za-z\-_]{22}\.[0-9A-Za-z\-_]{43}" \
    "HIGH"

scan "Slack Token" \
    "xox[baprs]-[0-9A-Za-z]{10,}" \
    "HIGH"

scan "Generic API Key pattern" \
    "(api_key|apikey|API_KEY)\s*=\s*['\"][^'\"$\{]{16,}['\"]" \
    "HIGH"

scan "Bearer Token hardcoded" \
    "Bearer [A-Za-z0-9\-_=]+\.[A-Za-z0-9\-_=]+\.[A-Za-z0-9\-_=]+" \
    "HIGH"

# ── Resultado ────────────────────────────────────────────
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

if [ "$FOUND" -eq 0 ]; then
    echo -e "${GREEN}✅ Nenhum segredo exposto detectado!${NC}"
    echo ""
    echo "Recomendação: Execute também 'git log --all -S <token>' para verificar"
    echo "histórico de commits, e 'truffleHog' para análise profunda."
    exit 0
else
    echo -e "${RED}❌ $FOUND categorias de segredos detectadas!${NC}"
    echo ""
    echo "⚡ AÇÃO IMEDIATA:"
    echo "  1. Revogue TODOS os tokens/keys expostos AGORA"
    echo "  2. Use 'git filter-repo' para reescrever o histórico"
    echo "  3. Mova para variáveis de ambiente + secret manager"
    echo "  4. Adicione pré-commit hook com 'detect-secrets' ou 'gitleaks'"
    exit 1
fi
