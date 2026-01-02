#!/bin/bash
# Publishing script for H3Channels packages
# Usage: ./scripts/publish.sh [patch|minor|major]

set -e

VERSION_TYPE=${1:-patch}

echo "🚀 Publishing H3Channels packages"
echo "Version bump: $VERSION_TYPE"
echo ""

# Check if logged in to npm
if ! npm whoami &> /dev/null; then
  echo "❌ Not logged in to npm. Run 'npm login' first."
  exit 1
fi

echo "✅ Logged in as: $(npm whoami)"
echo ""

# Build packages
echo "📦 Building packages..."
pnpm install
pnpm build

# Run tests
echo "🧪 Running tests..."
pnpm test

# Lint
echo "🔍 Linting..."
pnpm lint

# Update versions
echo "📝 Updating versions..."
cd packages/protocol-ts
npm version $VERSION_TYPE --no-git-tag-version
cd ../sdk-js
npm version $VERSION_TYPE --no-git-tag-version
cd ../..

# Update lockfile
pnpm install

# Publish
echo "📤 Publishing to npm..."
cd packages/protocol-ts
pnpm publish --access public
cd ../sdk-js
pnpm publish --access public
cd ../..

echo ""
echo "✅ Published successfully!"
echo ""
echo "Next steps:"
echo "  1. Commit version changes: git add . && git commit -m 'chore: release vX.Y.Z'"
echo "  2. Tag the release: git tag vX.Y.Z"
echo "  3. Push: git push && git push --tags"
echo "  4. Create GitHub release (optional)"

