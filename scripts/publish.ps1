# Publishing script for H3Channels packages (PowerShell)
# Usage: .\scripts\publish.ps1 [patch|minor|major]

param(
    [Parameter(Position=0)]
    [ValidateSet("patch", "minor", "major")]
    [string]$VersionType = "patch"
)

$ErrorActionPreference = "Stop"

Write-Host "🚀 Publishing H3Channels packages" -ForegroundColor Cyan
Write-Host "Version bump: $VersionType" -ForegroundColor Cyan
Write-Host ""

# Check if logged in to npm
try {
    $npmUser = npm whoami 2>&1
    if ($LASTEXITCODE -ne 0) {
        throw "Not logged in"
    }
    Write-Host "✅ Logged in as: $npmUser" -ForegroundColor Green
} catch {
    Write-Host "❌ Not logged in to npm. Run 'npm login' first." -ForegroundColor Red
    exit 1
}

Write-Host ""

# Build packages
Write-Host "📦 Building packages..." -ForegroundColor Yellow
pnpm install
if ($LASTEXITCODE -ne 0) { exit 1 }
pnpm build
if ($LASTEXITCODE -ne 0) { exit 1 }

# Run tests
Write-Host "🧪 Running tests..." -ForegroundColor Yellow
pnpm test
if ($LASTEXITCODE -ne 0) { exit 1 }

# Lint
Write-Host "🔍 Linting..." -ForegroundColor Yellow
pnpm lint
if ($LASTEXITCODE -ne 0) { exit 1 }

# Update versions
Write-Host "📝 Updating versions..." -ForegroundColor Yellow
Set-Location packages\protocol-ts
npm version $VersionType --no-git-tag-version
if ($LASTEXITCODE -ne 0) { exit 1 }
Set-Location ..\sdk-js
npm version $VersionType --no-git-tag-version
if ($LASTEXITCODE -ne 0) { exit 1 }
Set-Location ..\..

# Update lockfile
pnpm install
if ($LASTEXITCODE -ne 0) { exit 1 }

# Publish
Write-Host "📤 Publishing to npm..." -ForegroundColor Yellow
Set-Location packages\protocol-ts
pnpm publish --access public
if ($LASTEXITCODE -ne 0) { exit 1 }
Set-Location ..\sdk-js
pnpm publish --access public
if ($LASTEXITCODE -ne 0) { exit 1 }
Set-Location ..\..

Write-Host ""
Write-Host "✅ Published successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "  1. Commit version changes: git add . ; git commit -m 'chore: release vX.Y.Z'"
Write-Host "  2. Tag the release: git tag vX.Y.Z"
Write-Host "  3. Push: git push ; git push --tags"
Write-Host "  4. Create GitHub release (optional)"

