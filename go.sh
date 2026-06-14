#!/usr/bin/env bash
# Syncserity — one command does everything.
# Run from inside the syncserity folder:   ./go.sh
set -e

GREEN='\033[0;32m'; YEL='\033[1;33m'; NC='\033[0m'
say(){ echo -e "${GREEN}  ▸ $1${NC}"; }
ask(){ echo -e "${YEL}  ? $1${NC}"; }

echo ""
echo "  ════════════════════════════════════"
echo "    SYNCSERITY — automated setup"
echo "  ════════════════════════════════════"
echo ""

# 1. Sanity check
if [ ! -f package.json ]; then
  echo "  ✗ Run this from inside the syncserity folder (where package.json lives)."
  exit 1
fi

# 2. git present?
if ! command -v git >/dev/null 2>&1; then
  say "Installing git (needs your password)..."
  sudo apt update -qq && sudo apt install -y git -qq
fi
say "git ready"

# 3. node present?
if ! command -v node >/dev/null 2>&1; then
  echo "  ✗ Node.js isn't installed. Install it with:"
  echo "      sudo apt update && sudo apt install -y nodejs npm"
  echo "    then re-run ./go.sh"
  exit 1
fi
say "node ready ($(node -v))"

# 4. git identity (one time)
if [ -z "$(git config --global user.email 2>/dev/null)" ]; then
  ask "First time with git — quick one-time setup."
  read -p "    Your name: " GN
  read -p "    GitHub email: " GE
  git config --global user.name "$GN"
  git config --global user.email "$GE"
  say "identity saved"
fi

# 5. install deps + verify
say "Installing dependencies..."
npm install --silent
say "Running self-test..."
npm test

# 6. push
echo ""
ask "Paste your GitHub repo URL (with .git on the end):"
echo "    e.g. https://github.com/thefeenomenon/syncserity.git"
read -p "    URL: " REPO
[ -z "$REPO" ] && { echo "  ✗ No URL. Re-run when ready."; exit 1; }

git init -q
git add .
git commit -q -m "Syncserity MVP" || say "(nothing new to commit)"
git branch -M main
git remote remove origin 2>/dev/null || true
git remote add origin "$REPO"

echo ""
say "Pushing to GitHub..."
echo "    Username: your GitHub username"
echo "    Password: paste your Personal Access Token (NOT your password)"
echo ""
git push -u origin main

echo ""
echo "  ════════════════════════════════════"
say "DONE — code is live on GitHub."
echo "    Next: go to render.com, New + → Web Service,"
echo "    connect this repo. render.yaml fills the rest."
echo "  ════════════════════════════════════"
echo ""
