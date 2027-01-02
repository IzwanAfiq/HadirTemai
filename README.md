# HadirTemai

Sistem kehadiran guru dan kakitangan SK Temai. Staf log masuk dengan **akaun Google** dan daftar masuk/keluar dari telefon dengan **semakan lokasi GPS** (mesti dalam jarak yang ditetapkan dari sekolah, kini 500 m).

## Cara guna

- **Log masuk:** butang *Log masuk dengan Google*. Tiada kata laluan. Hanya akaun Google yang didaftarkan oleh admin boleh masuk.
- **Setiap hari:** tekan *Daftar masuk* / *Daftar keluar*. Sistem semak lokasi telefon (dalam jarak yang ditetapkan di *Tetapan*, lalai 500 m).
- **Lewat:** daftar masuk pada atau selepas **07:26** dikira lewat.
- **Waktu pulang:** Isnin, Selasa, Khamis **13:35** · Rabu **13:05** · Jumaat **11:35**. Daftar keluar sebelum masa ini memerlukan sebab dan ditanda **Leave early**. Semua masa boleh diubah di *Dashboard Admin → Tetapan*.
- **Waktu khas mengikut ID** (Tetapan): ID 01, 18–21, 24–28 lewat mulai **07:50** dan pulang **17:00**; ID 22–23 **tiada waktu** (daftar masuk/keluar seperti biasa tetapi tidak ditanda Lewat atau Leave early). Kumpulan dan ID boleh diubah. Status lewat dan Leave early disimpan semasa daftar masuk/keluar, jadi menukar masa kemudian tidak mengubah rekod lama.
- **Satu telefon, satu guru sehari:** telefon yang sudah digunakan untuk daftar masuk seorang guru tidak boleh digunakan untuk daftar masuk guru lain pada hari yang sama.
- **Tidak hadir:** tekan *Tidak hadir hari ini*, pilih sebab (CUTI TANPA REKOD, CUTI SAKIT, MC atau Sebab-sebab lain dengan penerangan) dan, jika mahu, isi Tempat dan Masa. Tidak perlu berada di sekolah. Boleh dibatalkan jika guru datang juga.
- **Telegram (pilihan):** setiap laporan tidak hadir dihantar ke kumpulan Telegram. Sediakan di *Dashboard Admin → Tetapan → Notifikasi Telegram* (perlu `TELEGRAM_BOT_TOKEN` di Vercel).
- **Admin** (ID dalam `ADMIN_IDS`): *Harian* (Hadir / Lewat / Tidak hadir / Tiada rekod / Leave early), *Bulanan* (jadual sebulan untuk semua staf dengan jumlah), *Individu* (laporan bulanan seorang staf dengan peratus hadir, boleh dicetak/PDF dan CSV), muat turun CSV harian atau bulanan, akaun Google setiap staf, lokasi/jarak/masa lewat/waktu pulang, muat naik senarai staf.
- **Peranan:** *Admin* (`ADMIN_IDS`, kini 01 dan 16) boleh semua. *Moderator* (`MODERATOR_IDS`, kini 02 dan 18) boleh lihat dan muat turun laporan (Harian, Bulanan, Individu, CSV/PDF) tetapi tidak boleh buka Staf atau Tetapan. Perubahan peranan berkuat kuasa serta-merta.
- **Profil:** maklumat akaun dan ringkasan kehadiran bulan ini.
- **e-Relief:** guru yang melaporkan Tidak hadir ditanda secara automatik dalam aplikasi Relief Guru (langkah 2). Hanya nama dikongsi, melalui `/api/relief/absent` yang dilindungi `RELIEF_API_KEY` (nilai yang sama di kedua-dua projek Vercel).

## Data peribadi

Repo ini awam, jadi **tiada data staf dalam kod**. Fail Excel hanya perlu lajur **NAMA**. Hanya nama, kategori dan e-mel Google disimpan dalam pangkalan data; lajur lain (cth: No. K/P, no. telefon) diabaikan. Fail `.xlsx` dan `.csv` diabaikan oleh git.

## Pasang di Vercel

1. **Pangkalan data:** Vercel → projek `hadirtemai` → **Storage** → **Create Database** → **Neon** (percuma, rantau Singapura) → sambung ke projek. Ini menambah `DATABASE_URL`. Jadual dicipta secara automatik.
2. **Google:** Google Cloud Console → *APIs & Services* → *Credentials* → *Create credentials* → *OAuth client ID* → jenis *Web application*. Di *Authorized JavaScript origins* tambah `https://hadirtemai.vercel.app`. Salin *Client ID* ke pembolehubah `GOOGLE_CLIENT_ID` di Vercel.
3. Pastikan `SESSION_SECRET`, `ADMIN_IDS`, `SETUP_TOKEN` dan `GOOGLE_CLIENT_ID` ada (Settings → Environment Variables), kemudian *Redeploy*.
4. Buka `https://hadirtemai.vercel.app/setup`: masukkan `SETUP_TOKEN`, fail Excel senarai staf, ID admin anda dan akaun Google anda. Halaman ini berfungsi sekali sahaja. Untuk mula semula, guna *Set semula semua data* di halaman yang sama (perlu `SETUP_TOKEN` dan taip PADAM); ini memadam semua staf dan rekod kehadiran.
5. Log masuk, buka **Admin → Staf** dan masukkan akaun Google setiap staf.

## Pasang secara lokal

```bash
cp .env.example .env.local   # isi DATABASE_URL, SESSION_SECRET, GOOGLE_CLIENT_ID, ADMIN_IDS, SETUP_TOKEN
npm install
npm run db:migrate
npm run dev
```

Ujian: `npm test`

## Had yang perlu diketahui

- Lokasi GPS telefon boleh dipalsukan dengan aplikasi khas. Jarak dan ketepatan disimpan untuk semakan admin.
- "Satu telefon" dikenal pasti melalui kuki pelayar. Jika guru memadam data pelayar atau guna mod inkognito, telefon itu dikira sebagai telefon baharu.
