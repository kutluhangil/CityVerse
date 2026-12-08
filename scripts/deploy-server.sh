#!/bin/zsh
set -euo pipefail

repo=${0:A:h:h}
host=${SERVER_HOST:-kutluhan@macmini-server}
if ! ssh -o BatchMode=yes -o ConnectTimeout=2 "$host" true >/dev/null 2>&1; then
  host=kutluhan@192.168.1.174
fi
dir=/srv/data/apps/cityverse
site=https://cityverse.kutluhangil.dev
[[ -f $repo/deploy/tunnel.env ]] || { echo "deploy/tunnel.env missing" >&2; exit 1; }

(cd "$repo" && npm run build)

ssh "$host" "mkdir -p $dir/site"
rsync -az --delete --exclude '.DS_Store' "$repo/dist/" "$host:$dir/site/"
scp -q "$repo/deploy/nginx.conf" "$host:$dir/nginx.conf"

DOCKER_HOST="ssh://$host" docker compose -f "$repo/deploy/compose.yaml" up -d --force-recreate

for i in {1..20}; do
  if curl -fsS --max-time 5 "$site/health" >/dev/null 2>&1; then
    echo "live: $site"
    exit 0
  fi
  sleep 3
done
echo "health check failed" >&2
exit 1
