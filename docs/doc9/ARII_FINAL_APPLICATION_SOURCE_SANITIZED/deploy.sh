#!/usr/bin/env bash
set -e

SERVER="root@187.127.189.44"
REMOTE_DIR="/var/www/arui-ecri"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "🚀 Deploying ARUI, ECRI & IIRA to ${SERVER} (https://miraedu.org/)..."

# 1. Build locally (keeps production free of vite dev server)
echo "🔨 Building arui-backend locally..."
(cd "${SCRIPT_DIR}/arui-backend" && npm run build)

echo "🔨 Building university-insights-main (Nitro node-server) locally..."
(cd "${SCRIPT_DIR}/university-insights-main" && NITRO_PRESET=node-server npm run build)

# 2. Sync Backend (preserve remote .env, uploads, and node_modules)
echo "📦 Syncing arui-backend..."
rsync -avz --exclude='node_modules' --exclude='.git' --exclude='.env' --exclude='uploads' --exclude='.DS_Store' \
  "${SCRIPT_DIR}/arui-backend/" "${SERVER}:${REMOTE_DIR}/arui-backend/"

# 3. Sync Frontend (including prebuilt .output for standalone Node server)
echo "📦 Syncing university-insights-main..."
rsync -avz --exclude='node_modules' --exclude='.tanstack' --exclude='.wrangler' --exclude='.git' --exclude='.env' --exclude='.DS_Store' \
  "${SCRIPT_DIR}/university-insights-main/" "${SERVER}:${REMOTE_DIR}/university-insights-main/"

# 4. Restart services on server using production entrypoints (no vite dev)
echo "⚙️ Restarting services on server..."
ssh "${SERVER}" "bash -c '
  set -e
  unset NODE_OPTIONS

  echo \"--- 1. Restarting arui-backend ---\"
  cd ${REMOTE_DIR}/arui-backend
  NODE_OPTIONS=\"\" pm2 restart arui-backend --update-env

  echo \"--- 2. Starting arui-frontend (Nitro production server on port 5007) ---\"
  cd ${REMOTE_DIR}/university-insights-main
  pm2 delete arui-frontend 2>/dev/null || true
  NITRO_PORT=5007 NITRO_HOST=127.0.0.1 NODE_ENV=production NODE_OPTIONS=\"\" \
    pm2 start .output/server/index.mjs --name arui-frontend --interpreter node --update-env
  pm2 save


  echo \"--- 3. Health Checks ---\"
  sleep 2
  curl -sf http://127.0.0.1:4000/health
  echo \"\"
  curl -sf -o /dev/null -w \"frontend_iira_sample:%{http_code}\n\" http://127.0.0.1:5007/iira/sample
'"

echo ""
echo "✅ Deployment complete! Website is live at: https://miraedu.org/"
      