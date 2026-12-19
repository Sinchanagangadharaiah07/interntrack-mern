import { useEffect, useState } from 'react';
import api from '../services/api';

const empty = { followUpDate: '', notes: '', action: '', completed: false, application: '' };
export default function FollowUps() {
  const [items, setItems] = useState([]);
  const [applications, setApplications] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const load = () => api.get('/followups').then(({ data }) => setItems(data.followups));
  useEffect(() => { load(); api.get('/applications', { params: { limit: 100 } }).then(({ data }) => setApplications(data.applications)); }, []);
  const submit = async (event) => { event.preventDefault(); if (editing) await api.put(`/followups/${editing}`, form); else await api.post('/followups', form); setForm(empty); setEditing(null); load(); };
  const edit = (item) => { setEditing(item._id); setForm({ followUpDate: item.followUpDate?.slice(0, 10), notes: item.notes, action: item.action, completed: item.completed, application: item.application?._id || '' }); };
  const remove = async (item) => { if (window.confirm('Delete this follow-up?')) { await api.delete(`/followups/${item._id}`); load(); } };
  const toggle = async (item) => { await api.put(`/followups/${item._id}`, { completed: !item.completed }); load(); };
  return (
    <div><div className="page-heading"><div><h1>Follow-ups</h1><p>Track recruiter conversations and next actions.</p></div></div><div className="interview-layout"><form className="form-panel" onSubmit={submit}><h2>{editing ? 'Edit follow-up' : 'Add follow-up'}</h2><div className="form-grid"><label>Application<select value={form.application} onChange={(e) => setForm({ ...form, application: e.target.value })}><option value="">No linked application</option>{applications.map((item) => <option key={item._id} value={item._id}>{item.companyName} — {item.jobTitle}</option>)}</select></label><label>Follow-up date<input type="date" required value={form.followUpDate} onChange={(e) => setForm({ ...form, followUpDate: e.target.value })} /></label><label className="full">Action<input placeholder="Send a follow-up email" value={form.action} onChange={(e) => setForm({ ...form, action: e.target.value })} /></label><label className="full">Notes<textarea rows="4" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></label></div><div className="form-actions"><button type="button" className="secondary-button" onClick={() => { setEditing(null); setForm(empty); }}>Clear</button><button className="primary-button">{editing ? 'Update' : 'Add follow-up'}</button></div></form><div className="panel"><h2>Reminders</h2>{items.length ? <div className="activity-list">{items.map((item) => <div className="activity-item" key={item._id}><input type="checkbox" checked={item.completed} onChange={() => toggle(item)} /><div><strong>{item.application?.companyName || 'General follow-up'}</strong><span>{item.action || item.notes}</span><small>{new Date(item.followUpDate).toLocaleDateString()} · {item.completed ? 'Completed' : 'Pending'}</small></div><div className="row-actions"><button className="secondary-button" onClick={() => edit(item)}>Edit</button><button className="icon-button danger" onClick={() => remove(item)}>Delete</button></div></div>)}</div> : <div className="empty-state">No follow-ups recorded.</div>}</div></div></div>
  );
}
