// Membuat tulisan baru: npm run tulis "Judul tulisan"
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const judul = process.argv.slice(2).join(' ').trim();
const slug = judul.toLowerCase().normalize('NFKD').replace(/[^a-z0-9\s-]/g, '').trim().replace(/[\s-]+/g, '-');
if (!slug) {
  console.error('Tulis judulnya juga, contoh: npm run tulis "Judul tulisan"');
  process.exit(1);
}
const d = new Date();
const tanggal = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
const file = path.join(path.dirname(fileURLToPath(import.meta.url)), 'tulisan', `${slug}.md`);
try {
  await writeFile(file, `---\njudul: ${judul}\ntanggal: ${tanggal}\nringkasan: \ntag: \ndraf: ya\n---\n\nMulai menulis di sini.\n`, { flag: 'wx' });
  console.log(`Dibuat: tulisan/${slug}.md\nHapus baris "draf: ya" kalau sudah siap tayang.`);
} catch (e) {
  console.error(e.code === 'EEXIST' ? `tulisan/${slug}.md sudah ada.` : e.message);
  process.exit(1);
}
