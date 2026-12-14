import { useState, useEffect } from 'react';
import axios from 'axios';

export default function Pens() {
  const [pigs, setPigs] = useState<any[]>([]);

  useEffect(() => {
    // Fetch all pigs
    axios.get('https://josam-farm-api.onrender.com/api/pigs')
      .then(res => setPigs(res.data))
      .catch(console.error);
  }, []);

  // 1. Filter for Active WEANED pigs only (they must have a litterId and a penLocation)
  const activePigs = pigs.filter(p => p.status === 'ACTIVE' && p.litterId !== null);

  // 2. Group the active pigs by their penLocation
  const groupedPens = activePigs.reduce((acc: any, pig: any) => {
    const pen = pig.penLocation || 'Unassigned';
    
    if (!acc[pen]) {
      acc[pen] = [];
    }
    acc[pen].push(pig);
    return acc;
  }, {});

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Pens & Groups</h1>
        <p style={{ color: '#64748b' }}>View your active pigs grouped by their pens.</p>
      </div>

      {Object.keys(groupedPens).length === 0 ? (
        <div className="card">
          <p>No active pigs found in the system. Wean some piglets and assign them to pens to see them here.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
          
          {/* Loop through each Pen Group */}
          {Object.entries(groupedPens).map(([penName, penPigs]: [string, any]) => (
            <div key={penName} className="card" style={{ borderTop: penName === 'Unassigned' ? '4px solid #64748b' : '4px solid #3b82f6' }}>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                <h2 style={{ fontSize: '1.3rem', fontWeight: 'bold' }}>
                  📍 {penName}
                </h2>
                <span style={{ backgroundColor: penName === 'Unassigned' ? '#e2e8f0' : '#dbeafe', color: penName === 'Unassigned' ? '#475569' : '#1e40af', padding: '5px 10px', borderRadius: '20px', fontWeight: 'bold', fontSize: '0.8rem' }}>
                  {penPigs.length} Pigs
                </span>
              </div>
              
              <ul style={{ listStyle: 'none', padding: 0 }}>
                {penPigs.map((pig: any) => (
                  <li key={pig.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #e2e8f0' }}>
                    <span>
                      <strong>{pig.tagNumber}</strong> 
                      <span style={{ color: '#64748b', fontSize: '0.9rem', marginLeft: '8px' }}>({pig.breed})</span>
                    </span>
                    <span style={{ color: '#64748b', fontSize: '0.9rem' }}>{pig.gender}</span>
                  </li>
                ))}
              </ul>

            </div>
          ))}
        </div>
      )}
    </div>
  );
}