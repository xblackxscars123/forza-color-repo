#!/bin/bash

# Turso Database Migration Runner
# Uses Node.js + @libsql/client directly (no Turso CLI required)

set -e

echo "🚀 Running Turso database migrations..."

# Ensure we're in the project root
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
cd "$PROJECT_ROOT"

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

echo "📊 Database: $TURSO_DATABASE_URL"
echo ""

NODE_ENV=development npx tsx scripts/migrate-turso.ts

echo ""
echo "✅ Done!"