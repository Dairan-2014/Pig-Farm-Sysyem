import { useState, useEffect } from 'react';
import axios from 'axios';

const API = 'https://josam-farm-api.onrender.com/api';

// --- MODAL WRAPPER STYLES ---
const modalOverlayStyle: React.CSSProperties = {
  position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', 
  backgroundColor: 'rgba(0, 0, 0, 0.6)', backdropFilter: 'blur(4px)',
  display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
};

const modalContentStyle: React.CSSProperties = {
  background: 'var(--bg-card)', padding: '30px', borderRadius: '16px', 
  width: '100%', maxWidth: '500px', color: 'var(--text-main)', 
  maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
  border: '1px solid var(--border)'
};

const EMPTY_FORM = {
  date: new Date().toISOString().split('T')[0],
  weightKg: '',
  feedRation: '',
  pigId: '',
};

export default function Feeding() {
  const [logs, setLogs] = useState<any[]>([]);
  const [pigs, setPigs] = useState<any[]>([]);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ ...EMPTY_FORM });

  const fetchData = () => {
    axios.get(`${API}/weights`).then(res => setLogs(res.data)).catch(console.error);
    
    // FETCH ALL ACTIVE PIGS (Adults AND Weaned Piglets)
    axios.get(`${API}/pigs`).then(res => {
      const allActive = res.data.filter((p: any) => p.status === 'ACTIVE');
      setPigs(allActive);
    }).catch(console.error);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const openAddModal = () => {
    setEditingId(null);
    setFormData({ ...EMPTY_FORM });
    setIsModalOpen(true);
  };

  const openEditModal = (log: any) => {
    setEditingId(log.id);
    setFormData({
      date: log.date ? new Date(log.date).toISOString().split('T')[0] : '',
      weightKg: log.weightKg.toString(),
      feedRation: log.feedRation || '',
      pigId: log.pigId || '',
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const request = editingId
      ? axios.put(`${API}/weights/${editingId}`, formData)
      : axios.post(`${API}/weights`, formData);

    request
      .then(() => {
        setIsModalOpen(false);
        fetchData();
        alert(editingId ? "Weight updated!" : "Weight logged!");
      })
      .catch(err => alert(err.response?.data?.error || "Failed to save record"));
  };

  const handleDelete = (id: string) => {
    if (window.confirm("Delete this weight record?")) {
      axios.delete(`${API}/weights/${id}`)
        .then(() => fetchData())
        .catch(console.error);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Feeding & Growth</h1>
        <p style={{ color: 'var(--text-muted)' }}>Track individual pig weights to monitor growth and catch slow growers.</p>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
        <h2 style={{ fontSize: '1.2rem', margin: 0 }}>Weight Log History</h2>
        <button onClick={openAddModal} className="btn btn-primary">
          + Log New Weight
        </button>
      </div>

      <table className="data-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Pig</th>
            <th>Weight</th>
            <th>Feed Ration</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {logs.length === 0 ? (
            <tr>
              <td colSpan={5} style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
                No weight records yet. Click "+ Log New Weight" to get started.
              </td>
            </tr>
          ) : (
            logs.map(log => (
              <tr key={log.id}>
                <td>{new Date(log.date).toLocaleDateString()}</td>
                <td>
                  <strong>{log.pig ? log.pig.tagNumber : 'Unknown'}</strong>
                  {log.pig?.litterId && <span style={{ marginLeft: '8px', fontSize: '0.7rem', background: 'rgba(59, 91, 253, 0.15)', color: '#3b5bfd', padding: '2px 6px', borderRadius: '10px' }}>Weaned</span>}
                </td>
                <td style={{ fontWeight: 'bold', color: '#3b82f6' }}>{log.weightKg} kg</td>
                <td>{log.feedRation || '—'}</td>
                <td>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button
                      onClick={() => openEditModal(log)}
                      style={{ background: '#f59e0b', color: 'white', border: 'none', padding: '4px 10px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 'bold' }}
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(log.id)}
                      style={{ background: '#ef4444', color: 'white', border: 'none', padding: '4px 10px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 'bold' }}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {/* ========================================= */}
      {/* --- ADD/EDIT WEIGHT MODAL --- */}
      {/* ========================================= */}
      {isModalOpen && (
        <div style={modalOverlayStyle}>
          <div style={modalContentStyle}>
            <h2 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>
              {editingId ? 'Edit Weight Record' : 'Log New Weight Record'}
            </h2>
            
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div>
                  <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Date</label>
                  <input type="date" name="date" value={formData.date} onChange={handleChange} required />
                </div>
                
                <div>
                  <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Select Pig</label>
                  <select name="pigId" value={formData.pigId} onChange={handleChange} required disabled={!!editingId}>
                    <option value="">Select a Pig...</option>
                    {/* Group Adults and Piglets nicely in the dropdown */}
                    <optgroup label="Adult Stock (Sows & Boars)">
                      {pigs.filter(p => !p.litterId).map(p => (
                        <option key={p.id} value={p.id}>{p.tagNumber} ({p.breed})</option>
                      ))}
                    </optgroup>
                    <optgroup label="Weaned Piglets">
                      {pigs.filter(p => p.litterId).map(p => (
                        <option key={p.id} value={p.id}>{p.tagNumber} ({p.breed})</option>
                      ))}
                    </optgroup>
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Weight (kg)</label>
                  <input type="number" step="0.1" name="weightKg" placeholder="e.g. 85.5" value={formData.weightKg} onChange={handleChange} required />
                </div>

                <div>
                  <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Feed Ration (Optional)</label>
                  <input type="text" name="feedRation" placeholder="e.g. 2.5kg Grower" value={formData.feedRation} onChange={handleChange} />
                </div>
              </div>
              
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '25px' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} style={{ padding: '10px 16px', background: '#ccc', color: '#333', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ padding: '10px 16px' }}>
                  {editingId ? 'Update Record' : 'Save Record'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}