import type { LearningStyle, QuizOption, QuizQuestion } from '../data/quizData';
import { triggerTapFeedback } from '../lib/haptics';
import { ComicMascot } from './ComicMascot';

interface QuizQuestionViewProps {
  readonly question: QuizQuestion;
  readonly currentIndex: number;
  readonly totalQuestions: number;
  readonly selectedStyle: LearningStyle | undefined;
  readonly onSelect: (style: LearningStyle) => void;
  readonly onBack: () => void;
  readonly onNext: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C'] as const;

function SpeechTail() {
  return (
    <svg className="speech-tail" viewBox="0 0 14 20" fill="none" aria-hidden="true">
      <path d="M14 2 L2 10 L14 18" fill="#FFFFFF" stroke="#18181B" strokeWidth="3" strokeLinejoin="round" />
    </svg>
  );
}

function ProgressHeader({
  stepNumber,
  totalQuestions,
}: {
  readonly stepNumber: number;
  readonly totalQuestions: number;
}) {
  const progressRatio = stepNumber / totalQuestions;
  const progressPercent = Math.round(progressRatio * 100);
  const padded = String(stepNumber).padStart(2, '0');
  const paddedTotal = String(totalQuestions).padStart(2, '0');
  return (
    <div className="progress-header">
      <div className="progress-meta tabular-nums">
        <span>
          PANEL <strong>{padded}</strong> / <strong>{paddedTotal}</strong>
        </span>
        <span>{progressPercent}%</span>
      </div>
      <div
        className="progress-track"
        role="progressbar"
        aria-valuenow={stepNumber}
        aria-valuemin={1}
        aria-valuemax={totalQuestions}
        aria-label="Progres kuis gaya belajar"
      >
        <div
          className="progress-fill"
          style={{ transform: `scaleX(${progressRatio})` }}
        />
      </div>
    </div>
  );
}

function OptionList({
  options,
  selectedStyle,
  onSelect,
}: {
  readonly options: readonly [QuizOption, QuizOption, QuizOption];
  readonly selectedStyle: LearningStyle | undefined;
  readonly onSelect: (style: LearningStyle) => void;
}) {
  return (
    <div className="options-stack" role="radiogroup" aria-labelledby="question-heading">
      {options.map((option, idx) => {
        const isSelected = selectedStyle === option.style;
        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={isSelected}
            className={`option-card${isSelected ? ' option-card--selected' : ''}`}
            onClick={() => {
              triggerTapFeedback('select');
              onSelect(option.style);
            }}
          >
            <span className="option-letter">{isSelected ? '✓' : OPTION_LETTERS[idx]}</span>
            <span>{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export function QuizQuestionView({
  question,
  currentIndex,
  totalQuestions,
  selectedStyle,
  onSelect,
  onBack,
  onNext,
}: QuizQuestionViewProps) {
  const stepNumber = currentIndex + 1;
  const isLastQuestion = stepNumber === totalQuestions;
  const mascotMood = currentIndex < 4 ? 'confused' : 'thinking';

  return (
    <div className="quiz-panel-stage">
      <section key={question.id} className="comic-panel panel-enter" aria-labelledby="question-heading">
        <ProgressHeader stepNumber={stepNumber} totalQuestions={totalQuestions} />
        <div className="dialog-stage">
          <ComicMascot mood={mascotMood} size={108} />
          <div className="speech-bubble speech-bubble--tinted">
            <SpeechTail />
            <p className="panel-tag">{question.context}</p>
            <h1 id="question-heading" className="section-title">
              {question.prompt}
            </h1>
          </div>
        </div>
        <OptionList
          options={question.options}
          selectedStyle={selectedStyle}
          onSelect={onSelect}
        />
        <div className="actions-row quiz-actions-dock">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              triggerTapFeedback('tap');
              onBack();
            }}
          >
            {currentIndex === 0 ? 'Awal' : 'Sebelumnya'}
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={!selectedStyle}
            onClick={() => {
              triggerTapFeedback(isLastQuestion ? 'success' : 'tap');
              onNext();
            }}
          >
            {isLastQuestion ? 'Buka Amplop Hasil' : 'Panel Berikutnya'}
          </button>
        </div>
      </section>
    </div>
  );
}
