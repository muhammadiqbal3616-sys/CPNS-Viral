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
    [string]$Token = "m3fO45miu9CuIe93j2I2-aV0njen4GzkZWEFqeGw-ksS38M9WE-ZhFTDldZyRNoSAq0MP09gleSbD4EEwAQvsEc88CS8mr7fh8r6I1KAKAIGCHs8eLcFrpjIrCOlT0oU-hxE393hiKrsghoOMxEIoA3PpJOug75SHkf4oLa6zAqng-BuR1xJrGYZpl8oKTiLVEMp0MLo5y8hE_DLTgYxI7QYjmWJER73aoT6PCD2odn4ap3u_gOKg48P7qus9tUI546iUx4yicM-7ElgKjO3PZxxhlAj8DBiRnlNjxwl9psBY0paBevmNqEGRrUNxbA-6_6QMqWfCANU-PHAsyQh90h35FmkElrUmZ8YdGe3H0Gp-UXafzPxvGrUn4jB4Vn2Nv52vr8utuU35YQuFp1UoQi000rgcTgK8rJp6QecrsYs37412PG2hw9QrWGw5D6AkRRRNqZtkHAuQVgM-4re0AnPaN7fJBo43sHv2gWxCBjirOdeKkqfmV2TRrExWDD8ezKjPXp0HSBA7oP5Y22Zn5KAf_eIAPAGn9t2uTiyfHs"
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

$apiUrl = "https://service26.tryoutsiswa.com/api/ujian/pembahasan/${JadwalUjianID}?jadwalUjianAbsensiID=${AbsensiID}&tryoutKuID=${TryoutKuID}"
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
