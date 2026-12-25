// Mengubah file Markdown di tulisan/ dan halaman/ menjadi situs siap tayang di hasil/.
import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Marked } from 'marked';
import { gambarSampul, ikon } from './ilustrasi.mjs';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const HASIL = path.join(ROOT, 'hasil');

const esc = (s = '') =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const slugkan = (s) =>
  s.toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}\s-]/gu, '').trim().replace(/[\s-]+/g, '-');
const formatTanggal = (iso) =>
  new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(iso));

// Bagian di antara dua baris "---" di awal file: judul, tanggal, ringkasan, tag, draf.
function bacaDokumen(teks, namaFile) {
  const m = teks.replace(/^\uFEFF/, '').match(/^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)([\s\S]*)$/);
  if (!m) throw new Error(`${namaFile}: bagian pembuka "---" tidak ditemukan di awal file.`);
  const data = {};
  for (const baris of m[1].split(/\r?\n/)) {
    if (!baris.trim()) continue;
    const i = baris.indexOf(':');
    if (i < 0) throw new Error(`${namaFile}: baris "${baris}" harus berbentuk "nama: isi".`);
    data[baris.slice(0, i).trim().toLowerCase()] = baris.slice(i + 1).trim().replace(/^(["'])(.*)\1$/, '$2');
  }
  if (!data.judul) throw new Error(`${namaFile}: "judul" belum diisi.`);
  return { ...data, isi: m[2] };
}

function keHtml(markdown, akar) {
  const marked = new Marked({
    gfm: true,
    walkTokens(t) {
      if (t.type !== 'image' && t.type !== 'link') return;
      if (/^\/?gambar\//.test(t.href)) t.href = akar + t.href.replace(/^\//, '');
      else if (t.type === 'link' && /^[^/:]+\.md$/.test(t.href)) t.href = `${akar}tulisan/${t.href.slice(0, -3)}/`;
    },
  });
  return marked
    .parse(markdown)
    .replaceAll('<table>', '<div class="scroll"><table>')
    .replaceAll('</table>', '</table></div>')
    .replaceAll('<img ', '<img loading="lazy" ');
}

async function daftarMd(folder) {
  const dir = path.join(ROOT, folder);
  if (!existsSync(dir)) return [];
  const nama = (await readdir(dir)).filter((f) => f.endsWith('.md'));
  return Promise.all(
    nama.map(async (f) => ({
      slug: f.slice(0, -3),
      ...bacaDokumen(await readFile(path.join(dir, f), 'utf8'), `${folder}/${f}`),
    })),
  );
}

async function tulisFile(rel, isi) {
  const tujuan = path.join(HASIL, rel);
  await mkdir(path.dirname(tujuan), { recursive: true });
  await writeFile(tujuan, isi);
}

export async function build({ url } = {}) {
  const situs = JSON.parse(await readFile(path.join(ROOT, 'pengaturan.json'), 'utf8'));
  const alamat = (url || process.env.SITE_URL || situs.alamat || '').replace(/\/+$/, '');

  const tulisan = (await daftarMd('tulisan'))
    .filter((t) => t.draf !== 'ya')
    .map((t) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(t.tanggal ?? '') || Number.isNaN(Date.parse(t.tanggal)))
        throw new Error(`tulisan/${t.slug}.md: "tanggal" harus berbentuk 2026-12-25.`);
      return {
        ...t,
        tag: (t.tag ?? '').split(',').map((x) => x.trim()).filter(Boolean),
        menit: Math.max(1, Math.round(t.isi.split(/\s+/).length / 200)),
      };
    })
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal) || a.slug.localeCompare(b.slug));
  const halaman = await daftarMd('halaman');

  const kerangka = ({ judul, ringkasan, jalur, isi, akar, artikel }) => `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(judul ? `${judul} – ${situs.judul}` : situs.judul)}</title>
<meta name="description" content="${esc(ringkasan || situs.deskripsi)}">
<meta property="og:title" content="${esc(judul || situs.judul)}">
<meta property="og:description" content="${esc(ringkasan || situs.deskripsi)}">
<meta property="og:type" content="${artikel ? 'article' : 'website'}">
${alamat && jalur !== undefined ? `<link rel="canonical" href="${esc(`${alamat}/${encodeURI(jalur)}`)}">` : ''}
<link rel="icon" href="${akar}ikon.svg" type="image/svg+xml">
<link rel="alternate" type="application/rss+xml" title="${esc(situs.judul)}" href="${akar}rss.xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Figtree:ital,wght@0,400;0,600;0,700;1,400&family=Gabarito:wght@600;800&display=swap">
<link rel="stylesheet" href="${akar}gaya.css">
</head>
<body>
<a class="lompat" href="#isi">Langsung ke isi</a>
<header class="atas band">
<a class="nama" href="${akar || './'}">${esc(situs.judul)}</a>
<nav aria-label="Menu utama"><a href="${akar || './'}">Tulisan</a>${halaman
    .map((h) => `<a href="${akar}${encodeURI(h.slug)}/">${esc(h.judul)}</a>`)
    .join('')}</nav>
</header>
<main id="isi">
${isi}
</main>
<footer class="band">
<p class="nama">${esc(situs.judul)}</p>
<p>Ditulis oleh ${esc(situs.penulis)}. <a href="${akar}rss.xml">Ikuti lewat RSS</a></p>
</footer>
</body>
</html>
`;

  const tautanTag = (tag, akar) =>
    tag.map((t) => `<a class="tag" href="${akar}tag/${encodeURI(slugkan(t))}/">${esc(t)}</a>`).join('');
  const meta = (t) => `<time datetime="${t.tanggal}">${formatTanggal(t.tanggal)}</time> · ${t.menit} menit baca`;
  const baris = (daftar, akar) =>
    `<ol class="daftar">${daftar
      .map(
        (t) => `<li><p class="meta">${meta(t)}</p>
<div><h3><a href="${akar}tulisan/${encodeURI(t.slug)}/">${esc(t.judul)}</a></h3>
${t.ringkasan ? `<p>${esc(t.ringkasan)}</p>` : ''}<p class="tags">${tautanTag(t.tag, akar)}</p></div></li>`,
      )
      .join('\n')}</ol>`;

  // Semua halaman dirender dulu; hasil/ baru diganti kalau tidak ada yang gagal.
  const berkas = new Map();
  const jalurSitus = [''];

  berkas.set(
    'index.html',
    kerangka({
      jalur: '',
      akar: '',
      isi: `<section class="sampul band">
<div><h1>${esc(situs.judul)}</h1><p>${esc(situs.deskripsi)}</p>
${tulisan[0] ? `<a class="tombol" href="tulisan/${encodeURI(tulisan[0].slug)}/">Baca yang terbaru</a>` : ''}</div>
<img src="sampul.svg" alt="Cangkir blirik hijau berisi kopi panas di atas tumpukan buku" width="600" height="500">
</section>
<section class="band"><h2>Tulisan</h2>
${tulisan.length ? baris(tulisan, '') : '<p>Belum ada tulisan. Tambahkan file .md di folder tulisan.</p>'}
</section>`,
    }),
  );

  tulisan.forEach((t, i) => {
    const akar = '../../';
    const jalur = `tulisan/${t.slug}/`;
    const lebihBaru = tulisan[i - 1];
    const lebihLama = tulisan[i + 1];
    const tetangga = (x, label) =>
      x ? `<a href="${akar}tulisan/${encodeURI(x.slug)}/"><span>${label}</span>${esc(x.judul)}</a>` : '<i></i>';
    jalurSitus.push(jalur);
    berkas.set(
      `${jalur}index.html`,
      kerangka({
        judul: t.judul,
        ringkasan: t.ringkasan,
        jalur,
        akar,
        artikel: true,
        isi: `<article>
<header class="kepala band"><h1>${esc(t.judul)}</h1><p>${meta(t)}</p></header>
<div class="band"><div class="prosa">${keHtml(t.isi, akar)}</div>
${t.tag.length ? `<p class="tags">${tautanTag(t.tag, akar)}</p>` : ''}
<nav class="tetangga" aria-label="Tulisan lain">${tetangga(lebihLama, 'Sebelumnya')}${tetangga(lebihBaru, 'Berikutnya')}</nav></div>
</article>`,
      }),
    );
  });

  for (const h of halaman) {
    if (['tulisan', 'tag', 'gambar'].includes(h.slug)) throw new Error(`halaman/${h.slug}.md: nama ini sudah dipakai sistem.`);
    jalurSitus.push(`${h.slug}/`);
    berkas.set(
      `${h.slug}/index.html`,
      kerangka({
        judul: h.judul,
        ringkasan: h.ringkasan,
        jalur: `${h.slug}/`,
        akar: '../',
        isi: `<article><header class="kepala band"><h1>${esc(h.judul)}</h1></header>
<div class="band"><div class="prosa">${keHtml(h.isi, '../')}</div></div></article>`,
      }),
    );
  }

  const perTag = new Map();
  for (const t of tulisan)
    for (const tag of t.tag) {
      const s = slugkan(tag);
      if (!perTag.has(s)) perTag.set(s, { nama: tag, daftar: [] });
      perTag.get(s).daftar.push(t);
    }
  for (const [s, { nama, daftar }] of perTag) {
    jalurSitus.push(`tag/${s}/`);
    berkas.set(
      `tag/${s}/index.html`,
      kerangka({
        judul: `Tag: ${nama}`,
        jalur: `tag/${s}/`,
        akar: '../../',
        isi: `<header class="kepala band"><h1>${esc(nama)}</h1><p>${daftar.length} tulisan dengan tag ini</p></header>
<section class="band">${baris(daftar, '../../')}</section>`,
      }),
    );
  }

  // 404 bisa muncul di alamat sedalam apa pun, jadi tautannya harus absolut.
  berkas.set(
    '404.html',
    kerangka({
      judul: 'Halaman tidak ditemukan',
      akar: `${alamat}/`,
      isi: `<header class="kepala band"><h1>Halaman tidak ditemukan</h1><p>Mungkin alamatnya salah ketik atau tulisannya sudah dipindah.</p></header>
<section class="band"><a class="tombol" href="${alamat}/">Kembali ke beranda</a></section>`,
    }),
  );

  berkas.set(
    'rss.xml',
    `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>${esc(situs.judul)}</title><link>${esc(alamat)}/</link><description>${esc(situs.deskripsi)}</description><language>id</language>
${tulisan
  .slice(0, 20)
  .map((t) => {
    const link = esc(`${alamat}/tulisan/${encodeURI(t.slug)}/`);
    return `<item><title>${esc(t.judul)}</title><link>${link}</link><guid>${link}</guid><pubDate>${new Date(t.tanggal).toUTCString()}</pubDate><description>${esc(t.ringkasan)}</description></item>`;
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
  berkas.set('sampul.svg', gambarSampul());
  berkas.set('ikon.svg', ikon());
  berkas.set('gaya.css', await readFile(path.join(ROOT, 'gaya.css'), 'utf8'));

  await rm(HASIL, { recursive: true, force: true });
  for (const [rel, isi] of berkas) await tulisFile(rel, isi);
  if (existsSync(path.join(ROOT, 'gambar')))
    await cp(path.join(ROOT, 'gambar'), path.join(HASIL, 'gambar'), { recursive: true });
  return tulisan.length;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    console.log(`Selesai: ${await build()} tulisan, hasilnya ada di folder hasil/`);
  } catch (e) {
    console.error(`Gagal: ${e.message}`);
    process.exit(1);
  }
}
