import { LEARNING_PROFILES, type LearningStyleProfile } from '../data/quizData';
import { triggerTapFeedback } from '../lib/haptics';
import type { QuizResult, StyleScoreItem } from '../lib/scoring';
import { ComicMascot } from './ComicMascot';
import { ShareStoryBar } from './ShareStoryBar';

interface ResultViewProps {
  readonly userName: string;
  readonly userEmail: string;
  readonly result: QuizResult;
  readonly isSharedView?: boolean;
  readonly onRestart: () => void;
}

function SharedResultBanner({
  userName,
  onStartOwnQuiz,
}: {
  readonly userName: string;
  readonly onStartOwnQuiz: () => void;
}) {
  return (
    <aside className="shared-banner" aria-label="Tautan hasil teman">
      <p className="shared-banner-copy">
        Kamu sedang melihat detail hasil BelajarPas milik <strong>{userName}</strong>.
        Penasaran gaya belajarmu sendiri?
      </p>
      <button
        type="button"
        className="btn btn-secondary"
        onClick={() => {
          triggerTapFeedback('tap');
          onStartOwnQuiz();
        }}
      >
        Cek Gaya Belajarku (8 Soal)
      </button>
    </aside>
  );
}

function ScoreBreakdown({ items }: { readonly items: readonly StyleScoreItem[] }) {
  return (
    <article className="comic-panel" aria-labelledby="breakdown-heading">
      <p className="panel-tag">Panel Skor</p>
      <h2 id="breakdown-heading" className="section-title">
        Komposisi 3 gaya belajar
      </h2>
      <div className="breakdown-list">
        {items.map((item) => (
          <div key={item.style}>
            <div className="breakdown-head tabular-nums">
              <span>{item.title}</span>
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
    <section className="comic-panel" aria-labelledby="tips-heading">
      <p className="panel-tag">Panel Aksi</p>
      <h2 id="tips-heading" className="section-title">
        4 tips belajar untuk tipe {profile.title}
      </h2>
      <ol className="tips-grid">
        {profile.tips.map((tip, index) => (
          <li key={tip} className="tip-card">
            <span className="strip-num tabular-nums">TIP 0{index + 1}</span>
            <span>{tip}</span>
          </li>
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
  isSharedView = false,
  onRestart,
}: ResultViewProps) {
  const { primaryProfile, isCombined, tiedStyles, breakdown } = result;
  const tiedLabels = tiedStyles.map((s) => LEARNING_PROFILES[s].title).join(' & ');

  return (
    <div className="result-stack panel-enter">
      {isSharedView && <SharedResultBanner userName={userName} onStartOwnQuiz={onRestart} />}

      <section
        className={`comic-panel result-hero--${primaryProfile.style}`}
        aria-labelledby="result-heading"
      >
        <div className="dialog-stage">
          <ComicMascot mood={primaryProfile.style} size={114} />
          <div className="speech-bubble">
            <p className="result-greeting">
              {isSharedView ? `Profil Gaya Belajar ${userName}` : `Halo, ${userName}!`}
            </p>
            <h1 id="result-heading" className="display-title">
              Gaya Belajarmu: {primaryProfile.title}
            </h1>
            <p className="wrapped-badge">&ldquo;{primaryProfile.wrappedTitle}&rdquo;</p>
            <p className="lead-copy">{primaryProfile.summary}</p>
          </div>
        </div>
        {isCombined && (
          <p className="combined-note">
            <strong>Profil Kombinasi:</strong> Skormu seimbang antara{' '}
            <strong>{tiedLabels}</strong>. Kami menyorot{' '}
            <strong>{primaryProfile.title}</strong> sebagai panduan utama, dan kamu
            bisa memadukan tips keduanya.
          </p>
        )}
        {!isSharedView && userEmail && (
          <p className="result-email-note">
            Ringkasan demo disiapkan untuk: <strong>{userEmail}</strong>
          </p>
        )}
      </section>

      <ScoreBreakdown items={breakdown} />
      <TipsCard profile={primaryProfile} />
      <ShareStoryBar userName={userName} result={result} />

      <div className="actions-row result-actions">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => {
            triggerTapFeedback('tap');
            onRestart();
          }}
        >
          {isSharedView ? 'Ikut Kuis 8 Pertanyaan Sekarang' : 'Ulangi Kuis dari Awal'}
        </button>
      </div>
    </div>
  );
}
