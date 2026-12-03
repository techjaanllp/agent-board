<#
.SYNOPSIS
  Creates (or reuses) a bare Git repository on the external SSD and links a project to it as 'origin'.
  Idempotent: safe to run again. Never overwrites existing files, remotes, or repositories.

.PARAMETER ProjectPath    Project folder (default: current directory).
.PARAMETER Name           Repository name (default: sanitised project folder name).
.PARAMETER RepoRoot       Folder on the SSD that holds the bare repos (default: D:\GitRepos).
.PARAMETER InitialCommit  Also commit everything and push to the SSD. Only use after the user approved.

Exit codes: 0 ok, 2 SSD/drive missing (manual action), 3 git safe.directory needed (manual action),
            4 git identity missing (manual action), 5 conflict/other error.
#>
param(
    [string]$ProjectPath = (Get-Location).Path,
    [string]$Name,
    [string]$RepoRoot = 'D:\GitRepos',
    [switch]$InitialCommit
)

$ErrorActionPreference = 'Continue'

function Say([string]$m) { Write-Output $m }
function GitRun {
    # Runs git, returns stdout+stderr text; $script:gitExit holds the exit code.
    $out = & git @args 2>&1 | Out-String
    $script:gitExit = $LASTEXITCODE
    return $out.Trim()
}

# ---------- 1. Preconditions ----------
$drive = Split-Path -Qualifier $RepoRoot
if (-not (Test-Path "$drive\")) {
    Say "STATUS: BLOCKED_NO_DRIVE"
    Say "The drive $drive was not found. Connect the external SSD (it should appear as $drive), then run again."
    exit 2
}
if (-not (Test-Path $ProjectPath -PathType Container)) {
    Say "STATUS: ERROR"; Say "Project folder not found: $ProjectPath"; exit 5
}
$ProjectPath = (Resolve-Path $ProjectPath).Path

if (-not $Name) { $Name = Split-Path $ProjectPath -Leaf }
$Name = ($Name.ToLower() -replace '[^a-z0-9._-]+', '-').Trim('-.')
if (-not $Name) { Say "STATUS: ERROR"; Say "Could not derive a repository name."; exit 5 }

if (-not (Test-Path $RepoRoot)) {
    New-Item -ItemType Directory -Path $RepoRoot | Out-Null
    Say "Created $RepoRoot"
}
$bare = Join-Path $RepoRoot "$Name.git"
$bareUrl = $bare -replace '\\', '/'

# ---------- 2. Bare repo on the SSD ----------
if (Test-Path $bare) {
    $isBare = GitRun -C $bare rev-parse --is-bare-repository
    if ($isBare -match 'dubious ownership') {
        Say "STATUS: BLOCKED_SAFE_DIRECTORY"
        Say "Git refuses the repo on the SSD because of file ownership (common on exFAT drives)."
        Say "Run this once, then run again:"
        Say "  git config --global --add safe.directory $bareUrl"
        exit 3
    }
    if ($isBare -ne 'true') {
        Say "STATUS: ERROR"; Say "$bare exists but is not a bare Git repository. Choose another name."; exit 5
    }
    Say "Reusing existing bare repo: $bare"
} else {
    $o = GitRun init --bare -b main $bare
    if ($script:gitExit -ne 0) { Say "STATUS: ERROR"; Say $o; exit 5 }
    Say "Created bare repo: $bare"
}

# ---------- 3. Project repo ----------
Set-Location $ProjectPath
if (-not (Test-Path (Join-Path $ProjectPath '.git'))) {
    $o = GitRun init -b main
    if ($script:gitExit -ne 0) { Say "STATUS: ERROR"; Say $o; exit 5 }
    Say "Initialised Git repo in $ProjectPath"
} else {
    Say "Project already a Git repo"
}

# ---------- 4. .gitignore (only if missing; never overwritten) ----------
$gi = Join-Path $ProjectPath '.gitignore'
if (-not (Test-Path $gi)) {
    $lines = @('# Secrets and local config', '.env', '.env.*', '!.env.example', '*.pem', '*.key', '*.keystore', '*.jks',
               '', '# OS / editor', '.DS_Store', 'Thumbs.db', '.vscode/', '.idea/',
               '', '# Security test evidence (may contain tokens)', 'security/evidence/')
    if (Test-Path (Join-Path $ProjectPath 'package.json'))      { $lines += @('', '# Node', 'node_modules/', 'dist/', 'build/', 'coverage/', '*.log') }
    if ((Test-Path (Join-Path $ProjectPath 'requirements.txt')) -or (Test-Path (Join-Path $ProjectPath 'pyproject.toml')) -or (Test-Path (Join-Path $ProjectPath 'manage.py'))) {
        $lines += @('', '# Python', '.venv/', 'venv/', '__pycache__/', '*.pyc', '.pytest_cache/', '*.sqlite3', 'db.sqlite3') }
    if (Test-Path (Join-Path $ProjectPath 'pubspec.yaml'))      { $lines += @('', '# Flutter/Dart', '.dart_tool/', 'build/', '.flutter-plugins*', '*.iml') }
    Set-Content -Path $gi -Value $lines -Encoding utf8
    Say "Created .gitignore"
} else {
    Say ".gitignore already exists (left unchanged)"
}

# ---------- 5. Remote ----------
$existing = GitRun remote get-url origin
if ($script:gitExit -eq 0) {
    if (($existing -replace '\\', '/') -ieq $bareUrl) { Say "Remote 'origin' already points to $bareUrl" }
    else {
        Say "STATUS: CONFLICT"
        Say "Remote 'origin' already points to: $existing"
        Say "Not changing it. To switch to the SSD repo run: git remote set-url origin $bareUrl"
        exit 5
    }
} else {
    $o = GitRun remote add origin $bareUrl
    if ($script:gitExit -ne 0) { Say "STATUS: ERROR"; Say $o; exit 5 }
    Say "Added remote origin -> $bareUrl"
}

# ---------- 6. Verify the SSD repo is usable from the project ----------
# -C makes Git apply its ownership check (exFAT drives); --git-dir and ls-remote skip it
$o = GitRun -C $bare rev-parse --is-bare-repository
if ($o -match 'dubious ownership') {
    Say "STATUS: BLOCKED_SAFE_DIRECTORY"
    Say "Git refuses the SSD repo because of file ownership (common on exFAT drives). Run this once, then run again:"
    Say "  git config --global --add safe.directory $bareUrl"
    exit 3
}
if ($script:gitExit -ne 0) { Say "STATUS: ERROR"; Say $o; exit 5 }

# ---------- 7. Optional first commit + push ----------
if ($InitialCommit) {
    $n = GitRun config user.name; $e = GitRun config user.email
    if (-not $n -or -not $e) {
        Say "STATUS: BLOCKED_NO_IDENTITY"
        Say "Git needs your name and email for commits. Run, with your own values:"
        Say '  git config --global user.name "Your Name"'
        Say '  git config --global user.email "you@example.com"'
        exit 4
    }
    GitRun add -A | Out-Null
    $o = GitRun commit -m "Initial commit"
    if ($script:gitExit -ne 0 -and $o -notmatch 'nothing to commit') { Say "STATUS: ERROR"; Say $o; exit 5 }
    $o = GitRun push -u origin main
    if ($script:gitExit -ne 0) { Say "STATUS: ERROR"; Say $o; exit 5 }
    Say "Initial commit pushed to the SSD repo"
}

Say "STATUS: OK"
Say "Project: $ProjectPath"
Say "Remote:  origin = $bareUrl"
if (-not $InitialCommit) { Say "Next: review files, then commit and push when ready (git add -A; git commit; git push -u origin main)." }
exit 0
