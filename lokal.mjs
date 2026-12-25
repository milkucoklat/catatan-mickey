// Melihat blog di laptop: npm run lokal. Situs dibangun ulang setiap ada file yang berubah.
import { createServer } from 'node:http';
import { watch } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from './build.mjs';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const HASIL = path.join(ROOT, 'hasil');
const PORT = Number(process.env.PORT) || 4321;
const url = `http://localhost:${PORT}`;
const JENIS = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.xml': 'application/xml; charset=utf-8',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.avif': 'image/avif',
};

let antrean = Promise.resolve();
const bangun = () =>
  (antrean = antrean.then(() => build({ url })).then(
    (n) => console.log(`${n} tulisan siap. Buka ${url}`),
    (e) => console.error(`Gagal: ${e.message}`),
  ));
await bangun();

let jeda;
for (const f of ['tulisan', 'halaman', 'gambar', 'gaya.css', 'pengaturan.json'])
  watch(path.join(ROOT, f), () => {
    clearTimeout(jeda);
    jeda = setTimeout(bangun, 150);
  });

createServer(async (req, res) => {
  const kirim = (kode, isi, jenis) => res.writeHead(kode, { 'content-type': jenis, 'cache-control': 'no-store' }).end(isi);
  try {
    let p = decodeURIComponent(new URL(req.url, url).pathname);
    if (p.endsWith('/')) p += 'index.html';
    const file = path.join(HASIL, p);
    if (!file.startsWith(HASIL + path.sep)) throw new Error('di luar folder');
    kirim(200, await readFile(file), JENIS[path.extname(file).toLowerCase()] ?? 'application/octet-stream');
  } catch {
    kirim(404, await readFile(path.join(HASIL, '404.html')).catch(() => 'Tidak ditemukan'), JENIS['.html']);
  }
}).listen(PORT, '127.0.0.1');
