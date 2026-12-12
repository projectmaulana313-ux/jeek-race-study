# Jeek Race Study — 3D PBR Showroom, Kuis PMKR, My Garage 3D/2D & Drag Race 402m

Aplikasi web statis interaktif pembelajaran **Teknik Kendaraan Ringan Otomotif (TKRO)** mata pelajaran **Pemeliharaan Mesin Kendaraan Ringan (PMKR)** dengan simulasi JDM 3D/2D & Tokyo Night Drag Racing 402m.

## Fitur Utama (7 Modul Terpadu)
1. **Lobi & Mode Kelas:** Mode Solo Siswa & Mode Turnamen Kelas (2–6 peserta).
2. **Showroom Asia 3D/2D (Toyota & Mitsubishi STD):** 6 mobil standar (`Corolla AE86 Trueno`, `GR Yaris RZ`, `Supra RZ MK4 A80`, `Lancer Evolution IX`, `Eclipse GSX`, `Pajero Sport Dakar`) lengkap dengan ekspor `.glb` & penampil 360° mandiri (`antigravity_car_3d.html`).
3. **Kuis PMKR Berpoin:** 30 soal PMKR lengkap dengan pembahasan teknis untuk mengumpulkan PTS modifikasi.
4. **My Garage 3D/2D:** Modifikasi 6 jalur PMKR (Stage 1–3), pilihan cat, velg, body kit, buka kap mesin (Engine Bay 3D), & sinkron langsung ke balapan.
5. **Drag Race 402m — Tokyo Night Highway:** Simulasi 402m dengan Christmas Tree, transmisi manual (`Space`/`Panah Atas`) & otomatis, 4 tingkat AI, efek burnout, wheel spin, turbo boost, dan fallback Canvas 2D HD otomatis.
6. **Podium & Panel Guru:** Klasemen 1–3, bank soal PMKR, dan ekspor CSV.
7. **Akademi TKRO (Tanpa Login):** 6 modul materi PMKR yang terhubung ke My Garage serta latihan Uji Pemahaman 10 soal.

## Publikasi Online (GitHub Pages)
- Seluruh path aset pada `index.html`, `antigravity_car_3d.html`, `styles.css`, `data/`, `js/`, dan `assets/` menggunakan **relative path** sehingga berjalan mulus di GitHub Pages (`https://projectmaulana313-ux.github.io/jeek-race-study/`).
- Menggunakan Three.js `0.160.0` ESM melalui `importmap` (`https://cdn.jsdelivr.net/npm/three@0.160.0/`) serta latar JDM SVG ringan dan responsif untuk Chrome desktop maupun HP Android.
