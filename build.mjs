// Mengubah catatan di tulisan/ dan halaman/ menjadi situs siap tayang di hasil/.
import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Marked } from 'marked';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const HASIL = path.join(ROOT, 'hasil');
const DI_BERANDA = 7; // jumlah catatan terbaru yang tampil utuh di halaman depan

const esc = (s = '') =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const formatTanggal = (iso, opsi) => new Intl.DateTimeFormat('id-ID', { ...opsi, timeZone: 'UTC' }).format(new Date(iso));
const PANJANG = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };

// Judul diambil dari baris pertama yang diawali "# ". Boleh tidak ada.
// Format lama dengan pembuka "---" (judul, tanggal, draf) tetap bisa dibaca.
function bacaDokumen(teks) {
  let isi = teks.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').trimStart();
  const data = {};
  const pembuka = isi.match(/^---\n([\s\S]*?)\n---[ \t]*(?:\n|$)/);
  if (pembuka) {
    for (const baris of pembuka[1].split('\n')) {
      const m = baris.match(/^\s*(\w+)\s*:\s*(.*?)\s*$/);
      if (m) data[m[1].toLowerCase()] = m[2].replace(/^(["'])(.*)\1$/, '$2');
    }
    isi = isi.slice(pembuka[0].length).trimStart();
  }
  const kepala = isi.match(/^#[ \t]+(.+?)[ \t]*(?:\n|$)/);
  if (kepala && !data.judul) {
    data.judul = kepala[1];
    isi = isi.slice(kepala[0].length);
  }
  return { judul: data.judul, tanggal: data.tanggal, draf: data.draf === 'ya', isi };
}

function tanggalSah(t) {
  const d = new Date(`${t}T00:00:00Z`);
  return /^\d{4}-\d{2}-\d{2}$/.test(t ?? '') && !Number.isNaN(+d) && d.toISOString().startsWith(t);
}

function keHtml(markdown, akar) {
  const marked = new Marked({
    gfm: true,
    breaks: true, // satu Enter langsung jadi baris baru
    walkTokens(t) {
      if ((t.type === 'image' || t.type === 'link') && /^\/?gambar\//.test(t.href)) t.href = akar + t.href.replace(/^\//, '');
    },
  });
  return marked
    .parse(markdown)
    .replaceAll('<table>', '<div class="gulir"><table>')
    .replaceAll('</table>', '</table></div>')
    .replaceAll('<img ', '<img loading="lazy" ');
}

// Kata-kata pertama catatan, untuk arsip kalau tidak ada judulnya.
function cuplikan(isi) {
  const baris = isi.replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*_`>#]/g, '').trim().split('\n')[0];
  return baris.length > 50 ? `${baris.slice(0, 50).replace(/\s+\S*$/, '')}…` : baris;
}

// File yang namanya diawali "_" dianggap draf.
async function daftarMd(folder) {
  const dir = path.join(ROOT, folder);
  if (!existsSync(dir)) return [];
  const nama = (await readdir(dir)).filter((f) => f.endsWith('.md') && !f.startsWith('_'));
  return Promise.all(nama.map(async (f) => ({ slug: f.slice(0, -3), ...bacaDokumen(await readFile(path.join(dir, f), 'utf8')) })));
}

export async function build({ url } = {}) {
  const situs = JSON.parse(await readFile(path.join(ROOT, 'pengaturan.json'), 'utf8'));
  const alamat = (url || process.env.SITE_URL || situs.alamat || '').replace(/\/+$/, '');

  const catatan = (await daftarMd('tulisan'))
    .filter((t) => !t.draf)
    .map((t) => {
      const tanggal = t.tanggal ?? t.slug.slice(0, 10);
      if (!tanggalSah(tanggal)) throw new Error(`tulisan/${t.slug}.md: nama file harus diawali tanggal, contoh 2026-12-25.md`);
      return { ...t, tanggal, hari: formatTanggal(tanggal, PANJANG) };
    })
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal) || b.slug.localeCompare(a.slug));
  const halaman = (await daftarMd('halaman')).map((h) => ({ ...h, judul: h.judul ?? h.slug }));
  const adaArsip = catatan.length > DI_BERANDA;

  const kerangka = ({ judul, jalur, isi, akar }) => `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(judul ? `${judul} – ${situs.judul}` : situs.judul)}</title>
<meta name="description" content="${esc(situs.deskripsi)}">
${alamat && jalur !== undefined ? `<link rel="canonical" href="${esc(`${alamat}/${encodeURI(jalur)}`)}">` : ''}
<link rel="icon" href="${akar}ikon.svg" type="image/svg+xml">
<link rel="alternate" type="application/rss+xml" title="${esc(situs.judul)}" href="${akar}rss.xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Literata:ital,opsz,wght@0,7..72,400;0,7..72,600;1,7..72,400&display=swap">
<link rel="stylesheet" href="${akar}gaya.css">
</head>
<body>
<header>
<a class="nama" href="${akar || './'}">${esc(situs.judul)}</a>
<nav aria-label="Menu utama">${adaArsip ? `<a href="${akar}arsip/">Arsip</a>` : ''}${halaman
    .map((h) => `<a href="${akar}${encodeURI(h.slug)}/">${esc(h.judul)}</a>`)
    .join('')}</nav>
</header>
<main>
${isi}
</main>
</body>
</html>
`;

  // Semua halaman dirender dulu; hasil/ baru diganti kalau tidak ada yang gagal.
  const berkas = new Map();
  const jalurSitus = [''];

  berkas.set(
    'index.html',
    kerangka({
      jalur: '',
      akar: '',
      isi: `<h1 class="sembunyi">${esc(situs.judul)}</h1>
${
  catatan
    .slice(0, DI_BERANDA)
    .map(
      (t) => `<article>
<p class="tanggal"><a href="tulisan/${encodeURI(t.slug)}/"><time datetime="${t.tanggal}">${t.hari}</time></a></p>
${t.judul ? `<h2>${esc(t.judul)}</h2>` : ''}
${keHtml(t.isi, '')}</article>`,
    )
    .join('\n') || '<p>Belum ada catatan.</p>'
}
${adaArsip ? '<p><a href="arsip/">Catatan sebelumnya</a></p>' : ''}`,
    }),
  );

  catatan.forEach((t, i) => {
    const akar = '../../';
    const jalur = `tulisan/${t.slug}/`;
    const tautan = (x, label) => (x ? `<a href="${akar}tulisan/${encodeURI(x.slug)}/">${label}</a>` : '<span></span>');
    jalurSitus.push(jalur);
    berkas.set(
      `${jalur}index.html`,
      kerangka({
        judul: t.judul ?? t.hari,
        jalur,
        akar,
        isi: `<article>
${t.judul ? `<p class="tanggal"><time datetime="${t.tanggal}">${t.hari}</time></p>\n<h1>${esc(t.judul)}</h1>` : `<h1 class="tanggal"><time datetime="${t.tanggal}">${t.hari}</time></h1>`}
${keHtml(t.isi, akar)}</article>
${catatan.length > 1 ? `<nav class="pindah" aria-label="Catatan lain">${tautan(catatan[i + 1], 'Sebelumnya')}${tautan(catatan[i - 1], 'Berikutnya')}</nav>` : ''}`,
      }),
    );
  });

  if (adaArsip) {
    const perBulan = Map.groupBy(catatan, (t) => t.tanggal.slice(0, 7));
    jalurSitus.push('arsip/');
    berkas.set(
      'arsip/index.html',
      kerangka({
        judul: 'Arsip',
        jalur: 'arsip/',
        akar: '../',
        isi: `<h1>Arsip</h1>
${[...perBulan]
  .map(
    ([bulan, daftar]) => `<h2>${formatTanggal(`${bulan}-01`, { month: 'long', year: 'numeric' })}</h2>
<ul class="arsip">${daftar
      .map(
        (t) =>
          `<li><a href="../tulisan/${encodeURI(t.slug)}/"><span>${formatTanggal(t.tanggal, { weekday: 'long', day: 'numeric' })}</span> ${esc(t.judul ?? cuplikan(t.isi))}</a></li>`,
      )
      .join('')}</ul>`,
  )
  .join('\n')}`,
      }),
    );
  }

  for (const h of halaman) {
    if (['tulisan', 'arsip', 'gambar'].includes(h.slug)) throw new Error(`halaman/${h.slug}.md: nama ini sudah dipakai sistem.`);
    jalurSitus.push(`${h.slug}/`);
    berkas.set(
      `${h.slug}/index.html`,
      kerangka({
        judul: h.judul,
        jalur: `${h.slug}/`,
        akar: '../',
        isi: `<article><h1>${esc(h.judul)}</h1>\n${keHtml(h.isi, '../')}</article>`,
      }),
    );
  }

  // 404 bisa muncul di alamat sedalam apa pun, jadi tautannya harus absolut.
  berkas.set(
    '404.html',
    kerangka({
      judul: 'Halaman tidak ditemukan',
      akar: `${alamat}/`,
      isi: `<h1>Halaman tidak ditemukan</h1>\n<p><a href="${alamat}/">Kembali ke halaman depan</a></p>`,
    }),
  );
  berkas.set(
    'rss.xml',
    `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>${esc(situs.judul)}</title><link>${esc(alamat)}/</link><description>${esc(situs.deskripsi)}</description><language>id</language>
${catatan
  .slice(0, 20)
  .map((t) => {
    const link = esc(`${alamat}/tulisan/${encodeURI(t.slug)}/`);
    return `<item><title>${esc(t.judul ?? t.hari)}</title><link>${link}</link><guid>${link}</guid><pubDate>${new Date(t.tanggal).toUTCString()}</pubDate></item>`;
  })
  .join('\n')}
</channel></rss>
`,
  );
  if (alamat)
    berkas.set(
      'sitemap.xml',
      `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${jalurSitus
        .map((j) => `<url><loc>${esc(`${alamat}/${encodeURI(j)}`)}</loc></url>`)
        .join('')}</urlset>
`,
    );
  berkas.set(
    'ikon.svg',
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#1b1b1b"/><path d="M16 22H48M16 33H48M16 44H34" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>',
  );
  berkas.set('gaya.css', await readFile(path.join(ROOT, 'gaya.css'), 'utf8'));

  await rm(HASIL, { recursive: true, force: true });
  for (const [rel, isi] of berkas) {
    await mkdir(path.dirname(path.join(HASIL, rel)), { recursive: true });
    await writeFile(path.join(HASIL, rel), isi);
  }
  if (existsSync(path.join(ROOT, 'gambar')))
    await cp(path.join(ROOT, 'gambar'), path.join(HASIL, 'gambar'), { recursive: true });
  return catatan.length;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    console.log(`Selesai: ${await build()} catatan, hasilnya ada di folder hasil/`);
  } catch (e) {
    console.error(`Gagal: ${e.message}`);
    process.exit(1);
  }
}
