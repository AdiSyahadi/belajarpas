import { useState } from 'react';
import { triggerTapFeedback } from '../lib/haptics';
import type { QuizResult } from '../lib/scoring';
import {
  buildShareUrl,
  buildWhatsAppShareUrl,
  downloadPngFile,
} from '../lib/shareLink';
import { generateStoryCardPng } from '../lib/storyCard';
import { ComicMascot } from './ComicMascot';

interface ShareStoryBarProps {
  readonly userName: string;
  readonly result: QuizResult;
}

function getBaseShareUrl(): string {
  if (typeof window === 'undefined') {
    return 'https://adisyahadi.github.io/belajarpas/';
  }
  return `${window.location.origin}${window.location.pathname}`;
}

function StoryMiniPreview({
  userName,
  result,
}: {
  readonly userName: string;
  readonly result: QuizResult;
}) {
  const { primaryProfile, breakdown } = result;
  const topScore = breakdown[0]?.percentage ?? 0;
  return (
    <div className={`story-mini story-mini--${primaryProfile.style}`} aria-hidden="true">
      <div className="story-mini-top">BELAJARPAS</div>
      <p className="story-mini-title">
        {userName} • Tipe {primaryProfile.title}
      </p>
      <ComicMascot mood={primaryProfile.style} size={74} />
      <p className="story-mini-quote">&ldquo;{primaryProfile.wrappedTitle}&rdquo;</p>
      <div className="story-mini-foot tabular-nums">
        Dominan {topScore}% • adisyahadi.github.io/belajarpas
      </div>
    </div>
  );
}

export function ShareStoryBar({ userName, result }: ShareStoryBarProps) {
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');

  const baseUrl = getBaseShareUrl();
  const shareUrl = buildShareUrl(baseUrl, userName, result);
  const shortUrl = baseUrl.replace(/^https?:\/\//, '').replace(/\/$/, '');
  const waUrl = buildWhatsAppShareUrl(userName, result, shareUrl);

  async function handleSaveStoryCard() {
    setBusy(true);
    try {
      const pngFile = await generateStoryCardPng(userName, result, shortUrl);
      downloadPngFile(pngFile);
      triggerTapFeedback('success');
      setStatus(
        'Kartu tersimpan di perangkat! Buka Instagram atau WhatsApp, buat Story/Status, lalu pilih gambar ini dari Galeri.'
      );
    } catch {
      setStatus('Gagal menyimpan gambar kartu. Silakan coba lagi.');
    } finally {
      setBusy(false);
    }
  }

  function handleCopyLink() {
    navigator.clipboard?.writeText(shareUrl).catch(() => undefined);
    triggerTapFeedback('success');
    setStatus('Tautan hasil disalin! Bisa ditempel di stiker Link Story atau dikirim ke teman.');
  }

  return (
    <section className="comic-panel" aria-labelledby="share-heading">
      <p className="panel-tag">Kartu Hasil</p>
      <h2 id="share-heading" className="section-title">
        Bagikan hasilmu ke teman
      </h2>
      <div className="share-stage">
        <StoryMiniPreview userName={userName} result={result} />
        <div className="share-controls">
          <p className="share-desc">
            Simpan kartu hasilmu ke galeri untuk diunggah ke IG Story atau WA
            Status, lalu ajak temanmu cek gaya belajar mereka lewat tautan di
            bawah.
          </p>
          <div className="share-btn-stack">
            <button
              type="button"
              className="btn btn-primary"
              disabled={busy}
              onClick={() => void handleSaveStoryCard()}
            >
              {busy ? 'Menyiapkan Kartu...' : 'Simpan Kartu untuk Story'}
            </button>
            <div className="share-btn-grid">
              <a
                className="btn btn-wa"
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => triggerTapFeedback('tap')}
              >
                Kirim ke WhatsApp
              </a>
              <button type="button" className="btn btn-secondary" onClick={handleCopyLink}>
                Salin Tautan Hasil
              </button>
            </div>
          </div>
          {status && (
            <p className="share-status" role="status">
              {status}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
