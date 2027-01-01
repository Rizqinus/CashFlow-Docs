import { useState } from 'react';

interface LoginProps {
  onBack: () => void;
  onLoginSuccess: () => void;
}

export default function Login({ onBack, onLoginSuccess }: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password.trim()) {
      setError('Email dan kata sandi wajib diisi.');
      return;
    }
    setLoading(true);
    window.setTimeout(() => {
      setLoading(false);
      setError('Login belum terhubung ke sistem. Halaman ini masih mode desain.');
    }, 500);
  };

  return (
    <main className="login-page">
      <div className="login-shell">
        <button className="login-back" onClick={onBack} type="button">← Kembali ke dokumentasi</button>

        <div className="login-card">
          <div className="login-brand">
            <img src="/assets/logo-cashflow.png" alt="CashFlow" className="login-logo" />
          </div>

          <div className="login-head">
            <p className="login-eyebrow">CashFlow Online</p>
            <h1 className="login-title">Masuk ke akun</h1>
            <p className="login-sub">Kelola dokumentasi dan akses area admin.</p>
          </div>

          {error && <div className="login-error" role="alert">{error}</div>}

          <form className="login-form" onSubmit={submit} noValidate>
            <label className="login-field">
              <span>Email</span>
              <input
                className="login-input"
                type="email"
                autoComplete="email"
                placeholder="nama@perusahaan.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>

            <label className="login-field">
              <div className="login-label-row">
                <span>Kata sandi</span>
                <button
                  type="button"
                  className="login-link-btn"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                >
                  {showPassword ? 'Sembunyikan' : 'Tampilkan'}
                </button>
              </div>
              <input
                className="login-input"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Masukkan kata sandi"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>

            <div className="login-meta">
              <label className="login-remember">
                <input type="checkbox" />
                <span>Ingat saya</span>
              </label>
              <button type="button" className="login-link-btn" onClick={() => setError('Pemulihan kata sandi belum tersedia.')}>
                Lupa kata sandi?
              </button>
            </div>

            <button className="login-submit" type="submit" disabled={loading}>
              {loading ? 'Memproses...' : 'Masuk'}
            </button>
          </form>

          <p className="login-foot">
            Butuh akses? <button type="button" className="login-link-btn" onClick={onLoginSuccess}>Masuk ke admin (demo)</button>
          </p>
        </div>

        <p className="login-note">© {new Date().getFullYear()} CashFlow. Akses dilindungi.</p>
      </div>
    </main>
  );
}
