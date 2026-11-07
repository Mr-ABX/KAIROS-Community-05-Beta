#!/usr/bin/env bash
set -e

# KAIROS - Brand New Clean GitHub Repository Initializer
# Creates a clean git history (1 initial commit) on 'main'
# and an isolated orphan branch 'landing-page' for Netlify deployment.

TARGET_DIR="${1:-../KAIROS-Community-Clean-Repo}"
SOURCE_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

echo "🚀 Preparing Clean KAIROS Community Repository at: $TARGET_DIR"

rm -rf "$TARGET_DIR"
mkdir -p "$TARGET_DIR"

# 1. Copy application files excluding git, node_modules, dist, etc.
rsync -av --exclude='.git' --exclude='node_modules' --exclude='dist' --exclude='.DS_Store' "$SOURCE_DIR/" "$TARGET_DIR/"

cd "$TARGET_DIR"

# 2. Initialize fresh git repo
git init -b main
git config user.name "$(git -C "$SOURCE_DIR" config user.name || echo 'KAIROS Developer')"
git config user.email "$(git -C "$SOURCE_DIR" config user.email || echo 'developer@kairos.app')"

git add -A
git commit -m "feat: initial release of KAIROS Community Edition v5.0"
echo "✅ Branch 'main' created with 1 clean initial commit"

# 3. Create isolated orphan branch 'landing-page'
git checkout --orphan landing-page
git rm -rf . > /dev/null 2>&1 || true

# Copy standalone landing page files
cp -r "$SOURCE_DIR/public" ./
cp "$SOURCE_DIR/index.html" ./
cp "$SOURCE_DIR/vite.config.js" ./
cp "$SOURCE_DIR/tsconfig.json" ./
cp "$SOURCE_DIR/netlify.toml" ./
mkdir -p components

# Standalone LandingPage component & standalone root App
cp "$SOURCE_DIR/components/LandingPage.tsx" ./components/

cat << 'EOF' > App.tsx
import React from 'react';
import { LandingPage } from './components/LandingPage';

export default function App() {
  const handleLaunch = () => {
    // Redirect to the dedicated App domain, or env override
    const appUrl = (import.meta as any).env?.VITE_APP_URL || (window as any).__KAIROS_APP_URL__ || 'https://app-kairos.xbuilds.online';
    window.location.href = appUrl;
  };

  return (
    <LandingPage 
      onUnlock={handleLaunch} 
      onDemo={handleLaunch} 
    />
  );
}
EOF

cat << 'EOF' > index.tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
EOF

cp "$SOURCE_DIR/package.json" ./
cp "$SOURCE_DIR/package-lock.json" ./

git add -A
git commit -m "feat: standalone landing page for Netlify deployment"
echo "✅ Orphan branch 'landing-page' created and isolated"

# Switch back to main
git checkout main

echo ""
echo "=========================================================="
echo "🎉 Clean Repository Setup Complete at:"
echo "   $TARGET_DIR"
echo ""
echo "Domains & Branches:"
echo "   - main: Complete KAIROS Cockpit App (Deploy to https://app-kairos.xbuilds.online)"
echo "   - landing-page: Isolated Landing Page (Deploy to https://trykairos.xbuilds.online)"
echo ""
echo "To publish to a new GitHub repository:"
echo "   cd \"$TARGET_DIR\""
echo "   git remote add origin https://github.com/<YOUR-USERNAME>/<NEW-REPO-NAME>.git"
echo "   git push -u origin main"
echo "   git push -u origin landing-page"
echo "=========================================================="
