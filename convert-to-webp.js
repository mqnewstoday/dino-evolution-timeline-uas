import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const targetDir = './public/assets/img';
const backupDir = './png-backups';

if (!fs.existsSync(backupDir)) {
  fs.mkdirSync(backupDir, { recursive: true });
}

async function convertDir(dirPath) {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      await convertDir(fullPath);
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.png')) {
      const relativePath = path.relative(targetDir, fullPath);
      const destWebp = fullPath.replace(/\.png$/i, '.webp');
      const backupPath = path.join(backupDir, relativePath);
      const backupSubdir = path.dirname(backupPath);

      if (!fs.existsSync(backupSubdir)) {
        fs.mkdirSync(backupSubdir, { recursive: true });
      }

      console.log(`Converting: ${relativePath} -> WebP...`);
      try {
        await sharp(fullPath)
          .webp({ quality: 80 })
          .toFile(destWebp);
        
        // Move original PNG to backup
        fs.renameSync(fullPath, backupPath);
        console.log(`Success and backed up to ${backupPath}`);
      } catch (err) {
        console.error(`Error converting ${relativePath}:`, err);
      }
    }
  }
}

async function run() {
  console.log('Starting WebP conversion...');
  await convertDir(targetDir);
  console.log('All conversions complete!');
}

run();
