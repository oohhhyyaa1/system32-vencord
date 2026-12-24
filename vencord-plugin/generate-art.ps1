$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Drawing
$art = @(
    @{ file="discord-wallpaper.jpg"; key="discord-wallpaper"; width=2400 },
    @{ file="backiee-320739.jpg"; key="crimson-district"; width=1920 },
    @{ file="red-eyes.png"; key="red-eyes"; width=1024 },
    @{ file="black-hair.jpg"; key="black-hair"; width=1006 },
    @{ file="jx566m.jpg"; key="portrait"; width=1600 },
    @{ file="o556j5.jpg"; key="eye"; width=1600 },
    @{ file="xez8p3.jpg"; key="eye-alt"; width=1600 },
    @{ file="5gd977.jpg"; key="log"; width=1200 },
    @{ file="3lk7o3.jpg"; key="main"; width=1600 },
    @{ file="728lye.png"; key="city"; width=1600 },
    @{ file="qzdogr.jpg"; key="album"; width=600 }
    @{ file="p92d9m.jpg"; key="reze"; width=1600 },
    @{ file="3z7xo3.jpg"; key="city-alt"; width=1600 }
)
$codec = [Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object MimeType -eq "image/jpeg"
$css = "/* Generated from the source images in art/web. */`n:root {`n"
foreach ($entry in $art) {
    $image = [Drawing.Image]::FromFile((Join-Path $PSScriptRoot ("art\web\" + $entry.file)))
    try {
        $height = [int]($image.Height * $entry.width / $image.Width)
        $bitmap = [Drawing.Bitmap]::new($entry.width, $height)
        try {
            $graphics = [Drawing.Graphics]::FromImage($bitmap)
            try {
                $graphics.InterpolationMode = [Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
                $graphics.DrawImage($image, 0, 0, $entry.width, $height)
            } finally { $graphics.Dispose() }
            $parameters = [Drawing.Imaging.EncoderParameters]::new(1)
            $parameters.Param[0] = [Drawing.Imaging.EncoderParameter]::new([Drawing.Imaging.Encoder]::Quality, [long]75)
            $stream = [IO.MemoryStream]::new()
            try {
                $bitmap.Save($stream, $codec, $parameters)
                $encoded = [Convert]::ToBase64String($stream.ToArray())
                $css += "  --art-$($entry.key): url('data:image/jpeg;base64,$encoded');`n"
            } finally { $stream.Dispose(); $parameters.Dispose() }
        } finally { $bitmap.Dispose() }
    } finally { $image.Dispose() }
}
$css += "}`n"
$css += @"
#reze-dashboard .reze-hero-art {
    background-image: linear-gradient(0deg, rgba(20,0,8,.18), transparent 65%), var(--art-portrait);
    background-position: 50% 32%;
}
#reze-dashboard .reze-log-art {
    background-image: linear-gradient(0deg, rgba(8,0,5,.7), transparent 45%), var(--art-log);
    background-position: 48% center;
}
#reze-dashboard .reze-enter {
    background-image: linear-gradient(0deg, #10070e, rgba(16,7,14,.6) 28%, transparent 75%), var(--art-main);
    background-position: 48% center;
}
#reze-dashboard .reze-city-art {
    background-image: linear-gradient(90deg, rgba(70,0,16,.2), transparent), var(--art-city);
}
#reze-dashboard .reze-album {
    background-image: var(--art-album); background-size: cover; background-position: center;
}
#reze-dashboard .reze-album span { visibility: hidden; }
#reze-dashboard .reze-eye-art::before {
    content: ""; position: absolute; inset: 0;
    background-image: linear-gradient(90deg, rgba(35,0,10,.23), transparent 35%, rgba(35,0,10,.23)), var(--reze-eye-primary, var(--art-eye));
    background-size: cover; background-position: center 48%;
    filter: hue-rotate(-22deg) saturate(1.25);
}
#reze-dashboard .reze-eyes.alternate .reze-eye-art::before {
    background-image: var(--reze-eye-alternate, var(--art-eye-alt)); filter: sepia(.22) saturate(1.15);
}
@media (prefers-reduced-motion: no-preference) {
    @keyframes rezeEyeScan { from { transform: scale(1); } to { transform: scale(1.045); } }
    #reze-dashboard .reze-eye-art::before { animation: rezeEyeScan 14s ease-in-out infinite alternate; }
}
"@
[IO.File]::WriteAllText((Join-Path $PSScriptRoot "system32\art.css"), $css, [Text.UTF8Encoding]::new($false))
