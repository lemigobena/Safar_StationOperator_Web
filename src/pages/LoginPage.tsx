import { useState, type FormEvent } from 'react';

interface LoginPageProps {
  onLogin: (email: string) => void;
}

export function LoginPage({ onLogin }: LoginPageProps) {
  const [email, setEmail] = useState('abebe.op@safar.gov.et');
  const [password, setPassword] = useState('********');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onLogin(email);
  };

  return (
    <div className="login-wrap">
      <form className="login-card" onSubmit={handleSubmit}>
        <div className="brand" style={{ paddingLeft: 0 }}>
          <div className="brand-mark">S</div>
          <div>
            <div className="brand-name">SAFAR</div>
            <div className="brand-role">Station Operator Portal</div>
          </div>
        </div>
        <h1 style={{ fontSize: '1.25rem', marginBottom: 14 }}>Sign in to Terminal</h1>
        <div className="form-group">
          <label htmlFor="op-email">Operator Email</label>
          <input
            id="op-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label htmlFor="op-pass">Password</label>
          <input
            id="op-pass"
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
          Sign In
        </button>
      </form>
    </div>
  );
}
