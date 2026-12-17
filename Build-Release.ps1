param(
    [ValidatePattern('^\d+\.\d+\.\d+$')][string]$Version = '1.28.1',
    [string]$OutputDirectory,
    [string]$Compiler,
    [string]$RuntimeInstaller,
    [switch]$ReuseInstaller
)

$ErrorActionPreference = 'Stop'
$cache = Join-Path $env:LOCALAPPDATA 'ChessBasics\BuildTools'
if (-not $OutputDirectory) { $OutputDirectory = Join-Path $PSScriptRoot 'releases' }
$OutputDirectory = [IO.Path]::GetFullPath($OutputDirectory)
if (-not $Compiler) { $Compiler = Join-Path $cache 'InnoSetup-6.7.3\ISCC.exe' }
if (-not $RuntimeInstaller) {
    $RuntimeInstaller = Join-Path $cache 'MicrosoftEdgeWebView2RuntimeInstallerX64.exe'
}
New-Item -ItemType Directory -Force -Path $cache,$OutputDirectory | Out-Null
$setup = Join-Path $OutputDirectory "ChessBasics-Setup-$Version-x64.exe"
if ($ReuseInstaller) {
    if (-not (Test-Path -LiteralPath $setup -PathType Leaf)) { throw "Existing installer missing: $setup" }
} else {
    if (-not (Test-Path -LiteralPath $Compiler -PathType Leaf)) { throw "Inno Setup compiler missing: $Compiler" }
    if (-not (Test-Path -LiteralPath $RuntimeInstaller -PathType Leaf)) {
        & curl.exe -fsSL 'https://go.microsoft.com/fwlink/?linkid=2124701' -o $RuntimeInstaller
        if ($LASTEXITCODE -ne 0) { throw 'Could not download the WebView2 x64 standalone installer.' }
    }
    $signature = Get-AuthenticodeSignature -LiteralPath $RuntimeInstaller
    if ($signature.Status -ne 'Valid' -or $signature.SignerCertificate.Subject -notmatch 'Microsoft Corporation') {
        throw 'The WebView2 Runtime installer has no valid Microsoft signature.'
    }
    if ((Get-Item -LiteralPath $RuntimeInstaller).Length -lt 50MB) {
        throw 'Expected the WebView2 standalone offline installer, not the bootstrapper.'
    }
}

$work = Join-Path $env:TEMP ('chessbasics-release-' + [Guid]::NewGuid().ToString('N'))
$payload = Join-Path $work 'app'
$source = Join-Path $work 'ChessBasics-Source'
New-Item -ItemType Directory -Path $work,$source | Out-Null
try {
    if (-not $ReuseInstaller) {
        & (Join-Path $PSScriptRoot 'Install.ps1') -NoShortcut -OutputDirectory $payload
        $definition = Join-Path $PSScriptRoot 'packaging\ChessBasics.iss'
        $icon = Join-Path $PSScriptRoot 'branding\ChessBasics.ico'
        $arguments = @("/DPayloadDir=$payload", "/DRuntimeInstaller=$RuntimeInstaller", "/DReleaseDir=$OutputDirectory",
            "/DReleaseVersion=$Version", "/DSetupIcon=$icon", $definition)
        & $Compiler @arguments
        if ($LASTEXITCODE -ne 0) { throw 'The release installer could not be compiled.' }
    }

    foreach ($path in @('ChessBasics.cs','LocalEngine.cs','ChessBasics.manifest','Knight.ico','Install.ps1',
            'Build-Release.ps1','Smoke.js','Build-Original.ps1','upstream-revision.txt','build-openings.cjs','download-games.cjs',
            'README.md','packaging','platforms','branding','ui','upstream')) {
        Copy-Item -LiteralPath (Join-Path $PSScriptRoot $path) -Destination $source -Recurse
    }
    # Keep the source archive reproducible without pulling in local or live-account tests.
    foreach ($testFile in Get-Content -LiteralPath (Join-Path $PSScriptRoot 'packaging/source-tests.txt')) {
        if ($testFile -notmatch '^(test|verify)-[a-z0-9-]+[.]cjs$') { throw "Invalid source test: $testFile" }
        Copy-Item -LiteralPath (Join-Path $PSScriptRoot $testFile) -Destination $source
    }
    $integration = New-Item -ItemType Directory -Path (Join-Path $source 'integration')
    Get-ChildItem -LiteralPath (Join-Path $PSScriptRoot 'integration') -File |
        Copy-Item -Destination $integration.FullName

    $stockfish = Join-Path $PSScriptRoot 'engine\stockfish'
    $stockfishSource = New-Item -ItemType Directory -Path (Join-Path $source 'engine\stockfish') -Force
    foreach ($path in @('src','scripts','AUTHORS','Copying.txt','README.md')) {
        Copy-Item -LiteralPath (Join-Path $stockfish $path) -Destination $stockfishSource.FullName -Recurse
    }
    foreach ($network in @('c288c895ea92','37f18f62d772')) {
        $file = "nn-$network.nnue"
        $model = Join-Path $cache $file
        if (-not (Test-Path -LiteralPath $model -PathType Leaf)) {
            & curl.exe -fsSL "https://tests.stockfishchess.org/api/nn/$file" -o $model
            if ($LASTEXITCODE -ne 0) { throw "Could not download $file." }
        }
        $modelHash = (Get-FileHash -LiteralPath $model -Algorithm SHA256).Hash
        if (-not $modelHash.StartsWith($network, [StringComparison]::OrdinalIgnoreCase)) {
            throw "Stockfish model hash mismatch: $file"
        }
        Copy-Item -LiteralPath $model -Destination (Join-Path $stockfishSource.FullName 'src')
    }

    $sourceZip = Join-Path $OutputDirectory "ChessBasics-Source-$Version.zip"
    $archive = Join-Path $work 'source.zip'
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    [IO.Compression.ZipFile]::CreateFromDirectory($source,$archive,[IO.Compression.CompressionLevel]::Fastest,
        $true,[Text.Encoding]::UTF8)
    [IO.File]::Copy($archive,$sourceZip,$true)
    Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'packaging\README.md') -Destination (Join-Path $OutputDirectory 'README.md') -Force
    $hashLines = Get-FileHash -LiteralPath @($setup,$sourceZip) -Algorithm SHA256 |
        ForEach-Object { "$($_.Hash.ToLowerInvariant())  $(Split-Path $_.Path -Leaf)" }
    Set-Content -LiteralPath (Join-Path $OutputDirectory "SHA256-$Version.txt") -Value $hashLines -Encoding ASCII
    Get-Item -LiteralPath @($setup,$sourceZip)
}
finally {
    $target = [IO.Path]::GetFullPath($work)
    if ((Split-Path $target -Parent) -eq [IO.Path]::GetFullPath($env:TEMP) -and
        (Split-Path $target -Leaf) -like 'chessbasics-release-*') {
        Remove-Item -LiteralPath $target -Recurse -Force
    }
}
