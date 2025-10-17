# Установка кодировки для корректной работы с кириллицей
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

$projectDir = ".\mywodt"
$outputZip = ".\mywod-deploy.zip"

Write-Host "Creating project archive..." -ForegroundColor Yellow

if (Test-Path $outputZip) {
    Remove-Item $outputZip -Force
}

$filesToInclude = @(
    "app",
    "prisma",
    "public",
    "middleware.ts",
    "next.config.ts",
    "package.json",
    "package-lock.json",
    "tsconfig.json",
    "postcss.config.mjs",
    "eslint.config.mjs",
    "ecosystem.config.js",
    ".gitignore"
)

$paths = @()
foreach ($item in $filesToInclude) {
    $fullPath = Join-Path $projectDir $item
    if (Test-Path $fullPath) {
        Write-Host "Found: $item" -ForegroundColor Gray
        $paths += $fullPath
    } else {
        Write-Host "Missing: $item" -ForegroundColor Red
    }
}

Write-Host "Total files to archive: $($paths.Count)" -ForegroundColor Cyan

if ($paths.Count -eq 0) {
    Write-Host "No files found to archive!" -ForegroundColor Red
    exit 1
}

Compress-Archive -Path $paths -DestinationPath $outputZip -CompressionLevel Optimal

Write-Host "Archive created successfully!" -ForegroundColor Green
Write-Host "Location: $outputZip" -ForegroundColor Cyan

if (Test-Path $outputZip) {
    $fileSize = (Get-Item $outputZip).Length / 1MB
    Write-Host "File size: ${fileSize:F2} MB" -ForegroundColor Gray
} else {
    Write-Host "Archive file not found after creation!" -ForegroundColor Red
}
