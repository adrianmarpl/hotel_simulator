# Sklada zdjecie referencyjne (gora) i zrzut z Unreala (dol) w jeden obraz.
# Uzycie: powershell -File Scripts/porownanie.ps1 -Zdjecie <jpg> -Zrzut <png> -Wynik <jpg>
param([Parameter(Mandatory)][string]$Zdjecie, [Parameter(Mandatory)][string]$Zrzut, [Parameter(Mandatory)][string]$Wynik, [int]$Szerokosc = 1400)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$a = [System.Drawing.Image]::FromFile($Zdjecie); $b = [System.Drawing.Image]::FromFile($Zrzut)
try {
  $ha = [int]($a.Height * $Szerokosc / $a.Width); $hb = [int]($b.Height * $Szerokosc / $b.Width)
  $c = New-Object System.Drawing.Bitmap($Szerokosc, ($ha + $hb + 8)); $g = [System.Drawing.Graphics]::FromImage($c)
  $g.InterpolationMode = 'HighQualityBicubic'; $g.Clear([System.Drawing.Color]::White)
  $g.DrawImage($a, 0, 0, $Szerokosc, $ha); $g.DrawImage($b, 0, ($ha + 8), $Szerokosc, $hb)
  $c.Save($Wynik, [System.Drawing.Imaging.ImageFormat]::Jpeg); $g.Dispose(); $c.Dispose()
} finally { $a.Dispose(); $b.Dispose() }
