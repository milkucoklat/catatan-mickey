// Membuat catatan hari ini: npm run tulis   (atau: npm run tulis "Judul")
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const judul = process.argv.slice(2).join(' ').trim();
const d = new Date();
const tanggal = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
const folder = path.join(path.dirname(fileURLToPath(import.meta.url)), 'tulisan');
for (let n = 1; ; n++) {
  const nama = n === 1 ? `${tanggal}.md` : `${tanggal}-${n}.md`;
  try {
    await writeFile(path.join(folder, nama), judul ? `# ${judul}\n\n` : '', { flag: 'wx' });
    console.log(`Dibuat: tulisan/${nama}`);
    break;
  } catch (e) {
    if (e.code !== 'EEXIST') throw e;
  }
}
