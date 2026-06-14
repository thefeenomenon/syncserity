#!/usr/bin/env bash
# Syncserity one-shot setup — initializes git, commits, and pushes to GitHub.
set -e
echo ""
echo "  Syncserity setup"
echo "  ----------------"
echo ""
if [ ! -f "package.json" ]; then
  echo "  ✗ Run this from inside the syncserity folder (where package.json is)."
  exit 1
fi
if [ -z "$(git config --global user.email 2>/dev/null)" ]; then
  echo "  First time using git — let's set your identity (one time only)."
  read -p "  Your name: " GIT_NAME
  read -p "  Your email (use your GitHub email): " GIT_EMAIL
  git config --global user.name "$GIT_NAME"
  git config --global user.email "$GIT_EMAIL"
  echo "  ✓ Git identity saved."
  echo ""
fi
echo "  Paste your GitHub repo URL."
echo "  (GitHub: New repository -> name it 'syncserity' -> Create ->"
echo "   copy the URL, like https://github.com/you/syncserity.git )"
echo ""
read -p "  Repo URL: " REPO_URL
if [ -z "$REPO_URL" ]; then
  echo "  ✗ No URL given. Re-run when you have it."
  exit 1
fi
git init -q
git add .
git commit -q -m "Initial commit: Syncserity MVP" || echo "  (nothing new to commit)"
git branch -M main
git remote remove origin 2>/dev/null || true
git remote add origin "$REPO_URL"
echo ""
echo "  Pushing to GitHub..."
echo "  (You'll be asked for your GitHub username and a Personal Access Token,"
echo "   NOT your password. The guide explains getting the token in 1 minute.)"
echo ""
git push -u origin main
echo ""
echo "  ✓ Done. Your code is on GitHub."
echo "  Next: connect this repo on render.com — render.yaml auto-fills the settings."
echo ""
