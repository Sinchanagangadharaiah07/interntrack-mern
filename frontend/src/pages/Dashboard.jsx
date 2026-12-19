import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BriefcaseBusiness, Eye, CalendarDays, CheckCircle2, XCircle, Clock3 } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import api from '../services/api';

const COLORS = ['#6366f1', '#8b5cf6', '#06b6d4', '#f59e0b', '#10b981', '#ef4444', '#64748b'];

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [monthly, setMonthly] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.get('/analytics/dashboard'), api.get('/analytics/monthly')])
      .then(([dashboard, trend]) => { setData(dashboard.data); setMonthly(trend.data.data); })
      .catch((err) => setError(err.response?.data?.message || 'Unable to load dashboard'));
  }, []);

  if (error) return <div className="error-banner">{error}</div>;
  if (!data) return <div className="skeleton-grid"><i /><i /><i /><i /></div>;
  const statusData = Object.entries(data.statusCounts).filter(([, value]) => value > 0).map(([name, value]) => ({ name, value }));
  const cards = [
    ['Total applications', data.summary.total, BriefcaseBusiness],
    ['Applied', data.summary.Applied, Eye],
    ['Under review', data.summary['Under Review'], Clock3],
    ['Scheduled', data.summary['Interview Scheduled'], CalendarDays],
    ['Selected', data.summary.Selected, CheckCircle2],
    ['Rejected', data.summary.Rejected, XCircle]
  ];
  return (
    <div>
      <div className="page-heading"><div><h1>Dashboard</h1><p>Track your internship journey at a glance.</p></div><Link className="primary-button" to="/applications/new">Add application</Link></div>
      <div className="stats-grid">{cards.map(([label, value, Icon]) => <article className="stat-card" key={label}><div className="stat-icon"><Icon /></div><div><span>{label}</span><strong>{value}</strong></div></article>)}</div>
      <div className="dashboard-grid">
        <article className="panel"><div className="panel-heading"><h2>Application status</h2></div>{statusData.length ? <ResponsiveContainer width="100%" height={260}><PieChart><Pie data={statusData} dataKey="value" nameKey="name" innerRadius={65} outerRadius={95} paddingAngle={3}>{statusData.map((_, index) => <Cell key={index} fill={COLORS[index % COLORS.length]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer> : <div className="empty-state">No application data yet.</div>}</article>
        <article className="panel"><div className="panel-heading"><h2>Monthly applications</h2></div>{monthly.length ? <ResponsiveContainer width="100%" height={260}><BarChart data={monthly}><XAxis dataKey="month" /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="count" fill="#6366f1" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer> : <div className="empty-state">No trend data yet.</div>}</article>
      </div>
      <div className="dashboard-grid">
        <article className="panel"><div className="panel-heading"><h2>Recent activity</h2><Link to="/applications">View all</Link></div>{data.recent.length ? <div className="activity-list">{data.recent.map((item) => <div className="activity-item" key={item._id}><div className="company-logo">{item.companyName.charAt(0)}</div><div><strong>{item.companyName}</strong><span>{item.jobTitle}</span></div><b className={`status ${item.status.toLowerCase().replaceAll(' ', '-')}`}>{item.status}</b></div>)}</div> : <div className="empty-state">No recent applications.</div>}</article>
        <article className="panel"><div className="panel-heading"><h2>Upcoming interviews</h2><Link to="/interviews">View all</Link></div>{data.interviews.length ? <div className="activity-list">{data.interviews.map((item) => <div className="activity-item" key={item._id}><div className="date-box"><b>{new Date(item.date).getDate()}</b><span>{new Date(item.date).toLocaleString('en', { month: 'short' })}</span></div><div><strong>{item.companyName}</strong><span>{item.jobRole} · {item.time}</span></div></div>)}</div> : <div className="empty-state">No upcoming interviews.</div>}</article>
      </div>
    </div>
  );
}
