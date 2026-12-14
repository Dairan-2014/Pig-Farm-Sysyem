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
  width: '100%', maxWidth: '450px', color: 'var(--text-main)', 
  boxShadow: '0 20px 40px rgba(0,0,0,0.4)', border: '1px solid var(--border)'
};

export default function Inventory() {
  const [inventory, setInventory] = useState<any[]>([]);
  const [ingredients, setIngredients] = useState<string[]>([]);
  
  // --- MODAL STATES ---
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isDeductOpen, setIsDeductOpen] = useState(false);
  
  // --- FORM STATES ---
  const [addData, setAddData] = useState({ ingredient: 'Maize', quantityKg: '' });
  const [deductData, setDeductData] = useState({ ingredient: '', quantityKg: '' });

  const fetchData = () => {
    axios.get(`${API}/inventory`).then(res => setInventory(res.data)).catch(console.error);
    axios.get(`${API}/ingredients`).then(res => setIngredients(res.data)).catch(console.error);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    axios.post(`${API}/inventory/add`, addData)
      .then(() => {
        setIsAddOpen(false);
        setAddData({ ingredient: 'Maize', quantityKg: '' });
        fetchData();
        alert("Stock added successfully!");
      })
      .catch(err => alert(err.response?.data?.error || "Failed to add stock"));
  };

  const handleDeductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    axios.post(`${API}/inventory/deduct`, deductData)
      .then(() => {
        setIsDeductOpen(false);
        setDeductData({ ingredient: '', quantityKg: '' });
        fetchData();
        alert("Stock deducted successfully!");
      })
      .catch(err => alert(err.response?.data?.error || "Failed to deduct stock"));
  };

  const openAddModal = (ingredientName?: string) => {
    if (ingredientName) {
      // If clicked from the table row, lock the ingredient
      setAddData({ ingredient: ingredientName, quantityKg: '' });
    } else {
      // If clicked from the top button, allow selection
      setAddData({ ingredient: ingredients[0] || 'Maize', quantityKg: '' });
    }
    setIsAddOpen(true);
  };

  const openDeductModal = (ingredientName: string) => {
    setDeductData({ ingredient: ingredientName, quantityKg: '' });
    setIsDeductOpen(true);
  };

  // Check if the user opened this via the top button (allows change) or table row (locks ingredient)
  const isIngredientLocked = !ingredients.includes(addData.ingredient) || addData.ingredient !== ingredients[0] || addData.ingredient !== 'Maize' ? false : false;
  // Actually, let's just check if we are adding from the table. We'll use a simple trick: if the ingredient is passed in the openAddModal, we lock it.
  // Since we can't pass state easily, let's use a state variable to track if it's locked.
  const [isLocked, setIsLocked] = useState(false);

  const openAddModalFromTable = (ingredientName: string) => {
    setAddData({ ingredient: ingredientName, quantityKg: '' });
    setIsLocked(true);
    setIsAddOpen(true);
  };

  const openAddModalFromTop = () => {
    setAddData({ ingredient: ingredients[0] || 'Maize', quantityKg: '' });
    setIsLocked(false);
    setIsAddOpen(true);
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Inventory</h1>
        <p style={{ color: 'var(--text-muted)' }}>Track feed ingredients and farm supplies.</p>
      </div>

      {/* ACTION BUTTONS */}
      <div style={{ display: 'flex', gap: '15px', marginBottom: '25px' }}>
        <button onClick={openAddModalFromTop} className="btn btn-primary" style={{ padding: '12px 24px' }}>
          + Add Stock
        </button>
        <button onClick={() => setIsDeductOpen(true)} className="btn btn-secondary" style={{ padding: '12px 24px', borderColor: '#ef4444', color: '#ef4444' }}>
          - Deduct Stock
        </button>
      </div>

      {/* INVENTORY TABLE */}
      <h2 style={{ marginBottom: '15px', fontSize: '1.2rem' }}>Current Inventory</h2>
      <table className="data-table">
        <thead>
          <tr>
            <th>Ingredient</th>
            <th>Stock (kg)</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {inventory.length === 0 ? (
            <tr>
              <td colSpan={3} style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
                No inventory items yet. Click "+ Add Stock" to get started.
              </td>
            </tr>
          ) : (
            inventory.map(item => (
              <tr key={item.id}>
                <td style={{ fontWeight: '600', textTransform: 'capitalize' }}>{item.ingredient}</td>
                <td>
                  <span className="chip chip-green" style={{ fontSize: '0.9rem' }}>
                    {item.stockKg.toLocaleString()} kg
                  </span>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button 
                      onClick={() => openAddModalFromTable(item.ingredient)} 
                      style={{ background: '#10b981', color: 'white', border: 'none', padding: '4px 10px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 'bold' }}
                    >
                      Add
                    </button>
                    <button 
                      onClick={() => openDeductModal(item.ingredient)} 
                      style={{ background: '#ef4444', color: 'white', border: 'none', padding: '4px 10px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 'bold' }}
                    >
                      Deduct
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {/* ========================================= */}
      {/* --- ADD STOCK MODAL --- */}
      {/* ========================================= */}
      {isAddOpen && (
        <div style={modalOverlayStyle}>
          <div style={modalContentStyle}>
            <h2 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>Add Stock to Inventory</h2>
            <form onSubmit={handleAddSubmit}>
              
              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '0.9rem' }}>Ingredient</label>
                <select 
                  value={addData.ingredient} 
                  onChange={(e) => setAddData({ ...addData, ingredient: e.target.value })}
                  disabled={isLocked}
                  style={{ 
                    width: '100%', padding: '12px', borderRadius: '6px', border: '1px solid var(--border)', 
                    background: isLocked ? 'var(--bg-main)' : 'var(--bg-input)', 
                    color: 'var(--text-main)', 
                    cursor: isLocked ? 'not-allowed' : 'pointer',
                    opacity: isLocked ? 0.8 : 1
                  }}
                >
                  {ingredients.map(ing => (
                    <option key={ing} value={ing}>{ing}</option>
                  ))}
                </select>
              </div>

              <div style={{ marginBottom: '25px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '0.9rem' }}>Quantity to Add (kg)</label>
                <input 
                  type="number" 
                  value={addData.quantityKg} 
                  onChange={(e) => setAddData({ ...addData, quantityKg: e.target.value })}
                  placeholder="e.g. 500"
                  required
                  style={{ width: '100%', padding: '12px', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--bg-input)', color: 'var(--text-main)' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button type="button" onClick={() => setIsAddOpen(false)} style={{ padding: '10px 16px', background: '#ccc', color: '#333', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ padding: '10px 16px' }}>
                  Save Stock
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================= */}
      {/* --- DEDUCT STOCK MODAL --- */}
      {/* ========================================= */}
      {isDeductOpen && (
        <div style={modalOverlayStyle}>
          <div style={modalContentStyle}>
            <h2 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>Deduct Stock from Inventory</h2>
            <form onSubmit={handleDeductSubmit}>
              
              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '0.9rem' }}>Ingredient</label>
                <select 
                  value={deductData.ingredient} 
                  onChange={(e) => setDeductData({ ...deductData, ingredient: e.target.value })}
                  required
                  style={{ width: '100%', padding: '12px', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--bg-input)', color: 'var(--text-main)' }}
                >
                  <option value="">Select Ingredient...</option>
                  {inventory.map(item => (
                    <option key={item.id} value={item.ingredient}>
                      {item.ingredient} (Available: {item.stockKg}kg)
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ marginBottom: '25px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', fontSize: '0.9rem' }}>Quantity to Deduct (kg)</label>
                <input 
                  type="number" 
                  value={deductData.quantityKg} 
                  onChange={(e) => setDeductData({ ...deductData, quantityKg: e.target.value })}
                  placeholder="e.g. 100"
                  required
                  style={{ width: '100%', padding: '12px', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--bg-input)', color: 'var(--text-main)' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button type="button" onClick={() => setIsDeductOpen(false)} style={{ padding: '10px 16px', background: '#ccc', color: '#333', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ padding: '10px 16px', background: '#ef4444' }}>
                  Deduct Stock
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}