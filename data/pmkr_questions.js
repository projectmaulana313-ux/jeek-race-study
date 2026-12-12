(function (global) {
  const PMKR_QUESTIONS = [
    // 1. Sistem Bahan Bakar & EFI (5 soal)
    {
      id: "efi-1",
      topic: "Sistem Bahan Bakar & EFI",
      question: "Berapakah perbandingan campuran udara dan bahan bakar ideal (stoikiometri) pada mesin bensin EFI?",
      options: ["10,5 : 1", "12,5 : 1", "14,7 : 1", "18,0 : 1"],
      answer: 2,
      explanation: "Perbandingan stoikiometri udara dan bensin adalah 14,7 : 1 (14,7 kg udara berbanding 1 kg bensin) agar pembakaran sempurna dan emisi rendah."
    },
    {
      id: "efi-2",
      topic: "Sistem Bahan Bakar & EFI",
      question: "Komponen pada sistem EFI yang berfungsi menjaga tekanan bahan bakar di fuel rail tetap konstan terhadap kevakuman intake manifold adalah...",
      options: ["Fuel Pump", "Fuel Filter", "Pressure Regulator", "Pulsation Damper"],
      answer: 2,
      explanation: "Fuel Pressure Regulator mengatur tekanan bahan bakar agar selisih tekanan antara fuel rail dan intake manifold selalu stabil, sehingga volume semprotan injektor akurat."
    },
    {
      id: "efi-3",
      topic: "Sistem Bahan Bakar & EFI",
      question: "Pada mesin bensin EFI, komponen yang menyemprotkan bahan bakar berbentuk kabut halus ke intake port atau ruang bakar atas perintah ECU adalah...",
      options: ["Karburator", "Injektor", "Throttle Body", "Idle Air Control Valve"],
      answer: 1,
      explanation: "Injektor bekerja secara elektromagnetik (solenoid) membuka katup jarum berdasarkan durasi pulsa listrik (injection pulse width) dari ECU."
    },
    {
      id: "efi-4",
      topic: "Sistem Bahan Bakar & EFI",
      question: "Jika saringan bahan bakar (fuel filter) tersumbat parah, gejala utama yang dirasakan pada saat akselerasi putaran tinggi adalah...",
      options: [
        "Mesin tersendat/brebet dan kehilangan tenaga",
        "Tekanan oli mesin naik drastis",
        "Suhu air pendingin turun di bawah normal",
        "Putaran stasioner menjadi terlalu tinggi"
      ],
      answer: 0,
      explanation: "Filter bensin yang tersumbat menghambat debit aliran bahan bakar saat beban berat/RPM tinggi, sehingga campuran menjadi terlalu kurus (lean) dan tenaga drop."
    },
    {
      id: "efi-5",
      topic: "Sistem Bahan Bakar & EFI",
      question: "Pada saat mesin masih dingin, ECU memperkaya campuran bahan bakar. Pada sistem karburator konvensional, fungsi ini dilakukan oleh...",
      options: ["Sistem Pelampung", "Sistem Choke", "Sistem Tenaga", "Sistem Kecepatan Tinggi"],
      answer: 1,
      explanation: "Katup choke menutup sebagian saluran udara masuk saat start dingin agar kevakuman menarik lebih banyak bensin sehingga mesin mudah hidup."
    },

    // 2. Sistem Pengapian (5 soal)
    {
      id: "ign-1",
      topic: "Sistem Pengapian",
      question: "Fungsi utama koil pengapian (ignition coil) pada kendaraan ringan adalah...",
      options: [
        "Menurunkan tegangan alternator ke aki",
        "Menaikkan tegangan baterai 12V menjadi tegangan tinggi (15.000–30.000V)",
        "Mengatur celah katup buang",
        "Menstabilkan putaran idle AC"
      ],
      answer: 1,
      explanation: "Koil bekerja berdasarkan induksi elektromagnetik kumparan primer dan sekunder untuk menghasilkan tegangan tinggi guna memercikkan bunga api di busi."
    },
    {
      id: "ign-2",
      topic: "Sistem Pengapian",
      question: "Jika celah elektroda busi (spark plug gap) terlalu lebar dari standar spesifikasi, akibat yang paling mungkin terjadi adalah...",
      options: [
        "Bunga api gagal meloncat atau misfire pada putaran/tekanan kompresi tinggi",
        "Tekanan oli berkurang",
        "Katup masuk tidak bisa menutup",
        "Radiator cepat bocor"
      ],
      answer: 0,
      explanation: "Celah busi terlalu lebar membutuhkan tegangan tembus jauh lebih tinggi; saat akselerasi penuh koil bisa kewalahan sehingga terjadi misfire."
    },
    {
      id: "ign-3",
      topic: "Sistem Pengapian",
      question: "Pada sistem pengapian elektronik modern tipe DIS (Distributorless Ignition System) atau Coil-on-Plug (COP), timing pengapian diatur oleh...",
      options: ["Vacum Advancer mekanis", "Centrifugal Advancer", "ECU berdasarkan sinyal CKP dan sensor lain", "Platina dan Kondensor"],
      answer: 2,
      explanation: "Sistem ESA/DIS/COP menggunakan ECU untuk menentukan sudut pengapian optimal sesuai RPM (CKP), beban mesin (MAP/MAF), dan suhu."
    },
    {
      id: "ign-4",
      topic: "Sistem Pengapian",
      question: "Urutan pengapian (firing order) yang paling umum digunakan pada mesin mobil 4 silinder segaris adalah...",
      options: ["1 - 2 - 3 - 4", "1 - 3 - 4 - 2", "1 - 4 - 2 - 3", "4 - 3 - 2 - 1"],
      answer: 1,
      explanation: "Firing order 1-3-4-2 paling banyak dipakai pada mesin 4 silinder segaris untuk menyeimbangkan gaya getar dan meratakan langkah usaha."
    },
    {
      id: "ign-5",
      topic: "Sistem Pengapian",
      question: "Apakah akibatnya jika saat pengapian (ignition timing) terlalu maju (terlalu awal sebelum TMA)?",
      options: [
        "Terjadi knocking (ngelitik) dan tenaga mesin menurun",
        "Knalpot menjadi sangat dingin",
        "Aki cepat penuh",
        "Tekanan bahan bakar menjadi nol"
      ],
      answer: 0,
      explanation: "Pengapian terlalu maju memicu ledakan sebelum piston mencapai posisi optimal, menimbulkan gelombang tekanan berlawanan (detonasi/knocking)."
    },

    // 3. Sistem Pelumasan & Pendingin (5 soal)
    {
      id: "lub-1",
      topic: "Sistem Pelumasan & Pendingin",
      question: "Kode kekentalan oli mesin bertuliskan SAE 10W-40 memiliki arti bahwa...",
      options: [
        "Oli hanya bisa dipakai 10 sampai 40 hari",
        "Oli multigrade dengan kekentalan 10 pada suhu dingin (Winter) dan 40 pada suhu kerja panas",
        "Oli terbuat dari 10% mineral dan 40% air",
        "Tekanan oli minimal 10 bar dan maksimal 40 bar"
      ],
      answer: 1,
      explanation: "SAE 10W-40 adalah oli multigrade: angka 10W menunjukkan viskositas saat suhu dingin agar mudah mengalir saat start, sedangkan 40 saat suhu kerja 100°C."
    },
    {
      id: "lub-2",
      topic: "Sistem Pelumasan & Pendingin",
      question: "Komponen sistem pendingin yang berfungsi menahan air pendingin tetap bersirkulasi hanya di dalam blok mesin saat suhu masih dingin adalah...",
      options: ["Water Pump", "Thermostat", "Radiator Cap", "Reservoir Tank"],
      answer: 1,
      explanation: "Thermostat menutup saluran menuju radiator ketika mesin dingin sehingga mesin cepat mencapai suhu kerja ideal (±80–90°C), lalu membuka saat panas."
    },
    {
      id: "lub-3",
      topic: "Sistem Pelumasan & Pendingin",
      question: "Mengapa tutup radiator (radiator cap) memiliki katup tekan (pressure valve)?",
      options: [
        "Untuk membuang oli yang tercampur air",
        "Untuk menaikkan tekanan sistem pendingin sehingga titik didih cairan pendingin meningkat (>100°C)",
        "Untuk mempercepat putaran water pump",
        "Agar udara luar selalu masuk ke radiator"
      ],
      answer: 1,
      explanation: "Dengan menjaga tekanan di kisaran 0,9–1,1 bar, titik didih air coolant naik sekitar 120°C sehingga tidak mudah mendidih/menguap saat beban berat."
    },
    {
      id: "lub-4",
      topic: "Sistem Pelumasan & Pendingin",
      question: "Katup pada saringan oli (oil filter) yang tetap mengalirkan oli ke komponen mesin meskipun elemen filter tersumbat kotoran disebut...",
      options: ["Relief Valve", "Check Valve", "Bypass Valve", "PCV Valve"],
      answer: 2,
      explanation: "Bypass valve mencegah mesin mengalami kekurangan pelumasan total jika filter oli mampat akibat jarang diganti."
    },
    {
      id: "lub-5",
      topic: "Sistem Pelumasan & Pendingin",
      question: "Jika ditemukan oli mesin berubah warna menjadi putih kecokelatan seperti susu (emulsi) saat pemeriksaan dipstick, kemungkinan kerusakannya adalah...",
      options: [
        "Busi terlalu renggang",
        "Gasket kepala silinder bocor sehingga air radiator tercampur ke ruang oli",
        "Filter udara kotor",
        "Timing belt terlalu kencang"
      ],
      answer: 1,
      explanation: "Air coolant yang merembes lewat paking silinder head yang rusak bercampur dengan oli dan membentuk emulsi berwarna putih susu."
    },

    // 4. Mekanisme Katup & Kepala Silinder (5 soal)
    {
      id: "val-1",
      topic: "Mekanisme Katup & Kepala Silinder",
      question: "Teknologi pengaturan bukaan katup variabel milik Toyota dan Mitsubishi secara berturut-turut dikenal dengan nama...",
      options: [
        "VTEC dan i-DSI",
        "VVT-i dan MIVEC",
        "DOHC dan SOHC",
        "Turbo dan Intercooler"
      ],
      answer: 1,
      explanation: "Toyota menggunakan VVT-i (Variable Valve Timing-intelligent) sedangkan Mitsubishi menggunakan MIVEC (Mitsubishi Innovative Valve timing Electronic Control)."
    },
    {
      id: "val-2",
      topic: "Mekanisme Katup & Kepala Silinder",
      question: "Pada mesin 4 langkah, perbandingan putaran poros engkol (crankshaft) dengan poros nok (camshaft) adalah...",
      options: ["1 : 1", "2 : 1", "1 : 2", "4 : 1"],
      answer: 1,
      explanation: "Dalam 1 siklus 4-tak (2 putaran crankshaft = 720°), katup isap dan buang hanya membuka 1 kali (1 putaran camshaft = 360°), sehingga rasionya 2 : 1."
    },
    {
      id: "val-3",
      topic: "Mekanisme Katup & Kepala Silinder",
      question: "Apa dampak negatif jika celah katup (valve clearance) disetel terlalu rapat atau nol?",
      options: [
        "Katup tidak menutup sempurna saat mesin panas, menyebabkan kebocoran kompresi dan katup terbakar",
        "Suara ketukan katup menjadi sangat berisik",
        "Tekanan ban ikut menurun",
        "Putaran motor starter menjadi terlalu kencang"
      ],
      answer: 0,
      explanation: "Saat mesin panas, batang katup memuai memanjang. Tanpa celah yang cukup, katup tetap sedikit terbuka sehingga kompresi bocor dan daun katup bisa gosong."
    },
    {
      id: "val-4",
      topic: "Mekanisme Katup & Kepala Silinder",
      question: "Alat ukur presisi yang digunakan teknisi TKR untuk menyetel celah katup secara manual adalah...",
      options: ["Micrometer Outside", "Dial Indicator", "Feeler Gauge", "Hydrometer"],
      answer: 2,
      explanation: "Feeler gauge (thickness gauge) berupa bilah baja tipis dengan ketebalan terkalibrasi (misal 0,20 mm) untuk mengukur celah antara rocker arm/tappet dan batang katup."
    },
    {
      id: "val-5",
      topic: "Mekanisme Katup & Kepala Silinder",
      question: "Apa perbedaan utama antara konstruksi kepala silinder SOHC dan DOHC?",
      options: [
        "SOHC memakai 1 poros nok, sedangkan DOHC memakai 2 poros nok (isap & buang terpisah)",
        "SOHC hanya untuk mesin diesel",
        "DOHC tidak memiliki katup buang",
        "SOHC selalu menggunakan sistem injeksi langsung"
      ],
      answer: 0,
      explanation: "DOHC (Double Overhead Camshaft) menggunakan dua camshaft terpisah untuk katup intake dan exhaust sehingga efisiensi volumetrik di RPM tinggi lebih baik."
    },

    // 5. Sensor & Manajemen Mesin (EMS) (5 soal)
    {
      id: "ems-1",
      topic: "Sensor & Manajemen Mesin (EMS)",
      question: "Sensor yang mendeteksi posisi sudut dan kecepatan putaran poros engkol untuk menentukan waktu pengapian serta injeksi adalah...",
      options: ["IAT Sensor", "CKP Sensor (Crankshaft Position)", "O2 Sensor", "Knock Sensor"],
      answer: 1,
      explanation: "CKP (Crankshaft Position Sensor) memberi sinyal RPM dan posisi TMA piston ke ECU; bila sensor ini rusak total, mesin umumnya tidak mau hidup."
    },
    {
      id: "ems-2",
      topic: "Sensor & Manajemen Mesin (EMS)",
      question: "Sensor TPS (Throttle Position Sensor) berfungsi untuk mengirimkan informasi kepada ECU mengenai...",
      options: [
        "Suhu gas buang di knalpot",
        "Sudut pembukaan katup gas sesuai injakan pedal pengemudi",
        "Tekanan oli di blok silinder",
        "Kadar oksigen sisa pembakaran"
      ],
      answer: 1,
      explanation: "TPS membaca persentase bukaan throttle valve (idle, akselerasi parsial, hingga WOT/gas penuh) untuk penyesuaian suplai bahan bakar."
    },
    {
      id: "ems-3",
      topic: "Sensor & Manajemen Mesin (EMS)",
      question: "Sensor yang dipasang pada saluran gas buang (exhaust manifold) untuk memantau apakah campuran udara-bensin terlalu kaya atau terlalu kurus adalah...",
      options: ["ECT Sensor", "MAP Sensor", "Oxygen (O2) Sensor", "CMP Sensor"],
      answer: 2,
      explanation: "Oxygen sensor (Lambda sensor) membaca kadar oksigen sisa di gas buang sebagai umpan balik (closed-loop) agar ECU menjaga rasio AFR tetap ideal."
    },
    {
      id: "ems-4",
      topic: "Sensor & Manajemen Mesin (EMS)",
      question: "Perbedaan fungsi antara MAF (Mass Air Flow) dan MAP (Manifold Absolute Pressure) adalah...",
      options: [
        "MAF mengukur massa aliran udara masuk langsung, sedangkan MAP mengukur tekanan/kevakuman di intake manifold",
        "MAF hanya mengukur suhu air radiator",
        "MAP dipasang di dalam tangki bensin",
        "Keduanya adalah sensor tekanan ban"
      ],
      answer: 0,
      explanation: "Keduanya dipakai ECU untuk menghitung beban mesin dan jumlah udara yang masuk ke silinder guna menentukan jumlah bensin yang disemprotkan."
    },
    {
      id: "ems-5",
      topic: "Sensor & Manajemen Mesin (EMS)",
      question: "Saat lampu indikator Check Engine (MIL) menyala, alat yang digunakan teknisi untuk membaca kode kerusakan (DTC) dari soket OBD-II adalah...",
      options: ["Timing Light", "Scan Tool / OBD Scanner", "Compression Tester", "Multimeter Analog saja"],
      answer: 1,
      explanation: "Scan Tool membaca Diagnostic Trouble Code (DTC) dan live data sensor yang tersimpan di memori ECU melalui konektor OBD-II."
    },

    // 6. Pemasukan, Pembuangan & Turbo (5 soal)
    {
      id: "trb-1",
      topic: "Pemasukan, Pembuangan & Turbo",
      question: "Dari manakah sumber energi yang memutar turbin pada sistem Turbocharger?",
      options: [
        "Sabuk/belt yang terhubung ke poros engkol",
        "Aliran gas buang bertekanan dari exhaust manifold",
        "Motor listrik dari baterai 12V",
        "Putaran pompa air radiator"
      ],
      answer: 1,
      explanation: "Turbocharger memanfaatkan energi panas dan tekanan gas buang untuk memutar turbin exhaust yang seporos dengan kompresor udara masuk."
    },
    {
      id: "trb-2",
      topic: "Pemasukan, Pembuangan & Turbo",
      question: "Mengapa mobil turbo bertenaga tinggi seperti Toyota Supra & Lancer Evo dilengkapi Intercooler?",
      options: [
        "Untuk memanaskan bahan bakar sebelum masuk tangki",
        "Untuk mendinginkan udara bertekanan dari turbo agar kerapatan oksigen meningkat sebelum masuk ruang bakar",
        "Untuk meredam suara knalpot belakang",
        "Untuk menggantikan fungsi radiator mesin"
      ],
      answer: 1,
      explanation: "Udara yang dikompresi turbo menjadi panas dan mengembang. Intercooler menurunkannya agar molekul oksigen lebih padat dan mencegah knocking."
    },
    {
      id: "trb-3",
      topic: "Pemasukan, Pembuangan & Turbo",
      question: "Komponen pada sistem turbocharger yang bertugas membuang kelebihan tekanan gas buang agar boost pressure tidak melebihi batas aman adalah...",
      options: ["Wastegate", "Throttle Body", "Catalytic Converter", "Resonator"],
      answer: 0,
      explanation: "Wastegate membuka saluran bypass gas buang saat tekanan boost mencapai target tertentu sehingga putaran turbin tidak overboost."
    },
    {
      id: "trb-4",
      topic: "Pemasukan, Pembuangan & Turbo",
      question: "Katup yang melepaskan udara bertekanan di pipa intake saat pengemudi melepas pedal gas mendadak (terdengar suara khas 'pssshh') adalah...",
      options: ["PCV Valve", "Blow-Off Valve (BOV)", "EGR Valve", "Thermostat"],
      answer: 1,
      explanation: "Blow-Off Valve mencegah gelombang balik tekanan udara (compressor surge) menghantam bilah kompresor turbo ketika throttle mendadak tertutup."
    },
    {
      id: "trb-5",
      topic: "Pemasukan, Pembuangan & Turbo",
      question: "Fungsi utama Catalytic Converter pada sistem pembuangan kendaraan modern adalah...",
      options: [
        "Mengubah gas beracun (CO, HC, NOx) menjadi gas yang lebih ramah lingkungan",
        "Menambah suara knalpot menjadi lebih keras",
        "Meningkatkan tekanan oli transmisi",
        "Menyaring debu sebelum masuk ruang bakar"
      ],
      answer: 0,
      explanation: "Catalytic converter memanfaatkan katalis logam mulia untuk mereaksikan gas buang beracun menjadi CO2, H2O, dan N2."
    }
  ];

  global.JeekQuestions = {
    ALL: PMKR_QUESTIONS,
    getTopics() {
      return [...new Set(PMKR_QUESTIONS.map((q) => q.topic))];
    },
    sample(count = 10, topic = "ALL") {
      const pool = topic === "ALL"
        ? [...PMKR_QUESTIONS]
        : PMKR_QUESTIONS.filter((q) => q.topic === topic);

      // Shuffle Fisher-Yates
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }

      // If topic-filtered pool is smaller than requested count, top up from remaining questions
      if (pool.length < count) {
        const usedIds = new Set(pool.map((q) => q.id));
        const extra = PMKR_QUESTIONS.filter((q) => !usedIds.has(q.id));
        for (let i = extra.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [extra[i], extra[j]] = [extra[j], extra[i]];
        }
        return pool.concat(extra).slice(0, count);
      }
      return pool.slice(0, count);
    }
  };
})(window);
