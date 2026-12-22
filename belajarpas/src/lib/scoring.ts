import {
  LEARNING_PROFILES,
  type LearningStyle,
  type LearningStyleProfile,
  type QuizQuestion,
} from '../data/quizData';

export type QuizAnswers = Partial<Record<number, LearningStyle>>;

export interface StyleScoreItem {
  readonly style: LearningStyle;
  readonly title: string;
  readonly count: number;
  readonly percentage: number;
}

export interface QuizResult {
  readonly primaryStyle: LearningStyle;
  readonly primaryProfile: LearningStyleProfile;
  readonly tiedStyles: readonly LearningStyle[];
  readonly isCombined: boolean;
  readonly totalAnswered: number;
  readonly breakdown: readonly StyleScoreItem[];
}

export interface LeadValidation {
  readonly valid: boolean;
  readonly errors: {
    readonly name?: string;
    readonly email?: string;
  };
}

const STYLE_ORDER: readonly LearningStyle[] = ['visual', 'auditori', 'kinestetik'];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function pickDeterministicPrimary(
  tied: readonly LearningStyle[],
  answers: QuizAnswers,
  questions: readonly QuizQuestion[]
): LearningStyle {
  for (let i = questions.length - 1; i >= 0; i -= 1) {
    const answer = answers[questions[i].id];
    if (answer && tied.includes(answer)) {
      return answer;
    }
  }
  return tied[0];
}

export function calculateQuizResult(
  answers: QuizAnswers,
  questions: readonly QuizQuestion[]
): QuizResult {
  const counts: Record<LearningStyle, number> = {
    visual: 0,
    auditori: 0,
    kinestetik: 0,
  };

  let totalAnswered = 0;
  for (const question of questions) {
    const choice = answers[question.id];
    if (choice) {
      counts[choice] += 1;
      totalAnswered += 1;
    }
  }

  if (totalAnswered < questions.length) {
    throw new Error('Semua 8 pertanyaan harus dijawab sebelum menghitung hasil.');
  }

  const maxScore = Math.max(counts.visual, counts.auditori, counts.kinestetik);
  const tiedStyles = STYLE_ORDER.filter((style) => counts[style] === maxScore);
  const primaryStyle =
    tiedStyles.length === 1
      ? tiedStyles[0]
      : pickDeterministicPrimary(tiedStyles, answers, questions);

  const breakdown: StyleScoreItem[] = [...STYLE_ORDER]
    .sort((a, b) => counts[b] - counts[a])
    .map((style) => ({
      style,
      title: LEARNING_PROFILES[style].title,
      count: counts[style],
      percentage: Math.round((counts[style] / questions.length) * 100),
    }));

  return {
    primaryStyle,
    primaryProfile: LEARNING_PROFILES[primaryStyle],
    tiedStyles,
    isCombined: tiedStyles.length > 1,
    totalAnswered,
    breakdown,
  };
}

export function validateLeadForm(rawName: string, rawEmail: string): LeadValidation {
  const name = rawName.trim();
  const email = rawEmail.trim();
  const errors: { name?: string; email?: string } = {};

  if (name.length < 2) {
    errors.name = 'Masukkan nama panggilan atau nama lengkap minimal 2 huruf.';
  }
  if (!EMAIL_PATTERN.test(email)) {
    errors.email = 'Masukkan alamat email yang valid (contoh: nama@email.com).';
  }

  return {
    valid: !errors.name && !errors.email,
    errors,
  };
}
