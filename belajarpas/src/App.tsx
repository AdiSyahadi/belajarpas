import { useEffect, useState } from 'react';
import { QUIZ_QUESTIONS, type LearningStyle } from './data/quizData';
import { prefersReducedMotion, triggerTapFeedback } from './lib/haptics';
import { calculateQuizResult, type QuizAnswers } from './lib/scoring';
import { parseSharedResult, type SharedQuizPayload } from './lib/shareLink';
import { LandingPage } from './components/LandingPage';
import { QuizQuestionView } from './components/QuizQuestionView';
import { LeadForm } from './components/LeadForm';
import { ResultView } from './components/ResultView';

type AppStep = 'landing' | 'quiz' | 'lead' | 'result';

function readInitialRoute(): { step: AppStep; shared: SharedQuizPayload | null } {
  if (typeof window === 'undefined') return { step: 'landing', shared: null };
  const shared = parseSharedResult(window.location.search);
  if (shared) return { step: 'result', shared };
  const params = new URLSearchParams(window.location.search);
  if (params.get('mode') === 'quiz') return { step: 'quiz', shared: null };
  return { step: 'landing', shared: null };
}

function clearQueryParams(): void {
  if (typeof window === 'undefined' || !window.location.search) return;
  const cleanUrl = `${window.location.origin}${window.location.pathname}`;
  window.history.replaceState({}, '', cleanUrl);
}

function AppHeader({
  step,
  onGoHome,
  onStartQuiz,
}: {
  readonly step: AppStep;
  readonly onGoHome: () => void;
  readonly onStartQuiz: () => void;
}) {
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
        {step === 'landing' ? (
          <button
            type="button"
            className="btn btn-secondary topbar-cta"
            onClick={() => {
              triggerTapFeedback('tap');
              onStartQuiz();
            }}
          >
            Mulai Kuis
          </button>
        ) : (
          <span className="topbar-stamp tabular-nums">EDISI 8 PANEL • DEMO</span>
        )}
      </div>
    </header>
  );
}

interface StageProps {
  readonly step: AppStep;
  readonly currentIndex: number;
  readonly answers: QuizAnswers;
  readonly lead: { readonly name: string; readonly email: string };
  readonly sharedPayload: SharedQuizPayload | null;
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
  if (props.step === 'landing') return <LandingPage onStartQuiz={props.onStart} />;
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
  if (props.sharedPayload) {
    return (
      <ResultView
        userName={props.sharedPayload.userName}
        userEmail=""
        result={props.sharedPayload.result}
        isSharedView
        onRestart={props.onRestart}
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
  const [initial] = useState(readInitialRoute);
  const [sharedPayload, setSharedPayload] = useState<SharedQuizPayload | null>(initial.shared);
  const [step, setStep] = useState<AppStep>(initial.step);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<QuizAnswers>({});
  const [lead, setLead] = useState({ name: '', email: '' });
  const currentQuestionId = QUIZ_QUESTIONS[currentIndex].id;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }, [step, currentIndex]);

  const resetQuizState = (nextStep: AppStep) => {
    clearQueryParams();
    setSharedPayload(null);
    setAnswers({});
    setCurrentIndex(0);
    setLead({ name: '', email: '' });
    setStep(nextStep);
  };

  return (
    <div className="app-shell">
      <AppHeader
        step={step}
        onGoHome={() => resetQuizState('landing')}
        onStartQuiz={() => resetQuizState('quiz')}
      />
      <main className={step === 'landing' ? 'main-stage' : 'main-stage main-stage--narrow'}>
        <QuizStage
          step={step}
          currentIndex={currentIndex}
          answers={answers}
          lead={lead}
          sharedPayload={sharedPayload}
          onStart={() => resetQuizState('quiz')}
          onSelect={(style) => setAnswers((prev) => ({ ...prev, [currentQuestionId]: style }))}
          onBackQuestion={() =>
            currentIndex > 0 ? setCurrentIndex((i) => i - 1) : setStep('landing')
          }
          onNextQuestion={() =>
            currentIndex < QUIZ_QUESTIONS.length - 1 ? setCurrentIndex((i) => i + 1) : setStep('lead')
          }
          onBackLead={() => setStep('quiz')}
          onSubmitLead={(name, email) => {
            setLead({ name, email });
            setStep('result');
          }}
          onRestart={() => resetQuizState('quiz')}
        />
      </main>
      <footer className="footer-bar">
        BelajarPas — Kuis Gaya Belajar untuk Siswa SMA &amp; Mahasiswa (Mode Demo).
      </footer>
    </div>
  );
}
