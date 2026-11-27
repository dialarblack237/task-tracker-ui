import { useState } from 'react';

export default function AuthForm({ onLogin, onRegister }) {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);
  const isLogin = mode === 'login';

  async function submit(e) {
    e.preventDefault();
    setError('');
    setInfo('');
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError('Enter a valid email address.');
    if (password.length < 6) return setError('Password must be at least 6 characters.');
    setBusy(true);
    try {
      if (isLogin) {
        await onLogin(email, password);
      } else {
        await onRegister(email, password);
        setInfo('Account created. You are signed in.');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="card auth" onSubmit={submit} noValidate>
      <h2>{isLogin ? 'Sign in' : 'Create an account'}</h2>
      <label htmlFor="email">Email</label>
      <input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      <label htmlFor="password">Password</label>
      <input
        id="password"
        type="password"
        autoComplete={isLogin ? 'current-password' : 'new-password'}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
      />
      <p className="error" role="alert">{error}</p>
      <p className="info" role="status">{info}</p>
      <button className="btn primary" type="submit" disabled={busy}>
        {busy ? 'Please wait…' : isLogin ? 'Sign in' : 'Register'}
      </button>
      <button
        type="button"
        className="btn link"
        onClick={() => {
          setMode(isLogin ? 'register' : 'login');
          setError('');
        }}
      >
        {isLogin ? 'No account yet? Register' : 'Already registered? Sign in'}
      </button>
      <p className="hint">The free API host may take ~30 seconds to wake up on the first request.</p>
    </form>
  );
}
