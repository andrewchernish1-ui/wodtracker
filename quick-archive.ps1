Set-Location "D:\ВЕБ-сервис (лидерборд)\mywodt"

$outputZip = "..\mywod-deploy.zip"

Write-Host "Creating archive from mywodt folder..." -ForegroundColor Yellow

if (Test-Path $outputZip) {
    Remove-Item $outputZip -Force
}

# Архивируем все кроме исключенных папок
$exclude = @("node_modules", ".next", ".git", "logs")
$files = Get-ChildItem -Path . -Recurse | Where-Object {
    $include = $true
    foreach ($ex in $exclude) {
        if ($_.FullName -like "*\$ex\*" -or $_.FullName -like "*\$ex") {
            $include = $false
            break
        }
    }
    $include -and (-not $_.PSIsContainer) -and ($_.Name -ne ".env")
}

$tempFolder = "..\mywod-temp"
if (Test-Path $tempFolder) {
    Remove-Item $tempFolder -Recurse -Force
}
New-Item -ItemType Directory -Path $tempFolder | Out-Null

foreach ($file in $files) {
    $relativePath = $file.FullName.Substring((Get-Location).Path.Length + 1)
    $targetPath = Join-Path $tempFolder $relativePath
    $targetDir = Split-Path $targetPath -Parent
    
    if (!(Test-Path $targetDir)) {
        New-Item -ItemType Directory -Path $targetDir -Force | Out-Null
    }
    
    Copy-Item $file.FullName -Destination $targetPath -Force
}

Compress-Archive -Path "$tempFolder\*" -DestinationPath $outputZip -CompressionLevel Optimal

Remove-Item $tempFolder -Recurse -Force

Write-Host "Archive created!" -ForegroundColor Green
Write-Host "Location: $(Resolve-Path $outputZip)" -ForegroundColor Cyan
