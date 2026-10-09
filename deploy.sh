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
echo "⚙️ Building backend and restarting services on server..."
ssh "${SERVER}" "bash /var/www/arui-ecri/update.sh"

echo ""
echo "✅ Deployment complete! Website is live at: https://influnero.in/"
