import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { QUIZ_QUESTIONS } from './data/quizData';
import { calculateQuizResult, type QuizAnswers } from './lib/scoring';
import { LandingPage } from './components/LandingPage';
import { QuizQuestionView } from './components/QuizQuestionView';
import { LeadForm } from './components/LeadForm';
import { ResultView } from './components/ResultView';

describe('BelajarPas 3B+ Landing Page & 3A Quiz DOM contracts', () => {
  it('renders complete 3B+ landing page sections: Hero, Pain 4-panel, Benefits, 3 Styles, How It Works, Closing CTA', () => {
    const html = renderToStaticMarkup(<LandingPage onStartQuiz={() => undefined} />);
    expect(html).toContain('Sudah belajar berjam-jam, kok tetap lupa pas ujian?');
    expect(html).toContain('PANEL 01');
    expect(html).toContain('PANEL 04');
    expect(html).toContain('Manfaat BelajarPas');
    expect(html).toContain('3 Profil Gaya Belajar');
    expect(html).toContain('LANGKAH 01');
    expect(html).toContain('LANGKAH 03');
    expect(html).toContain('Cek Gaya Belajarku Sekarang — Gratis');
    expect(html).toContain('Mulai Kuis 8 Pertanyaan →');
    expect(html).toContain('swipe-hint');
  });

  it('renders mobile thumb-zone dock, GPU scaleX progress, and checkmark on selected option', () => {
    const html = renderToStaticMarkup(
      <QuizQuestionView
        question={QUIZ_QUESTIONS[0]}
        currentIndex={0}
        totalQuestions={QUIZ_QUESTIONS.length}
        selectedStyle="visual"
        onSelect={() => undefined}
        onBack={() => undefined}
        onNext={() => undefined}
      />
    );
    expect(html).toContain('role="progressbar"');
    expect(html).toContain('scaleX(0.125)');
    expect(html).toContain('quiz-actions-dock');
    expect(html).toContain('PANEL <strong>01</strong> / <strong>08</strong>');
    expect(html).toContain('✓');
  });

  it('renders plot-twist lead form with explicit labels matching input IDs and demo notice', () => {
    const html = renderToStaticMarkup(
      <LeadForm
        initialName=""
        initialEmail=""
        onBack={() => undefined}
        onSubmit={() => undefined}
      />
    );
    expect(html).toContain('for="lead-name"');
    expect(html).toContain('id="lead-name"');
    expect(html).toContain('for="lead-email"');
    expect(html).toContain('id="lead-email"');
    expect(html).toContain('Catatan mode demo');
  });

  it('orders ResultView logically: Hero -> Score -> Tips -> Share Story (no developer jargon)', () => {
    const answers: QuizAnswers = {
      1: 'auditori',
      2: 'auditori',
      3: 'auditori',
      4: 'auditori',
      5: 'auditori',
      6: 'visual',
      7: 'visual',
      8: 'kinestetik',
    };
    const result = calculateQuizResult(answers, QUIZ_QUESTIONS);
    const html = renderToStaticMarkup(
      <ResultView
        userName="Raka Pratama"
        userEmail="raka@contoh.id"
        result={result}
        onRestart={() => undefined}
      />
    );
    const heroIdx = html.indexOf('result-heading');
    const scoreIdx = html.indexOf('breakdown-heading');
    const tipsIdx = html.indexOf('tips-heading');
    const shareIdx = html.indexOf('share-heading');
    expect(heroIdx).toBeGreaterThan(-1);
    expect(scoreIdx).toBeGreaterThan(heroIdx);
    expect(tipsIdx).toBeGreaterThan(scoreIdx);
    expect(shareIdx).toBeGreaterThan(tipsIdx);
    expect(html).toContain('Simpan Kartu untuk Story');
    expect(html).toContain('Kirim ke WhatsApp');
    expect(html).toContain('Salin Tautan Hasil');
    expect(html).not.toContain('WRAPPED');
    expect(html).not.toContain('PNG HD');
  });

  it('renders shared-view banner without exposing email when opened from a friend link', () => {
    const answers: QuizAnswers = {
      1: 'kinestetik',
      2: 'kinestetik',
      3: 'kinestetik',
      4: 'kinestetik',
      5: 'kinestetik',
      6: 'visual',
      7: 'visual',
      8: 'auditori',
    };
    const result = calculateQuizResult(answers, QUIZ_QUESTIONS);
    const html = renderToStaticMarkup(
      <ResultView
        userName="Nadia"
        userEmail=""
        result={result}
        isSharedView
        onRestart={() => undefined}
      />
    );
    expect(html).toContain('detail hasil BelajarPas milik <strong>Nadia</strong>');
    expect(html).toContain('Cek Gaya Belajarku (8 Soal)');
    expect(html).not.toContain('Ringkasan demo disiapkan untuk');
  });
});
