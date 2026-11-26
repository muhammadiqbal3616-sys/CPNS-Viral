# Script untuk mengonversi JSON Tryout ke format Markdown yang bersih dan rapi
param (
    [string]$JsonPath = "",
    [string]$BaseOutputDir = ""
)

$BankSoalDir = Split-Path -Parent $PSScriptRoot
if ([string]::IsNullOrWhiteSpace($BaseOutputDir)) {
    $BaseOutputDir = Join-Path $BankSoalDir "markdown"
}
if ([string]::IsNullOrWhiteSpace($JsonPath)) {
    $JsonPath = Join-Path $BankSoalDir "raw\TO_SKD_CASN_2027_PART_1.json"
}

function Clean-Html {
    param([string]$html)
    if ([string]::IsNullOrWhiteSpace($html)) { return "" }

    $text = $html

    # Ganti tag img ke markdown image
    $text = [regex]::Replace($text, '<img[^>]*src=["'']([^"'']+)["''][^>]*>', "`n`n![](`$1)`n`n")
    
    # Ganti tag br
    $text = [regex]::Replace($text, '<br\s*/?>', "`n")
    
    # Ganti bold & italic
    $text = [regex]::Replace($text, '<strong>(.*?)</strong>', '**$1**')
    $text = [regex]::Replace($text, '<b>(.*?)</b>', '**$1**')
    $text = [regex]::Replace($text, '<em>(.*?)</em>', '*$1*')
    $text = [regex]::Replace($text, '<i>(.*?)</i>', '*$1*')
    
    # Hapus sisa tag HTML lainnya
    $text = [regex]::Replace($text, '<[^>]+>', '')
    
    # Ganti HTML entities umum
    $text = $text.Replace('&nbsp;', ' ')
    $text = $text.Replace('&quot;', '"')
    $text = $text.Replace('&amp;', '&')
    $text = $text.Replace('&lt;', '<')
    $text = $text.Replace('&gt;', '>')
    $text = $text.Replace('&hellip;', '...')
    $text = $text.Replace('&ndash;', '-')
    $text = $text.Replace('&mdash;', '--')
    $text = $text.Replace('&times;', 'x')
    $text = $text.Replace('&divide;', ':')
    $text = $text.Replace('&ne;', '≠')
    $text = $text.Replace('&le;', '≤')
    $text = $text.Replace('&ge;', '≥')
    $text = $text.Replace('&bull;', '•')

    # Bersihkan LaTeX tags bawaan web
    $text = [regex]::Replace($text, '\\\\\(', '$')
    $text = [regex]::Replace($text, '\\\\\)', '$')
    $text = [regex]::Replace($text, '\\\(', '$')
    $text = [regex]::Replace($text, '\\\)', '$')
    $text = [regex]::Replace($text, '\\\\', ' ')
    
    # Rapikan whitespace
    $text = [regex]::Replace($text, '(?m)^\s+', '')
    $text = [regex]::Replace($text, '\n{3,}', "`n`n")
    return $text.Trim()
}

$raw = Get-Content $JsonPath -Raw -Encoding UTF8 | ConvertFrom-Json
$paketNama = $raw.data.nama
Write-Host "Memproses: $paketNama"

# Tentukan subfolder output dari nama file atau nama paket
$folderName = [System.IO.Path]::GetFileNameWithoutExtension($JsonPath)
$targetDir = Join-Path $BaseOutputDir $folderName
New-Item -ItemType Directory -Force -Path $targetDir | Out-Null

$globalNomor = 1
$opsiHuruf = @('A', 'B', 'C', 'D', 'E')

$fullMarkdown = @()
$fullMarkdown += "# $paketNama"
$fullMarkdown += "`n> Total Soal: 110 Soal (TWK: 30, TIU: 35, TKP: 45)"
$fullMarkdown += "> Sumber: Privat Al Faiz`n"
$fullMarkdown += "---`n"

foreach ($pelajaran in $raw.data.ujianPelajaran) {
    $namaPelajaran = $pelajaran.namaPelajaran
    $fullMarkdown += "## $namaPelajaran`n"
    
    $subtestMarkdown = @()
    $subtestMarkdown += "# $paketNama - $namaPelajaran`n"

    $noDalamSubtest = 1
    foreach ($s in $pelajaran.dataSoal) {
        $pertanyaan = Clean-Html $s.pertanyaan
        $pembahasan = Clean-Html $s.pembahasan
        $kunciIdx = $s.jawabanBenar - 1
        $kunciStr = if ($kunciIdx -ge 0 -and $kunciIdx -lt 5) { $opsiHuruf[$kunciIdx] } else { "-" }

        $soalBlock = @()
        $soalBlock += "### Soal $globalNomor ($namaPelajaran #$noDalamSubtest)"
        $soalBlock += "$pertanyaan`n"

        $soalBlock += "**Pilihan Jawaban:**"
        for ($i = 0; $i -lt 5; $i++) {
            $prop = "pilihan" + ($i + 1)
            $teksOpsi = Clean-Html $s.$prop
            if (-not [string]::IsNullOrWhiteSpace($teksOpsi)) {
                $huruf = $opsiHuruf[$i]
                $soalBlock += "- **$huruf.** $teksOpsi"
            }
        }

        $soalBlock += "`n<details>"
        $soalBlock += "<summary><b>💡 Kunci & Pembahasan (Klik untuk melihat)</b></summary>`n"
        $soalBlock += "**Kunci Jawaban:** $kunciStr`n"
        $soalBlock += "**Pembahasan:**"
        $soalBlock += "$pembahasan`n"
        if (-not [string]::IsNullOrWhiteSpace($s.urlVideo)) {
            $soalBlock += "**Video Pembahasan:** [Tonton Video](" + $s.urlVideo + ")`n"
        }
        $soalBlock += "</details>`n"
        $soalBlock += "---`n"

        $fullMarkdown += ($soalBlock -join "`n")
        $subtestMarkdown += ($soalBlock -join "`n")

        $globalNomor++
        $noDalamSubtest++
    }

    # Simpan per subtes
    $subtestFileName = ($namaPelajaran -replace '\s+', '_') + ".md"
    $subtestFilePath = Join-Path $targetDir $subtestFileName
    $subtestMarkdown -join "`n" | Set-Content -Path $subtestFilePath -Encoding UTF8
    Write-Host "Berhasil membuat file per-subtes: $subtestFilePath"
}

# Simpan full 110 soal
$fullFilePath = Join-Path $targetDir "LENGKAP_110_SOAL.md"
$fullMarkdown -join "`n" | Set-Content -Path $fullFilePath -Encoding UTF8
Write-Host "Berhasil membuat file full: $fullFilePath"
