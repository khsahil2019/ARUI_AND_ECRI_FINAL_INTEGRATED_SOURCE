#!/usr/bin/env bash
set -e

SERVER="root@187.127.189.44"
REMOTE_DIR="/var/www/arui-ecri"

echo "🚀 Deploying ARUI & ECRI to ${SERVER}..."

# 1. Sync Backend
echo "📦 Syncing arui-backend..."
rsync -avz --exclude='node_modules' --exclude='dist' --exclude='.git' --exclude='.env' \
  arui-backend/ "${SERVER}:${REMOTE_DIR}/arui-backend/"

# 2. Sync Frontend
echo "📦 Syncing university-insights-main..."
rsync -avz --exclude='node_modules' --exclude='.output' --exclude='.tanstack' --exclude='.wrangler' --exclude='.git' --exclude='.env' \
  university-insights-main/ "${SERVER}:${REMOTE_DIR}/university-insights-main/"

# 3. Build & Restart on Server
echo "⚙️ Running migrations, seeds, building and restarting services on server..."
ssh "${SERVER}" "bash -c '
  set -e
  echo \"--- 1. Migrating & Seeding Backend ---\"
  cd ${REMOTE_DIR}/arui-backend
  npm install --prefer-offline
  npm run migrate
  npm run seed
  npm run build
  pm2 restart arui-backend

  echo \"--- 2. Building & Restarting Frontend ---\"
  cd ${REMOTE_DIR}/university-insights-main
  npm install --prefer-offline
  npm run build
  pm2 restart arui-frontend

  echo \"--- 3. Health Check ---\"
  curl -s http://localhost:4000/health
  echo \"\"
'"

echo ""
echo "✅ Deployment complete! Website is live at: https://influnero.in/"
