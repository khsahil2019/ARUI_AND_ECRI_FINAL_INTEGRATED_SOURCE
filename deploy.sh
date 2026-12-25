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

# 2. Sync Backend (preserve remote .env, uploads, and node_modules; clean sync dist/)
echo "📦 Syncing arui-backend..."
rsync -avz --exclude='node_modules' --exclude='.git' --exclude='.env' --exclude='uploads' --exclude='.DS_Store' --exclude='dist' \
  "${SCRIPT_DIR}/arui-backend/" "${SERVER}:${REMOTE_DIR}/arui-backend/"
rsync -avz --delete --exclude='.DS_Store' \
  "${SCRIPT_DIR}/arui-backend/dist/" "${SERVER}:${REMOTE_DIR}/arui-backend/dist/"

# 3. Sync Frontend (clean sync prebuilt .output for standalone Node server)
echo "📦 Syncing university-insights-main..."
rsync -avz --exclude='node_modules' --exclude='.tanstack' --exclude='.wrangler' --exclude='.git' --exclude='.env' --exclude='.DS_Store' --exclude='.output' \
  "${SCRIPT_DIR}/university-insights-main/" "${SERVER}:${REMOTE_DIR}/university-insights-main/"
rsync -avz --delete --exclude='.DS_Store' \
  "${SCRIPT_DIR}/university-insights-main/.output/" "${SERVER}:${REMOTE_DIR}/university-insights-main/.output/"

# 4. Run DB migrations & restart services on server using production entrypoints (no vite dev)
echo "⚙️ Running migrations and restarting services on server..."
ssh "${SERVER}" "bash -c '
  set -e
  unset NODE_OPTIONS

  echo \"--- 1. Applying PostgreSQL schema migrations ---\"
  cd ${REMOTE_DIR}/arui-backend
  NODE_OPTIONS=\"\" npm run migrate

  echo \"--- 2. Restarting arui-backend ---\"
  NODE_OPTIONS=\"\" pm2 restart arui-backend --update-env

  echo \"--- 3. Starting arui-frontend (Nitro production server on port 5007) ---\"
  cd ${REMOTE_DIR}/university-insights-main
  pm2 delete arui-frontend 2>/dev/null || true
  NITRO_PORT=5007 NITRO_HOST=127.0.0.1 NODE_ENV=production NODE_OPTIONS=\"\" \
    pm2 start .output/server/index.mjs --name arui-frontend --interpreter node --update-env
  pm2 save

  echo \"--- 4. Internal Health Checks ---\"
  sleep 3
  curl -sf http://127.0.0.1:4000/health
  echo \"\"
  curl -sf -o /dev/null -w \"frontend_root:%{http_code}\n\" http://127.0.0.1:5007/
  curl -sf -o /dev/null -w \"frontend_arii:%{http_code}\n\" http://127.0.0.1:5007/arii
  curl -sf -o /dev/null -w \"frontend_arii_overview:%{http_code}\n\" http://127.0.0.1:5007/arii/overview
  curl -sf -o /dev/null -w \"frontend_arii_lifecycle:%{http_code}\n\" http://127.0.0.1:5007/arii/lifecycle
  curl -sf -o /dev/null -w \"frontend_arii_sample:%{http_code}\n\" http://127.0.0.1:5007/arii/sample
  curl -sf -o /dev/null -w \"frontend_arui_redirect:%{http_code}\n\" http://127.0.0.1:5007/arui
  curl -sf -o /dev/null -w \"frontend_iira_sample:%{http_code}\n\" http://127.0.0.1:5007/iira/sample
'"

echo ""
echo "✅ Deployment complete! Website is live at: https://miraedu.org/"
      