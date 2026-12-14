import { useState, useEffect } from 'react';
import axios from 'axios';
import ImageUpload from '../components/ImageUpload';

const STANDARD_BREEDS = [
  "Large White", "Landrace", "Duroc", "Hampshire", "Berkshire", "Pietrain", "Local / Indigenous"
];

// --- MODAL WRAPPER STYLES ---
const modalOverlayStyle: React.CSSProperties = {
  position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', 
  backgroundColor: 'rgba(0, 0, 0, 0.6)', backdropFilter: 'blur(4px)',
  display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
};

const modalContentStyle: React.CSSProperties = {
  background: 'var(--bg-card)', padding: '30px', borderRadius: '16px', 
  width: '100%', maxWidth: '550px', color: 'var(--text-main)', 
  maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
  border: '1px solid var(--border)'
};

export default function Breeding() {
  const [pigs, setPigs] = useState<any[]>([]);
  const [litters, setLitters] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'stock' | 'litters' | 'weaned'>('stock');

  // --- MODAL VISIBILITY STATES ---
  const [isAddStockOpen, setIsAddStockOpen] = useState(false);
  const [isAddLitterOpen, setIsAddLitterOpen] = useState(false);
  const [isWeanOpen, setIsWeanOpen] = useState(false);

  // --- FORM STATES ---
  const [formData, setFormData] = useState({
    registrationType: 'PURCHASED',
    tagNumber: '', origin: 'PURCHASED', breed: 'Large White', 
    isHybrid: false, hybridBreed: '', 
    gender: 'FEMALE', birthDate: '', purchaseMonths: '', isServed: false, originFarm: '',
  });

  const [litterData, setLitterData] = useState({
    birthDate: '', litterSize: '', preweaningDeaths: '', motherPigId: '',
    motherBreed: 'Large White', isMotherHybrid: false, motherHybridBreed: '',
    fatherBreed: 'Large White', isFatherHybrid: false, fatherHybridBreed: ''
  });

  const [weanData, setWeanData] = useState({
    litterId: '', tagNumber: '', breed: 'Large White', 
    isHybrid: false, hybridBreed: '', 
    gender: 'FEMALE', birthDate: '', penLocation: ''
  });

  // --- EDIT & MODAL STATES ---
  const [editingPig, setEditingPig] = useState<any>(null);
  const [editPigForm, setEditPigForm] = useState({
    tagNumber: '', breed: '', gender: 'FEMALE', birthDate: '', 
    purchaseMonths: '', originFarm: '', breedingDate: '', breedingStatus: 'OPEN',
    targetSellingDate: ''
  });

  // --- EDIT WEANED PIGLET STATE ---
  const [editingWeanedPig, setEditingWeanedPig] = useState<any>(null);
  const [editWeanedForm, setEditWeanedForm] = useState({
    tagNumber: '', breed: '', gender: 'FEMALE', penLocation: ''
  });

  // --- EDIT LITTER STATE ---
  const [editingLitter, setEditingLitter] = useState<any>(null);
  const [editLitterForm, setEditLitterForm] = useState({
    litterSize: '', preweaningDeaths: '', motherBreed: '', fatherBreed: ''
  });

  const [servingPig, setServingPig] = useState<any>(null);
  const [servingDate, setServingDate] = useState(new Date().toISOString().split('T')[0]);
  const [servingStatus, setServingStatus] = useState('SERVED');

  const [sellPig, setSellPig] = useState<any>(null);
  const [sellPrice, setSellPrice] = useState('');
  const [sellImage, setSellImage] = useState<File | null>(null);

  // --- FETCH DATA ---
  const fetchData = () => {
    axios.get('https://josam-farm-api.onrender.com/api/pigs').then(res => setPigs(res.data)).catch(console.error);
    axios.get('https://josam-farm-api.onrender.com/api/litters').then(res => setLitters(res.data)).catch(console.error);
  };

  useEffect(() => {
    fetchData();
  }, []);

  // --- HANDLERS ---
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const finalValue = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value;
    setFormData({ ...formData, [name]: finalValue });
  };

  const handleLitterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const finalValue = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value;
    setLitterData({ ...litterData, [name]: finalValue });
  };

  const handleWeanChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const finalValue = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value;
    setWeanData({ ...weanData, [name]: finalValue });
  };

  // --- API SUBMISSIONS ---
  const handleSubmitStock = (e: React.FormEvent) => {
    e.preventDefault();
    const finalBreed = formData.isHybrid ? formData.hybridBreed : formData.breed;
    const finalOrigin = formData.registrationType === 'FARM_BORN' ? 'FURROWED' : 'PURCHASED';

    const payload = { 
      ...formData, breed: finalBreed, origin: finalOrigin,
      purchaseMonths: formData.registrationType === 'FARM_BORN' ? null : formData.purchaseMonths,
      originFarm: formData.registrationType === 'FARM_BORN' ? null : formData.originFarm,
    };

    delete (payload as any).isHybrid; 
    delete (payload as any).hybridBreed;
    delete (payload as any).registrationType;

    axios.post('https://josam-farm-api.onrender.com/api/pigs', payload)
      .then(() => {
        setFormData({ registrationType: 'PURCHASED', tagNumber: '', origin: 'PURCHASED', breed: 'Large White', isHybrid: false, hybridBreed: '', gender: 'FEMALE', birthDate: '', purchaseMonths: '', isServed: false, originFarm: '' });
        setIsAddStockOpen(false);
        fetchData();
        alert("Breeding Stock saved!");
      })
      .catch(error => console.error(error));
  };

  const submitLitter = (e: React.FormEvent) => {
    e.preventDefault();
    const finalMotherBreed = litterData.isMotherHybrid ? litterData.motherHybridBreed : litterData.motherBreed;
    const finalFatherBreed = litterData.isFatherHybrid ? litterData.fatherHybridBreed : litterData.fatherBreed;

    const payload = {
      birthDate: litterData.birthDate,
      litterSize: litterData.litterSize,
      preweaningDeaths: litterData.preweaningDeaths,
      motherPigId: litterData.motherPigId,
      motherBreed: finalMotherBreed,
      fatherBreed: finalFatherBreed
    };

    axios.post('https://josam-farm-api.onrender.com/api/litters', payload)
      .then(() => {
        setLitterData({ 
          birthDate: '', litterSize: '', preweaningDeaths: '', motherPigId: '',
          motherBreed: 'Large White', isMotherHybrid: false, motherHybridBreed: '',
          fatherBreed: 'Large White', isFatherHybrid: false, fatherHybridBreed: ''
        });
        setIsAddLitterOpen(false);
        fetchData();
        alert("Litter saved!");
      })
      .catch(error => console.error(error));
  };

  const submitWean = (e: React.FormEvent) => {
    e.preventDefault();
    const finalBreed = weanData.isHybrid ? weanData.hybridBreed : weanData.breed;

    const payload = {
      tagNumber: weanData.tagNumber,
      origin: 'FURROWED',
      breed: finalBreed,
      gender: weanData.gender,
      birthDate: weanData.birthDate,
      litterId: weanData.litterId,
      penLocation: weanData.penLocation
    };

    axios.post('https://josam-farm-api.onrender.com/api/pigs', payload)
      .then(() => {
        setWeanData({ litterId: '', tagNumber: '', breed: 'Large White', isHybrid: false, hybridBreed: '', gender: 'FEMALE', birthDate: '', penLocation: '' });
        setIsWeanOpen(false);
        fetchData();
        alert("Piglet successfully weaned and tagged!");
      })
      .catch(error => console.error(error));
  };

  // --- ACTION BUTTONS ---
  const updatePigStatus = (id: string, newStatus: string) => {
    if(window.confirm(`Are you sure you want to mark this pig as ${newStatus}?`)) {
      axios.put(`https://josam-farm-api.onrender.com/api/pigs/${id}/status`, { status: newStatus })
        .then(() => fetchData())
        .catch(error => console.error(error));
    }
  };

  const openEditPig = (pig: any) => {
    setEditingPig(pig);
    setEditPigForm({
      tagNumber: pig.tagNumber,
      breed: pig.breed,
      gender: pig.gender,
      birthDate: new Date(pig.birthDate).toISOString().split('T')[0],
      purchaseMonths: pig.purchaseMonths || '',
      originFarm: pig.originFarm || '',
      breedingDate: pig.breedingDate ? new Date(pig.breedingDate).toISOString().split('T')[0] : '',
      breedingStatus: pig.breedingStatus || 'OPEN',
      targetSellingDate: pig.targetSellingDate ? new Date(pig.targetSellingDate).toISOString().split('T')[0] : ''
    });
  };

  const handleEditPigSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    axios.put(`https://josam-farm-api.onrender.com/api/pigs/${editingPig.id}`, editPigForm)
      .then(() => { setEditingPig(null); fetchData(); alert("Pig details updated!"); })
      .catch(error => console.error(error));
  };

  // --- WEANED PIGLET EDIT ---
  const openEditWeanedPig = (pig: any) => {
    setEditingWeanedPig(pig);
    setEditWeanedForm({
      tagNumber: pig.tagNumber,
      breed: pig.breed,
      gender: pig.gender,
      penLocation: pig.penLocation || ''
    });
  };

  const handleEditWeanedSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    axios.put(`https://josam-farm-api.onrender.com/api/pigs/${editingWeanedPig.id}`, {
      ...editingWeanedPig,
      tagNumber: editWeanedForm.tagNumber,
      breed: editWeanedForm.breed,
      gender: editWeanedForm.gender,
      penLocation: editWeanedForm.penLocation,
    })
      .then(() => { 
        setEditingWeanedPig(null); 
        fetchData(); 
        alert("Weaned piglet details updated!"); 
      })
      .catch(error => console.error(error));
  };

  // --- LITTER EDIT ---
  const openEditLitter = (litter: any) => {
    setEditingLitter(litter);
    setEditLitterForm({
      litterSize: litter.litterSize.toString(),
      preweaningDeaths: (litter.preweaningDeaths || 0).toString(),
      motherBreed: litter.motherBreed,
      fatherBreed: litter.fatherBreed
    });
  };

  const handleEditLitterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    axios.put(`https://josam-farm-api.onrender.com/api/litters/${editingLitter.id}`, {
      ...editingLitter,
      litterSize: editLitterForm.litterSize,
      preweaningDeaths: editLitterForm.preweaningDeaths,
      motherBreed: editLitterForm.motherBreed,
      fatherBreed: editLitterForm.fatherBreed,
    })
      .then(() => { 
        setEditingLitter(null); 
        fetchData(); 
        alert("Litter details updated!"); 
      })
      .catch(error => console.error(error));
  };

  const openServeModal = (pig: any) => {
    setServingPig(pig);
    setServingDate(pig.breedingDate ? new Date(pig.breedingDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]);
    setServingStatus(pig.breedingStatus || 'SERVED');
  };

  const submitServed = (e: React.FormEvent) => {
    e.preventDefault();
    axios.put(`https://josam-farm-api.onrender.com/api/pigs/${servingPig.id}/breed`, { 
      breedingDate: servingDate,
      breedingStatus: servingStatus
    })
      .then(() => {
        setServingPig(null);
        fetchData();
        alert(`${servingPig.tagNumber} status updated to ${servingStatus}!`);
      })
      .catch(error => console.error(error));
  };

  const openSellModal = (pig: any) => {
    setSellPig(pig);
    setSellPrice(pig.price || '');
    setSellImage(null);
  };

  const getGestationInfo = (breedingDate: string) => {
    const bred = new Date(breedingDate).getTime();
    const today = new Date().getTime();
    const daysPassed = Math.floor((today - bred) / (1000 * 3600 * 24));
    const daysLeft = 114 - daysPassed;
    const dueDate = new Date(bred);
    dueDate.setDate(dueDate.getDate() + 114);
    return { daysPassed, daysLeft, dueDate: dueDate.toLocaleDateString() };
  };

  // --- FILTERS ---
  const breedingStock = pigs.filter(p => !p.litterId && p.status === 'ACTIVE'); 
  const weanedPiglets = pigs.filter(p => p.litterId && p.status === 'ACTIVE'); 
  
  const boars = breedingStock.filter(p => p.gender === 'MALE');
  const gilts = breedingStock.filter(p => p.gender === 'FEMALE' && (p.breedingStatus === 'OPEN' || p.breedingStatus === 'Guilt' || !p.breedingStatus));
  const servedSows = breedingStock.filter(p => p.gender === 'FEMALE' && p.breedingStatus === 'SERVED');
  const pregnantSows = breedingStock.filter(p => p.gender === 'FEMALE' && p.breedingStatus === 'PREGNANT');

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Breeding & Registry</h1>
        <p style={{ color: 'var(--text-muted)' }}>Manage stock, litters, and weaned piglets.</p>
      </div>

      {/* TABS */}
      <div style={{ marginBottom: '20px', display: 'flex', gap: '10px' }}>
        <button onClick={() => setActiveTab('stock')} className={`btn ${activeTab === 'stock' ? 'btn-primary' : 'btn-secondary'}`}>Sows & Boars (Stock)</button>
        <button onClick={() => setActiveTab('litters')} className={`btn ${activeTab === 'litters' ? 'btn-primary' : 'btn-secondary'}`}>Furrowed Litters (Nursing)</button>
        <button onClick={() => setActiveTab('weaned')} className={`btn ${activeTab === 'weaned' ? 'btn-primary' : 'btn-secondary'}`}>Weaned Piglets</button>
      </div>

      {/* ========================================= */}
      {/* TAB 1: BREEDING STOCK */}
      {/* ========================================= */}
      {activeTab === 'stock' && (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
            <h2 style={{ fontSize: '1.2rem', margin: 0 }}>Breeding Stock Register</h2>
            <button onClick={() => setIsAddStockOpen(true)} className="btn btn-primary">
              + Add New Pig
            </button>
          </div>

          <table className="data-table">
            <thead>
              <tr><th>Tag</th><th>Breed</th><th>Gender</th><th>Origin</th><th>Status</th><th>Est. Value</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {breedingStock.map((pig) => (
                <tr key={pig.id}>
                  <td><strong>{pig.tagNumber}</strong></td>
                  <td>{pig.breed}</td>
                  <td>{pig.gender}</td>
                  <td>{pig.originFarm || 'Farm Born'}</td>
                  <td>
                    {pig.gender === 'FEMALE' 
                      ? (pig.breedingStatus === 'PREGNANT' ? 'Pregnant' : pig.breedingStatus === 'SERVED' ? 'Served' : 'Gilt/Open')
                      : 'Boar'}
                  </td>
                  <td style={{ color: '#10b981', fontWeight: 'bold' }}>
                    KSh {pig.valuation?.estimatedRevenue?.toLocaleString() || 0}
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 'normal' }}>
                      ~{pig.valuation?.estimatedWeight || 0}kg
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '5px' }}>
                      <button onClick={() => openSellModal(pig)} style={{ background: '#3b82f6', color: 'white', border: 'none', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' }}>Sell</button>
                      <button onClick={() => openEditPig(pig)} style={{ background: '#f59e0b', color: 'white', border: 'none', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' }}>Edit</button>
                      
                      {pig.gender === 'FEMALE' && pig.breedingStatus !== 'PREGNANT' && (
                        <button onClick={() => openServeModal(pig)} style={{ background: '#8b5cf6', color: 'white', border: 'none', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' }}>
                          {pig.breedingStatus === 'SERVED' ? 'Check Pregnancy' : 'Mark Served'}
                        </button>
                      )}
                      
                      <button onClick={() => updatePigStatus(pig.id, 'SOLD')} style={{ background: '#10b981', color: 'white', border: 'none', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' }}>Sold</button>
                      <button onClick={() => updatePigStatus(pig.id, 'DECEASED')} style={{ background: '#64748b', color: 'white', border: 'none', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' }}>Died</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* VISUAL DASHBOARD */}
          <div style={{ marginTop: '40px' }}>
            <h2 style={{ marginBottom: '20px', fontSize: '1.4rem' }}>Stock Overview</h2>
            
            {/* PREGNANT SOWS */}
            <div style={{ marginBottom: '30px' }}>
              <h3 style={{ marginBottom: '15px', fontSize: '1.2rem', color: '#8b5cf6' }}>🤰 Pregnant Sows ({pregnantSows.length})</h3>
              {pregnantSows.length === 0 ? <p style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>No pregnant sows currently.</p> : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
                  {pregnantSows.map(pig => {
                    const gest = getGestationInfo(pig.breedingDate);
                    return (
                      <div key={pig.id} className="card" style={{ borderTop: '4px solid #8b5cf6', background: 'var(--bg-card)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <h3 style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#8b5cf6' }}>🐖 {pig.tagNumber}</h3>
                          <span style={{ background: '#8b5cf6', color: 'white', padding: '2px 8px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: 'bold' }}>{gest.daysLeft} Days Left</span>
                        </div>
                        <p style={{ marginTop: '10px', fontSize: '0.9rem', color: 'var(--text-main)' }}>
                          <strong>Breed:</strong> {pig.breed} <br/>
                          <strong>Due Date:</strong> {gest.dueDate} <br/>
                          <strong>Status:</strong> Day {gest.daysPassed} of 114
                        </p>
                        <div style={{ width: '100%', backgroundColor: 'var(--border-color)', borderRadius: '10px', height: '8px', marginTop: '15px' }}>
                          <div style={{ width: `${(gest.daysPassed / 114) * 100}%`, backgroundColor: '#8b5cf6', height: '100%', borderRadius: '10px' }}></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* SERVED SOWS */}
            <div style={{ marginBottom: '30px' }}>
              <h3 style={{ marginBottom: '15px', fontSize: '1.2rem', color: '#f59e0b' }}>⏳ Served Sows ({servedSows.length})</h3>
              {servedSows.length === 0 ? <p style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>No served sows awaiting check.</p> : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
                  {servedSows.map(pig => {
                    const daysSinceServed = Math.floor((new Date().getTime() - new Date(pig.breedingDate).getTime()) / (1000 * 3600 * 24));
                    return (
                      <div key={pig.id} className="card" style={{ borderTop: '4px solid #f59e0b', background: 'var(--bg-card)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <h3 style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#d97706' }}>🐖 {pig.tagNumber}</h3>
                          <span style={{ background: '#f59e0b', color: 'white', padding: '2px 8px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: 'bold' }}>Day {daysSinceServed} / 21</span>
                        </div>
                        <p style={{ marginTop: '10px', fontSize: '0.9rem', color: 'var(--text-main)' }}>
                          <strong>Breed:</strong> {pig.breed} <br/>
                          <strong>Served On:</strong> {new Date(pig.breedingDate).toLocaleDateString()}
                        </p>
                        <button onClick={() => openServeModal(pig)} style={{ marginTop: '15px', width: '100%', background: '#f59e0b', color: 'white', border: 'none', padding: '8px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
                          {daysSinceServed >= 21 ? "⚠️ Check for Heat / Confirm Pregnant" : "Update Status"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* GILTS / OPEN SOWS */}
            <div style={{ marginBottom: '30px' }}>
              <h3 style={{ marginBottom: '15px', fontSize: '1.2rem', color: '#3b82f6' }}>🐖 Gilts / Open Sows ({gilts.length})</h3>
              {gilts.length === 0 ? <p style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>No open gilts or sows currently.</p> : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
                  {gilts.map(pig => (
                    <div key={pig.id} className="card" style={{ borderTop: '4px solid #3b82f6', background: 'var(--bg-card)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h3 style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#3b82f6' }}>🐖 {pig.tagNumber}</h3>
                        <span style={{ background: '#3b82f6', color: 'white', padding: '2px 8px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: 'bold' }}>Open</span>
                      </div>
                      <p style={{ marginTop: '10px', fontSize: '0.9rem', color: 'var(--text-main)' }}>
                        <strong>Breed:</strong> {pig.breed} <br/>
                        <strong>Origin:</strong> {pig.originFarm || 'Farm Born'} <br/>
                        <strong>DOB:</strong> {new Date(pig.birthDate).toLocaleDateString()}
                      </p>
                      <button onClick={() => openServeModal(pig)} style={{ marginTop: '15px', width: '100%', background: '#3b82f6', color: 'white', border: 'none', padding: '8px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
                        Mark as Served
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* BOARS */}
            <div style={{ marginBottom: '30px' }}>
              <h3 style={{ marginBottom: '15px', fontSize: '1.2rem', color: '#800000' }}>🐗 Boars ({boars.length})</h3>
              {boars.length === 0 ? <p style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>No boars currently in stock.</p> : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
                  {boars.map(pig => (
                    <div key={pig.id} className="card" style={{ borderTop: '4px solid #800000', background: 'var(--bg-card)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h3 style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#800000' }}>🐗 {pig.tagNumber}</h3>
                        <span style={{ background: '#800000', color: 'white', padding: '2px 8px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: 'bold' }}>Boar</span>
                      </div>
                      <p style={{ marginTop: '10px', fontSize: '0.9rem', color: 'var(--text-main)' }}>
                        <strong>Breed:</strong> {pig.breed} <br/>
                        <strong>Origin:</strong> {pig.originFarm || 'Farm Born'} <br/>
                        <strong>DOB:</strong> {new Date(pig.birthDate).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* ========================================= */}
      {/* TAB 2: LITTERS */}
      {/* ========================================= */}
      {activeTab === 'litters' && (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
            <h2 style={{ fontSize: '1.2rem', margin: 0 }}>Furrowed Litters Register</h2>
            <button onClick={() => setIsAddLitterOpen(true)} className="btn btn-primary">
              + Add New Litter
            </button>
          </div>

          <table className="data-table">
            <thead>
              <tr><th>Date Born</th><th>Total Born</th><th>Deaths</th><th>Alive</th><th>Mother Breed</th><th>Boar's Breed</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {litters.map((litter) => (
                <tr key={litter.id}>
                  <td><strong>{new Date(litter.birthDate).toLocaleDateString()}</strong></td>
                  <td>{litter.litterSize}</td>
                  <td style={{ color: litter.preweaningDeaths > 0 ? '#ef4444' : 'var(--text-muted)' }}>{litter.preweaningDeaths || 0}</td>
                  <td style={{ fontWeight: 'bold', color: '#10b981' }}>{litter.litterSize - (litter.preweaningDeaths || 0)}</td>
                  <td>{litter.motherBreed}</td>
                  <td>{litter.fatherBreed}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '5px' }}>
                      <button onClick={() => openEditLitter(litter)} style={{ background: '#f59e0b', color: 'white', border: 'none', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' }}>Edit</button>
                      <button 
                        onClick={() => {
                          if(window.confirm("Are you sure? This will remove the litter record.")) {
                            axios.delete(`https://josam-farm-api.onrender.com/api/litters/${litter.id}`).then(() => fetchData()).catch(console.error);
                          }
                        }} 
                        style={{ background: '#ef4444', color: 'white', border: 'none', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' }}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      {/* ========================================= */}
      {/* TAB 3: WEANED PIGLETS */}
      {/* ========================================= */}
      {activeTab === 'weaned' && (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
            <h2 style={{ fontSize: '1.2rem', margin: 0 }}>Weaned Piglets Register</h2>
            <button onClick={() => setIsWeanOpen(true)} className="btn btn-primary">
              + Wean & Tag Piglet
            </button>
          </div>

          <table className="data-table">
            <thead>
              <tr><th>Tag</th><th>Breed</th><th>Gender</th><th>Pen</th><th>Litter Origin</th><th>Est. Value</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {weanedPiglets.map((pig) => (
                <tr key={pig.id}>
                  <td><strong>{pig.tagNumber}</strong></td>
                  <td>{pig.breed}</td>
                  <td>{pig.gender}</td>
                  <td>{pig.penLocation || '-'}</td>
                  <td>
                    {litters.find(l => l.id === pig.litterId)?.birthDate ? 
                      `Litter born: ${new Date(litters.find(l => l.id === pig.litterId)?.birthDate).toLocaleDateString()}` 
                      : 'Unknown'}
                  </td>
                  <td style={{ color: '#10b981', fontWeight: 'bold' }}>
                    KSh {pig.valuation?.estimatedRevenue?.toLocaleString() || 0}
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 'normal' }}>
                      ~{pig.valuation?.estimatedWeight || 0}kg
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '5px' }}>
                      <button onClick={() => openSellModal(pig)} style={{ background: '#3b82f6', color: 'white', border: 'none', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' }}>Sell</button>
                      <button onClick={() => openEditWeanedPig(pig)} style={{ background: '#f59e0b', color: 'white', border: 'none', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' }}>Edit</button>
                      <button onClick={() => updatePigStatus(pig.id, 'SOLD')} style={{ background: '#10b981', color: 'white', border: 'none', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' }}>Sold</button>
                      <button onClick={() => updatePigStatus(pig.id, 'DECEASED')} style={{ background: '#64748b', color: 'white', border: 'none', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' }}>Died</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      {/* ========================================= */}
      {/* --- ADD STOCK MODAL --- */}
      {/* ========================================= */}
      {isAddStockOpen && (
        <div style={modalOverlayStyle}>
          <div style={modalContentStyle}>
            <h2 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>Add New Adult Pig (Sow or Boar)</h2>
            <form onSubmit={handleSubmitStock}>
              
              <div style={{ display: 'flex', gap: '20px', padding: '15px', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '8px', marginBottom: '20px', border: '1px solid var(--border-color)' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: 'bold' }}>
                  <input type="radio" name="registrationType" value="PURCHASED" checked={formData.registrationType === 'PURCHASED'} onChange={handleChange} />
                  Purchased
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: 'bold' }}>
                  <input type="radio" name="registrationType" value="FARM_BORN" checked={formData.registrationType === 'FARM_BORN'} onChange={handleChange} />
                  Farm Born
                </label>
              </div>

              <div className="form-grid">
                <input type="text" name="tagNumber" placeholder="Tag Number (e.g. SOW-01)" value={formData.tagNumber} onChange={handleChange} required />
                
                <div>
                  <select name="breed" value={formData.breed} onChange={handleChange} disabled={formData.isHybrid} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-card)', color: 'var(--text-main)' }}>
                    {STANDARD_BREEDS.map(b => <option key={b} value={b}>{b}</option>)}
                  </select>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '5px', marginTop: '8px', fontSize: '0.9rem' }}>
                    <input type="checkbox" name="isHybrid" checked={formData.isHybrid} onChange={handleChange} /> Is this a hybrid?
                  </label>
                </div>

                {formData.isHybrid && (
                  <input type="text" name="hybridBreed" placeholder="e.g. Large White x Duroc" value={formData.hybridBreed} onChange={handleChange} required style={{ padding: '10px', border: '2px solid #3b82f6', borderRadius: '6px' }} />
                )}

                <select name="gender" value={formData.gender} onChange={handleChange}>
                  <option value="FEMALE">Female (Sow/Gilt)</option>
                  <option value="MALE">Male (Boar)</option>
                </select>
                
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '5px' }}>Date of Birth</label>
                  <input type="date" name="birthDate" value={formData.birthDate} onChange={handleChange} required style={{ width: '100%', padding: '10px', border: '1px solid var(--border-color)', borderRadius: '6px' }} />
                </div>

                {formData.registrationType === 'PURCHASED' && (
                  <>
                    <input type="number" name="purchaseMonths" placeholder="Age purchased (Months)" value={formData.purchaseMonths} onChange={handleChange} style={{ padding: '10px', border: '1px solid var(--border-color)', borderRadius: '6px' }} />
                    <input type="text" name="originFarm" placeholder="Origin Farm" value={formData.originFarm} onChange={handleChange} style={{ padding: '10px', border: '1px solid var(--border-color)', borderRadius: '6px' }} />
                  </>
                )}
              </div>
              
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '25px' }}>
                <button type="button" onClick={() => setIsAddStockOpen(false)} style={{ padding: '10px 16px', background: '#ccc', color: '#333', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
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
      {/* --- ADD LITTER MODAL --- */}
      {/* ========================================= */}
      {isAddLitterOpen && (
        <div style={modalOverlayStyle}>
          <div style={modalContentStyle}>
            <h2 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>Log Furrowed Litter</h2>
            <form onSubmit={submitLitter}>
              <div className="form-grid">
                <input type="date" name="birthDate" value={litterData.birthDate} onChange={handleLitterChange} required />
                <input type="number" name="litterSize" placeholder="Total Born" value={litterData.litterSize} onChange={handleLitterChange} required />
                <input type="number" name="preweaningDeaths" placeholder="Died before weaning" value={litterData.preweaningDeaths} onChange={handleLitterChange} />
                
                <select name="motherPigId" value={litterData.motherPigId} onChange={handleLitterChange} required>
                  <option value="">Select Mother from Farm Stock...</option>
                  {breedingStock.filter(p => p.gender === 'FEMALE').map(pig => (
                    <option key={pig.id} value={pig.id}>{pig.tagNumber} ({pig.breed})</option>
                  ))}
                </select>

                <div style={{ border: '1px solid var(--border-color)', padding: '10px', borderRadius: '6px' }}>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '5px' }}>Mother's Breed</label>
                  <select name="motherBreed" value={litterData.motherBreed} onChange={handleLitterChange} disabled={litterData.isMotherHybrid} style={{ width: '100%', marginBottom: '5px', backgroundColor: 'var(--bg-card)', color: 'var(--text-main)' }}>
                    {STANDARD_BREEDS.map(b => <option key={b} value={b}>{b}</option>)}
                  </select>
                  <label style={{ fontSize: '0.8rem', display: 'flex', gap: '5px' }}>
                    <input type="checkbox" name="isMotherHybrid" checked={litterData.isMotherHybrid} onChange={handleLitterChange} /> Hybrid?
                  </label>
                  {litterData.isMotherHybrid && (
                    <input type="text" name="motherHybridBreed" placeholder="e.g. LW x Duroc" value={litterData.motherHybridBreed} onChange={handleLitterChange} required style={{ width: '100%', marginTop: '5px' }} />
                  )}
                </div>

                <div style={{ border: '1px solid var(--border-color)', padding: '10px', borderRadius: '6px' }}>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '5px' }}>Boar's Breed</label>
                  <select name="fatherBreed" value={litterData.fatherBreed} onChange={handleLitterChange} disabled={litterData.isFatherHybrid} style={{ width: '100%', marginBottom: '5px', backgroundColor: 'var(--bg-card)', color: 'var(--text-main)' }}>
                    {STANDARD_BREEDS.map(b => <option key={b} value={b}>{b}</option>)}
                  </select>
                  <label style={{ fontSize: '0.8rem', display: 'flex', gap: '5px' }}>
                    <input type="checkbox" name="isFatherHybrid" checked={litterData.isFatherHybrid} onChange={handleLitterChange} /> Hybrid?
                  </label>
                  {litterData.isFatherHybrid && (
                    <input type="text" name="fatherHybridBreed" placeholder="e.g. LW x Duroc" value={litterData.fatherHybridBreed} onChange={handleLitterChange} required style={{ width: '100%', marginTop: '5px' }} />
                  )}
                </div>
              </div>
              
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '25px' }}>
                <button type="button" onClick={() => setIsAddLitterOpen(false)} style={{ padding: '10px 16px', background: '#ccc', color: '#333', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ padding: '10px 16px' }}>
                  Save Litter
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================= */}
      {/* --- WEAN PIGLET MODAL --- */}
      {/* ========================================= */}
      {isWeanOpen && (
        <div style={modalOverlayStyle}>
          <div style={modalContentStyle}>
            <h2 style={{ marginBottom: '5px', fontSize: '1.2rem' }}>Wean & Tag a Piglet</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '20px', fontSize: '0.9rem' }}>Select a litter, then tag an individual piglet.</p>
            <form onSubmit={submitWean}>
              <div className="form-grid">
                <select name="litterId" value={weanData.litterId} onChange={handleWeanChange} required>
                  <option value="">Select Litter...</option>
                  {litters.map(l => (
                    <option key={l.id} value={l.id}>Born: {new Date(l.birthDate).toLocaleDateString()} (Alive: {l.litterSize - (l.preweaningDeaths || 0)})</option>
                  ))}
                </select>
                <input type="text" name="tagNumber" placeholder="New Tag (e.g. A001)" value={weanData.tagNumber} onChange={handleWeanChange} required />
                
                <div>
                  <select name="breed" value={weanData.breed} onChange={handleWeanChange} disabled={weanData.isHybrid} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-card)', color: 'var(--text-main)' }}>
                    {STANDARD_BREEDS.map(b => <option key={b} value={b}>{b}</option>)}
                  </select>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '5px', marginTop: '8px', fontSize: '0.9rem' }}>
                    <input type="checkbox" name="isHybrid" checked={weanData.isHybrid} onChange={handleWeanChange} /> Is this a hybrid?
                  </label>
                </div>

                {weanData.isHybrid && (
                  <input type="text" name="hybridBreed" placeholder="e.g. Large White x Duroc" value={weanData.hybridBreed} onChange={handleWeanChange} required style={{ padding: '10px', border: '2px solid #3b82f6', borderRadius: '6px' }} />
                )}

                <select name="gender" value={weanData.gender} onChange={handleWeanChange}>
                  <option value="FEMALE">Female</option>
                  <option value="MALE">Male</option>
                </select>
                
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '5px' }}>Date of Birth</label>
                  <input type="date" name="birthDate" value={weanData.birthDate} onChange={handleWeanChange} required style={{ width: '100%', padding: '10px', border: '1px solid var(--border-color)', borderRadius: '6px' }} />
                </div>

                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '5px' }}>Assign to Pen</label>
                  <input type="text" name="penLocation" placeholder="e.g. Pen A" value={weanData.penLocation} onChange={handleWeanChange} style={{ width: '100%', padding: '10px', border: '1px solid var(--border-color)', borderRadius: '6px' }} />
                </div>
              </div>
              
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '25px' }}>
                <button type="button" onClick={() => setIsWeanOpen(false)} style={{ padding: '10px 16px', background: '#ccc', color: '#333', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ padding: '10px 16px' }}>
                  Tag & Wean
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================= */}
      {/* --- EDIT PIG MODAL --- */}
      {/* ========================================= */}
      {editingPig && (
        <div style={modalOverlayStyle}>
          <div style={modalContentStyle}>
            <h2 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>Edit Pig: {editingPig.tagNumber}</h2>
            <form onSubmit={handleEditPigSubmit}>
              <div className="form-grid" style={{ marginBottom: '20px' }}>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>Tag Number</label>
                  <input type="text" value={editPigForm.tagNumber} onChange={(e) => setEditPigForm({ ...editPigForm, tagNumber: e.target.value })} required style={{ width: '100%', padding: '10px', border: '1px solid var(--border-color)', borderRadius: '6px', backgroundColor: 'var(--bg-input)', color: 'var(--text-main)' }} />
                </div>
                
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>Breed</label>
                  <input type="text" value={editPigForm.breed} onChange={(e) => setEditPigForm({ ...editPigForm, breed: e.target.value })} required style={{ width: '100%', padding: '10px', border: '1px solid var(--border-color)', borderRadius: '6px', backgroundColor: 'var(--bg-input)', color: 'var(--text-main)' }} />
                </div>

                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>Gender</label>
                  <select value={editPigForm.gender} onChange={(e) => setEditPigForm({ ...editPigForm, gender: e.target.value })} style={{ width: '100%', padding: '10px', border: '1px solid var(--border-color)', borderRadius: '6px', backgroundColor: 'var(--bg-input)', color: 'var(--text-main)' }}>
                    <option value="FEMALE">Female (Sow/Gilt)</option>
                    <option value="MALE">Male (Boar)</option>
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>Date of Birth</label>
                  <input type="date" value={editPigForm.birthDate} onChange={(e) => setEditPigForm({ ...editPigForm, birthDate: e.target.value })} required style={{ width: '100%', padding: '10px', border: '1px solid var(--border-color)', borderRadius: '6px', backgroundColor: 'var(--bg-input)', color: 'var(--text-main)' }} />
                </div>

                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>Age Purchased (Months)</label>
                  <input type="number" value={editPigForm.purchaseMonths} onChange={(e) => setEditPigForm({ ...editPigForm, purchaseMonths: e.target.value })} style={{ width: '100%', padding: '10px', border: '1px solid var(--border-color)', borderRadius: '6px', backgroundColor: 'var(--bg-input)', color: 'var(--text-main)' }} />
                </div>

                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>Origin Farm</label>
                  <input type="text" value={editPigForm.originFarm} onChange={(e) => setEditPigForm({ ...editPigForm, originFarm: e.target.value })} style={{ width: '100%', padding: '10px', border: '1px solid var(--border-color)', borderRadius: '6px', backgroundColor: 'var(--bg-input)', color: 'var(--text-main)' }} />
                </div>

                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#10b981' }}>Target Selling Date</label>
                  <input type="date" value={editPigForm.targetSellingDate || ''} onChange={(e) => setEditPigForm({ ...editPigForm, targetSellingDate: e.target.value })} style={{ width: '100%', padding: '10px', border: '1px solid #10b981', borderRadius: '6px', backgroundColor: 'var(--bg-input)', color: 'var(--text-main)' }} />
                </div>

                {editPigForm.gender === 'FEMALE' && (
                  <div style={{ gridColumn: '1 / -1', padding: '15px', background: 'var(--bg-main)', borderRadius: '6px', border: '1px solid var(--border-color)', display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
                    <div style={{ flex: 1, minWidth: '150px' }}>
                      <label style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#8b5cf6' }}>Breeding Status</label>
                      <select 
                        value={editPigForm.breedingStatus} 
                        onChange={(e) => setEditPigForm({ ...editPigForm, breedingStatus: e.target.value })} 
                        style={{ width: '100%', padding: '10px', border: '1px solid #8b5cf6', borderRadius: '6px', marginTop: '5px', backgroundColor: 'var(--bg-input)', color: 'var(--text-main)' }}
                      >
                        <option value="OPEN">Gilt / Open (Not Served)</option>
                        <option value="SERVED">Served (Awaiting Check)</option>
                        <option value="PREGNANT">Confirmed Pregnant</option>
                      </select>
                    </div>
                    <div style={{ flex: 1, minWidth: '150px' }}>
                      <label style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#8b5cf6' }}>Date Served / Confirmed</label>
                      <input 
                        type="date" 
                        value={editPigForm.breedingDate} 
                        onChange={(e) => setEditPigForm({ ...editPigForm, breedingDate: e.target.value })} 
                        style={{ width: '100%', padding: '10px', border: '1px solid #8b5cf6', borderRadius: '6px', marginTop: '5px', backgroundColor: 'var(--bg-input)', color: 'var(--text-main)' }} 
                      />
                    </div>
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button type="button" onClick={() => setEditingPig(null)} style={{ padding: '10px 16px', background: '#ccc', color: '#333', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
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

      {/* ========================================= */}
      {/* --- EDIT WEANED PIGLET MODAL --- */}
      {/* ========================================= */}
      {editingWeanedPig && (
        <div style={modalOverlayStyle}>
          <div style={modalContentStyle}>
            <h2 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>Edit Weaned Piglet: {editingWeanedPig.tagNumber}</h2>
            <form onSubmit={handleEditWeanedSubmit}>
              <div className="form-grid">
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>Tag Number</label>
                  <input type="text" value={editWeanedForm.tagNumber} onChange={(e) => setEditWeanedForm({ ...editWeanedForm, tagNumber: e.target.value })} required style={{ width: '100%', padding: '10px', border: '1px solid var(--border-color)', borderRadius: '6px', backgroundColor: 'var(--bg-input)', color: 'var(--text-main)' }} />
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>Breed</label>
                  <input type="text" value={editWeanedForm.breed} onChange={(e) => setEditWeanedForm({ ...editWeanedForm, breed: e.target.value })} required style={{ width: '100%', padding: '10px', border: '1px solid var(--border-color)', borderRadius: '6px', backgroundColor: 'var(--bg-input)', color: 'var(--text-main)' }} />
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>Gender</label>
                  <select value={editWeanedForm.gender} onChange={(e) => setEditWeanedForm({ ...editWeanedForm, gender: e.target.value })} style={{ width: '100%', padding: '10px', border: '1px solid var(--border-color)', borderRadius: '6px', backgroundColor: 'var(--bg-input)', color: 'var(--text-main)' }}>
                    <option value="FEMALE">Female</option>
                    <option value="MALE">Male</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>Pen Location</label>
                  <input type="text" value={editWeanedForm.penLocation} onChange={(e) => setEditWeanedForm({ ...editWeanedForm, penLocation: e.target.value })} placeholder="e.g. Pen A" style={{ width: '100%', padding: '10px', border: '1px solid var(--border-color)', borderRadius: '6px', backgroundColor: 'var(--bg-input)', color: 'var(--text-main)' }} />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '25px' }}>
                <button type="button" onClick={() => setEditingWeanedPig(null)} style={{ padding: '10px 16px', background: '#ccc', color: '#333', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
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

      {/* ========================================= */}
      {/* --- EDIT LITTER MODAL --- */}
      {/* ========================================= */}
      {editingLitter && (
        <div style={modalOverlayStyle}>
          <div style={modalContentStyle}>
            <h2 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>Edit Litter</h2>
            <form onSubmit={handleEditLitterSubmit}>
              <div className="form-grid">
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>Total Born</label>
                  <input type="number" value={editLitterForm.litterSize} onChange={(e) => setEditLitterForm({ ...editLitterForm, litterSize: e.target.value })} required style={{ width: '100%', padding: '10px', border: '1px solid var(--border-color)', borderRadius: '6px', backgroundColor: 'var(--bg-input)', color: 'var(--text-main)' }} />
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>Deaths</label>
                  <input type="number" value={editLitterForm.preweaningDeaths} onChange={(e) => setEditLitterForm({ ...editLitterForm, preweaningDeaths: e.target.value })} style={{ width: '100%', padding: '10px', border: '1px solid var(--border-color)', borderRadius: '6px', backgroundColor: 'var(--bg-input)', color: 'var(--text-main)' }} />
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>Mother's Breed</label>
                  <input type="text" value={editLitterForm.motherBreed} onChange={(e) => setEditLitterForm({ ...editLitterForm, motherBreed: e.target.value })} required style={{ width: '100%', padding: '10px', border: '1px solid var(--border-color)', borderRadius: '6px', backgroundColor: 'var(--bg-input)', color: 'var(--text-main)' }} />
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>Boar's Breed</label>
                  <input type="text" value={editLitterForm.fatherBreed} onChange={(e) => setEditLitterForm({ ...editLitterForm, fatherBreed: e.target.value })} required style={{ width: '100%', padding: '10px', border: '1px solid var(--border-color)', borderRadius: '6px', backgroundColor: 'var(--bg-input)', color: 'var(--text-main)' }} />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '25px' }}>
                <button type="button" onClick={() => setEditingLitter(null)} style={{ padding: '10px 16px', background: '#ccc', color: '#333', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ padding: '10px 16px' }}>Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================= */}
      {/* --- BREEDING STATUS MODAL --- */}
      {/* ========================================= */}
      {servingPig && (
        <div style={modalOverlayStyle}>
          <div style={modalContentStyle}>
            <h2 style={{ marginBottom: '15px', fontSize: '1.2rem' }}>Update {servingPig.tagNumber}</h2>
            
            <form onSubmit={submitServed}>
              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Status:</label>
                <select 
                  value={servingStatus} 
                  onChange={(e) => setServingStatus(e.target.value)} 
                  style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-main)' }}
                >
                  <option value="SERVED">Served (Waiting for 21-day check)</option>
                  <option value="PREGNANT">Confirmed Pregnant (Held)</option>
                  <option value="OPEN">Open / Returned to Heat</option>
                </select>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Date Served / Confirmed:</label>
                <input 
                  type="date" 
                  value={servingDate} 
                  onChange={(e) => setServingDate(e.target.value)} 
                  required 
                  style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-main)' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button type="button" onClick={() => setServingPig(null)} style={{ padding: '10px 16px', background: '#ccc', color: '#333', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ padding: '10px 16px', background: '#8b5cf6' }}>
                  Save Status
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================= */}
      {/* --- SELL PIG MODAL --- */}
      {/* ========================================= */}
      {sellPig && (
        <div style={modalOverlayStyle}>
          <div style={modalContentStyle}>
            <h2 style={{ marginBottom: '15px' }}>List {sellPig.tagNumber} for Sale</h2>
            
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Price (KES):</label>
              <input 
                type="number" 
                value={sellPrice} 
                onChange={(e) => setSellPrice(e.target.value)} 
                required 
                style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-main)' }}
              />
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Upload Pig Photo (Required):</label>
              <ImageUpload onImageSelected={(file) => setSellImage(file)} />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button type="button" onClick={() => setSellPig(null)} style={{ padding: '10px 16px', background: '#ccc', color: '#333', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
                Cancel
              </button>
              <button 
                type="button"
                className="btn btn-primary" 
                onClick={() => {
                  if (!sellImage) {
                    alert("Please upload an image of the pig before listing it for sale.");
                    return;
                  }

                  const formData = new FormData();
                  formData.append('isForSale', 'true');
                  formData.append('price', sellPrice);
                  formData.append('image', sellImage);

                  axios.put(`https://josam-farm-api.onrender.com/api/pigs/${sellPig.id}/sale`, formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                  }).then(() => {
                    setSellPig(null);
                    fetchData();
                    alert(`${sellPig.tagNumber} is now listed on the storefront!`);
                  }).catch(console.error);
                }}
              >
                List for Sale
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}