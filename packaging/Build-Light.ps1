param([string]$Version='1.22.5')
$ErrorActionPreference='Stop'
$root=(Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$cache=Join-Path $env:LOCALAPPDATA 'ChessBasics/BuildTools'
$compiler=Join-Path $cache 'InnoSetup-6.7.3/ISCC.exe'
$bootstrap=Join-Path $cache 'MicrosoftEdgeWebview2Setup.exe'
if(!(Test-Path -LiteralPath $bootstrap)){
    & curl.exe -fsSL 'https://go.microsoft.com/fwlink/p/?LinkId=2124703' -o $bootstrap
    if($LASTEXITCODE){throw 'Cannot acquire the Microsoft WebView2 bootstrapper.'}
}
$signature=Get-AuthenticodeSignature -LiteralPath $bootstrap
if($signature.Status -ne 'Valid' -or $signature.SignerCertificate.Subject -notmatch 'Microsoft Corporation'){
    throw 'The WebView2 bootstrapper signature is invalid.'
}
$work=Join-Path $env:TEMP ('chessbasics-light-'+[Guid]::NewGuid().ToString('N'))
try{
    & (Join-Path $root 'Install.ps1') -NoShortcut -PortableEngine -OutputDirectory $work
    $out=Join-Path $root 'releases'
    New-Item -ItemType Directory -Force $out | Out-Null
    $icon=Join-Path $root 'branding/ChessBasics.ico'
    $script=Join-Path $PSScriptRoot 'ChessBasics.iss'
    & $compiler "/DPayloadDir=$work" "/DRuntimeInstaller=$bootstrap" "/DReleaseDir=$out" "/DReleaseVersion=$Version" "/DSetupIcon=$icon" '/DOutputSuffix=-Lite' $script
    if($LASTEXITCODE){throw 'Windows installer compilation failed.'}
}finally{
    if((Test-Path -LiteralPath $work) -and (Split-Path (Resolve-Path -LiteralPath $work).Path -Parent) -eq [IO.Path]::GetFullPath($env:TEMP) -and (Split-Path $work -Leaf) -like 'chessbasics-light-*'){
        Remove-Item -LiteralPath $work -Recurse -Force
    }
}
