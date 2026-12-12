# Arsitektur Terpadu JEEK RACE STUDY + Akademi TKRO

## Ringkasan Integrasi
- **Akses Publik:** URL HTTPS statis (Netlify / GitHub Pages / server lokal LAN Wi-Fi).
- **Mode Belajar Tanpa Login (`7. Akademi TKRO`):** Terintegrasi ke aplikasi JDM 3D/2D **JEEK RACE STUDY** bersama mode *Lobi (Solo/Turnamen)*, *Showroom 3D*, *Kuis PMKR Berpoin*, *My Garage 3D/2D*, *Drag Race 402m Tokyo Night*, dan *Podium Klasemen*.
- **Kemandirian Aset:** Three.js ESM dan seluruh gambar latar JDM dimuat secara lokal dari folder `js/vendor/` dan `assets/` tanpa bergantung pada CDN eksternal.

## Alur Akademi TKRO
1. Buka menu **7. Akademi TKRO** dari topbar atau tombol pintas di Lobi.
2. Pilih salah satu dari 6 modul materi PMKR (`induction`, `cooling`, `exhaust`, `efi`, `wheels`, `aero`).
3. Baca tujuan, uraian materi, dan komponen utama, lalu tandai selesai (`Tandai Selesai ✓`).
4. Klik **Lihat di My Garage ↗** — aplikasi otomatis membuka `4. My Garage` (dan otomatis membuatkan profil praktik 1500 PTS jika belum mengisi Lobi) lalu menyorot jalur upgrade yang terkait.
5. Kerjakan **Uji Pemahaman** (10 soal + pembahasan, skor 0–100) yang tersimpan di `localStorage` perangkat masing-masing (`jeekRaceStudy.learning.v1`).
