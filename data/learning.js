// data/learning.js — Materi pembelajaran terintegrasi JRS (TKRO / PMKR)
window.JEEK_LEARNING_MODULES = [
  {
    id: "induction",
    number: "01",
    title: "Sistem Pemasukan & Turbocharger",
    category: "PERFORMA MESIN",
    short: "Memahami aliran udara masuk, fungsi turbocharger, dan intercooler.",
    summary: "Sistem pemasukan menyalurkan udara ke mesin. Pada mesin turbo, turbocharger memanfaatkan energi gas buang untuk memampatkan udara masuk.",
    objectives: [
      "Menjelaskan fungsi sistem pemasukan udara.",
      "Mengidentifikasi fungsi turbocharger dan intercooler.",
      "Menjelaskan hubungan temperatur, tekanan, dan kerapatan udara secara sederhana."
    ],
    sections: [
      { heading: "1. Aliran udara masuk", body: "Udara melewati saluran masuk dan filter sebelum menuju mesin. Filter membantu menahan debu dan partikel agar tidak masuk ke ruang mesin." },
      { heading: "2. Turbocharger", body: "Turbocharger menggunakan turbin yang diputar oleh energi gas buang. Turbin terhubung dengan kompresor untuk memampatkan udara masuk. Tekanan udara masuk dapat meningkat, tetapi pengaturan sistem harus sesuai batas kerja mesin." },
      { heading: "3. Intercooler", body: "Udara hasil kompresi cenderung mengalami kenaikan temperatur. Intercooler membantu menurunkan temperatur udara tersebut sehingga kerapatannya meningkat pada tekanan yang sama. Intercooler bukan radiator cairan pendingin mesin." }
    ],
    components: ["Air filter", "Intake pipe", "Turbocharger", "Intercooler", "Throttle body"],
    garageUpgrade: "induction",
    garageLabel: "Induksi & Intercooler"
  },
  {
    id: "cooling",
    number: "02",
    title: "Sistem Pendinginan Mesin",
    category: "MANAJEMEN TEMPERATUR",
    short: "Mengenali radiator, thermostat, coolant, kipas, dan sirkulasi pendingin.",
    summary: "Sistem pendinginan menjaga temperatur kerja mesin dalam rentang yang dirancang pabrikan dengan memindahkan panas dari mesin ke lingkungan.",
    objectives: [
      "Menjelaskan tujuan sistem pendinginan mesin.",
      "Mengidentifikasi komponen utama sistem pendinginan.",
      "Menjelaskan fungsi radiator dan thermostat."
    ],
    sections: [
      { heading: "1. Tujuan pendinginan", body: "Pembakaran menghasilkan panas. Sebagian panas harus dilepas agar komponen tidak mengalami temperatur berlebihan dan mesin dapat bekerja pada temperatur yang sesuai." },
      { heading: "2. Radiator dan coolant", body: "Coolant menyerap panas dari mesin dan mengalirkannya menuju radiator. Di radiator, panas dilepas ke udara yang melewati sirip-sirip pendingin." },
      { heading: "3. Thermostat dan kipas", body: "Thermostat mengatur aliran coolant berdasarkan temperatur. Kipas membantu aliran udara melalui radiator, terutama ketika kendaraan bergerak lambat atau berhenti." }
    ],
    components: ["Radiator", "Coolant", "Thermostat", "Water pump", "Cooling fan"],
    garageUpgrade: "engine_cooling",
    garageLabel: "Intake & Hood Scoop"
  },
  {
    id: "exhaust",
    number: "03",
    title: "Sistem Pembuangan Gas",
    category: "ALIRAN GAS BUANG",
    short: "Memahami manifold, catalytic converter, resonator, dan muffler.",
    summary: "Sistem pembuangan menyalurkan gas sisa pembakaran dari mesin, meredam kebisingan, dan pada kendaraan tertentu membantu mengendalikan emisi.",
    objectives: [
      "Mengurutkan jalur umum gas buang.",
      "Menjelaskan fungsi catalytic converter dan muffler.",
      "Memahami bahwa perubahan exhaust perlu mempertimbangkan emisi, kebisingan, dan kalibrasi mesin."
    ],
    sections: [
      { heading: "1. Jalur gas buang", body: "Gas buang keluar dari exhaust manifold, kemudian melewati komponen pengolahan emisi dan peredam suara sebelum dilepas melalui ujung knalpot. Susunan komponen dapat berbeda menurut kendaraan." },
      { heading: "2. Catalytic converter", body: "Catalytic converter membantu mengubah sebagian zat pencemar dalam gas buang menjadi senyawa yang relatif lebih aman melalui reaksi katalitik." },
      { heading: "3. Muffler dan modifikasi", body: "Muffler meredam suara gas buang. Mengubah diameter atau hambatan saluran tidak otomatis meningkatkan tenaga; hasilnya bergantung pada desain mesin, tuning, emisi, dan aturan kebisingan." }
    ],
    components: ["Exhaust manifold", "Catalytic converter", "Resonator", "Muffler", "Tail pipe"],
    garageUpgrade: "exhaust",
    garageLabel: "Knalpot Racing"
  },
  {
    id: "efi",
    number: "04",
    title: "EFI, Pengapian & Engine Management",
    category: "KONTROL ELEKTRONIK",
    short: "Mengenali ECU, sensor, injektor, dan pengendalian pembakaran.",
    summary: "Engine Management System mengolah informasi sensor untuk mengendalikan fungsi mesin, termasuk injeksi bahan bakar dan waktu pengapian pada sistem yang menggunakannya.",
    objectives: [
      "Menjelaskan fungsi ECU/ECM.",
      "Mengidentifikasi sensor dan aktuator dasar.",
      "Menjelaskan bahwa data sensor menjadi masukan pengendalian mesin."
    ],
    sections: [
      { heading: "1. ECU / ECM", body: "ECU atau ECM merupakan unit kontrol elektronik yang menjalankan strategi pengendalian berdasarkan program dan masukan sensor. Fungsi yang dikendalikan bergantung pada desain kendaraan." },
      { heading: "2. Sensor dan aktuator", body: "Sensor mengirimkan informasi kondisi mesin atau kendaraan. Aktuator menerima perintah dari unit kontrol, misalnya injektor atau komponen pengendali tertentu." },
      { heading: "3. Injeksi dan pengapian", body: "Pada sistem EFI, ECU mengatur durasi injeksi berdasarkan berbagai masukan. Pada sistem pengapian elektronik yang terintegrasi, unit kontrol juga dapat menentukan waktu pengapian sesuai strategi pabrikan." }
    ],
    components: ["ECU / ECM", "Sensor", "Injektor", "Ignition coil", "Busi"],
    garageUpgrade: "ecu_fuel",
    garageLabel: "Remap ECU & Bahan Bakar"
  },
  {
    id: "wheels",
    number: "05",
    title: "Roda, Ban & Traksi",
    category: "PEMINDAHAN GAYA",
    short: "Memahami ban, velg, gaya gesek, tekanan ban, dan traksi.",
    summary: "Ban menjadi bidang kontak kendaraan dengan jalan. Traksi adalah kemampuan ban menghasilkan gaya longitudinal maupun lateral tanpa kehilangan cengkeraman secara berlebihan.",
    objectives: [
      "Menjelaskan fungsi ban dan velg.",
      "Mengidentifikasi faktor yang memengaruhi traksi.",
      "Menjelaskan pentingnya tekanan ban sesuai rekomendasi."
    ],
    sections: [
      { heading: "1. Ban dan bidang kontak", body: "Ban menopang beban kendaraan dan menghasilkan gaya melalui kontak dengan permukaan jalan. Konstruksi, kompon, temperatur, kondisi permukaan, dan tekanan memengaruhi karakteristiknya." },
      { heading: "2. Traksi", body: "Traksi diperlukan saat kendaraan berakselerasi, mengerem, dan berbelok. Jika gaya yang diminta melebihi kemampuan cengkeram ban, roda dapat mengalami slip." },
      { heading: "3. Tekanan dan kondisi ban", body: "Tekanan ban harus diperiksa ketika ban dingin dan mengikuti rekomendasi pabrikan atau prosedur kerja yang berlaku. Jangan menggunakan satu angka tekanan untuk semua kendaraan dan kondisi." }
    ],
    components: ["Tire / ban", "Rim / velg", "Wheel hub", "Brake assembly", "Tire pressure"],
    garageUpgrade: "wheels_tires",
    garageLabel: "Velg & Ban Drag"
  },
  {
    id: "aero",
    number: "06",
    title: "Aerodinamika & Struktur Bodi",
    category: "STABILITAS KENDARAAN",
    short: "Mengenali drag, downforce, splitter, diffuser, dan spoiler.",
    summary: "Aerodinamika mempelajari interaksi aliran udara dengan kendaraan. Bentuk bodi memengaruhi hambatan udara dan gaya aerodinamis pada berbagai kecepatan.",
    objectives: [
      "Membedakan hambatan udara dan downforce.",
      "Menjelaskan fungsi umum spoiler, splitter, dan diffuser.",
      "Memahami kompromi antara stabilitas dan hambatan udara."
    ],
    sections: [
      { heading: "1. Drag dan downforce", body: "Drag adalah gaya hambat udara yang berlawanan dengan arah gerak kendaraan. Downforce adalah gaya aerodinamis ke arah bawah yang dapat membantu menambah beban normal pada roda pada kondisi tertentu." },
      { heading: "2. Komponen aerodinamika", body: "Splitter, spoiler, wing, dan diffuser dirancang untuk mengelola aliran udara. Efek setiap komponen bergantung pada bentuk, sudut, posisi, dan keseluruhan desain kendaraan." },
      { heading: "3. Kompromi desain", body: "Peningkatan downforce sering disertai peningkatan drag. Karena itu, desain aerodinamika harus menyeimbangkan stabilitas, hambatan, kebutuhan lintasan, dan keselamatan." }
    ],
    components: ["Front splitter", "Spoiler / wing", "Underbody", "Rear diffuser", "Body structure"],
    garageUpgrade: "aero_wing",
    garageLabel: "GT Wing & Weight Reduction"
  }
];

window.JEEK_LEARNING_QUIZ = [
  {
    q: "Apa fungsi utama intercooler pada mesin turbocharged?",
    options: ["Mendinginkan udara hasil kompresi sebelum masuk ke mesin", "Mendinginkan oli transmisi", "Menaikkan tekanan oli mesin", "Mengatur celah katup"],
    answer: 0,
    explanation: "Intercooler menurunkan temperatur udara yang telah dikompresi turbocharger. Udara yang lebih dingin cenderung memiliki kerapatan lebih tinggi pada tekanan yang sama."
  },
  {
    q: "Komponen yang melepas panas coolant ke udara pada sistem pendinginan adalah ...",
    options: ["Alternator", "Radiator", "Starter motor", "Muffler"],
    answer: 1,
    explanation: "Radiator memindahkan panas dari coolant ke udara melalui pipa dan sirip pendingin."
  },
  {
    q: "Apa fungsi umum thermostat pada sistem pendinginan mesin?",
    options: ["Mengatur aliran coolant berdasarkan temperatur", "Menyaring udara masuk", "Mengatur tekanan ban", "Mengubah gas buang menjadi energi listrik"],
    answer: 0,
    explanation: "Thermostat membantu mengatur sirkulasi coolant agar mesin mencapai dan mempertahankan temperatur kerja yang dirancang."
  },
  {
    q: "Komponen yang berfungsi meredam kebisingan gas buang adalah ...",
    options: ["Intercooler", "Throttle body", "Muffler", "Radiator"],
    answer: 2,
    explanation: "Muffler atau peredam knalpot mengurangi tingkat kebisingan aliran gas buang."
  },
  {
    q: "Dalam sistem EFI, ECU/ECM pada umumnya berperan sebagai ...",
    options: ["Unit pengolah masukan sensor dan pengendali aktuator", "Pompa mekanis bahan bakar", "Penyaring gas buang", "Pendingin udara kabin"],
    answer: 0,
    explanation: "ECU/ECM memproses data sensor dan mengendalikan aktuator sesuai strategi kontrol yang diprogram."
  },
  {
    q: "Kondisi ketika gaya yang diminta pada ban melebihi kemampuan cengkeramnya dapat menyebabkan ...",
    options: ["Radiator bocor", "Roda mengalami slip", "Tekanan oli selalu naik", "ECU mati secara otomatis"],
    answer: 1,
    explanation: "Jika gaya longitudinal atau lateral melampaui kemampuan kontak ban-jalan, ban dapat kehilangan cengkeraman dan mengalami slip."
  },
  {
    q: "Tekanan ban kendaraan sebaiknya ditentukan berdasarkan ...",
    options: ["Angka yang sama untuk semua mobil", "Warna velg", "Rekomendasi pabrikan dan prosedur pemeriksaan", "Keinginan pengemudi tanpa pemeriksaan"],
    answer: 2,
    explanation: "Tekanan ban perlu mengikuti rekomendasi pabrikan serta diperiksa sesuai prosedur, termasuk kondisi temperatur ban."
  },
  {
    q: "Apa yang dimaksud dengan drag dalam aerodinamika kendaraan?",
    options: ["Gaya hambat udara yang berlawanan dengan arah gerak", "Gaya dorong dari mesin", "Gaya gesek kampas rem", "Gaya pegas suspensi"],
    answer: 0,
    explanation: "Drag merupakan gaya aerodinamis yang menahan gerak kendaraan ketika melaju melalui udara."
  },
  {
    q: "Downforce pada kendaraan dirancang untuk ...",
    options: ["Mengurangi massa mesin", "Menambah gaya aerodinamis ke arah bawah", "Mendinginkan radiator", "Meningkatkan volume bahan bakar"],
    answer: 1,
    explanation: "Downforce adalah gaya aerodinamis ke arah bawah yang dapat membantu meningkatkan beban normal roda, terutama pada kecepatan tertentu."
  },
  {
    q: "Mengapa modifikasi sistem exhaust tidak otomatis selalu meningkatkan tenaga mesin?",
    options: ["Karena exhaust tidak berhubungan dengan mesin", "Karena hasilnya dipengaruhi desain mesin, aliran, tuning, dan komponen lain", "Karena semua muffler memiliki fungsi sama", "Karena gas buang tidak bergerak"],
    answer: 1,
    explanation: "Perubahan exhaust perlu disesuaikan dengan karakter mesin dan kalibrasi. Desain yang tidak sesuai dapat menurunkan performa, meningkatkan kebisingan, atau memengaruhi emisi."
  }
];
