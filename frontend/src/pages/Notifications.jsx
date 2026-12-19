import { useEffect, useState } from 'react';
import api from '../services/api';

export default function Notifications() {
  const [items, setItems] = useState([]);
  const load = () => api.get('/notifications').then(({ data }) => setItems(data.notifications));
  useEffect(() => { load(); }, []);
  const read = async (item) => { await api.put(`/notifications/${item._id}/read`); load(); };
  const remove = async (item) => { await api.delete(`/notifications/${item._id}`); load(); };
  const readAll = async () => { await Promise.all(items.filter((item) => !item.read).map((item) => api.put(`/notifications/${item._id}/read`))); load(); };
  return <div><div className="page-heading"><div><h1>Notifications</h1><p>{items.filter((item) => !item.read).length} unread</p></div><button className="secondary-button" onClick={readAll}>Mark all as read</button></div><div className="panel notification-list">{items.length ? items.map((item) => <article className={item.read ? 'notification-item' : 'notification-item unread'} key={item._id}><div className="notification-dot-box" /><div><h3>{item.title}</h3><p>{item.message}</p><small>{new Date(item.createdAt).toLocaleString()}</small></div><div className="row-actions">{!item.read && <button className="secondary-button" onClick={() => read(item)}>Mark read</button>}<button className="icon-button danger" onClick={() => remove(item)}>Delete</button></div></article>) : <div className="empty-state">You are all caught up.</div>}</div></div>;
}
