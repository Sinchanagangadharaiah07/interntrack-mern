import { useEffect, useMemo, useState } from 'react';
import api from '../services/api';

export default function CalendarPage() {
  const [month, setMonth] = useState(new Date());
  const [applications, setApplications] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [followups, setFollowups] = useState([]);
  const [selected, setSelected] = useState(new Date().toISOString().slice(0, 10));
  useEffect(() => { Promise.all([api.get('/applications', { params: { limit: 100 } }), api.get('/interviews'), api.get('/followups')]).then(([a, i, f]) => { setApplications(a.data.applications); setInterviews(i.data.interviews); setFollowups(f.data.followups); }); }, []);
  const events = useMemo(() => [
    ...applications.filter((item) => item.deadline).map((item) => ({ date: item.deadline.slice(0, 10), type: 'Deadline', title: `${item.companyName} deadline` })),
    ...interviews.map((item) => ({ date: item.date.slice(0, 10), type: 'Interview', title: `${item.companyName} interview` })),
    ...followups.map((item) => ({ date: item.followUpDate.slice(0, 10), type: 'Follow-up', title: item.action || 'Follow-up reminder' }))
  ], [applications, interviews, followups]);
  const year = month.getFullYear(), monthIndex = month.getMonth();
  const first = new Date(year, monthIndex, 1).getDay();
  const days = new Date(year, monthIndex + 1, 0).getDate();
  const cells = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  const selectedEvents = events.filter((event) => event.date === selected);
  return <div><div className="page-heading"><div><h1>Calendar</h1><p>Deadlines, interviews and follow-up events.</p></div></div><div className="calendar-layout"><article className="panel"><div className="calendar-header"><button className="icon-button" onClick={() => setMonth(new Date(year, monthIndex - 1, 1))}>‹</button><h2>{month.toLocaleString('en', { month: 'long', year: 'numeric' })}</h2><button className="icon-button" onClick={() => setMonth(new Date(year, monthIndex + 1, 1))}>›</button></div><div className="calendar-grid weekdays">{['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((day) => <b key={day}>{day}</b>)}</div><div className="calendar-grid">{cells.map((day, index) => { const date = day ? new Date(year, monthIndex, day).toISOString().slice(0, 10) : ''; const dayEvents = events.filter((event) => event.date === date); return <button key={index} disabled={!day} className={date === selected ? 'calendar-day selected' : 'calendar-day'} onClick={() => setSelected(date)}>{day && <><span>{day}</span><div>{dayEvents.slice(0, 2).map((event, i) => <i key={i} className={event.type.toLowerCase().replace('-', '')} />)}</div></>}</button>; })}</div></article><aside className="panel"><h2>Selected date</h2><p>{new Date(`${selected}T12:00:00`).toLocaleDateString()}</p>{selectedEvents.length ? selectedEvents.map((event, index) => <div className="calendar-event" key={index}><b>{event.type}</b><span>{event.title}</span></div>) : <div className="empty-state">No events on this date.</div>}</aside></div></div>;
}
