/**
 * Q-Gen Engine: Generator Paket TO Unverified CPNS SKD
 * Menghasilkan paket soal 110 butir (TWK: 30, TIU: 35, TKP: 45) sesuai standar BKN
 */
const fs = require('fs');
const path = require('path');

// Base directories
const rootDir = path.join(__dirname, '..', '..');
const unverifiedDir = path.join(rootDir, 'Bank-Soal', 'unverified');
const websiteDataDir = path.join(rootDir, 'Website', 'data');
const catalogPath = path.join(rootDir, 'Website', 'packages_catalog.js');

// Helper formatting
function formatMarkdown(pkgNum, questions) {
  const pkgStr = String(pkgNum).padStart(2, '0');
  const pkgName = `TO UNVERIFIED SQUAD - PAKET ${pkgStr}`;
  
  let md = `# ${pkgName} (LENGKAP 110 SOAL)\n\n`;
  md += `> Status: **Unverified (Draft Karantina & Kurasi AI - Q-Gen)**\n`;
  md += `> Total Soal: 110 Soal (TWK: 30, TIU: 35, TKP: 45)\n`;
  md += `> Durasi Standar: 100 Menit | Passing Grade: TWK ≥ 65, TIU ≥ 80, TKP ≥ 166\n\n---\n\n`;

  const twkSoal = questions.filter(q => q.kategori === 'TWK');
  const tiuSoal = questions.filter(q => q.kategori === 'TIU');
  const tkpSoal = questions.filter(q => q.kategori === 'TKP');

  // TWK Section
  md += `## Tes Wawasan Kebangsaan (30 Soal)\n\n`;
  twkSoal.forEach(q => {
    md += renderSingleQuestionMd(q);
  });

  // TIU Section
  md += `\n## Tes Intelegensi Umum (35 Soal)\n\n`;
  tiuSoal.forEach(q => {
    md += renderSingleQuestionMd(q);
  });

  // TKP Section
  md += `\n## Tes Karakteristik Pribadi (45 Soal)\n\n`;
  tkpSoal.forEach(q => {
    md += renderSingleQuestionMd(q);
  });

  return md;
}

function renderSingleQuestionMd(q) {
  const letters = ['A', 'B', 'C', 'D', 'E'];
  let block = `### Soal ${q.no} (${q.namaKategori} #${q.noSub || q.no})\n`;
  block += `${q.pertanyaan.replace(/<[^>]+>/g, '')}\n\n`;
  block += `**Pilihan Jawaban:**\n`;
  q.pilihan.forEach((p, idx) => {
    block += `- **${letters[idx]}.** ${p.replace(/<[^>]+>/g, '')}\n`;
  });

  block += `\n<details>\n<summary><b>💡 Kunci & Pembahasan (Klik untuk melihat)</b></summary>\n\n`;
  if (q.kategori === 'TKP') {
    block += `**Rincian Bobot Skor:**\n`;
    if (q.skorDetail) {
      q.skorDetail.forEach((s, idx) => {
        block += `- **${letters[idx]} = Skor ${s}**\n`;
      });
    } else {
      block += `- Kunci Pilihan Terbaik: Opsi ${letters[q.kunci - 1]} (Skor 5)\n`;
    }
  } else {
    block += `**Kunci Jawaban:** ${letters[q.kunci - 1]}\n\n`;
  }
  block += `**Pembahasan:**\n${q.pembahasan.replace(/<[^>]+>/g, '')}\n`;
  block += `</details>\n\n---\n\n`;
  return block;
}

module.exports = {
  unverifiedDir,
  websiteDataDir,
  catalogPath,
  formatMarkdown,
  renderSingleQuestionMd
};
