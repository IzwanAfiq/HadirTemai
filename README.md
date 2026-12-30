# HadirTemai

Sistem kehadiran guru dan kakitangan SK Temai. Staf log masuk dengan **akaun Google** dan daftar masuk/keluar dari telefon dengan **semakan lokasi GPS** (mesti dalam 1 km dari sekolah).

## Cara guna

- **Log masuk:** butang *Log masuk dengan Google*. Tiada kata laluan. Hanya akaun Google yang didaftarkan oleh admin boleh masuk.
- **Setiap hari:** tekan *Daftar masuk* / *Daftar keluar*. Sistem semak lokasi telefon (≤ 1 km dari sekolah).
- **Satu telefon, satu guru sehari:** telefon yang sudah digunakan untuk daftar masuk seorang guru tidak boleh digunakan untuk daftar masuk guru lain pada hari yang sama.
- **Tidak hadir:** tekan *Tidak hadir hari ini* dan tulis sebab. Tidak perlu berada di sekolah. Boleh dibatalkan jika guru datang juga.
- **Admin** (ID dalam `ADMIN_IDS`): kehadiran harian (Hadir / Lewat / Tidak hadir + sebab / Tiada rekod), muat turun CSV, akaun Google setiap staf, lokasi/jarak/masa lewat, muat naik senarai staf.

## Data peribadi

Repo ini awam, jadi **tiada data staf dalam kod**. Fail Excel hanya perlu lajur **NAMA**. Hanya nama, kategori dan e-mel Google disimpan dalam pangkalan data; lajur lain (cth: No. K/P, no. telefon) diabaikan. Fail `.xlsx` dan `.csv` diabaikan oleh git.

## Pasang di Vercel

1. **Pangkalan data:** Vercel → projek `hadirtemai` → **Storage** → **Create Database** → **Neon** (percuma, rantau Singapura) → sambung ke projek. Ini menambah `DATABASE_URL`. Jadual dicipta secara automatik.
2. **Google:** Google Cloud Console → *APIs & Services* → *Credentials* → *Create credentials* → *OAuth client ID* → jenis *Web application*. Di *Authorized JavaScript origins* tambah `https://hadirtemai.vercel.app`. Salin *Client ID* ke pembolehubah `GOOGLE_CLIENT_ID` di Vercel.
3. Pastikan `SESSION_SECRET`, `ADMIN_IDS`, `SETUP_TOKEN` dan `GOOGLE_CLIENT_ID` ada (Settings → Environment Variables), kemudian *Redeploy*.
4. Buka `https://hadirtemai.vercel.app/setup`: masukkan `SETUP_TOKEN`, fail Excel senarai staf, ID admin anda dan akaun Google anda. Halaman ini berfungsi sekali sahaja.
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
