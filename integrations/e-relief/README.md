# Integrasi e-Relief (Relief Guru SK Temai)

Fail yang ditambah pada projek Vercel `relief-guru-sk-temai` supaya guru yang melaporkan **Tidak hadir** dalam HadirTemai ditanda secara automatik di langkah 2 ("Guru tidak hadir").

- `api/hadir.js`: fungsi pelayan di e-Relief yang memanggil `https://hadirtemai.vercel.app/api/relief/absent?date=…` dengan kunci `RELIEF_API_KEY` (pembolehubah persekitaran Vercel, nilai sama di kedua-dua projek). Hanya nama dikembalikan.
- `hadir.js`: dimuatkan oleh `index.html` (satu baris `<script src="hadir.js"></script>` selepas `auth.js`). Selepas log masuk, ia menanda guru tidak hadir (sehari) apabila langkah 2 dibuka atau tarikh ditukar. Guru yang dinyahtanda tidak ditanda semula kecuali butang *Semak semula HadirTemai* ditekan.
- Di langkah 1, guru yang ditanda tidak hadir pada tarikh dipilih dipaparkan dengan "Boleh relief" tidak ditanda dan dikunci, berserta label *Tidak hadir* (paparan sahaja; tetapan simpanan tidak berubah). Guru tidak hadir memang tidak pernah dipilih untuk relief oleh `generate()`.
- Skrip ini juga memaksa warna cerah (light) supaya senarai di langkah 2 boleh dibaca walaupun peranti/pelayar dalam mod gelap.
- HadirTemai hanya menghantar ID 01–17 (guru), boleh diubah dengan `RELIEF_ID_RANGE`.

e-Relief **mesti** dideploy dengan `projectSettings.outputDirectory: "src"` pada setiap deployment (tetapan ini tidak disimpan dalam projek). Tanpanya, halaman utama memberi 404. Deployment sebelum integrasi: `dpl_6vEt3uJZXquT4AW59s3b5WFXiPxE` (boleh dipulihkan di Vercel jika perlu).
