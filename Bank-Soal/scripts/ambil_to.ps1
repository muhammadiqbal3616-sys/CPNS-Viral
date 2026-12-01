<#
.SYNOPSIS
    Script otomatis untuk mengunduh dan merapikan soal & pembahasan Tryout dari Privat Al Faiz ke Markdown.
.EXAMPLE
    powershell -ExecutionPolicy Bypass -File ambil_to.ps1 -WebUrl "https://casn.privatalfaiz.id/#!/ujian/pembahasan/11581/7518520?i=1896352"
#>

param (
    [string]$WebUrl = "",
    [string]$JadwalUjianID = "",
    [string]$AbsensiID = "",
    [string]$TryoutKuID = "",
    [string]$NamaOutput = "",
    [string]$Token = "emwbP9v4ozauz6D0R17thECvG-VKF3rzOT_Cj7eo6_s0EtY3EMorJntCUM1yYFIdbFg9hojNv1mDEIa72j63aTo1_HSvVxFWi9XJA8FMqgdIY5mV3tp9THPztvVGVMVtYBnM6pq7ugFnHuRMjON0GTsUdIZHzEjZvCchn_gE4Gl6TPKpmf6WDEDCcFeYGm_98MhfNcsJhBX_79oSYClCkmuVqk_UCey1rlMf5bjmu66hGBJQ8VL0tH7TUZfA41KZhQs1Yc11g5LnplE7vRPbe2xflOBCGgH9a14HPQt9t6RH9qUaUQHjpn4eaMT_GjlD5IMje46-iozwW-yrao6XWW03mM1siqQk3owFJXPH46d10gM7oWHCULJceskCPzB4sQeYBDcmM01TlyWWc2YmMl1IUMAevtRXefqI4rGto0_pZTDr5IXQe8V5pMij5TlaYu4pZU2ovbrXtbbqQCjBbC7ZVLdS6SmX5qS4MOUJLhcXo6bVrDQOe5PJcJaK1L2keJkIAh5thKlXC4MoosgfAg",
    [string]$ApiHost = "service90.tryoutsiswa.com"
)

# Parse URL jika diberikan
if (-not [string]::IsNullOrWhiteSpace($WebUrl)) {
    if ($WebUrl -match '/ujian/pembahasan/(\d+)/(\d+)') {
        $JadwalUjianID = $matches[1]
        $AbsensiID = $matches[2]
    }
    if ($WebUrl -match '[?&]i=(\d+)') {
        $TryoutKuID = $matches[1]
    }
}

if ([string]::IsNullOrWhiteSpace($JadwalUjianID) -or [string]::IsNullOrWhiteSpace($AbsensiID)) {
    Write-Error "ID Ujian atau Absensi tidak ditemukan. Harap sertakan -WebUrl yang valid."
    exit 1
}

$apiUrl = "https://${ApiHost}/api/ujian/pembahasan/${JadwalUjianID}?jadwalUjianAbsensiID=${AbsensiID}&tryoutKuID=${TryoutKuID}"
Write-Host "Mengambil data via WebClient: $apiUrl" -ForegroundColor Cyan

$wc = New-Object System.Net.WebClient
$wc.Encoding = [System.Text.Encoding]::UTF8
$wc.Headers.Add("Authorization", "Bearer $Token")
$wc.Headers.Add("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36")

$rawJson = $wc.DownloadString($apiUrl)
$obj = $rawJson | ConvertFrom-Json
$namaPaket = $obj.data.nama
Write-Host "Paket Ditemukan: $namaPaket" -ForegroundColor Green

if ([string]::IsNullOrWhiteSpace($NamaOutput)) {
    # Standarkan format nama file
    $clean = $namaPaket -replace 'TRY OUT', 'TO'
    $NamaOutput = ($clean -replace '[^a-zA-Z0-9]', '_') -replace '_+', '_'
    $NamaOutput = $NamaOutput.Trim('_')
}

$BankSoalDir = Split-Path -Parent $PSScriptRoot
$RawDir = Join-Path $BankSoalDir "raw"
$MarkdownDir = Join-Path $BankSoalDir "markdown"

New-Item -ItemType Directory -Force -Path $RawDir | Out-Null
New-Item -ItemType Directory -Force -Path $MarkdownDir | Out-Null

$rawJsonPath = Join-Path $RawDir "$NamaOutput.json"
[System.IO.File]::WriteAllText($rawJsonPath, $rawJson, [System.Text.Encoding]::UTF8)
Write-Host "Data mentah tersimpan di: $rawJsonPath" -ForegroundColor Green

# Jalankan konversi ke Markdown
$convertScript = Join-Path $PSScriptRoot "convert_to_markdown.ps1"
powershell -ExecutionPolicy Bypass -File $convertScript -JsonPath $rawJsonPath -BaseOutputDir $MarkdownDir
Write-Host "Semua proses selesai untuk: $namaPaket!" -ForegroundColor Cyan
