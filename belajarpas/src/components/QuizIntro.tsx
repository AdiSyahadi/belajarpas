import { ComicMascot, type MascotMood } from './ComicMascot';
import { triggerTapFeedback } from '../lib/haptics';

interface QuizIntroProps {
  readonly onStart: () => void;
}

interface StripPanel {
  readonly code: string;
  readonly tone: 'mint' | 'peach' | 'periwinkle' | 'yellow';
  readonly mood: MascotMood;
  readonly caption: string;
}

const INTRO_STRIP: readonly StripPanel[] = [
  {
    code: 'PANEL 01',
    tone: 'mint',
    mood: 'confused',
    caption: 'Jam 21.00: Niat belajar 1 bab serius buat ujian besok.',
  },
  {
    code: 'PANEL 02',
    tone: 'peach',
    mood: 'thinking',
    caption: 'Jam 23.30: Sudah baca 4 kali, yang nempel cuma nama babnya.',
  },
  {
    code: 'PANEL 03',
    tone: 'periwinkle',
    mood: 'visual',
    caption: 'Bukan otaknya yang buffering—cara belajarnya aja belum pas.',
  },
  {
    code: 'PANEL 04',
    tone: 'yellow',
    mood: 'kinestetik',
    caption: 'Plot twist: 8 soal singkat ini langsung tunjukin gaya belajarmu!',
  },
];

function FourPanelStrip() {
  return (
    <div className="strip-wrapper">
      <p className="swipe-hint">Geser ke kiri untuk baca 4 panel →</p>
      <div className="strip-grid" aria-label="Komik strip pengantar BelajarPas">
        {INTRO_STRIP.map((panel) => (
          <article key={panel.code} className={`strip-cell strip-cell--${panel.tone}`}>
            <span className="strip-num tabular-nums">{panel.code}</span>
            <ComicMascot mood={panel.mood} size={92} />
            <p className="strip-caption">{panel.caption}</p>
          </article>
        ))}
      </div>
    </div>
  );
}

export function QuizIntro({ onStart }: QuizIntroProps) {
  function handleStart() {
    triggerTapFeedback('tap');
    onStart();
  }

  return (
    <section className="intro-layout panel-enter" aria-labelledby="intro-heading">
      <div className="intro-hero">
        <div>
          <p className="panel-tag">Edisi SMA &amp; Mahasiswa</p>
          <h1 id="intro-heading" className="display-title">
            Belajar lebih nyambung saat caranya cocok dengan otakmu.
          </h1>
          <p className="lead-copy">
            Jawab 8 situasi belajar sehari-hari untuk tahu apakah kamu dominan
            Visual, Auditori, atau Kinestetik—lengkap dengan tips praktis yang
            bisa langsung dicoba hari ini.
          </p>
          <button type="button" className="btn btn-primary" onClick={handleStart}>
            Mulai Kuis Sekarang
          </button>
          <div className="meta-strip">
            <span className="tabular-nums">
              <strong>8</strong> panel pertanyaan
            </span>
            <span className="tabular-nums">
              Cuma <strong>2 menit</strong>
            </span>
            <span>Tanpa login &amp; gratis</span>
          </div>
        </div>
        <ComicMascot mood="visual" size={142} />
      </div>
      <FourPanelStrip />
    </section>
  );
}
