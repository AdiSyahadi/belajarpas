import type { MascotMood } from '../components/ComicMascot';

export interface PainPanelItem {
  readonly code: string;
  readonly tone: 'mint' | 'peach' | 'periwinkle' | 'yellow';
  readonly mood: MascotMood;
  readonly caption: string;
}

export interface BenefitItem {
  readonly code: string;
  readonly title: string;
  readonly description: string;
}

export interface StepItem {
  readonly number: string;
  readonly title: string;
  readonly description: string;
}

export const PAIN_STRIP_PANELS: readonly PainPanelItem[] = [
  {
    code: 'PANEL 01',
    tone: 'mint',
    mood: 'confused',
    caption: 'Sudah baca catatan 3 jam penuh, pas buku ditutup malah nge-blank.',
  },
  {
    code: 'PANEL 02',
    tone: 'peach',
    mood: 'thinking',
    caption: 'Ikut cara belajar teman yang juara kelas, eh malah makin ngantuk.',
  },
  {
    code: 'PANEL 03',
    tone: 'periwinkle',
    mood: 'auditori',
    caption: 'Nonton video materi berjam-jam, pas ketemu latihan soal tetap bingung.',
  },
  {
    code: 'PANEL 04',
    tone: 'yellow',
    mood: 'visual',
    caption: 'Bukan otaknya yang lemot—cara belajar tiap orang memang beda!',
  },
];

export const LANDING_BENEFITS: readonly BenefitItem[] = [
  {
    code: '01',
    title: 'Tahu gaya belajar dominanmu',
    description:
      'Kenali apakah kamu paling cepat paham lewat Visual, Auditori, Kinestetik, atau kombinasi keduanya.',
  },
  {
    code: '02',
    title: 'Skor transparan dari 8 situasi nyata',
    description:
      'Bukan tebak-tebakan—kamu melihat komposisi persentase ketiga gaya belajar secara lengkap.',
  },
  {
    code: '03',
    title: '4 tips belajar yang langsung bisa dipakai',
    description:
      'Strategi ringkas untuk persiapan ujian, catatan kelas, presentasi, hingga belajar kelompok.',
  },
  {
    code: '04',
    title: 'Kartu hasil siap simpan & bagikan',
    description:
      'Simpan kartu hasil ke galeri Story atau bagikan tautannya ke teman seperjuanganmu.',
  },
];

export const HOW_IT_WORKS_STEPS: readonly StepItem[] = [
  {
    number: '01',
    title: 'Jawab 8 situasi belajar',
    description:
      'Pilih respons yang paling menggambarkan kebiasaanmu saat belajar di kelas maupun mandiri.',
  },
  {
    number: '02',
    title: 'Isi nama & email (mode demo)',
    description:
      'Tanpa bikin akun atau login—cukup untuk menampilkan hasil personal di layarmu.',
  },
  {
    number: '03',
    title: 'Lihat hasil & praktikkan tipsnya',
    description:
      'Dapatkan profil gaya belajar, grafik skor, 4 tips praktis, dan kartu hasil siap simpan.',
  },
];
