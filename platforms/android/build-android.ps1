param([string]$Sdk,[string]$Java)
$ErrorActionPreference='Stop'
$root=(Resolve-Path (Join-Path $PSScriptRoot '../..')).Path
$cache=Join-Path $env:LOCALAPPDATA 'ChessBasics/BuildTools'
if(!$Sdk){$Sdk=Join-Path $cache 'AndroidSdk'}
if(!$Java){$Java=(Get-ChildItem $cache -Directory -Filter 'jdk-17*' | Select-Object -First 1).FullName}
$tools=(Get-ChildItem (Join-Path $Sdk 'build-tools') -Filter 'aapt2.exe' -Recurse | Select-Object -First 1).DirectoryName
$android=(Get-ChildItem (Join-Path $Sdk 'platforms') -Filter 'android.jar' -Recurse | Select-Object -First 1).FullName
$out=Join-Path $root 'releases'
$work=Join-Path $env:TEMP ('chess-android-'+[guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Force $out,(Join-Path $work 'classes'),(Join-Path $work 'apk'),(Join-Path $work 'assets'),(Join-Path $work 'res/drawable') | Out-Null
try{
 $env:JAVA_HOME=$Java
 $env:PATH=(Join-Path $Java 'bin')+';'+$env:PATH
 function run($file,$arguments){
   & $file @arguments
   if($LASTEXITCODE){throw "Android build failed: $file ($LASTEXITCODE)"}
 }
 Copy-Item (Join-Path $root 'branding/android.png') (Join-Path $work 'res/drawable/chess_icon.png')
 Copy-Item (Join-Path $root 'ui') (Join-Path $work 'assets') -Recurse
 $assetRoot=Join-Path $work 'assets/ui'
 # Lower logical assignments for WebView 83 without bundling classic global scripts.
 $esbuild=Join-Path $cache 'esbuild.exe'
 foreach($src in Get-ChildItem -LiteralPath (Join-Path $root 'ui') -File -Filter '*.js'){
   if(!([IO.File]::ReadAllText($src.FullName) -match '\?\?=|\|\|=|&&=')){continue}
   $name=$src.Name
   $dest=Join-Path $assetRoot $name
   run $esbuild @((Join-Path $root "ui/$name"),'--target=chrome83','--charset=utf8',"--outfile=$dest")
 }
 Copy-Item (Join-Path $PSScriptRoot 'webview-compat.js') $assetRoot
 $index=Join-Path $assetRoot 'index.html'
 $html=[IO.File]::ReadAllText($index).Replace('<script defer src="vendor/chessground.js">','<script defer src="webview-compat.js"></script><script defer src="vendor/chessground.js">')
 [IO.File]::WriteAllText($index,$html,[Text.UTF8Encoding]::new($false))
 # Ship a non-WASM worker for older WebViews without relaxing the content policy.
 $archivePath=Join-Path $cache 'stockfish-18.0.0.tgz'
 if((Get-FileHash $archivePath).Hash -ne '9DB3D26F3212C0F1E81CE4ACFB04D9F7FCE7997B7E396F645E9CB2FA675FA07D'){throw 'Stockfish package checksum mismatch'}
 run 'tar.exe' @('-xf',$archivePath,'-C',$work,'package/src/stockfish-18-asm.js')
 Copy-Item (Join-Path $work 'package/src/stockfish-18-asm.js') (Join-Path $assetRoot 'engine')
 Get-ChildItem -LiteralPath $assetRoot -File -Filter '*.md' | Where-Object Name -Match '[^\x00-\x7f]' |
   Rename-Item -NewName 'asset-licenses.md'
 Copy-Item (Join-Path $PSScriptRoot 'AndroidManifest.xml'),(Join-Path $PSScriptRoot 'MainActivity.java') -Destination $work
 $resources=Join-Path $work 'res.zip'
 run (Join-Path $tools 'aapt2.exe') @('compile','--dir',(Join-Path $work 'res'),'-o',$resources)
 $unsigned=Join-Path $work 'unsigned.apk'
 run (Join-Path $tools 'aapt2.exe') @('link','-I',$android,'--manifest',(Join-Path $work 'AndroidManifest.xml'),'-o',$unsigned,$resources)
 $classes=Join-Path $work 'classes'
 run (Join-Path $Java 'bin/javac.exe') @('--release','8','-classpath',$android,'-d',$classes,(Join-Path $work 'MainActivity.java'))
 $classFiles=@(Get-ChildItem $classes -Filter '*.class' -Recurse | ForEach-Object FullName)
 run (Join-Path $tools 'd8.bat') (@('--lib',$android,'--min-api','24','--output',(Join-Path $work 'apk'))+$classFiles)
 # On Windows, AAPT2 can write backslashes into nested asset names. Android needs ZIP paths with forward slashes.
 run (Join-Path $Java 'bin/jar.exe') @('uf',$unsigned,'-C',(Join-Path $work 'apk'),'classes.dex','-C',$work,'assets')
 Add-Type -AssemblyName System.IO.Compression.FileSystem
 $archive = [IO.Compression.ZipFile]::OpenRead($unsigned)
 try {
   if ($archive.Entries | Where-Object { $_.FullName.Contains('\') }) {
     throw 'The Android archive contains invalid asset paths.'
   }
   foreach ($entry in @('classes.dex','assets/ui/index.html','assets/ui/webview-compat.js','assets/ui/lesson-rules.js','assets/ui/opening-import-worker.js','assets/ui/opening-core.js','assets/ui/endgames.js','assets/ui/endgame-data.js','assets/ui/css/endgames.css','assets/ui/vendor/puzzles.js',
       'assets/ui/engine/stockfish-18-asm.js','assets/ui/engine/stockfish-18-lite-single.js','assets/ui/engine/stockfish-18-lite-single.wasm')) {
     if (!$archive.GetEntry($entry)) { throw "The Android archive is missing $entry." }
   }
 } finally { $archive.Dispose() }
 $aligned=Join-Path $work 'aligned.apk'
 run (Join-Path $tools 'zipalign.exe') @('-f','4',$unsigned,$aligned)
 $key=Join-Path $cache 'chess-basics-local-test.jks'
 if(!(Test-Path -LiteralPath $key)){
   run (Join-Path $Java 'bin/keytool.exe') @('-genkeypair','-keystore',$key,'-storepass','android','-keypass','android','-alias','chessbasics','-keyalg','RSA','-validity','10000','-dname','CN=Chess Basics Test Build')
 }
 $version=([xml](Get-Content (Join-Path $work 'AndroidManifest.xml') -Raw)).manifest.GetAttribute('versionName','http://schemas.android.com/apk/res/android')
 $output=Join-Path $out "ChessBasics-$version-android.apk"
 run (Join-Path $tools 'apksigner.bat') @('sign','--ks',$key,'--ks-pass','pass:android','--out',$output,$aligned)
 run (Join-Path $tools 'apksigner.bat') @('verify','--verbose',$output)
 Get-Item $output
}finally{
 if((Split-Path (Resolve-Path -LiteralPath $work).Path -Parent) -eq [IO.Path]::GetFullPath($env:TEMP) -and 
    (Split-Path $work -Leaf) -like 'chess-android-*'){Remove-Item -LiteralPath $work -Recurse -Force}
}
