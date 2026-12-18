#!/bin/bash
set -euo pipefail
umask 077
cd "$(dirname "$0")"
export OPENCLAW_DISABLE_BONJOUR=1 OPENCLAW_SKIP_CHANNELS=1 OPENCLAW_SKIP_CRON=1
export LAB_RELEASE=$PWD/.proof
pids=()
stop(){ for pid in "${pids[@]}"; do kill "$pid" 2>/dev/null || true; done; wait || true; }
trap stop EXIT
for project in signals noise; do
 export LAB_PROJECT=$project OPENCLAW_STATE_DIR="$PWD/.proof/$project" OPENCLAW_CONFIG_PATH="$PWD/.proof/$project/openclaw.json"
 "${OC:-openclaw}" gateway run >".proof/$project.log" 2>&1 &
 pids+=("$!")
done
for port in 19871 19872; do
 for i in {1..120}; do
  if curl -fs --max-time 1 "http://127.0.0.1:$port/readyz" >/dev/null; then break; fi
  sleep 1
 done
 curl -fs --max-time 2 "http://127.0.0.1:$port/readyz" >/dev/null
done
echo 'OpenClaw | two dedicated local Gateways ready'
node run.mjs "$@"
