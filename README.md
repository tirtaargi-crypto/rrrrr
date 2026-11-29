# SABIQ (APK)

Aplikasi salat: jadwal, alarm adzan, ngaji, kiblat, tasbih. Web app `index.html` dibungkus WebView + native Android
(alarm adzan berbunyi walau aplikasi ditutup, kompas native, GPS, upload suara adzan sendiri).

## Fitur v1.2
- **Doa Harian**: 47 doa per kategori (Arab, latin, arti, sumber), pencarian, bookmark, salin, audio (qari Alafasy untuk doa berupa ayat; suara Arab perangkat untuk lainnya).
- **Digital Tasbih**: counter LCD, tombol utama, progress melingkar, target, preset, dzikir kustom, haptic, riwayat.
- **Asmaul Husna**: 99 nama (Arab, latin, arti, penjelasan), pencarian, bookmark.
- **Ramadan Mode**: awal/akhir Ramadan dihitung dari posisi Bulan di lokasi pengguna (Kemenag/MABIMS, Wujudul hilal, Umm al-Qura) + koreksi manual; imsak, berbuka, kalender, pengingat sahur/imsak/berbuka.
- **Masjid & Mushola**: GPS, peta OpenStreetMap, daftar terdekat + jarak + alamat, pencarian, filter, navigasi Google Maps.

Offline: semua fitur kecuali data masjid baru, peta baru, dan audio qari baru berjalan tanpa internet. Data masjid, ubin peta, dan audio qari yang pernah dibuka tersimpan otomatis.

Berkas web ada di `app/src/main/assets` (`sabiq-v2.js`, `astro.js`, `data-doa.js`, `data-asma.js`, `sabiq-v2.css`).
Build otomatis lewat GitHub Actions: push ke `main`, lalu ambil `SABIQ.apk` di tab **Releases** (atau Actions > Artifacts).
