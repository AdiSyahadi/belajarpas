import { useState, type FormEvent } from 'react';
import { validateLeadForm } from '../lib/scoring';

interface LeadFormProps {
  readonly initialName: string;
  readonly initialEmail: string;
  readonly onBack: () => void;
  readonly onSubmit: (name: string, email: string) => void;
}

interface TextFieldProps {
  readonly id: string;
  readonly name: string;
  readonly label: string;
  readonly type: 'text' | 'email';
  readonly autoComplete: string;
  readonly placeholder: string;
  readonly value: string;
  readonly error?: string;
  readonly onChange: (value: string) => void;
}

function TextField(props: TextFieldProps) {
  return (
    <div className="field-group">
      <label htmlFor={props.id} className="field-label">
        {props.label}
      </label>
      <input
        id={props.id}
        name={props.name}
        type={props.type}
        autoComplete={props.autoComplete}
        placeholder={props.placeholder}
        value={props.value}
        onChange={(e) => props.onChange(e.target.value)}
        aria-invalid={Boolean(props.error)}
        className={`text-input${props.error ? ' text-input--error' : ''}`}
      />
      {props.error && (
        <p className="field-error" role="alert">
          {props.error}
        </p>
      )}
    </div>
  );
}

function LeadFormIntro() {
  return (
    <>
      <p className="eyebrow tabular-nums">8 dari 8 Pertanyaan Selesai</p>
      <h1 id="lead-heading" className="section-title">
        Satu langkah lagi untuk melihat hasil gaya belajarmu
      </h1>
      <p className="demo-notice">
        <strong>Catatan mode demo:</strong> Nama dan email ini bersifat dummy—hanya
        dipakai untuk menampilkan sapaan personal di halaman hasil dan tidak
        disimpan ke server maupun database.
      </p>
    </>
  );
}

export function LeadForm({ initialName, initialEmail, onBack, onSubmit }: LeadFormProps) {
  const [name, setName] = useState(initialName);
  const [email, setEmail] = useState(initialEmail);
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validation = validateLeadForm(name, email);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }
    setErrors({});
    onSubmit(name.trim(), email.trim());
  }

  return (
    <section className="surface-card" aria-labelledby="lead-heading">
      <LeadFormIntro />
      <form onSubmit={handleSubmit} noValidate>
        <div className="form-stack">
          <TextField
            id="lead-name"
            name="name"
            label="Nama panggilan atau nama lengkap"
            type="text"
            autoComplete="name"
            placeholder="Contoh: Raka Pratama"
            value={name}
            error={errors.name}
            onChange={setName}
          />
          <TextField
            id="lead-email"
            name="email"
            label="Alamat email"
            type="email"
            autoComplete="email"
            placeholder="Contoh: raka@contoh.id"
            value={email}
            error={errors.email}
            onChange={setEmail}
          />
        </div>
        <div className="actions-row">
          <button type="button" className="btn btn-secondary" onClick={onBack}>
            Ubah Jawaban
          </button>
          <button type="submit" className="btn btn-primary">
            Tampilkan Hasil Saya
          </button>
        </div>
      </form>
    </section>
  );
}
