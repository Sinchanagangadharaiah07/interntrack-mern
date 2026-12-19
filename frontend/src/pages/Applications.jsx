import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Search, Grid2X2, Table2, Pencil, Trash2, Eye } from 'lucide-react';
import api from '../services/api';

const statuses = ['Wishlist', 'Applied', 'Under Review', 'Interview Scheduled', 'Selected', 'Rejected', 'Withdrawn'];

export default function Applications() {
  const [items, setItems] = useState([]);
  const [filters, setFilters] = useState({ search: '', status: '', workMode: '', employmentType: '', sort: '-applicationDate' });
  const [view, setView] = useState('table');
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const load = async (page = 1) => {
    setLoading(true);
    try {
      const params = { ...filters, page, limit: 12 };
      Object.keys(params).forEach((key) => { if (!params[key]) delete params[key]; });
      const { data } = await api.get('/applications', { params });
      setItems(data.applications);
      setPagination(data.pagination);
    } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const remove = async (item) => {
    if (!window.confirm(`Delete application to ${item.companyName}?`)) return;
    await api.delete(`/applications/${item._id}`);
    load(pagination.page);
  };
  const updateStatus = async (item, status) => {
    await api.put(`/applications/${item._id}`, { status });
    load(pagination.page);
  };
  const exportCsv = async () => {
    const { data } = await api.get('/applications/export', { responseType: 'blob' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(data);
    link.download = 'interntrack-applications.csv';
    link.click();
    URL.revokeObjectURL(link.href);
  };

  return (
    <div>
      <div className="page-heading"><div><h1>Applications</h1><p>{pagination.total} application{pagination.total === 1 ? '' : 's'} found</p></div><div className="button-row"><button className="secondary-button" onClick={exportCsv}>Export CSV</button><Link className="primary-button" to="/applications/new"><Plus size={17} /> Add application</Link></div></div>
      <div className="filter-bar">
        <div className="search-box"><Search size={17} /><input placeholder="Search company, role or location" value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} /></div>
        <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}><option value="">All statuses</option>{statuses.map((status) => <option key={status}>{status}</option>)}</select>
        <select value={filters.workMode} onChange={(e) => setFilters({ ...filters, workMode: e.target.value })}><option value="">All modes</option><option>Remote</option><option>Hybrid</option><option>On-site</option></select>
        <select value={filters.employmentType} onChange={(e) => setFilters({ ...filters, employmentType: e.target.value })}><option value="">All types</option><option>Internship</option><option>Full-time</option><option>Part-time</option><option>Contract</option></select>
        <select value={filters.sort} onChange={(e) => setFilters({ ...filters, sort: e.target.value })}><option value="-applicationDate">Newest</option><option value="applicationDate">Oldest</option><option value="companyName">Company</option><option value="deadline">Deadline</option><option value="-stipend">Stipend</option></select>
        <button className="secondary-button" onClick={() => load(1)}>Search</button>
        <button className="icon-button" title="Table view" onClick={() => setView('table')}><Table2 /></button><button className="icon-button" title="Card view" onClick={() => setView('cards')}><Grid2X2 /></button>
      </div>
      {loading ? <div className="empty-state">Loading applications...</div> : items.length === 0 ? <div className="empty-state"><h3>No applications found</h3><p>Try clearing filters or add a new application.</p></div> : view === 'table' ? (
        <div className="table-wrap"><table><thead><tr><th>Company</th><th>Role</th><th>Applied</th><th>Deadline</th><th>Status</th><th>Actions</th></tr></thead><tbody>{items.map((item) => <tr key={item._id}><td><strong>{item.companyName}</strong><small>{item.location || item.workMode}</small></td><td>{item.jobTitle}</td><td>{item.applicationDate ? new Date(item.applicationDate).toLocaleDateString() : '-'}</td><td>{item.deadline ? new Date(item.deadline).toLocaleDateString() : '-'}</td><td><select className={`status-select status-${item.status.toLowerCase().replaceAll(' ', '-')}`} value={item.status} onChange={(e) => updateStatus(item, e.target.value)}>{statuses.map((status) => <option key={status}>{status}</option>)}</select></td><td><div className="row-actions"><button className="icon-button" onClick={() => navigate(`/applications/${item._id}`)} title="View"><Eye /></button><button className="icon-button" onClick={() => navigate(`/applications/${item._id}/edit`)} title="Edit"><Pencil /></button><button className="icon-button danger" onClick={() => remove(item)} title="Delete"><Trash2 /></button></div></td></tr>)}</tbody></table></div>
      ) : <div className="card-grid">{items.map((item) => <article className="application-card" key={item._id}><div className="application-card-head"><div className="company-logo">{item.companyName.charAt(0)}</div><div><h3>{item.companyName}</h3><p>{item.jobTitle}</p></div></div><div className="meta-row"><span>{item.workMode}</span><span>{item.employmentType}</span></div><b className={`status ${item.status.toLowerCase().replaceAll(' ', '-')}`}>{item.status}</b><div className="card-actions"><button onClick={() => navigate(`/applications/${item._id}`)}><Eye size={15} /> Details</button><button onClick={() => navigate(`/applications/${item._id}/edit`)}><Pencil size={15} /> Edit</button></div></article>)}</div>}
      {pagination.pages > 1 && <div className="pagination"><button disabled={pagination.page <= 1} onClick={() => load(pagination.page - 1)}>Previous</button><span>Page {pagination.page} of {pagination.pages}</span><button disabled={pagination.page >= pagination.pages} onClick={() => load(pagination.page + 1)}>Next</button></div>}
    </div>
  );
}
