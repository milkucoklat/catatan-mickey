# Panduan blog

## Alamat

- Blog: https://milkucoklat.github.io/catatan-mickey/
- File: https://github.com/milkucoklat/catatan-mickey

Setiap perubahan di branch `main` ditayangkan otomatis. Prosesnya bisa dilihat di tab **Actions**. Kalau gagal, pastikan **Settings > Pages > Source** diatur ke **GitHub Actions**.

Repository ini publik, jadi semua file di dalamnya, termasuk draf, bisa dilihat orang.

## Menulis

- **Dari browser atau HP:** buka folder `tulisan` di GitHub, klik **Add file > Create new file**, beri nama `judul-tulisan.md`, lalu **Commit changes**. Blog diperbarui sendiri.
- **Dari laptop:** `npm run tulis "Judul tulisan"`, edit filenya, lalu `git add .`, `git commit -m "Tulisan baru"`, `git push`.

Format file dan contekannya ada di `tulisan/cara-menulis-di-blog-ini.md`.

## Melihat di laptop

Jalankan `npm install` sekali, lalu `npm run lokal`, dan buka http://localhost:4321.

## Mengubah tampilan dan isi

| Yang diubah | Filenya |
|---|---|
| Nama blog, penulis, deskripsi | `pengaturan.json` |
| Halaman Tentang | `halaman/tentang.md` |
| Halaman baru | tambah file `.md` di `halaman`, otomatis masuk menu |
| Warna | bagian atas `gaya.css` |
| Gambar sampul | `ilustrasi.mjs` |
