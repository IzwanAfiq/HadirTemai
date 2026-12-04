# HadirTemai

Sistem kehadiran guru dan kakitangan SK Temai. Staf daftar masuk/keluar dari telefon dengan **pengecaman wajah** dan **lokasi GPS** (mesti dalam 1 km dari sekolah).

## Cara guna

- **Log masuk:** ID (01–28) dan 4 digit terakhir No. K/P.
- **Kali pertama:** daftar wajah (3 gambar).
- **Setiap hari:** tekan *Daftar masuk* / *Daftar keluar*. Sistem semak lokasi (≤ 1 km dari sekolah) dan wajah.
- **Admin** (ID dalam `ADMIN_IDS`): lihat kehadiran harian, muat turun CSV, lihat swafoto, set semula wajah, ubah lokasi/jarak/masa lewat, muat naik senarai staf.

## Data peribadi

Repo ini awam, jadi **tiada data staf dalam kod**. Senarai staf dimuat naik terus ke pangkalan data (halaman Admin → Staf, atau `npm run import-staff`). Hanya nama, kategori dan 4 digit terakhir No. K/P (dalam bentuk hash bcrypt) disimpan. No. K/P penuh dan no. telefon tidak disimpan. Fail `.xlsx` dan `.csv` diabaikan oleh git.

## Teknologi

Next.js (Vercel) · Postgres (Neon) · face-api (TensorFlow.js) dalam pelayar · semakan jarak dan wajah di pelayan.

## Pasang di Vercel

1. Vercel → projek `hadirtemai` → **Storage** → **Create Database** → **Neon** (percuma) → sambung ke projek. Ini menambah `DATABASE_URL`.
2. Pastikan pembolehubah `SESSION_SECRET`, `ADMIN_IDS` dan `SETUP_TOKEN` ada (Settings → Environment Variables), kemudian *Redeploy*.
3. Buka `https://<laman-anda>/setup`, masukkan `SETUP_TOKEN` dan muat naik fail Excel senarai staf. Jadual pangkalan data dicipta secara automatik. Halaman ini berfungsi sekali sahaja.

## Pasang secara lokal

```bash
cp .env.example .env.local   # isi DATABASE_URL, SESSION_SECRET, ADMIN_IDS
npm install
npm run db:migrate
npm run import-staff -- Senarai_Guru.xlsx
npm run dev
```

Ujian: `npm test`

## Had yang perlu diketahui

- Pengecaman wajah dibuat dalam pelayar; ia tidak mengesan foto/skrin (tiada *liveness check*). Swafoto setiap rekod disimpan supaya admin boleh semak.
- Lokasi GPS telefon boleh dipalsukan dengan aplikasi khas. Jarak dan ketepatan disimpan untuk semakan.
