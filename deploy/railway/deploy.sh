#!/usr/bin/env bash
# Deploy one service of the demo to Railway. Default is a dry run: it stages the folder and prints the command.
# Usage: deploy/railway/deploy.sh <service> [--go]      (Railway CLI signed in and linked to the project; see docs/runbook/DEPLOY-RAILWAY-DEMO-v0.1.md)
set -euo pipefail
svc="${1:?service name}"; go="${2:-}"
root="$(cd "$(dirname "$0")/../.." && pwd)"; cfg="$root/deploy/railway/railway.services.json"
if [ "$svc" = postgres ]; then
  cmd=(railway up "$root/deploy/railway/postgres" --path-as-root --service postgres --detach)
else
  read -r ctx df health < <(python - "$cfg" "$svc" <<'P'
import json,sys
for s in json.load(open(sys.argv[1]))["built_from_repo"]:
    if s["service"]==sys.argv[2]: print(s["context"],s["dockerfile"],s["health"] or "-"); break
else: sys.exit("unknown service")
P
)
  stage="$(mktemp -d)"; cp -r "$root/$ctx/." "$stage/"; cp "$root/$df" "$stage/Dockerfile.railway"
  hc=""; [ "$health" = "-" ] || hc=", \"healthcheckPath\": \"$health\", \"healthcheckTimeout\": 90"
  printf '{ "$schema": "https://railway.com/railway.schema.json", "build": { "builder": "DOCKERFILE", "dockerfilePath": "Dockerfile.railway" }, "deploy": { "restartPolicyType": "ON_FAILURE", "restartPolicyMaxRetries": 5%s } }\n' "$hc" > "$stage/railway.json"
  cmd=(railway up "$stage" --path-as-root --service "$svc" --detach)
fi
echo "${cmd[*]}"
[ "$go" = "--go" ] && MSYS_NO_PATHCONV=1 "${cmd[@]}" || echo "(dry run; add --go to deploy)"
