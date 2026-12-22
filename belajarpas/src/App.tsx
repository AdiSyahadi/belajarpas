import { useEffect, useState } from 'react';
import { QUIZ_QUESTIONS, type LearningStyle } from './data/quizData';
import { prefersReducedMotion } from './lib/haptics';
import { calculateQuizResult, type QuizAnswers } from './lib/scoring';
import { QuizIntro } from './components/QuizIntro';
import { QuizQuestionView } from './components/QuizQuestionView';
import { LeadForm } from './components/LeadForm';
import { ResultView } from './components/ResultView';

type AppStep = 'intro' | 'quiz' | 'lead' | 'result';

function AppHeader({ onGoHome }: { readonly onGoHome: () => void }) {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <button type="button" className="brand-mark" onClick={onGoHome}>
          <span className="brand-badge" aria-hidden="true">
            B
          </span>
          <span>
            <span className="brand-name">BelajarPas</span>
            <span className="brand-sub"> — Kuis Gaya Belajar</span>
          </span>
        </button>
        <span className="topbar-stamp tabular-nums">EDISI 8 PANEL • DEMO</span>
      </div>
    </header>
  );
}

interface StageProps {
  readonly step: AppStep;
  readonly currentIndex: number;
  readonly answers: QuizAnswers;
  readonly lead: { readonly name: string; readonly email: string };
  readonly onStart: () => void;
  readonly onSelect: (style: LearningStyle) => void;
  readonly onBackQuestion: () => void;
  readonly onNextQuestion: () => void;
  readonly onBackLead: () => void;
  readonly onSubmitLead: (name: string, email: string) => void;
  readonly onRestart: () => void;
}

function QuizStage(props: StageProps) {
  const question = QUIZ_QUESTIONS[props.currentIndex];
  if (props.step === 'intro') return <QuizIntro onStart={props.onStart} />;
  if (props.step === 'quiz') {
    return (
      <QuizQuestionView
        question={question}
        currentIndex={props.currentIndex}
        totalQuestions={QUIZ_QUESTIONS.length}
        selectedStyle={props.answers[question.id]}
        onSelect={props.onSelect}
        onBack={props.onBackQuestion}
        onNext={props.onNextQuestion}
      />
    );
  }
  if (props.step === 'lead') {
    return (
      <LeadForm
        initialName={props.lead.name}
        initialEmail={props.lead.email}
        onBack={props.onBackLead}
        onSubmit={props.onSubmitLead}
      />
    );
  }
  const result = calculateQuizResult(props.answers, QUIZ_QUESTIONS);
  return (
    <ResultView
      userName={props.lead.name}
      userEmail={props.lead.email}
      result={result}
      onRestart={props.onRestart}
    />
  );
}

export function App() {
  const [step, setStep] = useState<AppStep>('intro');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<QuizAnswers>({});
  const [lead, setLead] = useState({ name: '', email: '' });
  const currentQuestionId = QUIZ_QUESTIONS[currentIndex].id;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }, [step, currentIndex]);

  const handleRestart = () => {
    setAnswers({});
    setCurrentIndex(0);
    setLead({ name: '', email: '' });
    setStep('intro');
  };

  return (
    <div className="app-shell">
      <AppHeader onGoHome={() => setStep('intro')} />
      <main className={step === 'intro' ? 'main-stage' : 'main-stage main-stage--narrow'}>
        <QuizStage
          step={step}
          currentIndex={currentIndex}
          answers={answers}
          lead={lead}
          onStart={() => setStep('quiz')}
          onSelect={(style) => setAnswers((prev) => ({ ...prev, [currentQuestionId]: style }))}
          onBackQuestion={() => (currentIndex > 0 ? setCurrentIndex((i) => i - 1) : setStep('intro'))}
          onNextQuestion={() =>
            currentIndex < QUIZ_QUESTIONS.length - 1 ? setCurrentIndex((i) => i + 1) : setStep('lead')
          }
          onBackLead={() => setStep('quiz')}
          onSubmitLead={(name, email) => {
            setLead({ name, email });
            setStep('result');
          }}
          onRestart={handleRestart}
        />
      </main>
      <footer className="footer-bar">
        BelajarPas — Komik Strip Kuis Gaya Belajar (Mode Demo SMA &amp; Mahasiswa).
      </footer>
    </div>
  );
}
