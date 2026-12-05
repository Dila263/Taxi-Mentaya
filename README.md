# Taxi Mentaya Seberang

Web pemesanan klotok untuk Persatuan Taxi Mentaya Seberang (Sampit), dibuat dari dokumen SKPL-TMS01 Kelompok 5, Sistem Informasi, Universitas Darwan Ali.

## Fitur
- Pemesanan klotok reguler (Rp 5.000/orang, minimal 3 penumpang), paket PP Icon Jelawat – Bandara, dan paket singgah kuliner
- Hitung total otomatis dan validasi form
- Antrean giliran klotok dengan pencarian dan filter status
- Responsif untuk HP, tablet, laptop, jendela diperkecil, dan zoom browser

## Struktur
```
index.html   halaman utama
style.css    tampilan
script.js    logika (hitung tarif, form, antrean)
```

## Cara menjalankan
Buka `index.html` di browser.

## Deploy ke GitHub Pages
1. Buat repository baru, lalu unggah semua file di atas ke root repository.
2. Buka **Settings → Pages**.
3. Pada **Source**, pilih **Deploy from a branch**, branch `main`, folder `/ (root)`, lalu **Save**.
4. Situs aktif di `https://USERNAME.github.io/NAMA-REPO/`.

## Yang perlu diganti
- `NOMOR_ADMIN_WA` di `script.js` dengan nomor WhatsApp pengurus (format `62...`).
- Data antrean di `script.js` masih contoh. Tarif paket Bandara dan kuliner belum ada di SKPL, jadi ditampilkan "dikonfirmasi pengurus".

## Catatan
Ini prototipe front-end statis. Login, database MySQL, verifikasi pembayaran, dan notifikasi WhatsApp otomatis dari SKPL butuh backend terpisah.
