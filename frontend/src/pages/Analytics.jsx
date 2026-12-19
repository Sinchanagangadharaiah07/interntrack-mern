import { useEffect, useState } from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, LineChart, Line } from 'recharts';
import api from '../services/api';

const colors = ['#6366f1', '#8b5cf6', '#06b6d4', '#f59e0b', '#10b981', '#ef4444', '#64748b'];
export default function Analytics() {
  const [dashboard, setDashboard] = useState(null);
  const [monthly, setMonthly] = useState([]);
  const [distribution, setDistribution] = useState(null);
  useEffect(() => {
    Promise.all([api.get('/analytics/dashboard'), api.get('/analytics/monthly'), api.get('/analytics/status')]).then(([d, m, s]) => {
      setDashboard(d.data); setMonthly(m.data.data); setDistribution(s.data);
    });
  }, []);
  if (!dashboard || !distribution) return <div className="empty-state">Loading analytics...</div>;
  const total = dashboard.summary.total;
  const interviewRate = total ? Math.round((dashboard.summary['Interview Scheduled'] / total) * 100) : 0;
  const selectionRate = total ? Math.round((dashboard.summary.Selected / total) * 100) : 0;
  const rejectionRate = total ? Math.round((dashboard.summary.Rejected / total) * 100) : 0;
  const statusData = distribution.status.map((item) => ({ name: item._id || 'Unknown', value: item.count }));
  const workData = distribution.workMode.map((item) => ({ name: item._id || 'Unknown', value: item.count }));
  return (
    <div>
      <div className="page-heading"><div><h1>Analytics</h1><p>Insights calculated from your real application data.</p></div></div>
      <div className="stats-grid"><article className="stat-card"><div><span>Total applications</span><strong>{total}</strong></div></article><article className="stat-card"><div><span>Interview conversion</span><strong>{interviewRate}%</strong></div></article><article className="stat-card"><div><span>Selection rate</span><strong>{selectionRate}%</strong></div></article><article className="stat-card"><div><span>Rejection rate</span><strong>{rejectionRate}%</strong></div></article></div>
      <div className="dashboard-grid"><article className="panel"><h2>Status distribution</h2><ResponsiveContainer width="100%" height={280}>{statusData.length ? <PieChart><Pie data={statusData} dataKey="value" nameKey="name" outerRadius={95}>{statusData.map((_, i) => <Cell key={i} fill={colors[i % colors.length]} />)}</Pie><Tooltip /></PieChart> : <div />}</ResponsiveContainer></article><article className="panel"><h2>Work-mode distribution</h2><ResponsiveContainer width="100%" height={280}>{workData.length ? <BarChart data={workData}><XAxis dataKey="name" /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="value" fill="#8b5cf6" /></BarChart> : <div />}</ResponsiveContainer></article></div>
      <div className="dashboard-grid"><article className="panel"><h2>Monthly application trend</h2><ResponsiveContainer width="100%" height={280}><LineChart data={monthly}><XAxis dataKey="month" /><YAxis allowDecimals={false} /><Tooltip /><Line type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={3} /></LineChart></ResponsiveContainer></article><article className="panel"><h2>Company-wise applications</h2><div className="company-list">{distribution.companies.map((item) => <div key={item._id}><span>{item._id}</span><b>{item.count}</b></div>)}</div></article></div>
    </div>
  );
}
