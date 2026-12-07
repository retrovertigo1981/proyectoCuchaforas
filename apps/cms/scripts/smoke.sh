#!/usr/bin/env bash
#
# Smoke test de la API de Cuchaforas.
#
# Uso:
#   apps/cms/scripts/smoke.sh
#   CUCHAFORAS_API_URL=http://localhost:8888/wp-json/cuchaforas/v1 apps/cms/scripts/smoke.sh
#
# Variables:
#   CUCHAFORAS_API_URL   URL base del namespace (default: producción).

set -euo pipefail

BASE_URL="${CUCHAFORAS_API_URL:-https://api.proyectocuchaforas.cl/wp-json/cuchaforas/v1}"

echo "== ping =="
curl -fsS "$BASE_URL/ping"
echo

echo "== artesanas =="
curl -fsS "$BASE_URL/artesanas" | head -c 1200
echo

ID="$(curl -fsS "$BASE_URL/artesanas" | python3 -c 'import json,sys
try:
    data = json.load(sys.stdin)
    print(data[0]["id"] if data else "")
except Exception:
    print("")' 2>/dev/null || true)"

if [[ -n "$ID" ]]; then
	echo "== artesanas/$ID =="
	curl -fsS "$BASE_URL/artesanas/$ID" | head -c 1200
	echo
else
	echo "(sin artesanas publicadas)"
fi

echo "== paginación fuera de rango (esperado 400) =="
curl -sS -o /dev/null -w '%{http_code}\n' "$BASE_URL/artesanas?page=9999"
