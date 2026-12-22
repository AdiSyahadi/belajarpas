import { useState } from 'react';
import { triggerTapFeedback } from '../lib/haptics';
import type { QuizResult } from '../lib/scoring';
import {
  buildShareUrl,
  buildWhatsAppShareUrl,
  downloadPngFile,
  shareStoryFile,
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

async function runStoryExport(
  userName: string,
  result: QuizResult,
  shortUrl: string,
  shareUrl: string,
  forceDownload: boolean
): Promise<string> {
  const pngFile = await generateStoryCardPng(userName, result, shortUrl);
  if (forceDownload) {
    downloadPngFile(pngFile);
    return 'Kartu Story PNG 9:16 berhasil diunduh! Siap di-upload ke IG/WA Story.';
  }
  const outcome = await shareStoryFile(pngFile, userName, result, shareUrl);
  return outcome === 'shared'
    ? 'Kartu Story siap dibagikan!'
    : 'Kartu Story PNG 9:16 diunduh! Upload langsung ke IG/WA Story + tempel link detailnya.';
}

function StoryMiniPreview({
  userName,
  result,
}: {
  readonly userName: string;
  readonly result: QuizResult;
}) {
  const { primaryProfile } = result;
  return (
    <div className={`story-mini story-mini--${primaryProfile.style}`} aria-hidden="true">
      <div className="story-mini-top">BELAJARPAS WRAPPED</div>
      <p className="story-mini-title">
        {userName}: Tipe {primaryProfile.title}
      </p>
      <ComicMascot mood={primaryProfile.style} size={76} />
      <p className="story-mini-quote">&ldquo;{primaryProfile.wrappedTitle}&rdquo;</p>
      <div className="story-mini-foot">9:16 STORY CARD • PNG HD</div>
    </div>
  );
}

interface ShareActionsProps {
  readonly busy: boolean;
  readonly waUrl: string;
  readonly onShareStory: () => void;
  readonly onDownloadPng: () => void;
  readonly onCopyLink: () => void;
}

function ShareActionButtons(props: ShareActionsProps) {
  return (
    <div className="share-btn-grid">
      <button type="button" className="btn btn-primary" disabled={props.busy} onClick={props.onShareStory}>
        {props.busy ? 'Menyiapkan PNG...' : 'Bagikan ke IG / WA Story'}
      </button>
      <a
        className="btn btn-wa"
        href={props.waUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => triggerTapFeedback('tap')}
      >
        Kirim ke WhatsApp
      </a>
      <button type="button" className="btn btn-secondary" disabled={props.busy} onClick={props.onDownloadPng}>
        Unduh Kartu PNG
      </button>
      <button type="button" className="btn btn-secondary" onClick={props.onCopyLink}>
        Salin Link Detail
      </button>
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

  async function handleExport(forceDownload: boolean) {
    setBusy(true);
    try {
      setStatus(await runStoryExport(userName, result, shortUrl, shareUrl, forceDownload));
      triggerTapFeedback('success');
    } catch {
      setStatus('Gagal membagikan otomatis. Coba klik "Unduh Kartu PNG" ya.');
    } finally {
      setBusy(false);
    }
  }

  function handleCopyLink() {
    navigator.clipboard?.writeText(shareUrl).catch(() => undefined);
    triggerTapFeedback('success');
    setStatus('Link URL detail hasil disalin! Teman bisa buka detail hasilmu dari link ini.');
  }

  return (
    <section className="comic-panel" aria-labelledby="share-heading">
      <p className="panel-tag">BelajarPas Wrapped • Bagikan</p>
      <h2 id="share-heading" className="section-title">
        Pamerin kartu hasilmu ke IG / WA Story
      </h2>
      <div className="share-stage">
        <StoryMiniPreview userName={userName} result={result} />
        <div className="share-controls">
          <p className="lead-copy">
            Buat kartu gambar vertikal <strong>9:16 HD</strong> gaya komik strip (ala
            Wrapped) lengkap dengan link URL agar teman bisa lihat detail hasilmu &amp;
            ikut kuisnya.
          </p>
          <ShareActionButtons
            busy={busy}
            waUrl={waUrl}
            onShareStory={() => void handleExport(false)}
            onDownloadPng={() => void handleExport(true)}
            onCopyLink={handleCopyLink}
          />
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
