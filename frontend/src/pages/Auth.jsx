import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Auth({ mode }) {
  const registerMode = mode === 'register';
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { login, register, authError } = useAuth();
  const navigate = useNavigate();

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (registerMode) await register(form.name, form.email, form.password);
      else await login(form.email, form.password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || (err.response
        ? `Request failed (${err.response.status}).`
        : 'Unable to reach InternTrack API. Check server availability or the API URL.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <div className="brand auth-brand"><div className="brand-mark">IT</div><span>InternTrack</span></div>
        <h1>{registerMode ? 'Create your account' : 'Welcome back'}</h1>
        <p>{registerMode ? 'Start organizing your internship journey.' : 'Sign in to manage your applications.'}</p>
        {(error || authError) && <div className="error-banner">{error || authError}</div>}
        {registerMode && <label>Full name<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>}
        <label>Email<input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
        <label>Password<input type="password" required minLength={8} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></label>
        <button className="primary-button" disabled={busy}>{busy ? 'Please wait...' : registerMode ? 'Create account' : 'Sign in'}</button>
        <div className="auth-switch">{registerMode ? 'Already have an account?' : 'New to InternTrack?'} <Link to={registerMode ? '/login' : '/register'}>{registerMode ? 'Sign in' : 'Create account'}</Link></div>
      </form>
    </div>
  );
}
