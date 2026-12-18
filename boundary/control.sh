#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
id=$(cat .proof/image)
test "$id" = "$(docker image inspect lab-scope:1 --format '{{.Id}}')"
for p in signals noise; do
  worker=$(docker ps --filter "name=openshell-default--lab-scope-$p-" --format '{{.Names}}' | grep -v -- '-supervisor$')
  test "$(docker inspect --format '{{.Image}}' "$worker")" = "$id"
  echo "$p | IMAGE $id"
done
worker=(/usr/local/bin/node /opt/study/worker.mjs)
echo 'Ordinary Docker | same image and user'
docker run --rm --network none --pull never "$id" "${worker[@]}" probe noise
docker run --rm --network none --pull never "$id" "${worker[@]}" write signals
for p in signals noise; do
 other=signals; if [ "$p" = signals ]; then other=noise; fi
 echo "OpenShell | $p"
 run(){ openshell sandbox exec -n "lab-scope-$p" --no-login-shell --no-tty -- "${worker[@]}" "$@"; }
 run probe "$p"
 for op in probe write; do
  rc=0; out=$(run "$op" "$other") || rc=$?
  test "$rc" = 23; [[ "$out" = *"DENIED EACCES uid=1000"* ]]
  echo "$out exit=$rc"
 done
done
