import { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import logoImg from '../assets/Gemini_Generated_Image_slych7slych7slyc.jpeg'; // IMPORTING YOUR LOGO

const API = 'https://josam-farm-api.onrender.com/api';

const FAQS = [
  { q: "How do I pay for the pig?", a: "Once you submit a booking, our farm manager will call you to confirm the details. Payment is usually done via M-Pesa or bank transfer before the pig is released." },
  { q: "Do you deliver the pigs?", a: "We offer delivery within a 50km radius for a small transport fee. For further distances, we can help you arrange a trusted livestock transport service." },
  { q: "Are the pigs vaccinated?", a: "Yes, all our pigs are raised with strict veterinary care. They are fully vaccinated and dewormed according to the farm's health schedule." },
];

export default function Storefront() {
  const [pigs, setPigs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Booking Modal State
  const [selectedPig, setSelectedPig] = useState<any>(null);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [bookingStatus, setBookingStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  
  // FAQ State
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  useEffect(() => {
    axios.get(`${API}/pigs`)
      .then(res => {
        const forSale = res.data.filter((p: any) => p.isForSale && p.status === 'ACTIVE');
        setPigs(forSale);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    setBookingStatus('submitting');
    setErrorMessage('');

    axios.post(`${API}/bookings`, {
      customerName,
      customerPhone,
      pigId: selectedPig.id
    })
      .then(() => {
        setBookingStatus('success');
      })
      .catch(err => {
        setBookingStatus('error');
        setErrorMessage(err.response?.data?.error || "Failed to book. The pig might already be booked.");
      });
  };

  const closeModal = () => {
    setSelectedPig(null);
    setCustomerName('');
    setCustomerPhone('');
    setBookingStatus('idle');
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-main)' }}>
        <h2 style={{ color: 'var(--text-main)' }}>Loading Storefront...</h2>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-main)', paddingBottom: '60px', fontFamily: 'Inter, sans-serif' }}>
      
      {/* STICKY NAVIGATION */}
      <nav style={{ position: 'sticky', top: 0, zIndex: 100, background: 'var(--bg-card)', borderBottom: '1px solid var(--border)', padding: '16px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '1.4rem', fontWeight: '900', color: 'var(--text-main)', letterSpacing: '-0.5px' }}>
          <img src={logoImg} alt="JOSAM Logo" style={{ width: '50px', height: '50px', borderRadius: '10px', objectFit: 'cover' }} />
          JOSAM<span style={{ color: '#d97706' }}>PIGS</span>
        </div>
        <div style={{ display: 'flex', gap: '30px', alignItems: 'center' }}>
          <a href="#available" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontWeight: '600', fontSize: '0.95rem' }}>Available</a>
          <a href="#faq" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontWeight: '600', fontSize: '0.95rem' }}>FAQ</a>
          <a href="#contact" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontWeight: '600', fontSize: '0.95rem' }}>Contact</a>
        </div>
      </nav>

      {/* HERO HEADER SECTION */}
      <div style={{
        background: 'linear-gradient(135deg, #064e3b 0%, #166534 100%)',
        padding: '100px 20px 120px',
        textAlign: 'center',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{ position: 'absolute', top: '-50px', right: '-50px', width: '300px', height: '300px', background: 'rgba(217, 119, 6, 0.15)', filter: 'blur(80px)', borderRadius: '50%' }}></div>
        
        <h1 style={{ fontSize: '3.5rem', fontWeight: '900', color: '#ffffff', marginBottom: '15px', letterSpacing: '-0.03em', position: 'relative', zIndex: 1 }}>
          Premium Farm-Raised Pigs
        </h1>
        <p style={{ color: '#bbf7d0', fontSize: '1.2rem', maxWidth: '600px', margin: '0 auto', fontWeight: '500', position: 'relative', zIndex: 1 }}>
          Healthy, well-cared-for pigs ready for your farm or table. Book online and we will call you to confirm.
        </p>
      </div>

      {/* TRUST BADGES (Overlapping the hero) */}
      <div style={{ maxWidth: '1000px', margin: '-50px auto 50px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', position: 'relative', zIndex: 10, padding: '0 20px' }}>
        {[
          { icon: '🛡️', title: 'Healthy Stock', desc: 'Vaccinated & Dewormed' },
          { icon: '📞', title: 'Fast Booking', desc: 'Direct line to the farmer' },
          { icon: '🚚', title: 'Local Delivery', desc: 'Available on request' },
        ].map((badge, i) => (
          <div key={i} className="card" style={{ padding: '24px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', background: 'var(--bg-card)' }}>
            <div style={{ fontSize: '2.5rem' }}>{badge.icon}</div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '800', margin: 0, color: 'var(--text-main)' }}>{badge.title}</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', margin: 0 }}>{badge.desc}</p>
          </div>
        ))}
      </div>

      {/* PRODUCT GRID */}
      <div id="available" style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '30px' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: '800', margin: 0, color: 'var(--text-main)' }}>Available Livestock</h2>
          <span style={{ color: 'var(--text-muted)', fontWeight: '600' }}>{pigs.length} pigs available</span>
        </div>
        
        {pigs.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '60px 20px', background: 'var(--bg-card)' }}>
            <div style={{ fontSize: '3rem', marginBottom: '15px' }}>🐖</div>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '10px' }}>No pigs currently for sale</h2>
            <p style={{ color: 'var(--text-muted)' }}>Please check back later!</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '30px' }}>
            {pigs.map(pig => (
              <div 
                key={pig.id} 
                className="card" 
                style={{ 
                  padding: 0, 
                  overflow: 'hidden', 
                  transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                  cursor: 'pointer',
                  border: '1px solid var(--border)',
                  background: 'var(--bg-card)'
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.transform = 'translateY(-8px)';
                  e.currentTarget.style.boxShadow = '0 25px 50px -12px rgba(0,0,0,0.25)';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'var(--shadow)';
                }}
              >
                {/* Image Container */}
                <div style={{ height: '260px', backgroundColor: '#e2e8f0', position: 'relative' }}>
                  {pig.imageUrl ? (
                    <img 
                      src={`https://josam-farm-api.onrender.com${pig.imageUrl}`} 
                      alt={pig.tagNumber} 
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', fontSize: '5rem' }}>
                      🐖
                    </div>
                  )}
                  {/* Price Tag */}
                  <div style={{
                    position: 'absolute', bottom: '15px', right: '15px',
                    background: '#d97706', 
                    color: 'white', padding: '8px 20px', borderRadius: '30px',
                    fontWeight: '900', fontSize: '1.2rem', boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
                  }}>
                    KSh {pig.price?.toLocaleString()}
                  </div>
                </div>

                {/* Details Container */}
                <div style={{ padding: '28px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <h3 style={{ fontSize: '1.4rem', fontWeight: '900', margin: 0, color: 'var(--text-main)' }}>{pig.tagNumber}</h3>
                    <span className="chip chip-green" style={{ fontSize: '0.75rem', padding: '4px 10px' }}>{pig.gender}</span>
                  </div>
                  
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '24px', display: 'flex', gap: '20px', fontWeight: '500' }}>
                    <span>🧬 {pig.breed}</span>
                    <span>📍 {pig.penLocation || 'Farm'}</span>
                  </p>

                  <button 
                    onClick={() => setSelectedPig(pig)}
                    className="btn btn-primary" 
                    style={{ width: '100%', padding: '16px', fontSize: '1.05rem', fontWeight: 'bold', background: '#166534' }}
                  >
                    Book This Pig
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* FAQ SECTION */}
      <div id="faq" style={{ maxWidth: '800px', margin: '100px auto 0', padding: '0 20px' }}>
        <h2 style={{ fontSize: '2.2rem', fontWeight: '900', textAlign: 'center', marginBottom: '40px', color: 'var(--text-main)' }}>Frequently Asked Questions</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          {FAQS.map((faq, index) => (
            <div key={index} className="card" style={{ padding: 0, overflow: 'hidden', background: 'var(--bg-card)' }}>
              <button 
                onClick={() => setOpenFaq(openFaq === index ? null : index)}
                style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '24px', background: 'transparent', border: 'none', cursor: 'pointer', textAlign: 'left' }}
              >
                <span style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--text-main)' }}>{faq.q}</span>
                <span style={{ fontSize: '1.5rem', color: '#166534', transform: openFaq === index ? 'rotate(45deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }}>+</span>
              </button>
              <div style={{ 
                maxHeight: openFaq === index ? '200px' : '0', 
                overflow: 'hidden', 
                transition: 'max-height 0.3s ease',
                padding: openFaq === index ? '0 24px 24px' : '0 24px',
                color: 'var(--text-muted)',
                fontSize: '1rem',
                lineHeight: '1.6'
              }}>
                {faq.a}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* GOOGLE MAPS & CONTACT SECTION */}
      <div id="contact" style={{ maxWidth: '1100px', margin: '100px auto 0', padding: '0 20px' }}>
        <div className="card" style={{ padding: 0, overflow: 'hidden', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', background: 'var(--bg-card)' }}>
          
          <div style={{ padding: '50px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <h2 style={{ fontSize: '2.2rem', fontWeight: '900', marginBottom: '15px', color: 'var(--text-main)' }}>Visit the Farm</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '35px', lineHeight: '1.7', fontSize: '1.05rem' }}>
              Want to see the pigs in person before you buy? We welcome you to visit our farm. Give us a call to schedule a tour, or drop by during business hours.
            </p>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px', color: 'var(--text-main)', fontWeight: '600', fontSize: '1.05rem' }}>
                <div style={{ background: 'var(--bg-main)', padding: '12px', borderRadius: '50%', fontSize: '1.2rem' }}>📍</div> 
                JOSAM Pig Farm, Sagana, Kenya
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px', color: 'var(--text-main)', fontWeight: '600', fontSize: '1.05rem' }}>
                <div style={{ background: 'var(--bg-main)', padding: '12px', borderRadius: '50%', fontSize: '1.2rem' }}>📞</div> 
                +254 712 345 678
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px', color: 'var(--text-main)', fontWeight: '600', fontSize: '1.05rem' }}>
                <div style={{ background: 'var(--bg-main)', padding: '12px', borderRadius: '50%', fontSize: '1.2rem' }}>✉️</div> 
                sales@josamfarm.com
              </div>
            </div>
          </div>

          <div style={{ minHeight: '400px', width: '100%', height: '100%' }}>
            <iframe 
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d7979.090577961466!2d37.20208884044922!3d-0.6703009191527461!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x18289bfe9ed81c93%3A0x40f2971505aa8d9c!2sSagana!5e0!3m2!1sen!2ske!4v1796486042925!5m2!1sen!2ske" 
              width="100%" height="100%" style={{ border: 0, minHeight: '400px', filter: 'grayscale(0.2) contrast(1.1)' }} allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade"
            ></iframe>
          </div>

        </div>
      </div>

      {/* FOOTER */}
      <footer style={{ background: '#064e3b', color: '#bbf7d0', padding: '40px', textAlign: 'center', marginTop: '100px' }}>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px', marginBottom: '15px' }}>
          <img src={logoImg} alt="JOSAM Logo" style={{ width: '50px', height: '50px', borderRadius: '8px' }} />
          <span style={{ fontWeight: '800', fontSize: '1.2rem', color: '#ffffff' }}>JOSAM PIG FARM</span>
        </div>
        <p style={{ margin: 0 }}>© {new Date().getFullYear()} JOSAM PIG FARM. All rights reserved.</p>
        <Link to="/login" style={{ color: '#4ade80', textDecoration: 'none', fontSize: '0.85rem', marginTop: '10px', display: 'inline-block', opacity: 0.7 }}>
          Staff Portal
        </Link>
      </footer>

      {/* BOOKING MODAL */}
      {selectedPig && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
          backgroundColor: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(6px)',
          display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
        }}>
          <div style={{
            background: 'var(--bg-card)', padding: '40px', borderRadius: '20px',
            width: '100%', maxWidth: '450px', color: 'var(--text-main)',
            boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)', border: '1px solid var(--border)'
          }}>
            
            {bookingStatus === 'success' ? (
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '4rem', marginBottom: '15px' }}>🎉</div>
                <h2 style={{ fontSize: '1.5rem', marginBottom: '10px' }}>Booking Request Sent!</h2>
                <p style={{ color: 'var(--text-muted)', marginBottom: '25px' }}>
                  The farm owner has been notified. They will call you at <strong>{customerPhone}</strong> to confirm your purchase of <strong>{selectedPig.tagNumber}</strong>.
                </p>
                <button onClick={closeModal} className="btn btn-primary" style={{ width: '100%', background: '#166534' }}>
                  Back to Store
                </button>
              </div>
            ) : (
              <>
                <h2 style={{ marginBottom: '5px', fontSize: '1.5rem' }}>Reserve {selectedPig.tagNumber}</h2>
                <p style={{ color: 'var(--text-muted)', marginBottom: '25px', fontSize: '0.9rem' }}>
                  Price: <strong style={{ color: '#10b981' }}>KSh {selectedPig.price?.toLocaleString()}</strong>
                </p>

                {bookingStatus === 'error' && (
                  <div style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#ef4444', padding: '12px', borderRadius: '8px', marginBottom: '20px', fontSize: '0.9rem' }}>
                    {errorMessage}
                  </div>
                )}

                <form onSubmit={handleBook}>
                  <div style={{ marginBottom: '15px' }}>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600', fontSize: '0.9rem' }}>Your Full Name</label>
                    <input 
                      type="text" 
                      value={customerName} 
                      onChange={(e) => setCustomerName(e.target.value)} 
                      required 
                      placeholder="e.g. John Doe"
                    />
                  </div>

                  <div style={{ marginBottom: '25px' }}>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: '600', fontSize: '0.9rem' }}>Phone Number</label>
                    <input 
                      type="tel" 
                      value={customerPhone} 
                      onChange={(e) => setCustomerPhone(e.target.value)} 
                      required 
                      placeholder="e.g. 0712345678"
                    />
                  </div>

                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button type="button" onClick={closeModal} style={{ flex: 1, padding: '12px', background: 'transparent', color: 'var(--text-main)', border: '1px solid var(--border)', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>
                      Cancel
                    </button>
                    <button 
                      type="submit" 
                      disabled={bookingStatus === 'submitting'}
                      className="btn btn-primary" 
                      style={{ flex: 2, padding: '12px', background: '#166534' }}
                    >
                      {bookingStatus === 'submitting' ? 'Sending...' : 'Confirm Booking'}
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      )}

    </div>
  );
}