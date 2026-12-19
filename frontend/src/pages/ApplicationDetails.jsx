import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';

export default function ApplicationDetails() {
  const { id } = useParams();
  const [item, setItem] = useState(null);
  const navigate = useNavigate();
  useEffect(() => { api.get(`/applications/${id}`).then(({ data }) => setItem(data.application)).catch(() => setItem(null)); }, [id]);
  if (!item) return <div className="empty-state">Application not found.</div>;
  return (
    <div>
      <div className="page-heading"><div><h1>{item.companyName}</h1><p>{item.jobTitle}</p></div><div className="button-row"><button className="secondary-button" onClick={() => window.print()}>Print</button><button className="primary-button" onClick={() => navigate(`/applications/${id}/edit`)}>Edit</button></div></div>
      <div className="details-grid"><article className="form-panel"><h2>Application information</h2><dl className="details-list"><dt>Status</dt><dd><b className={`status ${item.status.toLowerCase().replaceAll(' ', '-')}`}>{item.status}</b></dd><dt>Location</dt><dd>{item.location || '-'}</dd><dt>Work mode</dt><dd>{item.workMode}</dd><dt>Employment type</dt><dd>{item.employmentType}</dd><dt>Applied</dt><dd>{new Date(item.applicationDate).toLocaleDateString()}</dd><dt>Deadline</dt><dd>{item.deadline ? new Date(item.deadline).toLocaleDateString() : '-'}</dd><dt>Stipend</dt><dd>{item.stipend ? `${item.currency} ${item.stipend}` : '-'}</dd><dt>Skills</dt><dd>{item.requiredSkills?.join(', ') || '-'}</dd></dl></article><article className="form-panel"><h2>Notes</h2><p>{item.notes || 'No personal notes.'}</p><h2>Job description</h2><p>{item.jobDescription || 'No description provided.'}</p><h2>Status history</h2><div className="history-list">{item.statusHistory?.map((entry, index) => <div key={index}><span>{entry.status}</span><small>{new Date(entry.changedAt).toLocaleString()}</small></div>)}</div></article></div>
    </div>
  );
}
