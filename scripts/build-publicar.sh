#!/usr/bin/env bash
# Publica na raiz local os arquivos que o GitHub Pages lê na main.
set -euo pipefail
cd "$(dirname "$0")/.."
(
  cd frontend
  python3 scripts/validate-static.py
  node scripts/build-static.mjs
  node scripts/validate-build.mjs
)
cp -a frontend/build/. .
echo "Build V5 copiado para a raiz. Confira as alterações antes de publicar."
