#!/bin/sh
# Pass an already available Python 3.12 container image (tag or digest).
set -eu
cd "$(dirname "$0")"
docker run --rm -i --network none --read-only --cap-drop ALL --cap-add SETUID --cap-add SETGID --cap-add CHOWN \
 --security-opt no-new-privileges --tmpfs /exercise:rw,nosuid,nodev,noexec,size=2m,mode=755 \
 --hostname workspace-test --pids-limit 20 --memory 160m --cpus 1 --pull never \
 "${1:?Pass the ID of a trusted local Python container image}" \
 /bin/sh -ec 'cd /exercise; cat > verify.py; chmod 444 verify.py; /usr/local/bin/python3 -IB verify.py' < workspaces.py
