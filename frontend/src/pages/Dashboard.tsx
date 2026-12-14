import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { LanguageContext } from '../LanguageContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface UserData {
  name: string;
  role: string;
}

export default function Dashboard() {
  useContext(LanguageContext);
  
  const [stats, setStats] = useState({
    activePigs: 0,
    litters: 0,
    netProfit: 0
  });

  const [alerts, setAlerts] = useState<any[]>([]);
  const [recentTransactions, setRecentTransactions] = useState<any[]>([]);
  const [chartData, setChartData] = useState<any[]>([]);

  const userStr = localStorage.getItem('user');
  const user: UserData | null = userStr ? JSON.parse(userStr) : null;
  const isFarmer = user?.role === 'FARMER';

  useEffect(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    axios.get('https://josam-farm-api.onrender.com/api/pigs').then(res => {
      const pigs = res.data;
      const active = pigs.filter((p: any) => p.status === 'ACTIVE');
      
      setStats(prev => ({ ...prev, activePigs: active.length }));

      const newAlerts: any[] = [];

      active.forEach((pig: any) => {
        if (pig.gender === 'FEMALE' && pig.breedingStatus === 'SERVED' && pig.breedingDate) {
          const servedDate = new Date(pig.breedingDate);
          const diffDays = Math.floor((today.getTime() - servedDate.getTime()) / (1000 * 3600 * 24));
          
          if (diffDays >= 18 && diffDays <= 22) {
            newAlerts.push({ 
              type: 'warning', 
              message: `${pig.tagNumber} is on Day ${diffDays}. Check for heat today!`, 
              link: '/breeding' 
            });
          }
        }

        if (pig.gender === 'FEMALE' && pig.breedingStatus === 'PREGNANT' && pig.breedingDate) {
          const servedDate = new Date(pig.breedingDate);
          const diffDays = Math.floor((today.getTime() - servedDate.getTime()) / (1000 * 3600 * 24));
          
          if (diffDays >= 110) {
            newAlerts.push({ 
              type: 'urgent', 
              message: `${pig.tagNumber} is due to farrow in ${114 - diffDays} days! Prepare the farrowing pen.`, 
              link: '/breeding' 
            });
          }
        }
      });

      axios.get('https://josam-farm-api.onrender.com/api/health').then(healthRes => {
        healthRes.data.forEach((record: any) => {
          if (record.withdrawalDate) {
            const withdrawalDate = new Date(record.withdrawalDate);
            if (withdrawalDate > today) {
              newAlerts.push({ 
                type: 'danger', 
                message: `${record.pig?.tagNumber || 'Pen/Litter'} is under withdrawal. Cannot sell until ${withdrawalDate.toLocaleDateString()}.`, 
                link: '/health' 
              });
            }
          }
        });
        setAlerts(newAlerts);
      }).catch(console.error);
      
    }).catch(console.error);

    axios.get('https://josam-farm-api.onrender.com/api/litters').then(res => {
      setStats(prev => ({ ...prev, litters: res.data.length }));
    }).catch(console.error);

    if (isFarmer) {
      axios.get('https://josam-farm-api.onrender.com/api/transactions').then(res => {
        const transactions = res.data;
        const income = transactions.filter((t: any) => t.type === 'INCOME').reduce((sum: number, t: any) => sum + t.amount, 0);
        const expenses = transactions.filter((t: any) => t.type === 'EXPENSE').reduce((sum: number, t: any) => sum + t.amount, 0);
        
        setStats(prev => ({ ...prev, netProfit: income - expenses }));
        setRecentTransactions(transactions.slice(0, 4)); 

        const monthlyData: any = {};
        transactions.forEach((t: any) => {
          const month = new Date(t.date).toLocaleString('default', { month: 'short', year: '2-digit' });
          if (!monthlyData[month]) {
            monthlyData[month] = { name: month, Income: 0, Expenses: 0 };
          }
          if (t.type === 'INCOME') {
            monthlyData[month].Income += t.amount;
          } else {
            monthlyData[month].Expenses += t.amount;
          }
        });

        const chartArray = Object.values(monthlyData);
        setChartData(chartArray);
      }).catch(console.error);
    }

  }, [isFarmer]);

  // Determine greeting based on time of day
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <div>
      {/* HEADER */}
      <div className="page-header">
        <p className="page-kicker">YOUR FARM TODAY</p>
        <h1 className="page-title" style={{ fontSize: '2.5rem' }}>
          {greeting}, {user?.name?.split(' ')[0] || 'Farmer'}
        </h1>
        <p className="page-subtitle">
          Pick up where you left off. Here is what needs your attention today.
        </p>
      </div>

      {/* ALERTS */}
      {alerts.length > 0 && (
        <div style={{ 
          backgroundColor: 'rgba(245, 184, 67, 0.1)', 
          borderLeft: '4px solid #f5b843', 
          borderRadius: '12px',
          padding: '20px',
          marginBottom: '30px' 
        }}>
          <h2 style={{ fontSize: '1.1rem', marginBottom: '15px', color: '#f5b843', display: 'flex', alignItems: 'center', gap: '8px' }}>
            ⚠️ Action Required Today
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {alerts.map((alert, index) => (
              <div key={index} style={{ 
                padding: '14px 18px', 
                borderRadius: '8px', 
                backgroundColor: 'var(--bg-card)', 
                border: '1px solid var(--border)', 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center' 
              }}>
                <span style={{ fontWeight: '500', color: 'var(--text-main)' }}>{alert.message}</span>
                <Link to={alert.link} style={{ color: 'var(--accent)', fontWeight: '600', textDecoration: 'none', fontSize: '0.9rem' }}>
                  View →
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* STAT CARDS */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '30px' }}>
        
        <Link to="/breeding" style={{ textDecoration: 'none' }}>
          <div className="card" style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <h3 style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: '600' }}>Active Pigs</h3>
            <p style={{ fontSize: '2.5rem', fontWeight: '800', color: 'var(--text-main)', margin: 0 }}>{stats.activePigs}</p>
            <span className="chip chip-blue" style={{ alignSelf: 'flex-start', marginTop: '8px' }}>Go to Breeding →</span>
          </div>
        </Link>
        
        <Link to="/breeding" style={{ textDecoration: 'none' }}>
          <div className="card" style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <h3 style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: '600' }}>Total Litters</h3>
            <p style={{ fontSize: '2.5rem', fontWeight: '800', color: 'var(--text-main)', margin: 0 }}>{stats.litters}</p>
            <span className="chip chip-amber" style={{ alignSelf: 'flex-start', marginTop: '8px' }}>Go to Breeding →</span>
          </div>
        </Link>

        {isFarmer && (
          <Link to="/finance" style={{ textDecoration: 'none' }}>
            <div className="card" style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <h3 style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: '600' }}>Net Profit</h3>
              <p style={{ fontSize: '2.5rem', fontWeight: '800', color: stats.netProfit >= 0 ? '#22c55e' : '#ef4444', margin: 0 }}>
                KSh {stats.netProfit.toLocaleString()}
              </p>
              <span className={`chip ${stats.netProfit >= 0 ? 'chip-green' : 'chip-red'}`} style={{ alignSelf: 'flex-start', marginTop: '8px' }}>Go to Finances →</span>
            </div>
          </Link>
        )}
      </div>

      {/* MAIN GRID */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '24px', marginBottom: '30px' }}>
        
        {/* CHART */}
        {isFarmer && chartData.length > 0 && (
          <div className="card">
            <h2 style={{ fontSize: '1.2rem', marginBottom: '20px', fontWeight: '700' }}>Monthly Financial Overview</h2>
            <div style={{ width: '100%', height: '300px' }}>
              <ResponsiveContainer>
                <BarChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                  <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} tickFormatter={(value) => `KSh ${value/1000}k`} />
                  <Tooltip 
                    formatter={(value: any) => `KSh ${Number(value).toLocaleString()}`}
                    contentStyle={{ backgroundColor: 'var(--bg-card)', borderRadius: '8px', border: '1px solid var(--border)', color: 'var(--text-main)' }}
                    itemStyle={{ color: 'var(--text-main)' }}
                  />
                  <Legend wrapperStyle={{ paddingTop: '20px' }} />
                  <Bar dataKey="Income" fill="#22c55e" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Expenses" fill="#ef4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* QUICK LINKS */}
        <div className="card">
          <h2 style={{ fontSize: '1.2rem', marginBottom: '20px', fontWeight: '700' }}>Quick Actions</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <Link to="/feeding" style={{ textDecoration: 'none' }}>
              <div style={{ padding: '16px', borderRadius: '10px', backgroundColor: 'rgba(34, 197, 94, 0.1)', color: '#22c55e', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px' }}>
                ⚖️ Log Weight
              </div>
            </Link>
            <Link to="/health" style={{ textDecoration: 'none' }}>
              <div style={{ padding: '16px', borderRadius: '10px', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px' }}>
                💉 Log Health
              </div>
            </Link>
            <Link to="/feed-analytics" style={{ textDecoration: 'none' }}>
              <div style={{ padding: '16px', borderRadius: '10px', backgroundColor: 'rgba(139, 92, 246, 0.1)', color: '#8b5cf6', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px' }}>
                🧪 Feed Formula
              </div>
            </Link>
            {isFarmer ? (
              <Link to="/bookings" style={{ textDecoration: 'none' }}>
                <div style={{ padding: '16px', borderRadius: '10px', backgroundColor: 'rgba(245, 184, 67, 0.1)', color: '#f5b843', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  🛒 Bookings
                </div>
              </Link>
            ) : (
              <Link to="/breeding" style={{ textDecoration: 'none' }}>
                <div style={{ padding: '16px', borderRadius: '10px', backgroundColor: 'rgba(100, 116, 139, 0.1)', color: '#64748b', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  🐖 Breeding
                </div>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* RECENT ACTIVITY / TASKS */}
      {isFarmer ? (
        <div className="card">
          <h2 style={{ fontSize: '1.2rem', marginBottom: '20px', fontWeight: '700' }}>Recent Finances</h2>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {recentTransactions.length === 0 ? <p style={{ color: 'var(--text-muted)' }}>No recent transactions.</p> : null}
            {recentTransactions.map((t: any) => (
              <li key={t.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '14px 0', borderBottom: '1px solid var(--border)' }}>
                <span style={{ color: 'var(--text-main)', fontWeight: '500' }}>{t.category}</span>
                <span style={{ fontWeight: '700', color: t.type === 'INCOME' ? '#22c55e' : '#ef4444' }}>
                  {t.type === 'INCOME' ? '+' : '-'} KSh {t.amount.toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="card" style={{ borderLeft: '4px solid #22c55e' }}>
          <h2 style={{ fontSize: '1.2rem', marginBottom: '15px', fontWeight: '700' }}>My Daily Tasks</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '15px' }}>As a farm worker, your focus is on animal care and daily logging.</p>
          <ul style={{ paddingLeft: '20px', color: 'var(--text-main)', display: 'flex', flexDirection: 'column', gap: '10px', margin: 0 }}>
            <li>Log morning and evening weights.</li>
            <li>Check the health alerts above.</li>
            <li>Record any vaccinations or treatments.</li>
            <li>Ensure pens are clean and water is flowing.</li>
          </ul>
        </div>
      )}
    </div>
  );
}