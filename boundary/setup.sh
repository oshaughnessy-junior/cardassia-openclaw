#!/bin/bash
# Dedicated demo only. No host data mounts or model credentials in the image.
set -euo pipefail
cd "$(dirname "$0")"
umask 077
mkdir .proof
docker build --pull=false --network none -t lab-scope:1 image >.proof/build.log 2>&1
id=$(docker image inspect lab-scope:1 --format '{{.Id}}')
echo "$id" >.proof/image
echo "CONTROL IMAGE $id"
for p in signals noise; do
  name="lab-scope-$p"
  test "$(docker image inspect lab-scope:1 --format '{{.Id}}')" = "$id"
  openshell sandbox create --name "$name" --from lab-scope:1 --cpu 1 --memory 512Mi --policy "$p.yaml" --no-auto-providers --detach -- /usr/bin/sleep infinity >".proof/$p-create.log" 2>&1
  for i in {1..50}; do
    if openshell sandbox get "$name" | grep 'Phase: Ready' >/dev/null; then break; fi
    sleep 1
  done
  openshell policy get "$name" --full >".proof/$p-effective"
  grep -E '^(Hash:|Status:)|/study/' ".proof/$p-effective"
  grep -q 'Status: *Effective' ".proof/$p-effective"
  grep -q "/study/$p" ".proof/$p-effective"
done
