param([switch]$NoShortcut,[string]$OutputDirectory,[switch]$PortableEngine)
$ErrorActionPreference = 'Stop'
$root = Join-Path $env:LOCALAPPDATA 'ChessBasics'
$dest = if ($OutputDirectory) { [IO.Path]::GetFullPath($OutputDirectory) } else { Join-Path $root 'App' }
$csc = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
$version = '1.0.2792.45'
$sdk = Join-Path $env:LOCALAPPDATA "ChessCoach\sdk\webview2-$version"
if (-not (Test-Path -LiteralPath (Join-Path $sdk 'lib\net462\Microsoft.Web.WebView2.Core.dll'))) {
    $sdk = Join-Path $root "sdk\webview2-$version"
    New-Item -ItemType Directory -Force $sdk | Out-Null
    $zip = Join-Path $sdk 'webview2.zip'
    Invoke-WebRequest -UseBasicParsing -Uri "https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/$version/microsoft.web.webview2.$version.nupkg" -OutFile $zip
    if ((Get-FileHash -LiteralPath $zip -Algorithm SHA256).Hash -ne '02FFD77440C09B5FF60F5F06DEFDC3FB07FB5630077C7CF6115BF6BE793F91E3') { throw 'WebView2 SDK checksum mismatch' }
    Expand-Archive -LiteralPath $zip -DestinationPath $sdk -Force
}
New-Item -ItemType Directory -Force $dest | Out-Null
$exe = Join-Path $dest 'ChessBasics.exe'
$core = Join-Path $sdk 'lib\net462\Microsoft.Web.WebView2.Core.dll'
$forms = Join-Path $sdk 'lib\net462\Microsoft.Web.WebView2.WinForms.dll'
$loader = Join-Path $sdk 'runtimes\win-x64\native\WebView2Loader.dll'
$icon = Join-Path $PSScriptRoot 'branding\ChessBasics.ico'
if (!(Test-Path -LiteralPath $icon)) { $icon = Join-Path $PSScriptRoot 'Knight.ico' }
$options = @('/nologo','/target:winexe','/platform:x64','/optimize+','/codepage:65001',"/out:$exe",
    '/r:System.Web.Extensions.dll','/r:System.Windows.Forms.dll','/r:System.Drawing.dll',"/r:$core","/r:$forms")
if (Test-Path -LiteralPath $icon) { $options += "/win32icon:$icon" }
$manifest = Join-Path $PSScriptRoot 'ChessBasics.manifest'
$options += "/win32manifest:$manifest"
& $csc @options (Join-Path $PSScriptRoot 'ChessBasics.cs') (Join-Path $PSScriptRoot 'LocalEngine.cs')
if ($LASTEXITCODE -ne 0) { throw 'Desktop build failed.' }
Copy-Item -LiteralPath @($core,$forms,$loader,(Join-Path $PSScriptRoot 'Smoke.js')) -Destination $dest -Force
Copy-Item -LiteralPath (Join-Path $sdk 'LICENSE.txt') -Destination (Join-Path $dest 'Microsoft-WebView2-LICENSE.txt') -Force
Copy-Item -LiteralPath (Join-Path $sdk 'NOTICE.txt') -Destination (Join-Path $dest 'Microsoft-WebView2-NOTICE.txt') -Force
Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'ui') -Destination $dest -Recurse -Force
if (-not $PortableEngine) {
    $stockfish = Join-Path $PSScriptRoot 'engine\stockfish'
    $engineDestination = Join-Path $dest 'engine'
    New-Item -ItemType Directory -Force -Path $engineDestination | Out-Null
    Copy-Item -LiteralPath (Join-Path $stockfish 'stockfish-windows-x86-64-sse41-popcnt.exe') -Destination (Join-Path $engineDestination 'stockfish.exe') -Force
    Copy-Item -LiteralPath (Join-Path $stockfish 'Copying.txt') -Destination $engineDestination -Force
    Set-Content -LiteralPath (Join-Path $engineDestination 'Stockfish-source.txt') -Value 'https://github.com/official-stockfish/Stockfish/tree/sf_18'
}
if (-not $NoShortcut) {
    $shell = New-Object -ComObject WScript.Shell
    foreach ($folder in @([Environment]::GetFolderPath('Programs'),[Environment]::GetFolderPath('DesktopDirectory'))) {
        $shortcut = $shell.CreateShortcut((Join-Path $folder '西洋棋入门.lnk'))
        $shortcut.TargetPath = $exe
        $shortcut.WorkingDirectory = $dest
        $shortcut.Description = '离线学习西洋棋基础规则'
        $shortcut.Save()
    }
}
Write-Output $exe
