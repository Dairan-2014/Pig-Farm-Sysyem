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
  boxShadow: '0 20px 40px rgba(0,0,0,0.4)', border: '1px solid var(--border)'
};

export default function Herd() {
  const [pigs, setPigs] = useState<any[]>([]);
  const [litters, setLitters] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'boars' | 'mothers' | 'gilts' | 'piglets' | 'growers'>('boars');
  const [selectedPig, setSelectedPig] = useState<any>(null);

  useEffect(() => {
    Promise.all([
      axios.get(`${API}/pigs`),
      axios.get(`${API}/litters`)
    ]).then(([pigsRes, littersRes]) => {
      setPigs(pigsRes.data);
      setLitters(littersRes.data);
      setLoading(false);
    }).catch(err => {
      console.error(err);
      setLoading(false);
    });
  }, []);

  const activePigs = pigs.filter(p => p.status === 'ACTIVE');

  // --- SORTING LOGIC ---

  // 1. Boars
  const boars = activePigs.filter(p => p.gender === 'MALE');

  // 2. Mothers (Any female linked to a litter, or currently marked pregnant)
  const motherIds = litters.map(l => l.motherPigId);
  const mothers = activePigs.filter(p => 
    p.gender === 'FEMALE' && 
    (motherIds.includes(p.id) || p.breedingStatus === 'PREGNANT')
  );

  // 3. Gilts (Females never served, never had a litter)
  const gilts = activePigs.filter(p => 
    p.gender === 'FEMALE' && 
    !motherIds.includes(p.id) && 
    p.breedingStatus !== 'PREGNANT' &&
    p.breedingStatus !== 'SERVED'
  );

  // 4. Individual Piglets (Tagged, linked to litter, under 60 days old)
  const individualPiglets = activePigs.filter(p => {
    if (!p.litterId) return false;
    const ageInDays = (new Date().getTime() - new Date(p.birthDate).getTime()) / (1000 * 3600 * 24);
    return ageInDays <= 60;
  });

  // 5. Growers (Tagged, linked to litter, over 60 days old)
  const growers = activePigs.filter(p => {
    if (!p.litterId) return false;
    const ageInDays = (new Date().getTime() - new Date(p.birthDate).getTime()) / (1000 * 3600 * 24);
    return ageInDays > 60;
  });

  // --- TABLE RENDERERS ---
  const renderPigTable = (data: any[], emptyMessage: string) => (
    <table className="data-table">
      <thead>
        <tr>
          <th>Tag</th><th>Breed</th><th>Age</th><th>Est. Weight</th><th>Market Value</th><th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {data.length === 0 ? (
          <tr><td colSpan={6} style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>{emptyMessage}</td></tr>
        ) : (
          data.map(pig => {
            const ageInDays = Math.floor((new Date().getTime() - new Date(pig.birthDate).getTime()) / (1000 * 3600 * 24));
            const ageInMonths = (ageInDays / 30.44).toFixed(1);
            const isActualScale = pig.valuation?.weightSource === 'Actual Scale';
            
            return (
              <tr key={pig.id}>
                <td><strong>{pig.tagNumber}</strong></td>
                <td>{pig.breed}</td>
                <td>{ageInMonths} months</td>
                <td style={{ fontWeight: 'bold' }}>
                  ~{pig.valuation?.estimatedWeight} kg
                  <div style={{ fontSize: '0.7rem', color: isActualScale ? '#10b981' : 'var(--text-muted)', fontWeight: 'normal' }}>
                    {pig.valuation?.weightSource}
                  </div>
                </td>
                <td style={{ color: '#10b981', fontWeight: 'bold' }}>
                  KSh {pig.valuation?.estimatedRevenue?.toLocaleString()}
                  {pig.valuation?.hasWithdrawal && (
                    <div style={{ fontSize: '0.7rem', color: '#ef4444', fontWeight: 'bold' }}>
                      ⚠️ Withdrawal
                    </div>
                  )}
                </td>
                <td>
                  <button 
                    onClick={() => setSelectedPig(pig)}
                    style={{ background: '#3b82f6', color: 'white', border: 'none', padding: '4px 10px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 'bold' }}
                  >
                    View Details
                  </button>
                </td>
              </tr>
            );
          })
        )}
      </tbody>
    </table>
  );

  const renderLitterTable = () => (
    <div>
      <div style={{ background: 'rgba(59, 91, 253, 0.1)', padding: '15px', borderRadius: '8px', marginBottom: '20px', border: '1px solid rgba(59, 91, 253, 0.3)' }}>
        <p style={{ margin: 0, color: 'var(--text-main)', fontSize: '0.9rem' }}>
          <strong>Note:</strong> These are active litters. To see individual piglets and their values, you must use the <strong>Breeding Tab</strong> to "Wean & Tag" them.
        </p>
      </div>
      <table className="data-table">
        <thead>
          <tr>
            <th>Date Born</th><th>Total Born</th><th>Deaths</th><th>Alive</th><th>Mother Breed</th><th>Boar Breed</th>
          </tr>
        </thead>
        <tbody>
          {litters.map(litter => {
            const ageInDays = Math.floor((new Date().getTime() - new Date(litter.birthDate).getTime()) / (1000 * 3600 * 24));
            const alive = litter.litterSize - (litter.preweaningDeaths || 0);
            return (
              <tr key={litter.id}>
                <td><strong>{new Date(litter.birthDate).toLocaleDateString()}</strong> ({ageInDays} days ago)</td>
                <td>{litter.litterSize}</td>
                <td style={{ color: litter.preweaningDeaths > 0 ? '#ef4444' : 'var(--text-muted)' }}>{litter.preweaningDeaths || 0}</td>
                <td style={{ fontWeight: 'bold', color: '#10b981', fontSize: '1.1rem' }}>{alive} <span style={{ fontSize: '0.8rem', fontWeight: 'normal', color: 'var(--text-muted)' }}>alive</span></td>
                <td>{litter.motherBreed}</td>
                <td>{litter.fatherBreed}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );

  if (loading) return <div style={{ padding: '50px', textAlign: 'center', color: 'var(--text-main)' }}>Loading Herd...</div>;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Herd Overview & Valuation</h1>
        <p style={{ color: 'var(--text-muted)' }}>Monitor your entire herd and see their current market value.</p>
      </div>

      {/* TABS */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <button onClick={() => setActiveTab('boars')} className={`btn ${activeTab === 'boars' ? 'btn-primary' : 'btn-secondary'}`}>🐗 Boars ({boars.length})</button>
        <button onClick={() => setActiveTab('mothers')} className={`btn ${activeTab === 'mothers' ? 'btn-primary' : 'btn-secondary'}`}>🤰 Mothers ({mothers.length})</button>
        <button onClick={() => setActiveTab('gilts')} className={`btn ${activeTab === 'gilts' ? 'btn-primary' : 'btn-secondary'}`}>🐖 Gilts ({gilts.length})</button>
        <button onClick={() => setActiveTab('piglets')} className={`btn ${activeTab === 'piglets' ? 'btn-primary' : 'btn-secondary'}`}>🍼 Nursing Litters ({litters.length})</button>
        <button onClick={() => setActiveTab('growers')} className={`btn ${activeTab === 'growers' ? 'btn-primary' : 'btn-secondary'}`}>🌾 Growers ({growers.length})</button>
      </div>

      <div className="card">
        {activeTab === 'boars' && renderPigTable(boars, "No active boars found.")}
        {activeTab === 'mothers' && renderPigTable(mothers, "No mothers found.")}
        {activeTab === 'gilts' && renderPigTable(gilts, "No gilts found.")}
        
        {/* Special view for Nursing Litters */}
        {activeTab === 'piglets' && renderLitterTable()}
        
        {activeTab === 'growers' && renderPigTable(growers, "No growers found. Piglets automatically move here after they are tagged and reach 2 months old.")}
      </div>

      {/* PIG DETAILS MODAL */}
      {selectedPig && (
        <div style={modalOverlayStyle}>
          <div style={modalContentStyle}>
            <h2 style={{ marginBottom: '15px', fontSize: '1.4rem' }}>Pig Details: {selectedPig.tagNumber}</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '20px' }}>
              <div><strong>Breed:</strong> {selectedPig.breed}</div>
              <div><strong>Gender:</strong> {selectedPig.gender}</div>
              <div><strong>DOB:</strong> {new Date(selectedPig.birthDate).toLocaleDateString()}</div>
              <div><strong>Pen:</strong> {selectedPig.penLocation || 'N/A'}</div>
              <div>
                <strong>Est. Weight:</strong> {selectedPig.valuation?.estimatedWeight} kg <br/>
                <span style={{ fontSize: '0.8rem', color: selectedPig.valuation?.weightSource === 'Actual Scale' ? '#10b981' : 'var(--text-muted)' }}>
                  ({selectedPig.valuation?.weightSource})
                </span>
              </div>
              <div>
                <strong>Est. Market Value:</strong> <br/>
                <span style={{ color: '#10b981', fontWeight: 'bold', fontSize: '1.2rem' }}>
                  KSh {selectedPig.valuation?.estimatedRevenue?.toLocaleString()}
                </span>
              </div>
            </div>
            <button onClick={() => setSelectedPig(null)} className="btn btn-secondary" style={{ width: '100%' }}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}