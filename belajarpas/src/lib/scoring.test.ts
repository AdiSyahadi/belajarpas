import { describe, expect, it } from 'vitest';
import { QUIZ_QUESTIONS } from '../data/quizData';
import { calculateQuizResult, validateLeadForm, type QuizAnswers } from './scoring';

describe('calculateQuizResult', () => {
  it('identifies a clear dominant learning style and accurate percentages', () => {
    const answers: QuizAnswers = {
      1: 'visual',
      2: 'visual',
      3: 'visual',
      4: 'visual',
      5: 'visual',
      6: 'auditori',
      7: 'auditori',
      8: 'kinestetik',
    };

    const result = calculateQuizResult(answers, QUIZ_QUESTIONS);
    expect(result.primaryStyle).toBe('visual');
    expect(result.isCombined).toBe(false);
    expect(result.totalAnswered).toBe(8);
    expect(result.breakdown[0]).toEqual({
      style: 'visual',
      title: 'Visual',
      count: 5,
      percentage: 63,
    });
  });

  it('handles ties deterministically using the latest tied answer', () => {
    const answers: QuizAnswers = {
      1: 'visual',
      2: 'visual',
      3: 'visual',
      4: 'visual',
      5: 'kinestetik',
      6: 'kinestetik',
      7: 'kinestetik',
      8: 'kinestetik',
    };

    const result = calculateQuizResult(answers, QUIZ_QUESTIONS);
    expect(result.isCombined).toBe(true);
    expect(result.tiedStyles).toEqual(['visual', 'kinestetik']);
    expect(result.primaryStyle).toBe('kinestetik');
  });

  it('throws when fewer than 8 questions are answered', () => {
    const incomplete: QuizAnswers = { 1: 'auditori', 2: 'visual' };
    expect(() => calculateQuizResult(incomplete, QUIZ_QUESTIONS)).toThrow(
      'Semua 8 pertanyaan harus dijawab sebelum menghitung hasil.'
    );
  });
});

describe('validateLeadForm', () => {
  it('accepts valid Indonesian student name and email', () => {
    const result = validateLeadForm('Adi Syahadi', 'adi.syahadi@contoh.id');
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual({});
  });

  it('rejects short names and malformed emails', () => {
    const result = validateLeadForm('A', 'bukan-email');
    expect(result.valid).toBe(false);
    expect(result.errors.name).toBeDefined();
    expect(result.errors.email).toBeDefined();
  });
});
