# Erzeugt die App-Icons (192x192 und 512x512 px) als PNG.
# Starten im Projektordner:
#   powershell -ExecutionPolicy Bypass -File tools\make-icons.ps1

Add-Type -AssemblyName System.Drawing

function Neues-Icon([int]$px, [string]$datei) {
    $bmp = New-Object System.Drawing.Bitmap($px, $px)
    $g   = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode     = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit

    # Hintergrund: Indigo (#4f46e5), vollflaechig (maskable-tauglich)
    $pinsel = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 79, 70, 229))
    $g.FillRectangle($pinsel, 0, 0, $px, $px)

    # "42" mittig in Weiss
    $font = New-Object System.Drawing.Font("Segoe UI", ($px * 0.45),
        [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
    $fmt  = New-Object System.Drawing.StringFormat
    $fmt.Alignment     = [System.Drawing.StringAlignment]::Center
    $fmt.LineAlignment = [System.Drawing.StringAlignment]::Center
    $rect = New-Object System.Drawing.RectangleF(0, 0, $px, $px)
    $g.DrawString("42", $font, [System.Drawing.Brushes]::White, $rect, $fmt)

    $g.Dispose()
    $bmp.Save($datei, [System.Drawing.Imaging.ImageFormat]::Png)
    $bmp.Dispose()
    Write-Host "Erstellt: $datei"
}

New-Item -ItemType Directory -Force -Path icons | Out-Null
Neues-Icon 192 "icons\icon-192.png"
Neues-Icon 512 "icons\icon-512.png"
