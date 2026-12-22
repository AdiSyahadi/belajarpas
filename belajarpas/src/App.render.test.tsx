import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { QUIZ_QUESTIONS } from './data/quizData';
import { calculateQuizResult, type QuizAnswers } from './lib/scoring';
import { QuizIntro } from './components/QuizIntro';
import { QuizQuestionView } from './components/QuizQuestionView';
import { LeadForm } from './components/LeadForm';
import { ResultView } from './components/ResultView';

describe('BelajarPas rendered DOM contracts', () => {
  it('renders intro with 8-question metadata and start button', () => {
    const html = renderToStaticMarkup(<QuizIntro onStart={() => undefined} />);
    expect(html).toContain('Mulai Kuis Sekarang');
    expect(html).toContain('tabular-nums');
    expect(html).toContain('8');
  });

  it('renders question view with progressbar, radiogroup, and disabled next when unselected', () => {
    const html = renderToStaticMarkup(
      <QuizQuestionView
        question={QUIZ_QUESTIONS[0]}
        currentIndex={0}
        totalQuestions={QUIZ_QUESTIONS.length}
        selectedStyle={undefined}
        onSelect={() => undefined}
        onBack={() => undefined}
        onNext={() => undefined}
      />
    );
    expect(html).toContain('role="progressbar"');
    expect(html).toContain('role="radiogroup"');
    expect(html).toContain('Pertanyaan <strong>1</strong> dari <strong>8</strong>');
    expect(html).toContain('disabled=""');
  });

  it('renders lead form with explicit labels matching input IDs and demo notice', () => {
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

  it('renders personalized result with score breakdown and 4 practical tips', () => {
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
    expect(html).toContain('4 tips belajar untuk tipe Auditori');
  });
});
