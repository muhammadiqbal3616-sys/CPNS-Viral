const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..', '..');
const WEBSITE_DIR = path.join(ROOT_DIR, 'Website');
const MOBILE_DIR = path.resolve(__dirname, '..');
const WWW_DIR = path.join(MOBILE_DIR, 'www');
const SRC_DIR = path.join(MOBILE_DIR, 'src');

console.log('🔄 Memulai sinkronisasi aset dari Website ke Mobile (www)...');

if (!fs.existsSync(WWW_DIR)) {
  fs.mkdirSync(WWW_DIR, { recursive: true });
}

// Helper rekursif copy direktori
function copyDir(src, dest) {
  if (!fs.existsSync(src)) return;
  if (!fs.existsSync(dest)) fs.mkdirSync(dest, { recursive: true });
  const entries = fs.readdirSync(src, { withFileTypes: true });

  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);

    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

// 1. Salin folder-folder pendukung
const foldersToCopy = ['assets', 'katex', 'data'];
for (const folder of foldersToCopy) {
  const src = path.join(WEBSITE_DIR, folder);
  const dest = path.join(WWW_DIR, folder);
  if (fs.existsSync(src)) {
    copyDir(src, dest);
    console.log(`📁 Berhasil menyalin folder: ${folder}`);
  }
}

// 2. Salin file-file individual (HTML, CSS, JS) dari Website/
const files = fs.readdirSync(WEBSITE_DIR);
let countFiles = 0;

for (const file of files) {
  const fullPath = path.join(WEBSITE_DIR, file);
  const stat = fs.statSync(fullPath);
  if (stat.isDirectory()) continue;

  const ext = path.extname(file).toLowerCase();
  
  // Abaikan file server / config internal yang tidak dibutuhkan di client
  if (file === 'server.js' || file === 'package.json' || file === 'package-lock.json' || ext === '.md' || ext === '.sql' || ext === '.bat') {
    continue;
  }

  const destFile = path.join(WWW_DIR, file);

  if (ext === '.html') {
    let content = fs.readFileSync(fullPath, 'utf8');

    // Injeksi mobile-overrides.css jika belum ada
    if (!content.includes('mobile-overrides.css')) {
      content = content.replace('</head>', '  <link rel="stylesheet" href="mobile-overrides.css">\n</head>');
    }

    // Injeksi mobile-bridge.js jika belum ada
    if (!content.includes('mobile-bridge.js')) {
      content = content.replace('</body>', '  <script src="mobile-bridge.js"></script>\n</body>');
    }

    fs.writeFileSync(destFile, content, 'utf8');
  } else {
    fs.copyFileSync(fullPath, destFile);
  }
  countFiles++;
}

// 3. Salin custom mobile files dari Mobile/src/ ke Mobile/www/
if (fs.existsSync(path.join(SRC_DIR, 'mobile-bridge.js'))) {
  fs.copyFileSync(path.join(SRC_DIR, 'mobile-bridge.js'), path.join(WWW_DIR, 'mobile-bridge.js'));
}
if (fs.existsSync(path.join(SRC_DIR, 'mobile-overrides.css'))) {
  fs.copyFileSync(path.join(SRC_DIR, 'mobile-overrides.css'), path.join(WWW_DIR, 'mobile-overrides.css'));
}

console.log(`✅ Sinkronisasi tuntas! ${countFiles} file disiapkan di Mobile/www.`);
