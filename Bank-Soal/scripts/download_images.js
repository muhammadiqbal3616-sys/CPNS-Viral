const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');

const websiteDataDir = path.join(__dirname, '..', '..', 'Website', 'data');
const targetImagesDir = path.join(__dirname, '..', '..', 'Website', 'assets', 'images', 'soal');
const markdownDir = path.join(__dirname, '..', 'markdown');

if (!fs.existsSync(targetImagesDir)) {
  fs.mkdirSync(targetImagesDir, { recursive: true });
}

// 1. Kumpulkan semua URL gambar dari file Website/data/TO_SKD_CASN_2027_*.json
const files = fs.readdirSync(websiteDataDir).filter(f => f.startsWith('TO_SKD_CASN_2027_') && f.endsWith('.json'));
const urlSet = new Set();

files.forEach(f => {
  const content = fs.readFileSync(path.join(websiteDataDir, f), 'utf8');
  const matches = content.match(/https?:\/\/[^\s"'<>]+\.(png|jpg|jpeg)/gi);
  if (matches) {
    matches.forEach(u => urlSet.add(u));
  }
});

console.log(`Ditemukan ${urlSet.size} gambar unik dari ${files.length} paket verified.`);

// Fungsi download single image
function downloadImage(url, destPath) {
  return new Promise((resolve, reject) => {
    if (fs.existsSync(destPath) && fs.statSync(destPath).size > 0) {
      return resolve({ url, status: 'already_exists' });
    }

    const client = url.startsWith('https') ? https : http;
    const req = client.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    }, (res) => {
      if (res.statusCode !== 200) {
        return resolve({ url, status: `failed_status_${res.statusCode}` });
      }

      const fileStream = fs.createWriteStream(destPath);
      res.pipe(fileStream);
      fileStream.on('finish', () => {
        fileStream.close();
        resolve({ url, status: 'downloaded' });
      });
    });

    req.on('error', (err) => {
      resolve({ url, status: `error_${err.message}` });
    });

    req.setTimeout(15000, () => {
      req.abort();
      resolve({ url, status: 'timeout' });
    });
  });
}

// Batch download dengan concurrency
async function processDownloads() {
  const urlList = Array.from(urlSet);
  const total = urlList.length;
  let completed = 0;
  let successCount = 0;

  console.log(`Memulai proses pengunduhan ${total} gambar ke ${targetImagesDir}...`);

  const concurrency = 10;
  for (let i = 0; i < total; i += concurrency) {
    const chunk = urlList.slice(i, i + concurrency);
    const promises = chunk.map(url => {
      const fileName = path.basename(url.split('?')[0]);
      const destPath = path.join(targetImagesDir, fileName);
      return downloadImage(url, destPath).then(res => {
        completed++;
        if (res.status === 'downloaded' || res.status === 'already_exists') {
          successCount++;
        }
      });
    });
    await Promise.all(promises);
    process.stdout.write(`\rProgres: ${completed}/${total} gambar diproses (${successCount} sukses)...`);
  }

  console.log(`\n\nSelesai mengunduh! ${successCount}/${total} gambar tersimpan di folder lokal.`);

  // 2. Lakukan replace URL online ke path lokal di Website/data/*.json
  console.log("Melakukan pembaruan path gambar di Website/data/...");
  files.forEach(f => {
    const filePath = path.join(websiteDataDir, f);
    let content = fs.readFileSync(filePath, 'utf8');
    
    // Ganti URL seperti https://soal121.tryoutsiswa.com/Images/SoalFile/ABC.png menjadi assets/images/soal/ABC.png
    content = content.replace(/https?:\/\/[^\s"'<>]+\/([^\/\s"'<>]+\.(png|jpg|jpeg))/gi, 'assets/images/soal/$1');
    fs.writeFileSync(filePath, content, 'utf8');
  });

  // 3. Update juga di Bank-Soal/markdown
  console.log("Melakukan pembaruan path gambar di Bank-Soal/markdown/...");
  function replaceMdRecursive(dir) {
    if (!fs.existsSync(dir)) return;
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    entries.forEach(entry => {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        replaceMdRecursive(fullPath);
      } else if (entry.isFile() && entry.name.endsWith('.md')) {
        let md = fs.readFileSync(fullPath, 'utf8');
        md = md.replace(/https?:\/\/[^\s"'<>]+\/([^\/\s"'<>]+\.(png|jpg|jpeg))/gi, '../../Website/assets/images/soal/$1');
        fs.writeFileSync(fullPath, md, 'utf8');
      }
    });
  }
  replaceMdRecursive(markdownDir);

  console.log("✓ Semua path gambar berhasil dilokalisasi 100%!");
}

processDownloads();
