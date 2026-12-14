import { useState, useEffect } from 'react';
import axios from 'axios';

export default function Bookings() {
  const [bookings, setBookings] = useState<any[]>([]);

  const fetchBookings = () => {
    axios.get('https://josam-farm-api.onrender.com/api/bookings')
      .then(res => setBookings(res.data))
      .catch(console.error);
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const updateStatus = (id: string, newStatus: string) => {
    if (window.confirm(`Mark this booking as ${newStatus}?`)) {
      axios.put(`https://josam-farm-api.onrender.com/api/bookings/${id}/status`, { status: newStatus })
        .then(() => fetchBookings())
        .catch(console.error);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Customer Bookings</h1>
        <p style={{ color: '#64748b' }}>Manage requests from customers who want to buy your pigs.</p>
      </div>

      {bookings.length === 0 ? (
        <div className="card">
          <p>No bookings yet. When a customer books a pig from your storefront, it will appear here.</p>
        </div>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Customer</th>
              <th>Phone</th>
              <th>Pig Requested</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((b: any) => (
              <tr key={b.id}>
                <td>{new Date(b.date).toLocaleDateString()}</td>
                <td><strong>{b.customerName}</strong></td>
                <td>{b.customerPhone}</td>
                <td>
                  {b.pig?.tagNumber} <br/>
                  <span style={{ fontSize: '0.8rem', color: '#10b981', fontWeight: 'bold' }}>
                    KSh {b.pig?.price?.toLocaleString() || 'N/A'}
                  </span>
                </td>
                <td>
                  <span style={{
                    padding: '4px 8px', borderRadius: '4px', fontSize: '0.8rem', fontWeight: 'bold',
                    background: b.status === 'CONFIRMED' ? '#d1fae5' : b.status === 'CANCELLED' ? '#fee2e2' : '#fef3c7',
                    color: b.status === 'CONFIRMED' ? '#065f46' : b.status === 'CANCELLED' ? '#991b1b' : '#92400e'
                  }}>
                    {b.status}
                  </span>
                </td>
                <td>
                  {b.status === 'PENDING' && (
                    <div style={{ display: 'flex', gap: '5px' }}>
                      <button onClick={() => updateStatus(b.id, 'CONFIRMED')} style={{ background: '#10b981', color: 'white', border: 'none', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' }}>Confirm</button>
                      <button onClick={() => updateStatus(b.id, 'CANCELLED')} style={{ background: '#ef4444', color: 'white', border: 'none', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' }}>Cancel</button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}