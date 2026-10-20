#!/usr/bin/env bash
# USEF — Pilar 3: Due Diligence
# Secret Leak Scanner: Varredura de credenciais e chaves expostas

TARGET_DIR="${1:-.}"
echo "======================================================================"
echo "🔐 Scan de Segredos Vazados & Credenciais Expostas"
echo "======================================================================"
echo "Alvo: ${TARGET_DIR}"

# Procura padrões de chaves privadas ou tokens não mascarados fora de .git, node_modules, etc.
FOUND_LEAKS=$(grep -rnE "(BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z-_]{35}|ghp_[0-9a-zA-Z]{36})" "$TARGET_DIR" \
  --exclude-dir=".git" --exclude-dir="node_modules" --exclude-dir=".next" --exclude-dir=".venv" --exclude-dir="scratch" \
  --exclude="*.example" --exclude="*.test.*" 2>/dev/null)

if [ -n "$FOUND_LEAKS" ]; then
  echo "⚠️ Possíveis segredos detectados:"
  echo "$FOUND_LEAKS"
  exit 1
else
  echo "✅ Nenhum segredo ou credencial crítica vazada detectada."
  echo "======================================================================"
  exit 0
fi
