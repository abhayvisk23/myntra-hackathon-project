#!/usr/bin/env bash
# Helper script to push Team 5's project to GitHub (abhayvisk23)
# First create an empty repo named "myntra-hackathon-project" at https://github.com/new

set -e
REPO_URL="https://github.com/abhayvisk23/myntra-hackathon-project.git"

if git remote get-url origin >/dev/null 2>&1; then
  git remote set-url origin "$REPO_URL"
else
  git remote add origin "$REPO_URL"
fi

git branch -M main
git push -u origin main
echo "Successfully pushed to $REPO_URL"
