import { useState } from 'react';
import { LEARNING_PROFILES, type LearningStyleProfile } from '../data/quizData';
import type { QuizResult, StyleScoreItem } from '../lib/scoring';

interface ResultViewProps {
  readonly userName: string;
  readonly userEmail: string;
  readonly result: QuizResult;
  readonly onRestart: () => void;
}

function ScoreBreakdown({ items }: { readonly items: readonly StyleScoreItem[] }) {
  return (
    <article className="surface-card" aria-labelledby="breakdown-heading">
      <p className="eyebrow">Ringkasan Skor</p>
      <h2 id="breakdown-heading" className="section-title">
        Komposisi 3 gaya belajarmu
      </h2>
      <div className="breakdown-list">
        {items.map((item) => (
          <div key={item.style}>
            <div className="breakdown-head tabular-nums">
              <strong>{item.title}</strong>
              <span>
                {item.count} dari 8 soal ({item.percentage}%)
              </span>
            </div>
            <div className="bar-track" aria-hidden="true">
              <div
                className={`bar-fill bar-fill--${item.style}`}
                style={{ width: `${item.percentage}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </article>
  );
}

function TipsCard({ profile }: { readonly profile: LearningStyleProfile }) {
  return (
    <section className="surface-card" aria-labelledby="tips-heading">
      <p className="eyebrow">Rekomendasi Praktis</p>
      <h2 id="tips-heading" className="section-title">
        4 tips belajar untuk tipe {profile.title}
      </h2>
      <ol className="tips-list">
        {profile.tips.map((tip) => (
          <li key={tip}>{tip}</li>
        ))}
      </ol>
      <div className="study-format-box">
        <strong>Format belajar andalan:</strong> {profile.studyFormat}
      </div>
    </section>
  );
}

export function ResultView({
  userName,
  userEmail,
  result,
  onRestart,
}: ResultViewProps) {
  const [copied, setCopied] = useState(false);
  const { primaryProfile, isCombined, tiedStyles, breakdown } = result;
  const tiedLabels = tiedStyles.map((s) => LEARNING_PROFILES[s].title).join(' & ');

  function handleCopySummary() {
    const summaryText = `Hasil Kuis BelajarPas (${userName}): Gaya Belajar ${primaryProfile.title} — ${primaryProfile.tagline}`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(summaryText).catch(() => undefined);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2500);
  }

  return (
    <div className="result-stack">
      <section className="surface-card result-hero" aria-labelledby="result-heading">
        <p className="result-greeting">Halo, {userName}!</p>
        <h1 id="result-heading" className="display-title">
          Gaya Belajarmu: {primaryProfile.title}
        </h1>
        <p className="result-tagline">{primaryProfile.tagline}</p>

        {isCombined && (
          <p className="combined-note">
            <strong>Profil Kombinasi:</strong> Skormu seimbang antara{' '}
            <strong>{tiedLabels}</strong>. Kami menyorot{' '}
            <strong>{primaryProfile.title}</strong> sebagai panduan utama, dan kamu
            bisa memadukan tips keduanya.
          </p>
        )}

        <p className="lead-copy">{primaryProfile.summary}</p>
        <p className="step-desc">
          Ringkasan demo disiapkan untuk: <strong>{userEmail}</strong>
        </p>
      </section>

      <ScoreBreakdown items={breakdown} />
      <TipsCard profile={primaryProfile} />

      <div className="actions-row">
        <button type="button" className="btn btn-secondary" onClick={handleCopySummary}>
          {copied ? 'Ringkasan Disalin' : 'Salin Ringkasan Hasil'}
        </button>
        <button type="button" className="btn btn-primary" onClick={onRestart}>
          Ulangi Kuis dari Awal
        </button>
      </div>
    </div>
  );
}
