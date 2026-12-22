import type { LearningStyle, QuizQuestion } from '../data/quizData';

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

function ProgressHeader({
  stepNumber,
  totalQuestions,
}: {
  readonly stepNumber: number;
  readonly totalQuestions: number;
}) {
  const progressPercent = Math.round((stepNumber / totalQuestions) * 100);
  return (
    <div className="progress-header">
      <div className="progress-meta tabular-nums">
        <span>
          Pertanyaan <strong>{stepNumber}</strong> dari <strong>{totalQuestions}</strong>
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
        <div className="progress-fill" style={{ width: `${progressPercent}%` }} />
      </div>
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

  return (
    <section className="surface-card" aria-labelledby="question-heading">
      <ProgressHeader stepNumber={stepNumber} totalQuestions={totalQuestions} />

      <p className="eyebrow">{question.context}</p>
      <h1 id="question-heading" className="section-title">
        {question.prompt}
      </h1>

      <div className="options-stack" role="radiogroup" aria-labelledby="question-heading">
        {question.options.map((option, idx) => {
          const isSelected = selectedStyle === option.style;
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              className={`option-card${isSelected ? ' option-card--selected' : ''}`}
              onClick={() => onSelect(option.style)}
            >
              <span className="option-letter">{OPTION_LETTERS[idx]}</span>
              <span>{option.label}</span>
            </button>
          );
        })}
      </div>

      <div className="actions-row">
        <button type="button" className="btn btn-secondary" onClick={onBack}>
          {currentIndex === 0 ? 'Kembali ke Awal' : 'Sebelumnya'}
        </button>
        <button
          type="button"
          className="btn btn-primary"
          disabled={!selectedStyle}
          onClick={onNext}
        >
          {isLastQuestion ? 'Lanjut ke Formulir Hasil' : 'Pertanyaan Berikutnya'}
        </button>
      </div>
    </section>
  );
}
