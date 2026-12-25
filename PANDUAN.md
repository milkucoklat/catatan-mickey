# Panduan jurnal

- Jurnal: https://milkucoklat.github.io/catatan-mickey/
- File: https://github.com/milkucoklat/catatan-mickey

Repository dan situs ini publik, jadi semua isinya bisa dilihat orang, termasuk draf dan riwayat catatan yang sudah dihapus.

## Menulis catatan

1. Buka folder [tulisan](https://github.com/milkucoklat/catatan-mickey/tree/main/tulisan), lalu **Add file > Create new file**.
2. Beri nama tanggal hari ini, misalnya `2026-12-25.md`.
3. Langsung tulis isinya, lalu **Commit changes**.

Selebihnya opsional:

- **Judul:** tulis `# Judulnya` di baris pertama.
- **Lebih dari satu catatan sehari:** `2026-12-25-2.md`.
- **Belum mau tampil di situs:** awali nama file dengan garis bawah, `_2026-12-25.md`.
- **Foto:** taruh di folder `gambar`, lalu tulis `![Keterangan](gambar/foto.jpg)`.
- **Tebal dan miring:** `**tebal**`, `*miring*`.

Kalau catatan tidak muncul, cek tab **Actions**. Biasanya karena nama filenya tidak diawali tanggal.

## Dari laptop

Jalankan `npm install` sekali. Setelah itu `npm run tulis` membuat file untuk hari ini, dan `npm run lokal` menampilkan jurnal di http://localhost:4321.

## Mengubah

| Yang diubah | Filenya |
|---|---|
| Nama jurnal | `pengaturan.json` |
| Halaman Tentang | `halaman/tentang.md` |
| Warna dan huruf | `gaya.css` |
