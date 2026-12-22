import {
  HOW_IT_WORKS_STEPS,
  LANDING_BENEFITS,
  PAIN_STRIP_PANELS,
} from '../data/landingData';
import { LEARNING_PROFILES, type LearningStyle } from '../data/quizData';
import { triggerTapFeedback } from '../lib/haptics';
import { ComicMascot } from './ComicMascot';

interface LandingPageProps {
  readonly onStartQuiz: () => void;
}

const STYLE_KEYS: readonly LearningStyle[] = ['visual', 'auditori', 'kinestetik'];

function LandingHero({ onStart }: { readonly onStart: () => void }) {
  return (
    <section className="lp-hero comic-panel" aria-labelledby="lp-hero-title">
      <div className="lp-hero-copy">
        <p className="panel-tag">BelajarPas • SMA &amp; Mahasiswa</p>
        <h1 id="lp-hero-title" className="display-title">
          Sudah belajar berjam-jam, kok tetap lupa pas ujian?
        </h1>
        <p className="lead-copy">
          Bukan karena kamu kurang pintar—bisa jadi cara belajarmu belum cocok
          dengan cara otakmu menangkap materi. Temukan gaya belajarmu dalam 2
          menit dan dapatkan panduan belajar yang langsung bisa diterapkan.
        </p>
        <button type="button" className="btn btn-primary lp-cta-main" onClick={onStart}>
          Cek Gaya Belajarku Sekarang — Gratis
        </button>
        <div className="meta-strip">
          <span className="tabular-nums">
            <strong>8</strong> pertanyaan singkat
          </span>
          <span className="tabular-nums">
            Cuma <strong>2 menit</strong>
          </span>
          <span>Tanpa login &amp; gratis</span>
        </div>
      </div>

      <div className="lp-hero-visual" aria-hidden="true">
        <div className="speech-bubble speech-bubble--tinted lp-hero-bubble">
          <p className="lp-bubble-text">
            &ldquo;Seriusan cuma 8 soal langsung ketemu cara belajar yang pas?&rdquo;
          </p>
        </div>
        <ComicMascot mood="confused" size={146} />
      </div>
    </section>
  );
}

function PainStripSection() {
  return (
    <section className="lp-section" aria-labelledby="lp-pain-title">
      <div className="lp-section-head">
        <p className="panel-tag panel-tag--coral">Masalah yang Sering Terjadi</p>
        <h2 id="lp-pain-title" className="section-title">
          Pernah ngalamin salah satu panel ini?
        </h2>
      </div>
      <div className="strip-wrapper">
        <p className="swipe-hint">Geser ke kiri untuk baca 4 panel →</p>
        <div className="strip-grid" aria-label="Komik 4 panel masalah belajar">
          {PAIN_STRIP_PANELS.map((panel) => (
            <article key={panel.code} className={`strip-cell strip-cell--${panel.tone}`}>
              <span className="strip-num tabular-nums">{panel.code}</span>
              <ComicMascot mood={panel.mood} size={90} />
              <p className="strip-caption">{panel.caption}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function BenefitsSection() {
  return (
    <section className="lp-section" aria-labelledby="lp-benefits-title">
      <div className="lp-benefits-grid">
        <div className="comic-panel">
          <p className="panel-tag">Manfaat BelajarPas</p>
          <h2 id="lp-benefits-title" className="section-title">
            Apa yang langsung kamu dapat setelah selesai?
          </h2>
          <ul className="lp-benefit-list">
            {LANDING_BENEFITS.map((item) => (
              <li key={item.code} className="lp-benefit-item">
                <span className="strip-num tabular-nums">{item.code}</span>
                <div>
                  <h3 className="lp-item-title">{item.title}</h3>
                  <p className="lp-item-desc">{item.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <aside className="comic-panel lp-styles-panel" aria-labelledby="lp-styles-title">
          <p className="panel-tag">3 Profil Gaya Belajar</p>
          <h2 id="lp-styles-title" className="section-title">
            Kamu termasuk tim yang mana?
          </h2>
          <div className="lp-style-list">
            {STYLE_KEYS.map((key) => {
              const profile = LEARNING_PROFILES[key];
              return (
                <div key={key} className={`lp-style-chip lp-style-chip--${key}`}>
                  <ComicMascot mood={key} size={58} />
                  <div>
                    <p className="lp-item-title">Tipe {profile.title}</p>
                    <p className="lp-item-desc">&ldquo;{profile.wrappedTitle}&rdquo;</p>
                  </div>
                </div>
              );
            })}
          </div>
        </aside>
      </div>
    </section>
  );
}

function HowItWorksSection() {
  return (
    <section className="lp-section" aria-labelledby="lp-steps-title">
      <div className="lp-section-head">
        <p className="panel-tag">Cara Kerja</p>
        <h2 id="lp-steps-title" className="section-title">
          Cukup 3 langkah, langsung keluar hasilnya
        </h2>
      </div>
      <ol className="lp-steps-grid">
        {HOW_IT_WORKS_STEPS.map((step) => (
          <li key={step.number} className="comic-panel lp-step-card">
            <span className="strip-num tabular-nums">LANGKAH {step.number}</span>
            <h3 className="lp-item-title">{step.title}</h3>
            <p className="lp-item-desc">{step.description}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function ClosingCtaSection({ onStart }: { readonly onStart: () => void }) {
  return (
    <section className="comic-panel lp-closing" aria-labelledby="lp-closing-title">
      <div className="lp-closing-inner">
        <ComicMascot mood="kinestetik" size={112} />
        <div className="lp-closing-copy">
          <p className="strip-num">SIAP MULAI?</p>
          <h2 id="lp-closing-title" className="display-title">
            Temukan gaya belajar yang paling pas buatmu hari ini.
          </h2>
          <p className="lp-closing-desc">
            Gratis, tanpa login, cuma 8 pertanyaan ringan dengan hasil dan tips
            belajar yang langsung muncul di layarmu.
          </p>
          <button type="button" className="btn btn-ink lp-cta-main" onClick={onStart}>
            Mulai Kuis 8 Pertanyaan →
          </button>
        </div>
      </div>
    </section>
  );
}

export function LandingPage({ onStartQuiz }: LandingPageProps) {
  function handleStart() {
    triggerTapFeedback('tap');
    onStartQuiz();
  }

  return (
    <div className="lp-stack panel-enter">
      <LandingHero onStart={handleStart} />
      <PainStripSection />
      <BenefitsSection />
      <HowItWorksSection />
      <ClosingCtaSection onStart={handleStart} />
    </div>
  );
}
