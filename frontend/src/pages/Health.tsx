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
  width: '100%', maxWidth: '600px', color: 'var(--text-main)', 
  maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
  border: '1px solid var(--border)'
};

const EMPTY_FORM = {
  date: new Date().toISOString().split('T')[0],
  type: 'Vaccination',
  medication: '',
  dosage: '',
  notes: '',
  withdrawalDate: '',
  targetType: 'INDIVIDUAL',
  pigId: '',
  pen: '',
  litterId: '',
};

export default function Health() {
  const [records, setRecords] = useState<any[]>([]);
  const [pigs, setPigs] = useState<any[]>([]);
  const [litters, setLitters] = useState<any[]>([]);
  
  // --- MODAL STATE ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({ ...EMPTY_FORM });

  const fetchData = () => {
    axios.get(`${API}/health`).then(res => setRecords(res.data)).catch(console.error);
    axios.get(`${API}/pigs`).then(res => setPigs(res.data.filter((p: any) => p.status === 'ACTIVE'))).catch(console.error);
    axios.get(`${API}/litters`).then(res => setLitters(res.data)).catch(console.error);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const availablePens: string[] = Array.from(
    new Set(pigs.filter((p: any) => p && p.penLocation).map((p: any) => p.penLocation as string))
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const openAddModal = () => {
    setEditingId(null);
    setFormData({ ...EMPTY_FORM });
    setIsModalOpen(true);
  };

  const openEditModal = (r: any) => {
    let targetType = 'INDIVIDUAL';
    if (r.pen) targetType = 'PEN';
    else if (r.litterId) targetType = 'LITTER';

    setEditingId(r.id);
    setFormData({
      date: r.date ? new Date(r.date).toISOString().split('T')[0] : '',
      type: r.type || 'Vaccination',
      medication: r.medication || '',
      dosage: r.dosage || '',
      notes: r.notes || '',
      withdrawalDate: r.withdrawalDate ? new Date(r.withdrawalDate).toISOString().split('T')[0] : '',
      targetType,
      pigId: r.pigId || '',
      pen: r.pen || '',
      litterId: r.litterId || '',
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...formData,
      pigId: formData.targetType === 'INDIVIDUAL' ? formData.pigId : null,
      pen: formData.targetType === 'PEN' ? formData.pen : null,
      litterId: formData.targetType === 'LITTER' ? formData.litterId : null,
    };

    const request = editingId
      ? axios.put(`${API}/health/${editingId}`, payload)
      : axios.post(`${API}/health`, payload);

    request
      .then(() => {
        setIsModalOpen(false);
        fetchData();
        alert(editingId ? "Health record updated!" : "Health record saved!");
      })
      .catch(error => {
        console.error(error);
        alert(error?.response?.data?.error || 'Failed to save record');
      });
  };

  const handleDelete = (id: string) => {
    if (window.confirm("Delete this health record?")) {
      axios.delete(`${API}/health/${id}`)
        .then(() => fetchData())
        .catch(console.error);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Health Mangement</h1>
        <p style={{ color: 'var(--text-muted)' }}>Track vaccinations, deworming, treatments, and management practices.</p>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
        <h2 style={{ fontSize: '1.2rem', margin: 0 }}>Health Records History</h2>
        <button onClick={openAddModal} className="btn btn-primary">
          + Add New Health Record
        </button>
      </div>

      <table className="data-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Type / Practice</th>
            <th>Target</th>
            <th>Medication / Details</th>
            <th>Withdrawal Date</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {records.length === 0 ? (
            <tr>
              <td colSpan={6} style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
                No health records yet. Click "+ Add New Health Record" to get started.
              </td>
            </tr>
          ) : (
            records.map(r => (
              <tr key={r.id}>
                <td>{r.date ? new Date(r.date).toLocaleDateString() : '—'}</td>
                <td>
                  <span style={{
                    padding: '4px 8px', borderRadius: '4px', fontSize: '0.8rem', fontWeight: 'bold',
                    background: r.type === 'Vaccination' ? 'rgba(59, 91, 253, 0.15)' : r.type === 'Deworming' ? 'rgba(245, 184, 67, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                    color: r.type === 'Vaccination' ? '#3b5bfd' : r.type === 'Deworming' ? '#f5b843' : '#ef4444'
                  }}>
                    {r.type || '—'}
                  </span>
                </td>
                <td>
                  {r.pig ? `Pig: ${r.pig.tagNumber}` :
                   r.pen ? `Pen: ${r.pen}` :
                   r.litter && r.litter.birthDate ? `Litter: ${new Date(r.litter.birthDate).toLocaleDateString()}` :
                   'Unknown'}
                </td>
                <td>{r.medication || '—'} {r.dosage ? `(${r.dosage})` : ''}</td>
                <td style={{ color: '#ef4444', fontWeight: 'bold' }}>
                  {r.withdrawalDate ? new Date(r.withdrawalDate).toLocaleDateString() : 'None'}
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button
                      onClick={() => openEditModal(r)}
                      style={{ background: '#3b82f6', color: 'white', border: 'none', padding: '4px 10px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 'bold' }}
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(r.id)}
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
      {/* --- ADD/EDIT HEALTH RECORD MODAL --- */}
      {/* ========================================= */}
      {isModalOpen && (
        <div style={modalOverlayStyle}>
          <div style={modalContentStyle}>
            <h2 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>
              {editingId ? 'Edit Health Record' : 'Add New Health Record'}
            </h2>
            
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Date</label>
                  <input type="date" name="date" value={formData.date} onChange={handleChange} required />
                </div>
                
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Type of Treatment</label>
                  <select name="type" value={formData.type} onChange={handleChange}>
                    <option value="Vaccination">Vaccination</option>
                    <option value="Deworming">Deworming</option>
                    <option value="Treatment">Treatment (Sick Pig)</option>
                    <option value="Checkup">Routine Checkup</option>
                    <option value="Iron Injection">Iron Injection (Piglets)</option>
                    <option value="Castration">Castration</option>
                    <option value="Teeth Clipping">Teeth Clipping</option>
                    <option value="Tail Docking">Tail Docking</option>
                    <option value="Ear Notching">Ear Notching</option>
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Medication / Practice</label>
                  <input type="text" name="medication" placeholder="e.g. Ivomec" value={formData.medication} onChange={handleChange} required />
                </div>

                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Dosage / Details</label>
                  <input type="text" name="dosage" placeholder="e.g. 2ml" value={formData.dosage} onChange={handleChange} required />
                </div>

                <div style={{ gridColumn: '1 / -1', display: 'flex', gap: '15px', alignItems: 'center', padding: '15px', background: 'var(--bg-main)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                  <label style={{ fontWeight: 'bold', marginRight: '10px' }}>Apply to:</label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '5px', cursor: 'pointer' }}>
                    <input type="radio" name="targetType" value="INDIVIDUAL" checked={formData.targetType === 'INDIVIDUAL'} onChange={handleChange} /> Individual Pig
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '5px', cursor: 'pointer' }}>
                    <input type="radio" name="targetType" value="PEN" checked={formData.targetType === 'PEN'} onChange={handleChange} /> Whole Pen / Group
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '5px', cursor: 'pointer' }}>
                    <input type="radio" name="targetType" value="LITTER" checked={formData.targetType === 'LITTER'} onChange={handleChange} /> Litter (Piglets)
                  </label>
                </div>

                {formData.targetType === 'INDIVIDUAL' && (
                  <div style={{ gridColumn: '1 / -1' }}>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Select Pig</label>
                    <select name="pigId" value={formData.pigId} onChange={handleChange} required>
                      <option value="">Select Pig...</option>
                      {pigs.map(p => <option key={p.id} value={p.id}>{p.tagNumber} ({p.breed})</option>)}
                    </select>
                  </div>
                )}

                {formData.targetType === 'PEN' && (
                  <div style={{ gridColumn: '1 / -1' }}>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Select Pen</label>
                    <select name="pen" value={formData.pen} onChange={handleChange} required>
                      <option value="">Select Pen...</option>
                      {availablePens.map((pen) => <option key={pen} value={pen}>{pen}</option>)}
                    </select>
                  </div>
                )}

                {formData.targetType === 'LITTER' && (
                  <div style={{ gridColumn: '1 / -1' }}>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Select Litter</label>
                    <select name="litterId" value={formData.litterId} onChange={handleChange} required>
                      <option value="">Select Litter...</option>
                      {litters.map(l => (
                        <option key={l.id} value={l.id}>
                          Born: {l.birthDate ? new Date(l.birthDate).toLocaleDateString() : '?'} (Mother: {l.motherBreed || '?'})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#ef4444', display: 'block', marginBottom: '5px' }}>Withdrawal Date (Meat Safe)</label>
                  <input type="date" name="withdrawalDate" value={formData.withdrawalDate} onChange={handleChange} style={{ border: '1px solid #ef4444' }} />
                </div>

                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Notes / Symptoms</label>
                  <input type="text" name="notes" placeholder="e.g. Mild cough observed..." value={formData.notes} onChange={handleChange} />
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