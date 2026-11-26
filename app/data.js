export const SITE_DATA = {
  site: {
    name: "Dompet Keluarga",
    tagline: "Anggaran Rumah Tangga yang rapi, mudah, dan jujur."
  },
  categories: [
    {
      id: "hunian",
      name: "Hunian dan Rumah",
      badge: "HN",
      color: "#0d9488",
      description: "Biaya sewa, cicilan KPR, perbaikan rumah, dan perawatan properti.",
      tips: [
        "Negosiasi sewa saat perpanjangan kontrak atau cari unit lebih hemat.",
        "Lakukan perawatan preventif rutin agar biaya perbaikan besar terhindar."
      ]
    },
    {
      id: "makanan",
      name: "Makanan dan Belanja",
      badge: "MK",
      color: "#16a34a",
      description: "Belanja bulanan, makanan siap saji, snack, dan kebutuhan dapur sehari-hari.",
      tips: [
        "Buat daftar belanja mingguan dan beli grosir bahan pokok di pasar tradisional.",
        "Masak sendiri lebih sering dan batasi pesan antar makan siang kantor."
      ]
    },
    {
      id: "transportasi",
      name: "Transportasi",
      badge: "TR",
      color: "#2563eb",
      description: "Bensin, tol, parkir, ojek online, angkutan umum, dan perawatan kendaraan.",
      tips: [
        "Gabungkan perjalanan (trip chaining) dan gunakan transportasi massal untuk jarak jauh.",
        "Perawatan berkala (ganti oli, cek ban) mencegah kerusakan mahal di kemudian hari."
      ]
    },
    {
      id: "pendidikan",
      name: "Pendidikan",
      badge: "PD",
      color: "#9333ea",
      description: "SPP, buku, seragam, les privat, kursus, dan biaya pengembangan skill.",
      tips: [
        "Manfaatkan beasiswa, program bantuan sekolah, atau kelas gratis online.",
        "Beli buku bekas atau pinjam di perpustakaan untuk mengurangi belanja buku baru."
      ]
    },
    {
      id: "kesehatan",
      name: "Kesehatan",
      badge: "KS",
      color: "#e11d48",
      description: "BPJS, obat-obatan, kunjungan dokter, check-up, dan biaya darurat medis.",
      tips: [
        "Maksimalkan fasilitas BPJS/KIS dan klinik puskesmas untuk biaya dasar.",
        "Sediakan kotak P3K lengkap dan beli obat generik (kimia farma) yang lebih murah."
      ]
    },
    {
      id: "tabungan",
      name: "Tabungan dan Investasi",
      badge: "TB",
      color: "#f59e0b",
      description: "Simpanan rutin, deposito, reksa dana, saham, emas, dan aset jangka panjang.",
      tips: [
        "Atur transfer otomatis 'bayar diri sendiri dulu' tiap tanggal gajian.",
        "Diversifikasikan: campur instrumen likuid (tabungan) dan pertumbuhan (reksa dana/saham)."
      ]
    },
    {
      id: "hiburan",
      name: "Hiburan dan Gaya Hidup",
      badge: "HB",
      color: "#ec4899",
      description: "Streaming, nonton bioskop, travelling, hobi, belanja fashion, dan santai.",
      tips: [
        "Bagikan langganan streaming keluarga dan batasi belanja impulsif dengan aturan 24 jam.",
        "Cari hiburan gratis/murah: taman kota, event komunitas, museum hari gratis."
      ]
    },
    {
      id: "utilitas",
      name: "Listrik Air dan Komunikasi",
      badge: "UT",
      color: "#475569",
      description: "Tagihan PLN, PDAM, internet rumah, paket data HP, dan telepon tetap.",
      tips: [
        "Gunakan lampu LED, matikan alat tidak dipakai, dan atur AC suhu 24-26°C.",
        "Bandingkan paket internet provider dan gabungkan paket keluarga (family plan)."
      ]
    }
  ],
  references: [
    {
      id: "bps-susenas-2024",
      value: 1500556,
      year: 2024,
      period: "Maret 2024 (per capita per bulan)",
      source: "BPS",
      sourceNote: "Pengeluaran untuk Konsumsi Penduduk Indonesia Maret 2024 dan Indikator Kesejahteraan Rakyat 2024",
      details: {
        food: 751789,
        foodPercent: 50.10,
        nonFood: 748767,
        nonFoodPercent: 49.90,
        nonFoodBreakdown: {
          housing: 391751,
          goodsServices: 180325,
          ceremonies: 28326
        }
      }
    },
    {
      id: "umpf-dki-2025",
      value: 5396761,
      year: 2025,
      period: "Efektif 1 Januari 2025",
      source: "Keputusan Gubernur DKI Jakarta Nomor 829 Tahun 2024",
      sourceNote: "Naik 6,5 persen (Rp329.380) dari Rp5.067.381 pada 2024, berdasarkan Permenaker Nomor 16 Tahun 2024",
      details: {
        previousYear: 5067381,
        increaseAmount: 329380,
        increasePercent: 6.5,
        regulation: "Permenaker Nomor 16 Tahun 2024"
      }
    },
    {
      id: "bps-maret-2025",
      value: 1570000,
      year: 2025,
      period: "Maret 2025 (per capita per bulan)",
      source: "BPS",
      sourceNote: "Rata-rata pengeluaran per kapita bulanan sekitar Rp1,57 juta, makanan sekitar Rp775.516, non-makanan sekitar Rp799.583",
      details: {
        food: 775516,
        nonFood: 799583
      }
    }
  ],
  sampleHousehold: {
    label: "Keluarga Contoh (data contoh yang bisa diedit, bukan statistik resmi)",
    name: "Keluarga Contoh",
    members: 4,
    location: "Jakarta",
    monthlyIncome: 8000000,
    budget: {
      hunian: 2000000,
      makanan: 1800000,
      transportasi: 800000,
      pendidikan: 600000,
      kesehatan: 400000,
      tabungan: 1000000,
      hiburan: 500000,
      utilitas: 600000
    },
    totalPlannedExpenses: 7700000,
    plannedRemainder: 300000
  },
  sampleTransactions: [
    { id: "txn-1", date: "2026-11-01", kind: "income", category: null, amount: 8000000, note: "Gaji November", isExample: true },
    { id: "txn-2", date: "2026-11-03", kind: "expense", category: "makanan", amount: 450000, note: "Belanja pasar: beras 25kg, minyak goreng, telur", isExample: true },
    { id: "txn-3", date: "2026-11-05", kind: "expense", category: "utilitas", amount: 380000, note: "Tagihan listrik PLN November", isExample: true },
    { id: "txn-4", date: "2026-11-05", kind: "expense", category: "utilitas", amount: 120000, note: "Tagihan air PDAM November", isExample: true },
    { id: "txn-5", date: "2026-11-06", kind: "expense", category: "utilitas", amount: 350000, note: "Internet rumah (IndiHome) November", isExample: true },
    { id: "txn-6", date: "2026-11-07", kind: "expense", category: "transportasi", amount: 200000, note: "Isi bensin motor", isExample: true },
    { id: "txn-7", date: "2026-11-07", kind: "expense", category: "transportasi", amount: 150000, note: "Top up Kartu Commuter Line", isExample: true },
    { id: "txn-8", date: "2026-11-10", kind: "expense", category: "pendidikan", amount: 600000, note: "SPP sekolah anak (2 bulan)", isExample: true },
    { id: "txn-9", date: "2026-11-12", kind: "expense", category: "pendidikan", amount: 300000, note: "Les matematika privat", isExample: true },
    { id: "txn-10", date: "2026-11-15", kind: "expense", category: "kesehatan", amount: 400000, note: "Iuran BPJS Kesehatan keluarga", isExample: true },
    { id: "txn-11", date: "2026-11-18", kind: "expense", category: "kesehatan", amount: 180000, note: "Beli obat di apotek", isExample: true },
    { id: "txn-12", date: "2026-11-20", kind: "expense", category: "hiburan", amount: 250000, note: "Makan malam keluarga di restoran", isExample: true },
    { id: "txn-13", date: "2026-11-22", kind: "expense", category: "hiburan", amount: 120000, note: "Langganan Netflix/Disney+ bulanan", isExample: true },
    { id: "txn-14", date: "2026-11-25", kind: "expense", category: "tabungan", amount: 1000000, note: "Transfer tabungan rutin ke reksa dana", isExample: true },
    { id: "txn-15", date: "2026-10-01", kind: "income", category: null, amount: 8000000, note: "Gaji Oktober", isExample: true },
    { id: "txn-16", date: "2026-10-05", kind: "expense", category: "utilitas", amount: 370000, note: "Tagihan listrik PLN Oktober", isExample: true },
    { id: "txn-17", date: "2026-10-03", kind: "expense", category: "makanan", amount: 420000, note: "Belanja pasar mingguan Oktober", isExample: true },
    { id: "txn-18", date: "2026-10-07", kind: "expense", category: "transportasi", amount: 180000, note: "Bensin dan tol Oktober", isExample: true }
  ],
  savingsGoals: [
    {
      id: "goal-1",
      name: "Dana Darurat",
      targetAmount: 12000000,
      savedAmount: 4500000,
      deadline: "2027-12",
      purpose: "Menutupi 3-6 bulan pengeluaran hidup jika terjadi PHK atau darurat medis."
    },
    {
      id: "goal-2",
      name: "Liburan Keluarga",
      targetAmount: 5000000,
      savedAmount: 1750000,
      deadline: "2027-06",
      purpose: "Liburan ke Bali 5 hari 4 malam untuk 4 orang termasuk transport dan penginapan."
    },
    {
      id: "goal-3",
      name: "DP Rumah",
      targetAmount: 50000000,
      savedAmount: 8000000,
      deadline: "2028-12",
      purpose: "Uang muka 20% untuk KPR rumah tipe 45/90 di pinggiran Jakarta."
    }
  ],
  monthlySummaries: [
    { month: "Juli", monthNum: 7, year: 2026, income: 8000000, expenses: 7450000, isExample: true },
    { month: "Agustus", monthNum: 8, year: 2026, income: 8000000, expenses: 7620000, isExample: true },
    { month: "September", monthNum: 9, year: 2026, income: 8300000, expenses: 7780000, isExample: true },
    { month: "Oktober", monthNum: 10, year: 2026, income: 8000000, expenses: 7450000, isExample: true },
    { month: "November", monthNum: 11, year: 2026, income: 8000000, expenses: 7180000, isExample: true }
  ],
  glossary: [
    { term: "anggaran", definition: "Rencana keuangan bulanan yang mengatur pemasukan dan pengeluaran agar uang tidak boros." },
    { term: "arus kas", definition: "Aliran uang masuk (pemasukan) dan keluar (pengeluaran) dalam periode tertentu." },
    { term: "dana darurat", definition: "Tabungan cadangan 3-6 bulan pengeluaran untuk situasi tak terduga seperti PHK atau sakit." },
    { term: "kebutuhan", definition: "Pengeluaran wajib untuk kelangsungan hidup: makanan, hunian, transport, kesehatan, pendidikan." },
    { term: "keinginan", definition: "Pengeluaran non-esensial yang menambah kenyamanan: hiburan, makan luar, belanja fashion." },
    { term: "aturan 50 30 20", definition: "Metode anggaran: 50% kebutuhan, 30% keinginan, 20% tabungan dan pembayaran utang." },
    { term: "UMP", definition: "Upah Minimum Provinsi, standar upah terendah yang ditetapkan gubernur tiap tahun." },
    { term: "inflasi", definition: "Kenaikan harga barang dan jasa umum seiring waktu, menurunkan daya beli uang." },
    { term: "cicilan", definition: "Pembayaran bertahap untuk hutang atau pembelian besar (KPR, KKB, cicilan HP)." },
    { term: "likuiditas", definition: "Kemudahan mengubah aset menjadi tunai tanpa kehilangan nilai signifikan." },
    { term: "pos pengeluaran", definition: "Kategori pengeluaran seperti hunian, makanan, transportasi, dll. dalam anggaran." },
    { term: "defisit", definition: "Kondisi pengeluaran melebihi pemasukan dalam satu periode anggaran." },
    { term: "surplus", definition: "Kondisi pemasukan melebihi pengeluaran, sisa uang bisa ditabung atau diinvestasikan." },
    { term: "bayar diri sendiri dulu", definition: "Prinip menyisihkan tabungan/investasi otomatis saat gajian, sebelum belanja kebutuhan lain." }
  ],
  guides: [
    {
      id: "guide-50-30-20",
      title: "Aturan 50 30 20",
      readingTime: "5 menit",
      paragraphs: [
        "Aturan 50 30 20 adalah kerangka anggaran sederhana: alokasikan 50% pendapatan untuk kebutuhan, 30% untuk keinginan, dan 20% untuk tabungan serta pembayaran utang.",
        "Pada contoh pendapatan Rp8.000.000 per bulan: kebutuhan Rp4.000.000 (hunian, makanan, transport, utilitas, kesehatan, pendidikan), keinginan Rp2.400.000 (hiburan, gaya hidup, makan luar), tabungan/utang Rp1.600.000.",
        "Kebutuhan mencakup pos wajib: cicilan/sewa rumah Rp2.000.000, makanan Rp1.800.000, transportasi Rp800.000, utilitas Rp600.000, kesehatan Rp400.000, pendidikan Rp600.000 — total Rp6.200.000 (77,5%), melebihi target 50%.",
        "Ini berarti keluarga contoh perlu menyesuaikan: kurangi hunian, cari transport lebih murah, atau tingkatkan pendapatan agar proporsi kebutuhan turun ke 50%.",
        "Catatan: aturan ini adalah metode perencanaan pribadi, bukan data statistik resmi. Sesuaikan proporsi sesuai kondisi keluarga masing-masing."
      ]
    },
    {
      "id": "guide-amplop",
      "title": "Metode Amplop dan Pos Pengeluaran",
      "readingTime": "4 menit",
      "paragraphs": [
        "Metode amplop (envelope system) membagi uang tunai ke amplop fisik per kategori: hunian, makanan, transport, dll. Saat amplop kosong, berhenti belanja kategori itu.",
        "Versi digital: buat sub-rekening atau e-wallet terpisah per pos pengeluaran. Otomatisasi transfer gaji ke masing-masing 'amplop digital' tiap bulan.",
        "Keuntungan: visualisasi jelas sisa budget, mencegah overspending, dan membiasakan disiplin finansial tanpa spreadsheet rumit.",
        "Tips: sisihkan amplop 'tidak terduga' untuk biaya darurat kecil (servis motor, obat tiba-tiba) agar amplop utama tidak terganggu.",
        "Evaluasi bulanan: pindahkan sisa amplop ke tabungan atau amplop bulan depan, lalu isi ulang sesuai anggaran baru."
      ]
    },
    {
      "id": "guide-dana-darurat",
      "title": "Dana Darurat: Mulai dari Rp500.000 Pertama",
      "readingTime": "4 menit",
      "paragraphs": [
        "Dana darurat adalah benteng pertama keuangan. Target standar: 3 sampai 6 bulan total pengeluaran bulanan (bukan pendapatan).",
        "Untuk pengeluaran Rp7.700.000 per bulan, target dana darurat Rp23.100.000 sampai Rp46.200.000. Mulai kecil: targetkan Rp500.000 pertama dalam 1 bulan.",
        "Simpan di instrumen likuid dan aman: tabungan terpisah, pasar uang reksa dana, atau deposito 1 bulan yang mudah dicairkan.",
        "Jangan investasikan dana darurat di saham atau crypto — nilainya bisa turun saat Anda butuh uang mendadak.",
        "Setelah target tercapai, alirkan 20% anggaran ke investasi pertumbuhan (reksa dana saham, emas, DPLK) untuk membangun kekayaan jangka panjang."
      ]
    }
  ],
  sources: [
    {
      publisher: "BPS",
      title: "Pengeluaran untuk Konsumsi Penduduk Indonesia Maret 2024",
      year: 2024,
      url: "www.bps.go.id"
    },
    {
      publisher: "BPS",
      title: "Indikator Kesejahteraan Rakyat 2024",
      year: 2024,
      url: "www.bps.go.id"
    },
    {
      publisher: "Pemerintah Provinsi DKI Jakarta",
      title: "Keputusan Gubernur DKI Jakarta Nomor 829 Tahun 2024 tentang UMP Tahun 2025",
      year: 2024,
      url: "www.jakarta.go.id"
    },
    {
      publisher: "Kementerian Ketenagakerjaan RI",
      title: "Permenaker Nomor 16 Tahun 2024",
      year: 2024,
      url: "www.kemnaker.go.id"
    },
    {
      publisher: "OJK",
      "title": "Literasi Keuangan",
      "year": 2024,
      "url": "www.ojk.go.id"
    },
    {
      "publisher": "Bank Indonesia",
      "title": "Data dan Statistik Keuangan",
      "year": 2024,
      "url": "www.bi.go.id"
    }
  ]
};