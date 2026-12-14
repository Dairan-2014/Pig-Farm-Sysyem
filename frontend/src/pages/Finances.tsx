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
  type: 'INCOME',
  category: 'Pig Sale',
  amount: '',
  description: ''
};

export default function Finances() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ ...EMPTY_FORM });

  const fetchData = () => {
    axios.get(`${API}/transactions`).then(res => setTransactions(res.data)).catch(console.error);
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

  const openEditModal = (t: any) => {
    setEditingId(t.id);
    setFormData({
      date: t.date ? new Date(t.date).toISOString().split('T')[0] : '',
      type: t.type || 'INCOME',
      category: t.category || 'Pig Sale',
      amount: t.amount.toString(),
      description: t.description || ''
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const request = editingId
      ? axios.put(`${API}/transactions/${editingId}`, formData)
      : axios.post(`${API}/transactions`, formData);

    request
      .then(() => {
        setIsModalOpen(false);
        setFormData({ ...EMPTY_FORM });
        fetchData();
        alert(editingId ? "Transaction updated!" : "Transaction saved!");
      })
      .catch(err => alert(err.response?.data?.error || "Failed to save transaction"));
  };

  const handleDelete = (id: string) => {
    if (window.confirm("Are you sure you want to delete this transaction?")) {
      axios.delete(`${API}/transactions/${id}`)
        .then(() => fetchData())
        .catch(console.error);
    }
  };

  // --- CALCULATIONS ---
  const totalIncome = transactions.filter(t => t.type === 'INCOME').reduce((sum, t) => sum + t.amount, 0);
  const totalExpenses = transactions.filter(t => t.type === 'EXPENSE').reduce((sum, t) => sum + t.amount, 0);
  const netProfit = totalIncome - totalExpenses;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Finances & Accounting</h1>
        <p style={{ color: 'var(--text-muted)' }}>Track farm income and expenses.</p>
      </div>

      {/* SUMMARY CARDS */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '30px' }}>
        <div className="card" style={{ borderLeft: '4px solid #10b981' }}>
          <h3 style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: '600' }}>Total Income</h3>
          <p style={{ fontSize: '1.8rem', fontWeight: '800', color: '#10b981', margin: '5px 0 0 0' }}>
            KSh {totalIncome.toLocaleString()}
          </p>
        </div>
        <div className="card" style={{ borderLeft: '4px solid #ef4444' }}>
          <h3 style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: '600' }}>Total Expenses</h3>
          <p style={{ fontSize: '1.8rem', fontWeight: '800', color: '#ef4444', margin: '5px 0 0 0' }}>
            KSh {totalExpenses.toLocaleString()}
          </p>
        </div>
        <div className="card" style={{ borderLeft: `4px solid ${netProfit >= 0 ? '#3b82f6' : '#f59e0b'}` }}>
          <h3 style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: '600' }}>Net Profit</h3>
          <p style={{ fontSize: '1.8rem', fontWeight: '800', color: netProfit >= 0 ? '#3b82f6' : '#f59e0b', margin: '5px 0 0 0' }}>
            KSh {netProfit.toLocaleString()}
          </p>
        </div>
      </div>

      {/* TRANSACTIONS TABLE */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
        <h2 style={{ fontSize: '1.2rem', margin: 0 }}>Transaction History</h2>
        <button onClick={openAddModal} className="btn btn-primary">
          + Add Transaction
        </button>
      </div>

      <table className="data-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Type</th>
            <th>Category</th>
            <th>Amount</th>
            <th>Description</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {transactions.length === 0 ? (
            <tr>
              <td colSpan={6} style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
                No transactions yet. Click "+ Add Transaction" to get started.
              </td>
            </tr>
          ) : (
            transactions.map(t => (
              <tr key={t.id}>
                <td>{new Date(t.date).toLocaleDateString()}</td>
                <td>
                  <span style={{
                    padding: '4px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 'bold',
                    background: t.type === 'INCOME' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                    color: t.type === 'INCOME' ? '#10b981' : '#ef4444'
                  }}>
                    {t.type}
                  </span>
                </td>
                <td>{t.category}</td>
                <td style={{ fontWeight: 'bold', color: t.type === 'INCOME' ? '#10b981' : '#ef4444' }}>
                  {t.type === 'INCOME' ? '+' : '-'} KSh {t.amount.toLocaleString()}
                </td>
                <td style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{t.description || '—'}</td>
                <td>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button
                      onClick={() => openEditModal(t)}
                      style={{ background: '#3b82f6', color: 'white', border: 'none', padding: '4px 10px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 'bold' }}
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(t.id)}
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
      {/* --- ADD/EDIT TRANSACTION MODAL --- */}
      {/* ========================================= */}
      {isModalOpen && (
        <div style={modalOverlayStyle}>
          <div style={modalContentStyle}>
            <h2 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>
              {editingId ? 'Edit Transaction' : 'Record New Transaction'}
            </h2>
            
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Date</label>
                  <input type="date" name="date" value={formData.date} onChange={handleChange} required />
                </div>
                
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Transaction Type</label>
                  <div style={{ display: 'flex', gap: '15px', padding: '10px 0' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '5px', cursor: 'pointer', fontWeight: 'bold', color: '#10b981' }}>
                      <input type="radio" name="type" value="INCOME" checked={formData.type === 'INCOME'} onChange={handleChange} /> Income
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '5px', cursor: 'pointer', fontWeight: 'bold', color: '#ef4444' }}>
                      <input type="radio" name="type" value="EXPENSE" checked={formData.type === 'EXPENSE'} onChange={handleChange} /> Expense
                    </label>
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Category</label>
                  <select name="category" value={formData.category} onChange={handleChange}>
                    {formData.type === 'INCOME' ? (
                      <>
                        <option value="Pig Sale">Pig Sale</option>
                        <option value="Manure Sale">Manure Sale</option>
                        <option value="Other Income">Other Income</option>
                      </>
                    ) : (
                      <>
                        <option value="Feed">Feed</option>
                        <option value="Veterinary">Veterinary</option>
                        <option value="Labor">Labor</option>
                        <option value="Maintenance">Maintenance</option>
                        <option value="Transport">Transport</option>
                        <option value="Other Expense">Other Expense</option>
                      </>
                    )}
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Amount (KSh)</label>
                  <input type="number" name="amount" placeholder="e.g. 5000" value={formData.amount} onChange={handleChange} required />
                </div>

                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Description (Optional)</label>
                  <input type="text" name="description" placeholder="e.g. Sold 3 weaned piglets" value={formData.description} onChange={handleChange} />
                </div>
              </div>
              
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '25px' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} style={{ padding: '10px 16px', background: '#ccc', color: '#333', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ padding: '10px 16px' }}>
                  {editingId ? 'Update Transaction' : 'Save Transaction'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}