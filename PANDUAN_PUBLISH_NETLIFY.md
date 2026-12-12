# PANDUAN MENERBITKAN JEEK RACE STUDY (JRS) KE INTERNET

## Hasil yang akan didapat
Website **JEEK RACE STUDY** (termasuk *Showroom 3D*, *Kuis PMKR*, *My Garage 3D/2D*, *Drag 402m Tokyo Night*, *Podium Juara*, dan *Akademi TKRO*) akan mempunyai alamat publik HTTPS permanen, misalnya:
https://nama-situs-anda.netlify.app

Murid maupun guru dapat membukanya secara fleksibel dari browser HP Android, iPhone, maupun laptop tanpa perlu menginstal aplikasi tambahan atau menyalakan laptop server.

---

## A. Cara Tercepat Publish Online Gratis (Netlify Drop)
Sudah disiapkan file arsip siap unggah: `JRS-Akademi-TKRO-Online-Ready.zip` (atau folder `jeek-race-study` langsung yang berisi `index.html`).

1. Ekstrak `JRS-Akademi-TKRO-Online-Ready.zip` ke sebuah folder (pastikan di dalamnya langsung terdapat `index.html`, `styles.css`, folder `js`, `data`, dan `assets`).
2. Buka https://app.netlify.com/drop di Chrome / Edge.
3. Login atau daftar akun Netlify gratis.
4. Seret (*drag-and-drop*) **folder hasil ekstrak tersebut** ke area upload Netlify Drop (jangan seret folder induk yang membuat `index.html` berada dua tingkat di dalam).
5. Tunggu proses upload selesai — Netlify langsung memberi tautan HTTPS `.netlify.app`.
6. Opsional: ganti nama subdomain melalui *Site configuration > Change site name*.

---

## B. Uji di Laptop & HP Lokal Sebelum Upload
1. Jalankan `Buka_Jeek_Race_Study.bat` atau `server.ps1 -Port 8765`.
2. Laptop: http://127.0.0.1:8765/
3. HP Android (1 jaringan Wi-Fi): http://<IP-LAN-laptop>:8765/

---

## C. Keunggulan Versi Terpadu Ini
- **100% Mandiri & Bebas Ketergantungan CDN:** Three.js (`js/vendor/three/`) serta gambar latar JDM sudah disimpan lokal di folder `assets/`, sehingga mode 3D Showroom, My Garage 3D, maupun Tokyo Night Drag tetap berjalan cepat dan stabil tanpa bergantung server CDN eksternal.
- **Fallback 2D HD Otomatis:** Jika browser atau perangkat HP tidak mendukung WebGL, tampilan 2D HD aktif otomatis.
- **Akademi TKRO Terintegrasi Tanpa Login:** Menu **7. Akademi TKRO** menyimpan progres materi (`6/6`) dan skor latihan secara lokal di `localStorage` perangkat masing-masing, sekaligus terhubung langsung ke **4. My Garage** melalui tombol *Lihat di My Garage ↗*.
- **Konfigurasi Netlify Disertakan:** `netlify.toml`, `_headers` (pengaturan keamanan & cache aset/vendor), serta `_redirects` sudah tersedia di root project.
