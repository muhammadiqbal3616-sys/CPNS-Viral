const fs = require('fs');
const path = require('path');

function parseMarkdownToQuestions(mdText) {
  const questions = [];
  
  // Split by ### Soal
  const blocks = mdText.split(/### Soal\s+/);
  
  for (let i = 1; i < blocks.length; i++) {
    const block = blocks[i];
    
    // Header line: 1 (Tes Wawasan Kebangsaan #1)
    const headerMatch = block.match(/^(\d+)\s*\(([^#]+)#(\d+)\)/);
    if (!headerMatch) continue;

    const no = parseInt(headerMatch[1]);
    const namaKategori = headerMatch[2].trim();
    
    // Extract question body (antara header dan **Pilihan Jawaban:**)
    const qBodyMatch = block.match(/^\d+\s*\([^)]+\)\s*\n([\s\S]*?)\*\*Pilihan Jawaban:\*\*/);
    const qText = qBodyMatch ? qBodyMatch[1].trim() : "";
    const pertanyaan = `<p style="text-align:justify">${qText.replace(/\n\n/g, '<br/>')}</p>`;

    // Extract options
    const optMatch = block.match(/\*\*Pilihan Jawaban:\*\*([\s\S]*?)<details>/);
    const pilihan = [];
    if (optMatch) {
      const optLines = optMatch[1].match(/-\s+\*\*([A-E])\.\*\*\s+(.*)/g);
      if (optLines) {
        optLines.forEach(l => {
          const clean = l.replace(/-\s+\*\*([A-E])\.\*\*\s+/, '').trim();
          pilihan.push(`<p style="text-align:justify">${clean}</p>`);
        });
      }
    }

    // Determine category
    let kategori = 'TWK';
    if (namaKategori.toLowerCase().includes('intelegensi')) kategori = 'TIU';
    if (namaKategori.toLowerCase().includes('karakteristik')) kategori = 'TKP';

    // Extract key & explanation
    let kunci = 1;
    let pembahasan = "";

    if (kategori === 'TKP') {
      // Find option with score 5
      const score5Match = block.match(/-\s+\*\*([A-E])\s*=\s*Skor\s+5\*\*/);
      if (score5Match) {
        kunci = ['A', 'B', 'C', 'D', 'E'].indexOf(score5Match[1]) + 1;
      }
      const detailsMatch = block.match(/<details>([\s\S]*?)<\/details>/);
      pembahasan = detailsMatch ? `<p style="text-align:justify">${detailsMatch[1].trim().replace(/\n\n/g, '<br/>')}</p>` : "";
    } else {
      const keyMatch = block.match(/\*\*Kunci Jawaban:\*\*\s*([A-E])/);
      if (keyMatch) {
        kunci = ['A', 'B', 'C', 'D', 'E'].indexOf(keyMatch[1]) + 1;
      }
      const pMatch = block.match(/\*\*Pembahasan:\*\*([\s\S]*?)<\/details>/);
      pembahasan = pMatch ? `<p style="text-align:justify">${pMatch[1].trim().replace(/\n\n/g, '<br/>')}</p>` : "";
    }

    questions.push({
      id: 910000 + no,
      no: no,
      kategori: kategori,
      namaKategori: namaKategori,
      pertanyaan: pertanyaan,
      pilihan: pilihan,
      kunci: kunci,
      pembahasan: pembahasan,
      isVerified: false
    });
  }

  return questions;
}

const mdPath = path.join(__dirname, '..', 'unverified', 'TO_UNVERIFIED_PAKET_01', 'LENGKAP_110_SOAL.md');
const mdContent = fs.readFileSync(mdPath, 'utf8');
const questions = parseMarkdownToQuestions(mdContent);

console.log(`Parsed ${questions.length} questions from Markdown.`);

const outJsonPath = path.join(__dirname, '..', '..', 'Website', 'data', 'TO_UNVERIFIED_PAKET_01.json');
fs.writeFileSync(outJsonPath, JSON.stringify(questions, null, 2), 'utf8');
console.log(`Saved 110 questions to ${outJsonPath}`);
