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

export default function Settings() {
  const [users, setUsers] = useState<any[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);

  // Load current user into state so UI updates live
  const [currentUser, setCurrentUser] = useState<any>(() => {
    try { return JSON.parse(localStorage.getItem('user') || 'null'); } catch { return null; }
  });

  // --- Add Worker form ---
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'WORKER'
  });

  // --- Edit User form ---
  const [editUserForm, setEditUserForm] = useState({
    name: '',
    email: '',
    role: 'WORKER',
    newPassword: ''
  });

  // --- My Account form ---
  const [myName, setMyName] = useState(currentUser?.name || '');
  const [myEmail, setMyEmail] = useState(currentUser?.email || '');
  const [myPassword, setMyPassword] = useState('');
  const [myMsg, setMyMsg] = useState('');
  const [myErr, setMyErr] = useState('');

  const fetchUsers = () => {
    axios.get(`${API}/users`).then(res => setUsers(res.data)).catch(console.error);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    axios.post(`${API}/users`, formData)
      .then(() => {
        setFormData({ name: '', email: '', password: '', role: 'WORKER' });
        setIsAddModalOpen(false);
        fetchUsers();
        alert("Worker account created successfully!");
      })
      .catch(err => alert(err.response?.data?.error || "Failed to create user"));
  };

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to delete ${name}'s account? They will lose access immediately.`)) {
      axios.delete(`${API}/users/${id}`)
        .then(() => fetchUsers())
        .catch(console.error);
    }
  };

  // --- Open Edit User Modal ---
  const openEditUser = (user: any) => {
    setEditingUser(user);
    setEditUserForm({
      name: user.name,
      email: user.email,
      role: user.role,
      newPassword: ''
    });
  };

  const handleEditUserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: any = {
      name: editUserForm.name,
      email: editUserForm.email,
      role: editUserForm.role,
    };
    if (editUserForm.newPassword) {
      payload.newPassword = editUserForm.newPassword;
    }

    axios.put(`${API}/users/${editingUser.id}`, payload)
      .then(() => {
        setEditingUser(null);
        fetchUsers();
        alert("User account updated successfully!");
      })
      .catch(err => alert(err.response?.data?.error || "Failed to update user"));
  };

  // --- Save My Account (Name, Email, Password) ---
  const handleSaveMe = (e: React.FormEvent) => {
    e.preventDefault();
    setMyMsg('');
    setMyErr('');

    const current = JSON.parse(localStorage.getItem('user') || 'null');
    if (!current || !current.id) {
      setMyErr('Your session is invalid. Please log out and log back in.');
      return;
    }

    const payload: any = { userId: current.id };
    if (myName && myName !== current.name) payload.newName = myName;
    if (myEmail && myEmail !== current.email) payload.newEmail = myEmail;
    if (myPassword) payload.newPassword = myPassword;

    if (!payload.newName && !payload.newEmail && !payload.newPassword) {
      setMyErr('Enter a new name, email, or password first.');
      return;
    }

    axios.patch(`${API}/users/me`, payload)
      .then(res => {
        localStorage.setItem('user', JSON.stringify(res.data.user));
        setCurrentUser(res.data.user);
        setMyName(res.data.user.name);
        setMyEmail(res.data.user.email);
        setMyPassword('');
        setMyMsg('Account updated successfully!');
        fetchUsers();
      })
      .catch(err => setMyErr(err.response?.data?.error || 'Failed to update account.'));
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Settings & Users</h1>
        <p style={{ color: 'var(--text-muted)' }}>Manage your own account and farm worker access.</p>
      </div>

      {/* MY ACCOUNT */}
      <div className="card" style={{ marginBottom: '30px' }}>
        <h2 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>My Account</h2>

        {myMsg && (
          <div style={{ background: 'rgba(34, 197, 94, 0.15)', color: '#4ade80', padding: '12px', borderRadius: '8px', marginBottom: '15px', fontWeight: 'bold' }}>
            {myMsg}
          </div>
        )}
        {myErr && (
          <div style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#f87171', padding: '12px', borderRadius: '8px', marginBottom: '15px', fontWeight: 'bold' }}>
            {myErr}
          </div>
        )}

        <form onSubmit={handleSaveMe}>
          <div className="form-grid">
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Name</label>
              <input
                type="text"
                value={myName}
                onChange={(e) => setMyName(e.target.value)}
                placeholder="Your Name"
                style={{ width: '100%', padding: '12px', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--bg-input)', color: 'var(--text-main)' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Current Email</label>
              <input type="email" value={currentUser?.email || ''} disabled style={{ width: '100%', padding: '12px', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--bg-main)', color: 'var(--text-muted)' }} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '0.85rem', color: 'var(--text-muted)' }}>New Email (optional)</label>
              <input
                type="email"
                value={myEmail}
                onChange={(e) => setMyEmail(e.target.value)}
                placeholder="you@yourfarm.com"
                style={{ width: '100%', padding: '12px', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--bg-input)', color: 'var(--text-main)' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '0.85rem', color: 'var(--text-muted)' }}>New Password (optional)</label>
              <input
                type="password"
                value={myPassword}
                onChange={(e) => setMyPassword(e.target.value)}
                placeholder="Leave blank to keep current"
                style={{ width: '100%', padding: '12px', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--bg-input)', color: 'var(--text-main)' }}
              />
            </div>
          </div>
          <button type="submit" className="btn btn-primary" style={{ marginTop: '20px' }}>
            Save My Account
          </button>
        </form>
      </div>

      {/* SYSTEM USERS TABLE */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
        <h2 style={{ fontSize: '1.2rem', margin: 0 }}>System Users</h2>
        <button onClick={() => setIsAddModalOpen(true)} className="btn btn-primary">
          + Add New Worker
        </button>
      </div>

      <table className="data-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Date Added</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map(u => (
            <tr key={u.id}>
              <td><strong>{u.name}</strong></td>
              <td>{u.email}</td>
              <td>
                <span style={{
                  padding: '4px 10px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 'bold',
                  background: u.role === 'FARMER' ? 'rgba(59, 91, 253, 0.15)' : 'rgba(245, 184, 67, 0.15)',
                  color: u.role === 'FARMER' ? '#3b5bfd' : '#f5b843'
                }}>
                  {u.role}
                </span>
              </td>
              <td>{new Date(u.createdAt).toLocaleDateString()}</td>
              <td>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button onClick={() => openEditUser(u)} style={{ background: '#f59e0b', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 'bold' }}>
                    Edit
                  </button>
                  <button onClick={() => handleDelete(u.id, u.name)} style={{ background: '#ef4444', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 'bold' }}>
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* ========================================= */}
      {/* --- ADD NEW WORKER MODAL --- */}
      {/* ========================================= */}
      {isAddModalOpen && (
        <div style={modalOverlayStyle}>
          <div style={modalContentStyle}>
            <h2 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>Add New Farm Worker</h2>
            <form onSubmit={handleSubmit}>
              
              <div className="form-grid">
                <div>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Full Name</label>
                  <input type="text" name="name" placeholder="e.g. John Kamau" value={formData.name} onChange={handleChange} required />
                </div>
                
                <div>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Email Address</label>
                  <input type="email" name="email" placeholder="john@josamfarm.com" value={formData.email} onChange={handleChange} required />
                </div>
                
                <div>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Temporary Password</label>
                  <input type="password" name="password" placeholder="••••••••" value={formData.password} onChange={handleChange} required />
                </div>
                
                <div>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Access Level</label>
                  <select name="role" value={formData.role} onChange={handleChange}>
                    <option value="WORKER">Worker (Restricted Access)</option>
                    <option value="FARMER">Farmer (Full Access)</option>
                  </select>
                </div>
              </div>
              
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '25px' }}>
                <button type="button" onClick={() => setIsAddModalOpen(false)} style={{ padding: '10px 16px', background: '#ccc', color: '#333', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ padding: '10px 16px' }}>
                  Create Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================= */}
      {/* --- EDIT USER MODAL --- */}
      {/* ========================================= */}
      {editingUser && (
        <div style={modalOverlayStyle}>
          <div style={modalContentStyle}>
            <h2 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>Edit User: {editingUser.name}</h2>
            <form onSubmit={handleEditUserSubmit}>
              <div className="form-grid">
                <div>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Full Name</label>
                  <input type="text" value={editUserForm.name} onChange={(e) => setEditUserForm({ ...editUserForm, name: e.target.value })} required />
                </div>
                
                <div>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Email Address</label>
                  <input type="email" value={editUserForm.email} onChange={(e) => setEditUserForm({ ...editUserForm, email: e.target.value })} required />
                </div>
                
                <div>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Access Level</label>
                  <select value={editUserForm.role} onChange={(e) => setEditUserForm({ ...editUserForm, role: e.target.value })}>
                    <option value="WORKER">Worker (Restricted Access)</option>
                    <option value="FARMER">Farmer (Full Access)</option>
                  </select>
                </div>
                
                <div>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '0.85rem', color: 'var(--text-muted)' }}>New Password (optional)</label>
                  <input type="password" value={editUserForm.newPassword} onChange={(e) => setEditUserForm({ ...editUserForm, newPassword: e.target.value })} placeholder="Leave blank to keep current" />
                </div>
              </div>
              
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '25px' }}>
                <button type="button" onClick={() => setEditingUser(null)} style={{ padding: '10px 16px', background: '#ccc', color: '#333', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ padding: '10px 16px' }}>
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}