$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
function Resize-Png($source,$size){
    $image=[Drawing.Image]::FromFile($source)
    $bitmap=[Drawing.Bitmap]::new($size,$size)
    $graphics=[Drawing.Graphics]::FromImage($bitmap)
    $stream=[IO.MemoryStream]::new()
    try {
        $graphics.InterpolationMode=[Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
        $graphics.DrawImage($image,0,0,$size,$size)
        $bitmap.Save($stream,[Drawing.Imaging.ImageFormat]::Png)
        return ,$stream.ToArray()
    } finally { $graphics.Dispose();$bitmap.Dispose();$image.Dispose();$stream.Dispose() }
}
$desktop=Join-Path $PSScriptRoot 'desktop.png'
$mobile=Join-Path $PSScriptRoot 'mobile-master.png'
if(!(Test-Path -LiteralPath $mobile)){$mobile=$desktop}
[IO.File]::WriteAllBytes((Join-Path $PSScriptRoot 'android.png'),(Resize-Png $mobile 512))
[IO.File]::WriteAllBytes((Join-Path $PSScriptRoot 'linux.png'),(Resize-Png $desktop 256))
[IO.File]::WriteAllBytes((Join-Path $PSScriptRoot '../ui/images/chess-basics.png'),(Resize-Png $desktop 256))
$sizes=@(16,24,32,48,64,128,256)
$images=@(foreach($size in $sizes){[pscustomobject]@{Size=$size;Bytes=(Resize-Png $desktop $size)}})
$ico=[IO.BinaryWriter]::new([IO.File]::Create((Join-Path $PSScriptRoot 'ChessBasics.ico')))
try{
 $ico.Write([uint16]0);$ico.Write([uint16]1);$ico.Write([uint16]$images.Count)
 $offset=6+16*$images.Count
 foreach($image in $images){
   $side=[byte]($image.Size%256)
   $ico.Write($side);$ico.Write($side);$ico.Write([byte]0);$ico.Write([byte]0)
   $ico.Write([uint16]1);$ico.Write([uint16]32)
   $ico.Write([uint32]$image.Bytes.Length);$ico.Write([uint32]$offset)
   $offset+=$image.Bytes.Length
 }
 foreach($image in $images){$ico.Write([byte[]]$image.Bytes)}
}finally{$ico.Dispose()}
