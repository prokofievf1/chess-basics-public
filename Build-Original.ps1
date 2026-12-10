$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
function Messages($category) {
    $out = @{}
    foreach ($path in @("upstream/translation/source/$category.xml","upstream/translation/dest/$category/zh-CN.xml")) {
        [xml]$doc = Get-Content -Raw -Encoding UTF8 $path
        foreach ($node in $doc.resources.string) {
            $out[$node.name] = $node.InnerText.Replace('\n',[string][char]10).Replace("\'","'").Replace('\"','"')
        }
    }
    return $out
}
$data = @{ learn = (Messages 'learn'); site = (Messages 'site') }
$data.site = @{ menu = $data.site.menu; yourScore = $data.site.yourScore }
$runtime = Get-Content integration/i18n.js -Raw -Encoding UTF8
$js = 'const learnMessages = ' + ($data | ConvertTo-Json -Compress -Depth 4) + ';' + [char]10 + $runtime
[IO.File]::WriteAllText((Join-Path $PWD 'ui/vendor/learn-i18n.js'),$js,[Text.UTF8Encoding]::new($false))
$esbuild = Join-Path $env:LOCALAPPDATA 'ChessBasics/BuildTools/esbuild.exe'
$aliases = @{
    'lib'='integration/adapters.ts'; 'lib/prefs'='integration/adapters.ts'; 'lib/device'='integration/adapters.ts'
    'lib/game'='integration/adapters.ts'; 'lib/game/ground'='integration/adapters.ts'; 'lib/storage'='integration/adapters.ts'; 'lib/xhr'='integration/adapters.ts'
    'lib/view'='integration/view.ts'; 'lib/view/userLink'='integration/adapters.ts'
    'lib/licon'='upstream/ui/lib/src/licon.ts'; 'lib/pubsub'='upstream/ui/lib/src/pubsub.ts'
    'lib/algo'='upstream/ui/lib/src/algo.ts'; 'lib/i18n'='upstream/ui/lib/src/i18n.ts'
    'snabbdom'='upstream/snabbdom-3.5.1/src/index.ts'
    'chessops'='upstream/chessops-0.15.1/src/index.ts'; 'chessops/compat'='upstream/chessops-0.15.1/src/compat.ts'
    'chessops/fen'='upstream/chessops-0.15.1/src/fen.ts'; 'chessops/san'='upstream/chessops-0.15.1/src/san.ts'
    'chessops/variant'='upstream/chessops-0.15.1/src/variant.ts'; '@badrap/result'='upstream/badrap-result/src/index.ts'
    '@lichess-org/chessground'='upstream/chessground-10.4.2/src/chessground.ts'
    '@lichess-org/chessground/util'='upstream/chessground-10.4.2/src/util.ts'
    'offline/rules'='integration/rulePanel.ts'; 'offline/curriculum'='integration/curriculum.ts'
}
$argsForBuild = $aliases.GetEnumerator() | ForEach-Object { '--alias:' + $_.Key + '=./' + $_.Value }
& $esbuild integration/start.ts --bundle --format=iife --target=es2021 --outfile=ui/vendor/learn-original.js @argsForBuild
if ($LASTEXITCODE -ne 0) { throw 'Original Learn build failed' }
