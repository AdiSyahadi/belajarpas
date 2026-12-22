import { LEARNING_PROFILES, type LearningStyle } from '../data/quizData';
import type { QuizResult, StyleScoreItem } from './scoring';

const STYLE_ORDER: readonly LearningStyle[] = ['visual', 'auditori', 'kinestetik'];
const TOTAL_QUESTIONS = 8;
const MAX_NAME_LENGTH = 40;

export interface SharedQuizPayload {
  readonly userName: string;
  readonly result: QuizResult;
}

function isLearningStyle(value: string | null): value is LearningStyle {
  return value === 'visual' || value === 'auditori' || value === 'kinestetik';
}

function parseCount(raw: string | null): number | null {
  if (!raw || !/^\d+$/.test(raw)) return null;
  const num = Number.parseInt(raw, 10);
  return num >= 0 && num <= TOTAL_QUESTIONS ? num : null;
}

export function buildShareUrl(
  baseUrl: string,
  userName: string,
  result: QuizResult
): string {
  const counts: Record<LearningStyle, number> = { visual: 0, auditori: 0, kinestetik: 0 };
  for (const item of result.breakdown) {
    counts[item.style] = item.count;
  }
  const cleanName = userName.trim().slice(0, MAX_NAME_LENGTH) || 'Teman BelajarPas';
  const url = new URL(baseUrl);
  url.search = '';
  url.searchParams.set('share', '1');
  url.searchParams.set('n', cleanName);
  url.searchParams.set('p', result.primaryStyle);
  url.searchParams.set('v', String(counts.visual));
  url.searchParams.set('a', String(counts.auditori));
  url.searchParams.set('k', String(counts.kinestetik));
  return url.toString();
}

export function parseSharedResult(search: string): SharedQuizPayload | null {
  const params = new URLSearchParams(search);
  if (params.get('share') !== '1') return null;

  const visual = parseCount(params.get('v'));
  const auditori = parseCount(params.get('a'));
  const kinestetik = parseCount(params.get('k'));
  if (visual === null || auditori === null || kinestetik === null) return null;
  if (visual + auditori + kinestetik !== TOTAL_QUESTIONS) return null;

  const counts: Record<LearningStyle, number> = { visual, auditori, kinestetik };
  const maxScore = Math.max(visual, auditori, kinestetik);
  const tiedStyles = STYLE_ORDER.filter((style) => counts[style] === maxScore);
  const requestedPrimary = params.get('p');
  const primaryStyle =
    isLearningStyle(requestedPrimary) && tiedStyles.includes(requestedPrimary)
      ? requestedPrimary
      : tiedStyles[0];

  const breakdown: StyleScoreItem[] = [...STYLE_ORDER]
    .sort((a, b) => counts[b] - counts[a])
    .map((style) => ({
      style,
      title: LEARNING_PROFILES[style].title,
      count: counts[style],
      percentage: Math.round((counts[style] / TOTAL_QUESTIONS) * 100),
    }));

  const rawName = (params.get('n') || '').trim().slice(0, MAX_NAME_LENGTH);
  return {
    userName: rawName.length >= 2 ? rawName : 'Teman BelajarPas',
    result: {
      primaryStyle,
      primaryProfile: LEARNING_PROFILES[primaryStyle],
      tiedStyles,
      isCombined: tiedStyles.length > 1,
      totalAnswered: TOTAL_QUESTIONS,
      breakdown,
    },
  };
}

export function buildWhatsAppShareUrl(
  userName: string,
  result: QuizResult,
  shareUrl: string
): string {
  const { title, wrappedTitle } = result.primaryProfile;
  const text = [
    `Plot twist! Hasil BelajarPas Wrapped aku (${userName}):`,
    `Tipe ${title} — "${wrappedTitle}"!`,
    '',
    `Lihat detail hasilku & cek gaya belajarmu (cuma 8 soal):`,
    shareUrl,
  ].join('\n');
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function downloadPngFile(file: File): void {
  const objectUrl = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = file.name;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}

export async function shareStoryFile(
  file: File,
  userName: string,
  result: QuizResult,
  shareUrl: string
): Promise<'shared' | 'downloaded'> {
  const { title, wrappedTitle } = result.primaryProfile;
  const shareData: ShareData = {
    files: [file],
    title: `BelajarPas Wrapped — ${userName}`,
    text: `Plot twist! Aku tipe ${title} ("${wrappedTitle}"). Cek detail & ikut kuisnya di ${shareUrl}`,
  };

  if (typeof navigator !== 'undefined' && navigator.canShare?.({ files: [file] })) {
    await navigator.share(shareData);
    return 'shared';
  }

  downloadPngFile(file);
  return 'downloaded';
}
