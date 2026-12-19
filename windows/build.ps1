param(
  [Parameter(Mandatory=$true)][string]$Html,
  [string]$Sdk,
  [switch]$Test
)
if (-not $Sdk) {$Sdk = Join-Path $PSScriptRoot 'sdk'}
$ErrorActionPreference='Stop'
$game=(Resolve-Path -LiteralPath $Html).Path
$bin=if ($Test) {'check.exe'} else {'FlyNJUPT.exe'}
$compiler=Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
$files=@('Microsoft.Web.WebView2.Core.dll','Microsoft.Web.WebView2.WinForms.dll','WebView2Loader.dll','NOTICE.txt','LICENSE.txt')
$opts=@('/nologo','/target:winexe','/platform:x64','/optimize+','/codepage:65001',"/out:$PSScriptRoot\$bin","/win32manifest:$PSScriptRoot\app.manifest","/resource:$game,game.html")
foreach($file in $files) {
  $path=(Resolve-Path -LiteralPath (Join-Path $Sdk $file)).Path
  $opts+="/resource:$path,$file"
  if ($file.StartsWith('Microsoft.')) {$opts+="/reference:$path"}
}
if ($Test) {$opts+='/define:TEST'}
$opts+="$PSScriptRoot\Window.cs"
& $compiler @opts
if($LASTEXITCODE -ne 0){throw "Compilation failed: $LASTEXITCODE"}
Get-Item -LiteralPath (Join-Path $PSScriptRoot $bin) | Format-Table Name,Length,LastWriteTime
