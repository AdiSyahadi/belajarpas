import { describe, expect, it } from 'vitest';
import { QUIZ_QUESTIONS } from '../data/quizData';
import { calculateQuizResult, type QuizAnswers } from './scoring';
import {
  buildShareUrl,
  buildWhatsAppShareUrl,
  parseSharedResult,
} from './shareLink';

describe('shareLink query-param encoding & decoding', () => {
  const sampleAnswers: QuizAnswers = {
    1: 'visual',
    2: 'visual',
    3: 'visual',
    4: 'visual',
    5: 'visual',
    6: 'auditori',
    7: 'auditori',
    8: 'kinestetik',
  };

  it('round-trips quiz results cleanly without any backend or email leak', () => {
    const result = calculateQuizResult(sampleAnswers, QUIZ_QUESTIONS);
    const url = buildShareUrl(
      'https://adisyahadi.github.io/belajarpas/',
      'Raka Pratama',
      result
    );

    expect(url).toContain('share=1');
    expect(url).toContain('n=Raka+Pratama');
    expect(url).not.toContain('@');

    const parsed = parseSharedResult(new URL(url).search);
    expect(parsed).not.toBeNull();
    expect(parsed?.userName).toBe('Raka Pratama');
    expect(parsed?.result.primaryStyle).toBe('visual');
    expect(parsed?.result.breakdown[0].percentage).toBe(63);
  });

  it('rejects tampered or incomplete query parameters safely', () => {
    expect(parseSharedResult('?share=1&n=Raka&v=5&a=5&k=0')).toBeNull();
    expect(parseSharedResult('?share=0&n=Raka&v=5&a=2&k=1')).toBeNull();
    expect(parseSharedResult('?share=1&v=abc&a=2&k=1')).toBeNull();
  });

  it('builds a valid WhatsApp share URL containing wrapped title and detail link', () => {
    const result = calculateQuizResult(sampleAnswers, QUIZ_QUESTIONS);
    const shareUrl = buildShareUrl(
      'https://adisyahadi.github.io/belajarpas/',
      'Raka',
      result
    );
    const waUrl = buildWhatsAppShareUrl('Raka', result, shareUrl);

    expect(waUrl.startsWith('https://wa.me/?text=')).toBe(true);
    expect(decodeURIComponent(waUrl)).toContain('Si Tukang Stabilo & Mind-Map');
    expect(decodeURIComponent(waUrl)).toContain(shareUrl);
  });
});
