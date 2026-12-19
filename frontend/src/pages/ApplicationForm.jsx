import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';

const empty = { companyName: '', jobTitle: '', jobDescription: '', companyWebsite: '', applicationUrl: '', location: '', workMode: 'On-site', employmentType: 'Internship', requiredSkills: '', applicationDate: new Date().toISOString().slice(0, 10), deadline: '', stipend: '', currency: 'USD', status: 'Wishlist', notes: '' };
const statuses = ['Wishlist', 'Applied', 'Under Review', 'Interview Scheduled', 'Selected', 'Rejected', 'Withdrawn'];

export default function ApplicationForm() {
  const { id } = useParams();
  const editing = Boolean(id);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  useEffect(() => {
    if (!editing) return;
    api.get(`/applications/${id}`).then(({ data }) => {
      const item = data.application;
      setForm({ ...item, requiredSkills: item.requiredSkills?.join(', ') || '', applicationDate: item.applicationDate?.slice(0, 10) || '', deadline: item.deadline?.slice(0, 10) || '' });
    }).catch((err) => setError(err.response?.data?.message || 'Unable to load application'));
  }, [id, editing]);
  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    const payload = { ...form, requiredSkills: form.requiredSkills.split(',').map((item) => item.trim()).filter(Boolean), stipend: form.stipend === '' ? undefined : Number(form.stipend) };
    try {
      if (editing) await api.put(`/applications/${id}`, payload);
      else await api.post('/applications', payload);
      navigate('/applications');
    } catch (err) { setError(err.response?.data?.message || 'Unable to save application'); }
    finally { setBusy(false); }
  };
  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  return (
    <div>
      <div className="page-heading"><div><h1>{editing ? 'Edit application' : 'Add application'}</h1><p>{editing ? 'Update application details and progress.' : 'Create a record for a new opportunity.'}</p></div></div>
      <form className="form-panel" onSubmit={submit}>
        {error && <div className="error-banner">{error}</div>}
        <div className="form-grid">
          <label>Company name<input required value={form.companyName} onChange={(e) => set('companyName', e.target.value)} /></label>
          <label>Job title<input required value={form.jobTitle} onChange={(e) => set('jobTitle', e.target.value)} /></label>
          <label className="full">Job description<textarea rows="4" value={form.jobDescription} onChange={(e) => set('jobDescription', e.target.value)} /></label>
          <label>Company website<input type="url" value={form.companyWebsite} onChange={(e) => set('companyWebsite', e.target.value)} /></label>
          <label>Application URL<input type="url" value={form.applicationUrl} onChange={(e) => set('applicationUrl', e.target.value)} /></label>
          <label>Location<input value={form.location} onChange={(e) => set('location', e.target.value)} /></label>
          <label>Work mode<select value={form.workMode} onChange={(e) => set('workMode', e.target.value)}><option>Remote</option><option>Hybrid</option><option>On-site</option></select></label>
          <label>Employment type<select value={form.employmentType} onChange={(e) => set('employmentType', e.target.value)}><option>Internship</option><option>Full-time</option><option>Part-time</option><option>Contract</option></select></label>
          <label>Required skills<input placeholder="React, Node.js, MongoDB" value={form.requiredSkills} onChange={(e) => set('requiredSkills', e.target.value)} /></label>
          <label>Application date<input type="date" required value={form.applicationDate} onChange={(e) => set('applicationDate', e.target.value)} /></label>
          <label>Application deadline<input type="date" value={form.deadline} onChange={(e) => set('deadline', e.target.value)} /></label>
          <label>Stipend / salary<input type="number" min="0" value={form.stipend} onChange={(e) => set('stipend', e.target.value)} /></label>
          <label>Currency<select value={form.currency} onChange={(e) => set('currency', e.target.value)}><option>USD</option><option>EUR</option><option>GBP</option><option>INR</option></select></label>
          <label>Status<select value={form.status} onChange={(e) => set('status', e.target.value)}>{statuses.map((status) => <option key={status}>{status}</option>)}</select></label>
          <label className="full">Personal notes<textarea rows="5" value={form.notes} onChange={(e) => set('notes', e.target.value)} /></label>
        </div>
        <div className="form-actions"><button type="button" className="secondary-button" onClick={() => navigate('/applications')}>Cancel</button><button className="primary-button" disabled={busy}>{busy ? 'Saving...' : 'Save application'}</button></div>
      </form>
    </div>
  );
}
