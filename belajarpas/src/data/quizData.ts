export type LearningStyle = 'visual' | 'auditori' | 'kinestetik';

export interface QuizOption {
  readonly id: string;
  readonly label: string;
  readonly style: LearningStyle;
}

export interface QuizQuestion {
  readonly id: number;
  readonly context: string;
  readonly prompt: string;
  readonly options: readonly [QuizOption, QuizOption, QuizOption];
}

export interface LearningStyleProfile {
  readonly style: LearningStyle;
  readonly title: string;
  readonly wrappedTitle: string;
  readonly wrappedQuote: string;
  readonly tagline: string;
  readonly summary: string;
  readonly strengths: readonly string[];
  readonly tips: readonly string[];
  readonly studyFormat: string;
}

export const QUIZ_QUESTIONS: readonly QuizQuestion[] = [
  {
    id: 1,
    context: 'Persiapan Ujian',
    prompt: 'Saat mulai mempelajari bab baru yang cukup panjang, cara mana yang paling cepat membuatmu paham?',
    options: [
      {
        id: 'q1-a',
        label: 'Membuat rangkuman dengan warna stabilo, diagram alur, atau peta pikiran (mind map).',
        style: 'visual',
      },
      {
        id: 'q1-b',
        label: 'Membaca catatan dengan suara pelan atau menyimak penjelasan ulang dari video/rekaman.',
        style: 'auditori',
      },
      {
        id: 'q1-c',
        label: 'Langsung mencoba latihan soal dan mempraktikkan contoh kasusnya sendiri.',
        style: 'kinestetik',
      },
    ],
  },
  {
    id: 2,
    context: 'Di Kelas atau Kuliah',
    prompt: 'Ketika guru atau dosen menjelaskan konsep yang rumit, hal apa yang paling membantumu menangkap intinya?',
    options: [
      {
        id: 'q2-a',
        label: 'Menyimak intonasi penjelasan dan ikut sesi diskusi tanya-jawab.',
        style: 'auditori',
      },
      {
        id: 'q2-b',
        label: 'Sambil menulis ulang poin kunci, membuat coretan kecil, atau membayangkan praktiknya.',
        style: 'kinestetik',
      },
      {
        id: 'q2-c',
        label: 'Memperhatikan slide, grafik, tabel perbandingan, atau skema di papan tulis.',
        style: 'visual',
      },
    ],
  },
  {
    id: 3,
    context: 'Latihan Presentasi',
    prompt: 'Besok kamu harus presentasi tugas di depan kelas. Bagaimana caramu mempersiapkan diri?',
    options: [
      {
        id: 'q3-a',
        label: 'Latihan sambil berdiri, menggerakkan tangan, dan simulasi seperti saat tampil sungguhan.',
        style: 'kinestetik',
      },
      {
        id: 'q3-b',
        label: 'Membayangkan urutan slide, tata letak poin, dan gambar pendukung di tiap halaman.',
        style: 'visual',
      },
      {
        id: 'q3-c',
        label: 'Mengucapkan kalimat pembuka dan transisi dengan suara lantang agar alurnya terdengar pas.',
        style: 'auditori',
      },
    ],
  },
  {
    id: 4,
    context: 'Belajar Tools Baru',
    prompt: 'Jika kamu perlu menguasai aplikasi atau software baru untuk tugas, langkah pertamamu biasanya:',
    options: [
      {
        id: 'q4-a',
        label: 'Melihat panduan bergambar, tangkapan layar langkah kerja, atau struktur menunya dulu.',
        style: 'visual',
      },
      {
        id: 'q4-b',
        label: 'Langsung klik dan eksplorasi fitur-fiturnya sendiri sampai paham pola kerjanya.',
        style: 'kinestetik',
      },
      {
        id: 'q4-c',
        label: 'Meminta teman menjelaskan secara lisan atau memutar video tutorial yang dijelaskan dengan suara.',
        style: 'auditori',
      },
    ],
  },
  {
    id: 5,
    context: 'Kerja Kelompok',
    prompt: 'Saat mengerjakan proyek kelompok bareng teman SMA atau kuliah, peran mana yang terasa paling nyaman?',
    options: [
      {
        id: 'q5-a',
        label: 'Memimpin diskusi brainstorming, bertukar argumen, dan menjelaskan ide secara lisan.',
        style: 'auditori',
      },
      {
        id: 'q5-b',
        label: 'Menyusun kerangka visual, tabel ringkasan, infografis, atau tata letak slide.',
        style: 'visual',
      },
      {
        id: 'q5-c',
        label: 'Langsung mengeksekusi prototipe, eksperimen, atau menguji hasil kerja secara langsung.',
        style: 'kinestetik',
      },
    ],
  },
  {
    id: 6,
    context: 'Menghafal Materi',
    prompt: 'Ketika harus mengingat rumus, definisi, atau urutan tahapan penting, trik andalanmu adalah:',
    options: [
      {
        id: 'q6-a',
        label: 'Menulisnya berulang kali di kertas atau mengaitkannya dengan pengalaman nyata sehari-hari.',
        style: 'kinestetik',
      },
      {
        id: 'q6-b',
        label: 'Mengucapkannya berulang seperti sedang mengajar orang lain atau membuat singkatan berima.',
        style: 'auditori',
      },
      {
        id: 'q6-c',
        label: 'Menyusunnya ke dalam kartu warna-warni (flashcard), bagan, atau catatan berstruktur rapi.',
        style: 'visual',
      },
    ],
  },
  {
    id: 7,
    context: 'Suasana Fokus',
    prompt: 'Kondisi ruang belajar seperti apa yang paling membuat konsentrasimu bertahan lama?',
    options: [
      {
        id: 'q7-a',
        label: 'Meja rapi, pencahayaan nyaman, dan catatan tertata jelas tanpa gangguan visual.',
        style: 'visual',
      },
      {
        id: 'q7-b',
        label: 'Ruangan tenang bebas kebisingan, atau ditemani musik instrumental lembut yang stabil.',
        style: 'auditori',
      },
      {
        id: 'q7-c',
        label: 'Fleksibel bergerak—bisa ganti posisi duduk, peregangan singkat, atau belajar dengan jeda aktif.',
        style: 'kinestetik',
      },
    ],
  },
  {
    id: 8,
    context: 'Saat Mentok',
    prompt: 'Waktu menghadapi soal atau materi yang terasa buntu, apa yang biasanya langsung kamu lakukan?',
    options: [
      {
        id: 'q8-a',
        label: 'Menceritakan kebingungannya ke teman atau mengucapkannya pelan supaya letak masalahnya terdengar.',
        style: 'auditori',
      },
      {
        id: 'q8-b',
        label: 'Menggambar skema, panah hubungan, atau mencoret-coret peta masalah di kertas.',
        style: 'visual',
      },
      {
        id: 'q8-c',
        label: 'Memecahnya lewat percobaan kecil dan membedah contoh penyelesaian langkah demi langkah.',
        style: 'kinestetik',
      },
    ],
  },
] as const;

export const LEARNING_PROFILES: Record<LearningStyle, LearningStyleProfile> = {
  visual: {
    style: 'visual',
    title: 'Visual',
    wrappedTitle: 'Si Tukang Stabilo & Mind-Map',
    wrappedQuote: 'Kalau catatan nggak rapi dan berwarna, otak auto buffering.',
    tagline: 'Cepat menangkap pola lewat gambar, struktur, dan tata letak.',
    summary:
      'Kamu paling mudah memahami dan mengingat pelajaran ketika informasi disusun secara terstruktur—seperti diagram, tabel perbandingan, mind map, atau catatan berkode warna.',
    strengths: [
      'Cepat melihat gambaran besar dan hubungan antar konsep.',
      'Kuat mengingat tata letak catatan, grafik, serta ilustrasi.',
    ],
    tips: [
      'Ubah bab teks panjang menjadi mind map satu halaman atau tabel perbandingan sebelum ujian.',
      'Gunakan maksimal 2–3 warna stabilo dengan arti konsisten (misalnya: konsep inti, rumus, contoh).',
      'Sediakan ruang belajar yang rapi agar fokus matamu tidak mudah terpecah.',
      'Saat membaca materi abstrak, buat sketsa alur sederhana di pinggir catatan.',
    ],
    studyFormat: 'Mind map, tabel ringkas, diagram alur, dan flashcard visual.',
  },
  auditori: {
    style: 'auditori',
    title: 'Auditori',
    wrappedTitle: 'Si Mode Podcast & Diskusi',
    wrappedQuote: 'Dengerin 1 kali sambil ngobrol lebih nempel daripada baca 5 kali.',
    tagline: 'Paling tajam saat mendengar, berdiskusi, dan menjelaskan ulang.',
    summary:
      'Otakmu memproses informasi paling efektif lewat bunyi, ritme kalimat, dan percakapan. Penjelasan lisan yang runtut sering jauh lebih membekas daripada sekadar membaca diam.',
    strengths: [
      'Peka terhadap alur penjelasan lisan dan detail yang disampaikan di kelas.',
      'Mampu memperkuat ingatan secara drastis dengan menjelaskan ulang materi.',
    ],
    tips: [
      'Terapkan teknik Feynman: jelaskan ulang materi yang baru dipelajari dengan suara pelan seolah mengajar teman.',
      'Rekam rangkuman singkat 2–3 menit memakai voice note, lalu putar ulang saat perjalanan.',
      'Jadwalkan sesi belajar kelompok singkat khusus untuk tanya-jawab dan saling menguji pemahaman.',
      'Minimalkan distraksi suara obrolan saat belajar mandiri; gunakan white noise atau instrumental tenang bila perlu.',
    ],
    studyFormat: 'Diskusi aktif, teknik baca bersuara, podcast edukasi, dan voice note rangkuman.',
  },
  kinestetik: {
    style: 'kinestetik',
    title: 'Kinestetik',
    wrappedTitle: 'Si Langsung Praktik Anti-Wacana',
    wrappedQuote: 'Teori kelamaan bikin ngantuk—kasih latihan langsung gas!',
    tagline: 'Paling paham lewat praktik langsung, simulasi, dan eksplorasi nyata.',
    summary:
      'Kamu belajar paling cepat saat terlibat secara aktif—mengerjakan soal langsung, membuat prototipe, bereksperimen, atau mengaitkan teori dengan situasi nyata.',
    strengths: [
      'Cepat menguasai keterampilan praktis dan pemecahan masalah nyata.',
      'Ingatan otot dan pengalaman praktik bertahan lebih lama daripada hafalan pasif.',
    ],
    tips: [
      'Hindari membaca teori terlalu lama tanpa jeda—langsung selingi dengan 2–3 latihan soal tiap selesai satu subbab.',
      'Gunakan teknik Pomodoro (25 menit fokus, 5 menit berdiri/bergerak ringan) agar energi tetap segar.',
      'Tulis ulang rumus atau kerangka materi dengan tangan sendiri ketimbang hanya membaca ulang.',
      'Buat proyek mini, simulasi kasus, atau eksperimen sederhana untuk menguji setiap konsep baru.',
    ],
    studyFormat: 'Latihan soal langsung, studi kasus nyata, catatan tulis tangan, dan jeda gerak singkat.',
  },
};
