export type MascotMood =
  | 'confused'
  | 'thinking'
  | 'secret'
  | 'visual'
  | 'auditori'
  | 'kinestetik';

interface ComicMascotProps {
  readonly mood: MascotMood;
  readonly size?: number;
}

const SHIRT_COLORS: Record<MascotMood, string> = {
  confused: '#A7F3D0',
  thinking: '#DDD6FE',
  secret: '#FFE156',
  visual: '#FFE156',
  auditori: '#FFE156',
  kinestetik: '#A7F3D0',
};

function MascotFace({ mood }: { readonly mood: MascotMood }) {
  const isSurprised = mood === 'secret' || mood === 'confused';
  return (
    <>
      <circle cx="48" cy="48" r="3.4" fill="#18181B" />
      <circle cx="72" cy="48" r="3.4" fill="#18181B" />
      {isSurprised ? (
        <ellipse cx="60" cy="60" rx="4.5" ry="3.2" fill="none" stroke="#18181B" strokeWidth="3" />
      ) : (
        <line x1="52" y1="60" x2="68" y2="60" stroke="#18181B" strokeWidth="3" strokeLinecap="round" />
      )}
    </>
  );
}

function MascotAccessory({ mood }: { readonly mood: MascotMood }) {
  if (mood === 'confused') {
    return (
      <>
        <path d="M90 28 C94 34 94 39 90 41 C86 39 86 34 90 28 Z" fill="#8AE5FF" stroke="#18181B" strokeWidth="2.5" />
        <rect x="24" y="84" width="72" height="20" rx="4" fill="#FFFFFF" stroke="#18181B" strokeWidth="3" />
        <line x1="60" y1="84" x2="60" y2="104" stroke="#18181B" strokeWidth="3" />
      </>
    );
  }
  if (mood === 'thinking') {
    return (
      <>
        <circle cx="96" cy="24" r="11" fill="#FFE156" stroke="#18181B" strokeWidth="2.8" />
        <text x="96" y="29" textAnchor="middle" fontSize="14" fontWeight="700" fill="#18181B">
          ?
        </text>
        <circle cx="72" cy="72" r="6" fill="#FFE6D5" stroke="#18181B" strokeWidth="3" />
      </>
    );
  }
  if (mood === 'secret') {
    return (
      <>
        <rect x="34" y="80" width="52" height="28" rx="5" fill="#FFFFFF" stroke="#18181B" strokeWidth="3" />
        <path d="M35 82 L60 97 L85 82" fill="none" stroke="#18181B" strokeWidth="3" strokeLinejoin="round" />
        <circle cx="60" cy="95" r="4" fill="#FF6B6B" stroke="#18181B" strokeWidth="2" />
      </>
    );
  }
  if (mood === 'visual') {
    return (
      <>
        <rect x="38" y="40" width="19" height="15" rx="4" fill="rgba(255,255,255,0.4)" stroke="#18181B" strokeWidth="2.8" />
        <rect x="63" y="40" width="19" height="15" rx="4" fill="rgba(255,255,255,0.4)" stroke="#18181B" strokeWidth="2.8" />
        <line x1="57" y1="47" x2="63" y2="47" stroke="#18181B" strokeWidth="2.8" />
        <rect x="86" y="64" width="22" height="28" rx="4" fill="#FFFFFF" stroke="#18181B" strokeWidth="2.8" />
        <line x1="91" y1="73" x2="103" y2="73" stroke="#0D9488" strokeWidth="3" strokeLinecap="round" />
        <line x1="91" y1="81" x2="101" y2="81" stroke="#FF6B6B" strokeWidth="3" strokeLinecap="round" />
      </>
    );
  }
  if (mood === 'auditori') {
    return (
      <>
        <path d="M27 50 C27 22 93 22 93 50" fill="none" stroke="#18181B" strokeWidth="4" />
        <rect x="20" y="42" width="12" height="22" rx="5" fill="#FF6B6B" stroke="#18181B" strokeWidth="3" />
        <rect x="88" y="42" width="12" height="22" rx="5" fill="#FF6B6B" stroke="#18181B" strokeWidth="3" />
      </>
    );
  }
  return (
    <>
      <path d="M92 66 L108 54 L103 74 Z" fill="#FFE156" stroke="#18181B" strokeWidth="2.8" strokeLinejoin="round" />
      <line x1="16" y1="34" x2="26" y2="30" stroke="#18181B" strokeWidth="2.8" strokeLinecap="round" />
      <line x1="14" y1="46" x2="24" y2="46" stroke="#18181B" strokeWidth="2.8" strokeLinecap="round" />
    </>
  );
}

export function ComicMascot({ mood, size = 108 }: ComicMascotProps) {
  return (
    <div className="mascot-box" aria-hidden="true">
      <svg width={size} height={size} viewBox="0 0 120 120" fill="none">
        <rect x="28" y="76" width="64" height="36" rx="18" fill={SHIRT_COLORS[mood]} stroke="#18181B" strokeWidth="3.2" />
        <rect x="33" y="22" width="54" height="56" rx="24" fill="#FFE6D5" stroke="#18181B" strokeWidth="3.2" />
        <path d="M35 38 C42 20 78 20 85 38 C76 31 66 30 60 32 C52 29 43 32 35 38 Z" fill="#18181B" />
        <MascotFace mood={mood} />
        <MascotAccessory mood={mood} />
      </svg>
    </div>
  );
}
