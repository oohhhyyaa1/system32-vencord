$ErrorActionPreference = "Stop"
& node (Join-Path $PSScriptRoot "generate-art.cjs")
if ($LASTEXITCODE -ne 0) { throw "WebP artwork generation failed." }
