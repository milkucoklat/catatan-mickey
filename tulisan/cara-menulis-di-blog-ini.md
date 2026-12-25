---
judul: Cara menulis di blog ini
tanggal: 2026-12-24
ringkasan: Contekan singkat untuk menebalkan teks, memasang foto, membuat daftar, dan lainnya.
tag: panduan
---

Setiap tulisan adalah satu file `.md` di folder `tulisan`. Nama filenya menjadi alamat halamannya, jadi pakai huruf kecil dan tanda hubung.

## Bagian pembuka

Setiap file diawali keterangan seperti ini:

```
---
judul: Judul tulisanmu
tanggal: 2026-12-25
ringkasan: Satu kalimat yang muncul di beranda.
tag: cerita, belajar
---
```

Tambahkan baris `draf: ya` kalau belum mau ditayangkan di blog.

## Format teks

| Yang diketik | Hasilnya |
|---|---|
| `**tebal**` | **tebal** |
| `*miring*` | *miring* |
| `[teks](https://contoh.com)` | tautan |
| `## Judul bagian` | judul bagian |
| `- isi` | daftar berpoin |
| `> isi` | kutipan besar |

## Memasang foto

Taruh fotonya di folder `gambar`, lalu tulis:

```
![Keterangan foto](gambar/nama-foto.jpg)
```

## Menautkan tulisan lain

Cukup sebut nama filenya, misalnya [tulisan pembuka](halo-dunia.md):

```
[tulisan pembuka](halo-dunia.md)
```

Kalau sudah hafal, tulisan ini boleh dihapus.
