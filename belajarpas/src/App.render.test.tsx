import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { QUIZ_QUESTIONS } from './data/quizData';
import { calculateQuizResult, type QuizAnswers } from './lib/scoring';
import { QuizIntro } from './components/QuizIntro';
import { QuizQuestionView } from './components/QuizQuestionView';
import { LeadForm } from './components/LeadForm';
import { ResultView } from './components/ResultView';

describe('BelajarPas comic-strip & mobile-craft DOM contracts', () => {
  it('renders 4-panel swipeable comic intro with swipe hint and accessible mascot', () => {
    const html = renderToStaticMarkup(<QuizIntro onStart={() => undefined} />);
    expect(html).toContain('Mulai Kuis Sekarang');
    expect(html).toContain('swipe-hint');
    expect(html).toContain('PANEL 01');
    expect(html).toContain('PANEL 04');
    expect(html).toContain('aria-hidden="true"');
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

  it('renders personalized comic result with score breakdown and 4 tip panels', () => {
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
    expect(html).toContain('Halo, Raka Pratama!');
    expect(html).toContain('Gaya Belajarmu: Auditori');
    expect(html).toContain('63%');
    expect(html).toContain('TIP 01');
    expect(html).toContain('TIP 04');
  });
});
