import { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', phone: '', location: '', college: '', graduationYear: '', bio: '', password: '' });
  const [message, setMessage] = useState('');
  useEffect(() => { if (user) setForm((current) => ({ ...current, ...user })); }, [user]);
  const submit = async (event) => { event.preventDefault(); try { const { data } = await api.put('/auth/profile', form); setUser(data.user); setMessage('Profile updated successfully.'); setForm((current) => ({ ...current, password: '' })); } catch (e) { setMessage(e.response?.data?.message || 'Unable to update profile'); } };
  return <div><div className="page-heading"><div><h1>Profile</h1><p>Manage your account and career details.</p></div></div><form className="form-panel profile-form" onSubmit={submit}>{message && <div className="success-banner">{message}</div>}<div className="form-grid"><label>Full name<input value={form.name || ''} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label><label>Email<input type="email" value={form.email || ''} disabled /></label><label>Phone<input value={form.phone || ''} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label><label>Location<input value={form.location || ''} onChange={(e) => setForm({ ...form, location: e.target.value })} /></label><label>College<input value={form.college || ''} onChange={(e) => setForm({ ...form, college: e.target.value })} /></label><label>Graduation year<input type="number" value={form.graduationYear || ''} onChange={(e) => setForm({ ...form, graduationYear: e.target.value })} /></label><label className="full">Bio<textarea rows="4" value={form.bio || ''} onChange={(e) => setForm({ ...form, bio: e.target.value })} /></label><label className="full">New password<input type="password" minLength="8" placeholder="Leave blank to keep current password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></label></div><div className="form-actions"><button className="primary-button">Save profile</button></div></form></div>;
}
