import { useEffect, useState } from 'react';
import api from '../services/api';

const empty = { companyName: '', jobRole: '', date: '', time: '', interviewMode: 'Online', meetingUrl: '', notes: '', status: 'Upcoming' };
export default function Interviews() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const load = () => api.get('/interviews').then(({ data }) => setItems(data.interviews)).catch((e) => setError(e.response?.data?.message || 'Unable to load interviews'));
  useEffect(() => { load(); }, []);
  const submit = async (event) => {
    event.preventDefault();
    try {
      if (editing) await api.put(`/interviews/${editing}`, form);
      else await api.post('/interviews', form);
      setForm(empty); setEditing(null); setError(''); load();
    } catch (e) { setError(e.response?.data?.message || 'Unable to save interview'); }
  };
  const edit = (item) => { setEditing(item._id); setForm({ ...item, date: item.date?.slice(0, 10) }); };
  const remove = async (item) => { if (window.confirm(`Delete interview with ${item.companyName}?`)) { await api.delete(`/interviews/${item._id}`); load(); } };
  return (
    <div>
      <div className="page-heading"><div><h1>Interviews</h1><p>Schedule and track recruitment conversations.</p></div></div>
      <div className="interview-layout">
        <form className="form-panel" onSubmit={submit}>{error && <div className="error-banner">{error}</div>}<h2>{editing ? 'Edit interview' : 'Schedule interview'}</h2>
          <div className="form-grid"><label>Company<input required value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} /></label><label>Job role<input required value={form.jobRole} onChange={(e) => setForm({ ...form, jobRole: e.target.value })} /></label><label>Date<input type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></label><label>Time<input type="time" required value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} /></label><label>Mode<select value={form.interviewMode} onChange={(e) => setForm({ ...form, interviewMode: e.target.value })}><option>Online</option><option>In-person</option><option>Phone</option></select></label><label>Status<select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option>Upcoming</option><option>Completed</option><option>Cancelled</option><option>Rescheduled</option></select></label><label className="full">Meeting link<input type="url" value={form.meetingUrl} onChange={(e) => setForm({ ...form, meetingUrl: e.target.value })} /></label><label className="full">Preparation notes<textarea rows="4" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></label></div>
          <div className="form-actions"><button type="button" className="secondary-button" onClick={() => { setEditing(null); setForm(empty); }}>Clear</button><button className="primary-button">{editing ? 'Update interview' : 'Schedule interview'}</button></div>
        </form>
        <div className="panel"><h2>Upcoming timeline</h2>{items.length ? <div className="timeline">{items.map((item) => <article className="timeline-item" key={item._id}><div className="date-box"><b>{new Date(item.date).getDate()}</b><span>{new Date(item.date).toLocaleString('en', { month: 'short' })}</span></div><div><h3>{item.companyName}</h3><p>{item.jobRole} · {item.time} · {item.interviewMode}</p>{item.meetingUrl && <a href={item.meetingUrl} target="_blank" rel="noreferrer">Open meeting</a>}<b className={`status ${item.status.toLowerCase()}`}>{item.status}</b></div><div className="row-actions"><button className="secondary-button" onClick={() => edit(item)}>Edit</button><button className="icon-button danger" onClick={() => remove(item)}>Delete</button></div></article>)}</div> : <div className="empty-state">No interviews scheduled.</div>}</div>
      </div>
    </div>
  );
}
