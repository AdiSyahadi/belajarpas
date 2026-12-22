import type { LearningStyle } from '../data/quizData';
import type { QuizResult, StyleScoreItem } from './scoring';

const CARD_W = 1080;
const CARD_H = 1920;
const INK = '#18181B';
const PAPER = '#FFFDF5';
const YELLOW = '#FFE156';

const MOOD_COLORS: Record<LearningStyle, { bg: string; bar: string }> = {
  visual: { bg: '#A7F3D0', bar: '#0D9488' },
  auditori: { bg: '#DDD6FE', bar: '#4F46E5' },
  kinestetik: { bg: '#FED7AA', bar: '#D97706' },
};

function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.closePath();
}

function drawComicBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string,
  shadow = 12
): void {
  ctx.fillStyle = INK;
  drawRoundRect(ctx, x + shadow, y + shadow, w, h, r);
  ctx.fill();

  ctx.fillStyle = fill;
  drawRoundRect(ctx, x, y, w, h, r);
  ctx.fill();

  ctx.strokeStyle = INK;
  ctx.lineWidth = 7;
  ctx.stroke();
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  startY: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(' ');
  let line = '';
  let y = startY;
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (ctx.measureText(candidate).width > maxWidth && line) {
      ctx.fillText(line, x, y);
      line = word;
      y += lineHeight;
    } else {
      line = candidate;
    }
  }
  if (line) {
    ctx.fillText(line, x, y);
    y += lineHeight;
  }
  return y;
}

function drawPaperBackground(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  ctx.fillStyle = 'rgba(24, 24, 27, 0.08)';
  for (let y = 32; y < CARD_H; y += 44) {
    for (let x = 32; x < CARD_W; x += 44) {
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawMascotProps(ctx: CanvasRenderingContext2D, style: LearningStyle): void {
  if (style === 'visual') {
    ctx.strokeRect(39, 41, 18, 14);
    ctx.strokeRect(63, 41, 18, 14);
    ctx.beginPath();
    ctx.moveTo(57, 48);
    ctx.lineTo(63, 48);
    ctx.stroke();
    return;
  }
  if (style === 'auditori') {
    ctx.fillStyle = '#FF6B6B';
    drawRoundRect(ctx, 20, 42, 12, 22, 5);
    ctx.fill();
    ctx.stroke();
    drawRoundRect(ctx, 88, 42, 12, 22, 5);
    ctx.fill();
    ctx.stroke();
    return;
  }
  ctx.fillStyle = YELLOW;
  ctx.beginPath();
  ctx.moveTo(92, 66);
  ctx.lineTo(108, 54);
  ctx.lineTo(103, 74);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

function drawCanvasMascot(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  style: LearningStyle
): void {
  ctx.save();
  ctx.translate(cx - 110, cy - 110);
  ctx.scale(1.85, 1.85);
  ctx.lineWidth = 3.4;
  ctx.strokeStyle = INK;

  ctx.fillStyle = style === 'kinestetik' ? '#A7F3D0' : YELLOW;
  drawRoundRect(ctx, 28, 76, 64, 36, 18);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FFE6D5';
  drawRoundRect(ctx, 33, 22, 54, 56, 24);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.moveTo(35, 38);
  ctx.bezierCurveTo(42, 20, 78, 20, 85, 38);
  ctx.bezierCurveTo(76, 31, 66, 30, 60, 32);
  ctx.bezierCurveTo(52, 29, 43, 32, 35, 38);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(48, 48, 3.6, 0, Math.PI * 2);
  ctx.arc(72, 48, 3.6, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(52, 60);
  ctx.lineTo(68, 60);
  ctx.lineCap = 'round';
  ctx.stroke();

  drawMascotProps(ctx, style);
  ctx.restore();
}

function drawScorePanel(
  ctx: CanvasRenderingContext2D,
  breakdown: readonly StyleScoreItem[],
  startY: number
): void {
  drawComicBox(ctx, 72, startY, 936, 370, 32, '#FFFFFF');
  ctx.fillStyle = INK;
  ctx.font = '700 34px "Fredoka", "Plus Jakarta Sans", sans-serif';
  ctx.fillText('KOMPOSISI SKOR 8 PANEL', 116, startY + 72);

  breakdown.forEach((item, idx) => {
    const rowY = startY + 132 + idx * 82;
    ctx.fillStyle = INK;
    ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(item.title, 116, rowY);
    const pctText = `${item.percentage}% (${item.count}/8)`;
    const textW = ctx.measureText(pctText).width;
    ctx.fillText(pctText, 964 - textW, rowY);

    ctx.fillStyle = PAPER;
    drawRoundRect(ctx, 116, rowY + 14, 848, 30, 15);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.stroke();

    const fillW = Math.max(24, Math.round((848 * item.percentage) / 100));
    ctx.fillStyle = MOOD_COLORS[item.style].bar;
    drawRoundRect(ctx, 116, rowY + 14, fillW, 30, 15);
    ctx.fill();
  });
}

function drawTipsAndFooter(
  ctx: CanvasRenderingContext2D,
  tips: readonly string[],
  shortUrl: string
): void {
  drawComicBox(ctx, 72, 1348, 936, 286, 32, '#FFFFFF');
  ctx.fillStyle = INK;
  ctx.font = '700 32px "Fredoka", "Plus Jakarta Sans", sans-serif';
  ctx.fillText('TIPS ANDALAN HARI INI', 116, 1414);

  ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
  let y = 1470;
  for (const tip of tips.slice(0, 2)) {
    y = drawWrappedText(ctx, `• ${tip}`, 116, y, 848, 36) + 14;
  }

  drawComicBox(ctx, 72, 1676, 936, 168, 30, YELLOW);
  ctx.fillStyle = INK;
  ctx.font = '700 30px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Cek detail hasil & tes gaya belajarmu di:', 116, 1742);
  ctx.font = '700 34px "Fredoka", "Plus Jakarta Sans", sans-serif';
  ctx.fillText(shortUrl, 116, 1802);
}

export function renderStoryCardCanvas(
  userName: string,
  result: QuizResult,
  shortUrl: string
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context tidak tersedia.');

  const { primaryProfile, breakdown } = result;
  const mood = MOOD_COLORS[primaryProfile.style];
  drawPaperBackground(ctx);

  drawComicBox(ctx, 72, 76, 936, 112, 24, YELLOW, 10);
  ctx.fillStyle = INK;
  ctx.font = '700 36px "Fredoka", "Plus Jakarta Sans", sans-serif';
  ctx.fillText('BELAJARPAS WRAPPED • EDISI KOMIK', 116, 146);

  drawComicBox(ctx, 72, 232, 936, 660, 36, mood.bg);
  ctx.fillStyle = INK;
  ctx.font = '700 34px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`PLOT TWIST UNTUK ${userName.toUpperCase().slice(0, 20)}!`, 116, 308);
  ctx.font = '700 76px "Fredoka", "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`TIPE ${primaryProfile.title.toUpperCase()}`, 116, 404);

  drawComicBox(ctx, 116, 444, 848, 92, 20, YELLOW, 8);
  ctx.fillStyle = INK;
  ctx.font = '700 34px "Fredoka", "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`"${primaryProfile.wrappedTitle}"`, 148, 504);

  drawCanvasMascot(ctx, 236, 718, primaryProfile.style);
  drawComicBox(ctx, 372, 594, 592, 242, 28, '#FFFFFF', 9);
  ctx.fillStyle = INK;
  ctx.font = '700 30px "Plus Jakarta Sans", sans-serif';
  drawWrappedText(ctx, `"${primaryProfile.wrappedQuote}"`, 410, 672, 516, 44);

  drawScorePanel(ctx, breakdown, 936);
  drawTipsAndFooter(ctx, primaryProfile.tips, shortUrl);
  return canvas;
}

export async function generateStoryCardPng(
  userName: string,
  result: QuizResult,
  shortUrl: string
): Promise<File> {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }
  const canvas = renderStoryCardCanvas(userName, result, shortUrl);
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Gagal membuat gambar PNG.'))), 'image/png');
  });
  return new File([blob], `belajarpas-wrapped-${result.primaryStyle}.png`, {
    type: 'image/png',
  });
}
