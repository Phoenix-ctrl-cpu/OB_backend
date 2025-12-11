#!/bin/bash
echo "Setting up Git hooks..."

# Get the directory where this script is located
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
# Get the project root (parent of hooks directory)
PROJECT_ROOT="$( cd "$SCRIPT_DIR/.." && pwd )"

# Change to project root
cd "$PROJECT_ROOT"

rm -rf .git/hooks
mkdir -p .git/hooks
cp hooks/commit-msg .git/hooks/commit-msg
chmod +x .git/hooks/commit-msg
cp hooks/pre-push .git/hooks/pre-push
chmod +x .git/hooks/pre-push
echo "✅ Git hooks installed successfully!"
