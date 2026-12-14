import { useState, useEffect } from 'react';
import axios from 'axios';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

const CHART_COLORS = ['#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ef4444', '#64748b', '#ec4899', '#14b8a6'];

// Fallback list to ensure the chart always renders
const FALLBACK_INGREDIENTS = ["Maize", "Soya", "Pollard", "Groundnuts", "Fish Meal", "Macadamia"];

export default function FeedAnalytics() {
  const [pigs, setPigs] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [selectedPigId, setSelectedPigId] = useState<string>('');
  const [analytics, setAnalytics] = useState<any>(null);
  
  const [ingredients, setIngredients] = useState<any[]>([]);
  
  const [suggestionStage, setSuggestionStage] = useState('Grower');
  const [suggestionResult, setSuggestionResult] = useState<any>(null);

  const [mixAnalysis, setMixAnalysis] = useState<any>(null);
  const [numPigs, setNumPigs] = useState<number>(1);

  const [newIngredient, setNewIngredient] = useState({ name: '', kg: '', price: '', color: '#000000' });

  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editForm, setEditForm] = useState({ kg: '', price: '' });

  const fetchIngredients = () => {
    axios.get('https://josam-farm-api.onrender.com/api/ingredients')
      .then(res => {
        // If backend returns data, use it. Otherwise use fallback.
        const dataToUse = (res.data && res.data.length > 0) ? res.data : FALLBACK_INGREDIENTS;
        
        const fetchedIngredients = dataToUse.map((name: string, index: number) => ({
          name: name,
          kg: 10, // Default 10kg so chart is visible
          pricePerKg: '50', 
          color: CHART_COLORS[index % CHART_COLORS.length]
        }));
        setIngredients(fetchedIngredients);
      })
      .catch(err => {
        console.error("API failed, using fallback:", err);
        // If API fails completely (e.g. server down), use fallback
        const fallbackData = FALLBACK_INGREDIENTS.map((name: string, index: number) => ({
          name: name,
          kg: 10,
          pricePerKg: '50',
          color: CHART_COLORS[index % CHART_COLORS.length]
        }));
        setIngredients(fallbackData);
      });
  };

  useEffect(() => {
    axios.get('https://josam-farm-api.onrender.com/api/pigs').then(res => setPigs(res.data)).catch(console.error);
    axios.get('https://josam-farm-api.onrender.com/api/weights').then(res => setLogs(res.data)).catch(console.error);
    fetchIngredients();
  }, []);

  const handlePriceChange = (index: number, newPrice: string) => {
    const updated = [...ingredients];
    // @ts-ignore
    updated[index].pricePerKg = newPrice; 
    setIngredients(updated);
  };

  const removeIngredient = (indexToRemove: number) => {
    const ingToRemove = ingredients[indexToRemove];
    
    if (window.confirm(`Are you sure you want to permanently remove ${ingToRemove.name}?`)) {
      setIngredients(ingredients.filter((_, index) => index !== indexToRemove));

      axios.post('https://josam-farm-api.onrender.com/api/ingredients/hide', {
        name: ingToRemove.name
      }).catch(console.error);
    }
  };

  const addIngredient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newIngredient.name || !newIngredient.kg || !newIngredient.price) return;

    const newItem = {
      name: newIngredient.name,
      kg: Number(newIngredient.kg),
      pricePerKg: newIngredient.price,
      color: newIngredient.color
    };
    setIngredients([...ingredients, newItem]);

    axios.post('https://josam-farm-api.onrender.com/api/inventory/add', {
      ingredient: newIngredient.name,
      quantityKg: 0 
    }).catch(console.error);

    setNewIngredient({ name: '', kg: '', price: '', color: '#000000' });
  };

  const openEditModal = (index: number) => {
    setEditingIndex(index);
    setEditForm({ 
      kg: String(ingredients[index].kg), 
      price: String(ingredients[index].pricePerKg) 
    });
  };

  const saveEditedIngredient = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingIndex === null) return;

    const updated = ingredients.map((ing, idx) => {
      if (idx === editingIndex) {
        return {
          ...ing,
          kg: Number(editForm.kg),
          pricePerKg: editForm.price,
        };
      }
      return ing;
    });

    setIngredients(updated);
    setEditingIndex(null);
  };

  const getSuggestion = async () => {
    try {
      const response = await axios.post('https://josam-farm-api.onrender.com/api/suggest-formula', {
        stage: suggestionStage
      });
      setSuggestionResult(response.data);

      const suggestedMix = response.data.formula;
      const updatedIngredients = ingredients.map((ing: any) => {
        const kgAmount = suggestedMix[ing.name] || 0;
        return { ...ing, kg: kgAmount };
      });
      setIngredients(updatedIngredients);

    } catch (error) {
      console.error(error);
      alert("Failed to get suggestion from API.");
    }
  };

  const analyzeCurrentMix = async () => {
    if (!analytics || analytics.error) {
      alert("Please select a pig at the top of the page first so the agent knows its age!");
      return;
    }

    try {
      const response = await axios.post('https://josam-farm-api.onrender.com/api/analyze-mix', {
        pigAge: analytics.ageInDays,
        numPigs: numPigs,
        ingredients: ingredients.filter(i => i.kg > 0)
      });
      setMixAnalysis(response.data);
    } catch (error) {
      console.error(error);
      alert("Failed to analyze mix.");
    }
  };

  const calculateAnalytics = (pigId: string) => {
    setSelectedPigId(pigId);
    if (!pigId) return setAnalytics(null);

    const pigLogs = logs
      .filter(log => log.pigId === pigId)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    if (pigLogs.length < 2) {
      setAnalytics({ error: "Need at least 2 weight logs to calculate growth." });
      return;
    }

    const pig = pigs.find(p => p.id === pigId);
    const ageInDays = Math.floor((new Date().getTime() - new Date(pig.birthDate).getTime()) / (1000 * 3600 * 24));
    const firstLog = pigLogs[0];
    const lastLog = pigLogs[pigLogs.length - 1];
    const totalWeightGain = lastLog.weightKg - firstLog.weightKg;
    const daysBetween = Math.floor((new Date(lastLog.date).getTime() - new Date(firstLog.date).getTime()) / (1000 * 3600 * 24));
    
    const adgGrams = daysBetween > 0 ? ((totalWeightGain / daysBetween) * 1000) : 0;
    const estimatedTotalFeedConsumed = daysBetween * 2.0; 
    const fcr = totalWeightGain > 0 ? (estimatedTotalFeedConsumed / totalWeightGain) : 0;

    let suggestedFeedType = "Unknown";
    let suggestedDailyAmount = "0 kg";

    if (ageInDays >= 50 && ageInDays <= 60) { suggestedFeedType = "Starter / Weaner"; suggestedDailyAmount = "0.65 – 0.75 kg"; } 
    else if (ageInDays > 60 && ageInDays <= 80) { suggestedFeedType = "Grower"; suggestedDailyAmount = "0.9 – 1.5 kg"; } 
    else if (ageInDays > 80 && ageInDays <= 110) { suggestedFeedType = "Grower / Finisher"; suggestedDailyAmount = "1.6 – 2.2 kg"; } 
    else if (ageInDays > 110 && ageInDays <= 140) { suggestedFeedType = "Finisher"; suggestedDailyAmount = "2.2 – 2.8 kg"; } 
    else if (ageInDays > 140) { suggestedFeedType = "Finisher"; suggestedDailyAmount = "2.8 – 3.0 kg"; }

    setAnalytics({
      pigTag: pig.tagNumber, ageInDays, currentWeight: lastLog.weightKg,
      adgGrams: adgGrams.toFixed(0), fcr: fcr.toFixed(2), suggestedFeedType, suggestedDailyAmount
    });
  };

  let totalSuggestedKg = 0;
  if (suggestionResult && suggestionResult.formula) {
    totalSuggestedKg = Object.keys(suggestionResult.formula).reduce((sum, key) => {
      return sum + Number(suggestionResult.formula[key]);
    }, 0);
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Feed Analytics & Formulation</h1>
      </div>

      <div className="card" style={{ marginBottom: '20px' }}>
        <label style={{ fontWeight: 'bold', marginRight: '15px' }}>Select a Pig to Analyze:</label>
        <select onChange={(e) => calculateAnalytics(e.target.value)} value={selectedPigId} style={{ padding: '10px', minWidth: '250px', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-main)', color: 'var(--text-main)' }}>
          <option value="">-- Choose a Weaned Pig --</option>
          {pigs.map(p => <option key={p.id} value={p.id}>{p.tagNumber} ({p.breed})</option>)}
        </select>
      </div>

      {analytics && analytics.error && <div className="card" style={{ backgroundColor: '#fef2f2', color: '#b91c1c' }}><p>{analytics.error}</p></div>}

      {analytics && !analytics.error && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '20px' }}>
            <div className="card" style={{ textAlign: 'center', borderTop: '4px solid #3b82f6' }}><h3 style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Current Age</h3><p style={{ fontSize: '2rem', fontWeight: 'bold' }}>{analytics.ageInDays} Days</p></div>
            <div className="card" style={{ textAlign: 'center', borderTop: '4px solid #10b981' }}><h3 style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Current Weight</h3><p style={{ fontSize: '2rem', fontWeight: 'bold' }}>{analytics.currentWeight} kg</p></div>
            <div className="card" style={{ textAlign: 'center', borderTop: '4px solid #f59e0b' }}><h3 style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Avg Daily Gain (ADG)</h3><p style={{ fontSize: '2rem', fontWeight: 'bold' }}>{analytics.adgGrams} g/day</p><p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Target: 700-900g</p></div>
            <div className="card" style={{ textAlign: 'center', borderTop: '4px solid #8b5cf6' }}><h3 style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Feed Conv. Ratio (FCR)</h3><p style={{ fontSize: '2rem', fontWeight: 'bold' }}>{analytics.fcr}</p><p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Target: 2.2 - 2.6</p></div>
          </div>

          <div className="card" style={{ backgroundColor: 'rgba(59, 130, 246, 0.05)', borderLeft: '5px solid #3b82f6', marginBottom: '20px' }}>
            <h2 style={{ fontSize: '1.2rem', marginBottom: '10px' }}>🤖 System Agent: Standard Feed Suggestion</h2>
            <p>Based on this pig's age of <strong>{analytics.ageInDays} days</strong>, the system recommends:</p>
            <ul style={{ marginTop: '10px', marginLeft: '20px', fontSize: '1.1rem' }}>
              <li>Feed Type: <strong>{analytics.suggestedFeedType}</strong></li>
              <li>Daily Amount: <strong>{analytics.suggestedDailyAmount}</strong></li>
            </ul>
          </div>
        </>
      )}

      {/* AGENT 1 SUGGESTION */}
      <div className="card" style={{ backgroundColor: 'rgba(16, 185, 129, 0.05)', borderLeft: '5px solid #22c55e', marginBottom: '20px' }}>
        <h2 style={{ fontSize: '1.2rem', marginBottom: '15px' }}>🤖 System Agent: Get an Automated Formula</h2>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <select value={suggestionStage} onChange={(e) => setSuggestionStage(e.target.value)} style={{ padding: '8px', borderRadius: '4px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-main)', color: 'var(--text-main)' }}>
            <option value="Starter">Starter (High Protein)</option>
            <option value="Grower">Grower (Medium Protein)</option>
            <option value="Finisher">Finisher (Lower Protein)</option>
          </select>
          <button onClick={getSuggestion} className="btn btn-primary" style={{ backgroundColor: '#22c55e' }}>
            Suggest Formula
          </button>
        </div>

        {suggestionResult && (
          <div style={{ marginTop: '20px', padding: '15px', backgroundColor: 'var(--bg-card)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
            <h3 style={{ marginBottom: '10px' }}>Suggested Formula ({suggestionStage})</h3>
            <p>Target CP: {suggestionResult.targetCp}% | Calculated CP: {suggestionResult.calculatedCp}%</p>
            <p style={{ color: parseFloat(suggestionResult.calculatedCp) >= suggestionResult.targetCp ? 'green' : 'red', fontWeight: 'bold' }}>
              {parseFloat(suggestionResult.calculatedCp) >= suggestionResult.targetCp ? "✅ High Quality Mix" : "⚠️ Below Quality Target"}
            </p>
            <ul style={{ listStyle: 'none', padding: 0, marginTop: '10px' }}>
              {Object.keys(suggestionResult.formula).map((name) => (
                <li key={name} style={{ padding: '5px 0', borderBottom: '1px solid var(--border-color)' }}>
                  <strong>{name}:</strong> {suggestionResult.formula[name]} kg
                </li>
              ))}
              <li style={{ padding: '10px 0', fontWeight: 'bold', color: '#2563eb' }}>
                Total: {totalSuggestedKg} kg
              </li>
            </ul>
          </div>
        )}
      </div>

      {/* MANUAL FORMULATION */}
      <div className="card">
        <h2 style={{ fontSize: '1.2rem', marginBottom: '20px' }}>Manual Formulation & Market Prices</h2>
        
        {/* CHART */}
        <div style={{ width: '100%', height: '250px', marginBottom: '20px' }}>
          <ResponsiveContainer>
            <PieChart>
              <Pie 
                data={ingredients.filter(i => Number(i.kg) > 0)} 
                cx="50%" 
                cy="50%" 
                innerRadius={60} 
                outerRadius={80} 
                paddingAngle={5} 
                dataKey="kg" 
                label={({ name, percent }) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
              >
                {ingredients.filter(i => Number(i.kg) > 0).map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value: any) => `${value} kg`} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <table className="data-table" style={{ fontSize: '0.9rem' }}>
          <thead>
            <tr>
              <th>Ingredient</th>
              <th>Kg (per 100kg)</th>
              <th>Price/Kg (KES)</th>
              <th>Total Cost (KES)</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {ingredients.map((ing, index) => (
              <tr key={index}>
                <td>{ing.name}</td>
                <td>{ing.kg} kg</td>
                <td>
                  <input 
                    type="text" 
                    value={ing.pricePerKg} 
                    onChange={(e) => handlePriceChange(index, e.target.value)}
                    style={{ width: '80px', padding: '5px', border: '1px solid var(--border-color)', borderRadius: '4px', backgroundColor: 'var(--bg-main)', color: 'var(--text-main)' }}
                  />
                </td>
                <td><strong>KSh {(ing.kg * (Number(ing.pricePerKg) || 0)).toLocaleString()}</strong></td>
                <td>
                  <div style={{ display: 'flex', gap: '5px' }}>
                    <button onClick={() => openEditModal(index)} style={{ background: '#3b82f6', color: 'white', border: 'none', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' }}>
                      Edit
                    </button>
                    <button onClick={() => removeIngredient(index)} style={{ background: '#ef4444', color: 'white', border: 'none', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' }}>
                      Remove
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            <tr style={{ backgroundColor: 'var(--bg-main)', fontWeight: 'bold' }}>
              <td colSpan={3} style={{ textAlign: 'right' }}>Total:</td>
              <td>KSh {ingredients.reduce((total, ing) => total + (ing.kg * (Number(ing.pricePerKg) || 0)), 0).toLocaleString()}</td>
              <td></td>
            </tr>
          </tbody>
        </table>

        {/* ADD NEW INGREDIENT */}
        <div style={{ marginTop: '30px', padding: '20px', backgroundColor: 'var(--bg-main)', borderRadius: '8px', border: '1px dashed var(--border-color)' }}>
          <h3 style={{ fontSize: '1rem', marginBottom: '15px' }}>Add New Ingredient</h3>
          <form onSubmit={addIngredient} style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
            <input type="text" placeholder="Name (e.g. Sunflower)" value={newIngredient.name} onChange={e => setNewIngredient({...newIngredient, name: e.target.value})} required style={{ padding: '8px', borderRadius: '4px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-card)', color: 'var(--text-main)' }} />
            <input type="number" placeholder="Kg" value={newIngredient.kg} onChange={e => setNewIngredient({...newIngredient, kg: e.target.value})} required style={{ padding: '8px', width: '80px', borderRadius: '4px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-card)', color: 'var(--text-main)' }} />
            <input type="text" placeholder="Price/Kg" value={newIngredient.price} onChange={e => setNewIngredient({...newIngredient, price: e.target.value})} required style={{ padding: '8px', width: '100px', borderRadius: '4px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-card)', color: 'var(--text-main)' }} />
            <input type="color" value={newIngredient.color} onChange={e => setNewIngredient({...newIngredient, color: e.target.value})} style={{ width: '40px', height: '35px', padding: '0', border: 'none', cursor: 'pointer' }} title="Pick color" />
            <button type="submit" className="btn btn-primary" style={{ padding: '8px 16px' }}>Add</button>
          </form>
        </div>

        {/* HELPER AGENT */}
        <div style={{ marginTop: '30px', padding: '20px', backgroundColor: '#fffbeb', borderRadius: '8px', border: '1px solid #fcd34d' }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '10px', color: '#b45309' }}>🤖 Smart Automated Agent: Analyze my feed</h3>
          
          <div style={{ display: 'flex', gap: '15px', alignItems: 'flex-end', marginBottom: '15px', flexWrap: 'wrap' }}>
            <div>
              <label style={{ fontSize: '0.9rem', display: 'block', marginBottom: '5px', color: 'var(--text-main)' }}>Number of Pigs in this group:</label>
              <input 
                type="number" 
                min="1"
                value={numPigs} 
                onChange={(e) => setNumPigs(Number(e.target.value))} 
                style={{ padding: '8px', width: '100px', borderRadius: '4px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-main)', color: 'var(--text-main)' }}
              />
            </div>
            <button 
              onClick={analyzeCurrentMix} 
              className="btn btn-primary" 
              style={{ backgroundColor: analytics ? '#f59e0b' : '#ccc', cursor: analytics ? 'pointer' : 'not-allowed', height: '38px' }}
              disabled={!analytics || !!analytics.error}
            >
              Analyze My Feed for {analytics ? analytics.pigTag : '...'}
            </button>
          </div>

          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '15px' }}>
            {analytics && !analytics.error 
              ? `The agent will analyze your current mix for ${numPigs} pig(s) at the age of ${analytics.ageInDays} days.`
              : "⚠️ Please select a pig at the top of the page to enable analysis."}
          </p>

          {mixAnalysis && (
            <div style={{ marginTop: '20px', padding: '15px', backgroundColor: 'var(--bg-card)', borderRadius: '8px', borderLeft: `5px solid ${mixAnalysis.status === 'GOOD' ? '#10b981' : mixAnalysis.status === 'WARNING' ? '#f59e0b' : '#ef4444'}` }}>
              
              <h4 style={{ fontSize: '1.2rem', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-main)' }}>
                {mixAnalysis.status === 'GOOD' ? '✅ Great Mix!' : mixAnalysis.status === 'WARNING' ? '⚠️ Needs Adjustment' : '❌ Poor Mix'}
                <span style={{ fontSize: '0.9rem', fontWeight: 'normal', color: 'var(--text-muted)' }}>
                  (Target Stage: {mixAnalysis.stage})
                </span>
              </h4>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '10px', marginBottom: '15px', marginTop: '15px' }}>
                <div style={{ background: 'var(--bg-main)', padding: '10px', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Your Mix CP</p>
                  <p style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--text-main)' }}>{mixAnalysis.scaledCp}% <span style={{fontSize: '0.8rem', color: 'var(--text-muted)'}}>/ Target: {mixAnalysis.targetCp}%</span></p>
                </div>
                <div style={{ background: 'var(--bg-main)', padding: '10px', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Feed Needed / Pig / Day</p>
                  <p style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--text-main)' }}>{mixAnalysis.dailyFeedPerPig} kg</p>
                </div>
                <div style={{ background: 'var(--bg-main)', padding: '10px', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Total Daily Feed Needed</p>
                  <p style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--text-main)' }}>{mixAnalysis.totalDailyFeedNeeded} kg</p>
                </div>
                <div style={{ background: 'var(--bg-main)', padding: '10px', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>This Batch Will Last</p>
                  <p style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--text-main)' }}>{mixAnalysis.batchLastsDays} Days</p>
                </div>
              </div>

              <div style={{ background: 'var(--bg-main)', padding: '15px', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
                <h5 style={{ fontWeight: 'bold', marginBottom: '10px', color: 'var(--text-main)' }}>Agent's Recommendations:</h5>
                <ul style={{ paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px', color: 'var(--text-main)' }}>
                  {mixAnalysis.advice.map((tip: string, index: number) => (
                    <li key={index} style={{ lineHeight: '1.5' }}>{tip}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* EDIT MODAL */}
      {editingIndex !== null && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div style={{ background: 'var(--bg-card)', padding: '30px', borderRadius: '12px', width: '400px', color: 'var(--text-main)' }}>
            <h2 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>Adjust {ingredients[editingIndex].name}</h2>
            
            <form onSubmit={saveEditedIngredient}>
              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Quantity (Kg per 100kg bag):</label>
                <input 
                  type="number" 
                  value={editForm.kg} 
                  onChange={(e) => setEditForm({ ...editForm, kg: e.target.value })} 
                  required 
                  style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-main)', color: 'var(--text-main)' }}
                />
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Price per Kg (KES):</label>
                <input 
                  type="text" 
                  value={editForm.price} 
                  onChange={(e) => setEditForm({ ...editForm, price: e.target.value })} 
                  required 
                  style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-main)', color: 'var(--text-main)' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button type="button" onClick={() => setEditingIndex(null)} style={{ padding: '8px 16px', background: '#ccc', color: '#333', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ padding: '8px 16px' }}>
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