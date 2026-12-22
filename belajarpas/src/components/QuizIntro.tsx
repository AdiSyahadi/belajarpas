interface QuizIntroProps {
  readonly onStart: () => void;
}

function HowItWorksCard() {
  return (
    <aside className="surface-card" aria-label="Alur pengerjaan kuis">
      <p className="eyebrow">Cara Kerja</p>
      <h2 className="section-title">Tiga langkah ringkas</h2>
      <ol className="steps-list">
        <li>
          <span className="step-num tabular-nums">01</span>
          <div>
            <p className="step-title">Jawab 8 situasi belajar</p>
            <p className="step-desc">
              Pilih kebiasaan yang paling menggambarkan dirimu di kelas maupun saat belajar mandiri.
            </p>
          </div>
        </li>
        <li>
          <span className="step-num tabular-nums">02</span>
          <div>
            <p className="step-title">Isi nama &amp; email (demo)</p>
            <p className="step-desc">
              Cukup untuk menampilkan hasil personal di layar—tanpa pendaftaran akun atau database.
            </p>
          </div>
        </li>
        <li>
          <span className="step-num tabular-nums">03</span>
          <div>
            <p className="step-title">Dapatkan profil &amp; tips belajar</p>
            <p className="step-desc">
              Lihat persentase ketiga gaya belajar plus 4 langkah belajar yang paling efektif untukmu.
            </p>
          </div>
        </li>
      </ol>
    </aside>
  );
}

export function QuizIntro({ onStart }: QuizIntroProps) {
  return (
    <section className="intro-grid" aria-labelledby="intro-heading">
      <div>
        <p className="eyebrow">Kuis Gaya Belajar • SMA &amp; Mahasiswa</p>
        <h1 id="intro-heading" className="display-title">
          Belajar lebih cepat nyambung saat caranya cocok dengan otakmu.
        </h1>
        <p className="lead-copy">
          Sering merasa sudah belajar berjam-jam tapi materi tetap susah nempel?
          Jawab 8 situasi belajar sehari-hari untuk mengetahui apakah kamu lebih
          dominan Visual, Auditori, atau Kinestetik—lengkap dengan tips praktis
          yang bisa langsung dipakai hari ini.
        </p>

        <button type="button" className="btn btn-primary" onClick={onStart}>
          Mulai Kuis Sekarang
        </button>

        <div className="meta-strip">
          <span className="meta-item tabular-nums">
            <strong>8</strong> pertanyaan singkat
          </span>
          <span className="meta-item tabular-nums">
            Estimasi <strong>2 menit</strong>
          </span>
          <span className="meta-item">Tanpa login &amp; gratis</span>
        </div>
      </div>

      <HowItWorksCard />
    </section>
  );
}
