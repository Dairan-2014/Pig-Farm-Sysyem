import { useState, useEffect } from 'react';
import axios from 'axios';
import logoImg from '../assets/Gemini_Generated_Image_slych7slych7slyc.jpeg.jpeg';

const API = 'https://josam-farm-api.onrender.com/api';

const FAQS = [
  { q: "How do I pay for the pig?", a: "Once you submit a booking, our farm manager will call you to confirm the details. Payment is usually done via M-Pesa or bank transfer before the pig is released." },
  { q: "Do you deliver the pigs?", a: "We offer delivery within a 50km radius for a small transport fee. For further distances, we can help you arrange a trusted livestock transport service." },
  { q: "Are the pigs vaccinated?", a: "Yes, all our pigs are raised with strict veterinary care. They are fully vaccinated and dewormed according to the farm's health schedule." },
  { q: "What if I want to cancel a booking?", a: "You can cancel a booking by calling the farm directly. We hold booked pigs for up to 3 days before releasing them back to the general store." },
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
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#06120c' }}>
        <h2 style={{ color: '#f0fdf4', fontWeight: '600' }}>Loading Storefront...</h2>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: '#06120c', fontFamily: 'Inter, sans-serif', color: '#f0fdf4', overflowX: 'hidden' }}>
      
      {/* STICKY NAVIGATION */}
      <nav style={{ position: 'sticky', top: 0, zIndex: 100, background: 'rgba(10, 28, 19, 0.95)', backdropFilter: 'blur(16px)', borderBottom: '1px solid rgba(42, 82, 59, 0.7)', padding: '16px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '1.4rem', fontWeight: '900', color: '#ffffff', letterSpacing: '-0.5px' }}>
          <img src={logoImg} alt="JOSAM Logo" style={{ width: '40px', height: '40px', borderRadius: '8px', objectFit: 'cover' }} />
          JOSAM<span style={{ color: '#d97706' }}>PIGS</span>
        </div>
        <div style={{ display: 'flex', gap: '30px', alignItems: 'center' }}>
          <a href="#about" style={{ color: '#a3c2b0', textDecoration: 'none', fontWeight: '600', fontSize: '0.95rem' }}>About Us</a>
          <a href="#available" style={{ color: '#a3c2b0', textDecoration: 'none', fontWeight: '600', fontSize: '0.95rem' }}>Available</a>
          <a href="#faq" style={{ color: '#a3c2b0', textDecoration: 'none', fontWeight: '600', fontSize: '0.95rem' }}>FAQ</a>
          <a href="#contact" style={{ color: '#a3c2b0', textDecoration: 'none', fontWeight: '600', fontSize: '0.95rem' }}>Contact</a>
        </div>
      </nav>

      {/* HERO HEADER SECTION */}
      <div style={{
        background: 'linear-gradient(135deg, #06120c 0%, #0f261b 50%, #14532d 100%)',
        padding: '120px 20px 140px',
        textAlign: 'center',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{ position: 'absolute', top: '-50px', right: '-50px', width: '400px', height: '400px', background: 'rgba(217, 119, 6, 0.12)', filter: 'blur(100px)', borderRadius: '50%' }}></div>
        <div style={{ position: 'absolute', bottom: '-50px', left: '-50px', width: '300px', height: '300px', background: 'rgba(21, 128, 61, 0.2)', filter: 'blur(80px)', borderRadius: '50%' }}></div>
        
        <h1 style={{ fontSize: '4rem', fontWeight: '900', color: '#ffffff', marginBottom: '20px', letterSpacing: '-0.04em', position: 'relative', zIndex: 1, lineHeight: '1.1' }}>
          Premium Farm-Raised Pigs
        </h1>
        <p style={{ color: '#a3c2b0', fontSize: '1.3rem', maxWidth: '650px', margin: '0 auto', fontWeight: '500', position: 'relative', zIndex: 1, lineHeight: '1.6' }}>
          Healthy, well-cared-for pigs ready for your farm or table. Book online and we will call you to confirm.
        </p>
      </div>

      {/* TRUST BADGES */}
      <div style={{ maxWidth: '1000px', margin: '-60px auto 60px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', position: 'relative', zIndex: 10, padding: '0 20px' }}>
        {[
          { icon: '🛡️', title: 'Healthy Stock', desc: 'Vaccinated & Dewormed' },
          { icon: '📞', title: 'Fast Booking', desc: 'Direct line to the farmer' },
          { icon: '🚚', title: 'Local Delivery', desc: 'Available on request' },
        ].map((badge, i) => (
          <div key={i} style={{ padding: '28px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', background: 'rgba(15, 38, 27, 0.95)', backdropFilter: 'blur(20px)', border: '1px solid rgba(42, 82, 59, 0.7)', borderRadius: '16px', boxShadow: '0 8px 32px rgba(0,0,0,0.5)' }}>
            <div style={{ fontSize: '2.5rem' }}>{badge.icon}</div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '800', margin: 0, color: '#ffffff' }}>{badge.title}</h3>
            <p style={{ fontSize: '0.9rem', color: '#a3c2b0', margin: 0 }}>{badge.desc}</p>
          </div>
        ))}
      </div>

      {/* ABOUT US SECTION */}
      <div id="about" style={{ maxWidth: '1100px', margin: '0 auto', padding: '60px 20px' }}>
        <div style={{ background: 'rgba(15, 38, 27, 0.95)', backdropFilter: 'blur(20px)', border: '1px solid rgba(42, 82, 59, 0.7)', borderRadius: '24px', padding: '60px', boxShadow: '0 8px 32px rgba(0,0,0,0.5)' }}>
          <div style={{ textAlign: 'center', marginBottom: '40px' }}>
            <span style={{ display: 'inline-block', padding: '6px 18px', background: 'rgba(21, 128, 61, 0.2)', color: '#4ade80', borderRadius: '30px', fontSize: '0.8rem', fontWeight: '700', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: '15px' }}>
              Our Story
            </span>
            <h2 style={{ fontSize: '2.5rem', fontWeight: '900', color: '#ffffff', marginBottom: '15px' }}>About JOSAM Pig Farm</h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '40px' }}>
            <div>
              <h3 style={{ fontSize: '1.3rem', fontWeight: '800', color: '#d97706', marginBottom: '15px' }}>🐖 Our Farm</h3>
              <p style={{ color: '#a3c2b0', lineHeight: '1.8', fontSize: '1rem' }}>
                Located in the fertile lands of Sagana, Kenya, JOSAM Pig Farm is dedicated to raising healthy, happy pigs through ethical and sustainable practices. We believe in quality over quantity, and every pig is given the care it deserves.
              </p>
            </div>
            <div>
              <h3 style={{ fontSize: '1.3rem', fontWeight: '800', color: '#d97706', marginBottom: '15px' }}>🌱 Our Commitment</h3>
              <p style={{ color: '#a3c2b0', lineHeight: '1.8', fontSize: '1rem' }}>
                We prioritize animal welfare, strict veterinary care, and responsible farming. Our pigs are fully vaccinated, dewormed, and monitored daily to ensure they reach optimal health before leaving our farm.
              </p>
            </div>
            <div>
              <h3 style={{ fontSize: '1.3rem', fontWeight: '800', color: '#d97706', marginBottom: '15px' }}>🤝 Our Promise</h3>
              <p style={{ color: '#a3c2b0', lineHeight: '1.8', fontSize: '1rem' }}>
                When you buy from JOSAM, you get more than just a pig — you get peace of mind. We stand behind our stock, provide transparent health records, and are always available to answer any questions.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* PRODUCT GRID */}
      <div id="available" style={{ maxWidth: '1200px', margin: '0 auto', padding: '60px 20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '40px' }}>
          <div>
            <h2 style={{ fontSize: '2.5rem', fontWeight: '900', margin: 0, color: '#ffffff' }}>Available Livestock</h2>
            <p style={{ color: '#a3c2b0', margin: '10px 0 0 0', fontSize: '1.05rem' }}>Every pig is healthy, fully documented, and ready for pickup.</p>
          </div>
          <span style={{ color: '#4ade80', fontWeight: '700', fontSize: '1rem', background: 'rgba(21, 128, 61, 0.15)', padding: '8px 18px', borderRadius: '20px', border: '1px solid rgba(21, 128, 61, 0.3)' }}>
            {pigs.length} pigs available
          </span>
        </div>
        
        {pigs.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 20px', background: 'rgba(15, 38, 27, 0.95)', borderRadius: '16px', border: '1px solid rgba(42, 82, 59, 0.7)' }}>
            <div style={{ fontSize: '4rem', marginBottom: '20px' }}>🐖</div>
            <h2 style={{ fontSize: '1.8rem', marginBottom: '10px', color: '#ffffff' }}>No pigs currently for sale</h2>
            <p style={{ color: '#a3c2b0' }}>Please check back later!</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '30px' }}>
            {pigs.map(pig => (
              <div 
                key={pig.id} 
                style={{ 
                  padding: 0, 
                  overflow: 'hidden', 
                  transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                  cursor: 'pointer',
                  border: '1px solid rgba(42, 82, 59, 0.7)',
                  background: 'rgba(15, 38, 27, 0.95)',
                  borderRadius: '16px',
                  boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
                  display: 'flex',
                  flexDirection: 'column'
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.transform = 'translateY(-8px)';
                  e.currentTarget.style.boxShadow = '0 25px 50px -12px rgba(0,0,0,0.6)';
                  e.currentTarget.style.borderColor = 'rgba(217, 119, 6, 0.5)';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,0,0,0.5)';
                  e.currentTarget.style.borderColor = 'rgba(42, 82, 59, 0.7)';
                }}
              >
                {/* Image Container */}
                <div style={{ height: '260px', backgroundColor: '#0a1c13', position: 'relative' }}>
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
                  <div style={{
                    position: 'absolute', bottom: '15px', right: '15px',
                    background: '#d97706',
                    color: 'white', padding: '8px 20px', borderRadius: '30px',
                    fontWeight: '900', fontSize: '1.2rem', boxShadow: '0 4px 12px rgba(0,0,0,0.4)'
                  }}>
                    KSh {pig.price?.toLocaleString()}
                  </div>
                </div>

                {/* Details Container */}
                <div style={{ padding: '28px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <h3 style={{ fontSize: '1.4rem', fontWeight: '900', margin: 0, color: '#ffffff' }}>{pig.tagNumber}</h3>
                    <span style={{ background: 'rgba(21, 128, 61, 0.2)', color: '#4ade80', padding: '4px 10px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', border: '1px solid rgba(21, 128, 61, 0.3)' }}>{pig.gender}</span>
                  </div>
                  
                  <p style={{ color: '#a3c2b0', fontSize: '0.95rem', marginBottom: '24px', display: 'flex', gap: '20px', fontWeight: '500' }}>
                    <span>🧬 {pig.breed}</span>
                    <span>📍 {pig.penLocation || 'Farm'}</span>
                  </p>

                  <button 
                    onClick={() => setSelectedPig(pig)}
                    style={{ marginTop: 'auto', width: '100%', padding: '16px', fontSize: '1.05rem', fontWeight: '700', background: '#15803d', color: '#ffffff', border: 'none', borderRadius: '10px', cursor: 'pointer', transition: 'background 0.2s' }}
                    onMouseOver={(e) => e.currentTarget.style.background = '#166534'}
                    onMouseOut={(e) => e.currentTarget.style.background = '#15803d'}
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
      <div id="faq" style={{ maxWidth: '800px', margin: '80px auto 0', padding: '0 20px' }}>
        <h2 style={{ fontSize: '2.5rem', fontWeight: '900', textAlign: 'center', marginBottom: '10px', color: '#ffffff' }}>Frequently Asked Questions</h2>
        <p style={{ textAlign: 'center', color: '#a3c2b0', marginBottom: '50px', fontSize: '1.1rem' }}>Everything you need to know before booking.</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          {FAQS.map((faq, index) => (
            <div key={index} style={{ background: 'rgba(15, 38, 27, 0.95)', border: '1px solid rgba(42, 82, 59, 0.7)', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 4px 16px rgba(0,0,0,0.3)' }}>
              <button 
                onClick={() => setOpenFaq(openFaq === index ? null : index)}
                style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '24px', background: 'transparent', border: 'none', cursor: 'pointer', textAlign: 'left' }}
              >
                <span style={{ fontSize: '1.1rem', fontWeight: '700', color: '#ffffff' }}>{faq.q}</span>
                <span style={{ fontSize: '1.5rem', color: '#4ade80', transform: openFaq === index ? 'rotate(45deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }}>+</span>
              </button>
              <div style={{ 
                maxHeight: openFaq === index ? '200px' : '0', 
                overflow: 'hidden', 
                transition: 'max-height 0.3s ease',
                padding: openFaq === index ? '0 24px 24px' : '0 24px',
                color: '#a3c2b0',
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
        <div style={{ padding: 0, overflow: 'hidden', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', background: 'rgba(15, 38, 27, 0.95)', border: '1px solid rgba(42, 82, 59, 0.7)', borderRadius: '24px', boxShadow: '0 8px 32px rgba(0,0,0,0.5)' }}>
          
          <div style={{ padding: '60px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <h2 style={{ fontSize: '2.2rem', fontWeight: '900', marginBottom: '15px', color: '#ffffff' }}>Visit the Farm</h2>
            <p style={{ color: '#a3c2b0', marginBottom: '35px', lineHeight: '1.7', fontSize: '1.05rem' }}>
              Want to see the pigs in person before you buy? We welcome you to visit our farm. Give us a call to schedule a tour.
            </p>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px', color: '#ffffff', fontWeight: '600', fontSize: '1.05rem' }}>
                <div style={{ background: 'rgba(21, 128, 61, 0.2)', padding: '12px', borderRadius: '50%', fontSize: '1.2rem' }}>📍</div> 
                JOSAM Pig Farm, Sagana, Kenya
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px', color: '#ffffff', fontWeight: '600', fontSize: '1.05rem' }}>
                <div style={{ background: 'rgba(21, 128, 61, 0.2)', padding: '12px', borderRadius: '50%', fontSize: '1.2rem' }}>📞</div> 
                +254 712 345 678
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px', color: '#ffffff', fontWeight: '600', fontSize: '1.05rem' }}>
                <div style={{ background: 'rgba(21, 128, 61, 0.2)', padding: '12px', borderRadius: '50%', fontSize: '1.2rem' }}>✉️</div> 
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
      <footer style={{ background: '#06120c', color: '#a3c2b0', padding: '50px 20px', textAlign: 'center', marginTop: '100px', borderTop: '1px solid rgba(42, 82, 59, 0.7)' }}>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '12px', marginBottom: '15px' }}>
          <img src={logoImg} alt="JOSAM Logo" style={{ width: '36px', height: '36px', borderRadius: '8px' }} />
          <span style={{ fontWeight: '900', fontSize: '1.3rem', color: '#ffffff', letterSpacing: '-0.5px' }}>JOSAM PIG FARM</span>
        </div>
        <p style={{ margin: 0, fontSize: '0.9rem' }}>© {new Date().getFullYear()} JOSAM PIG FARM. All rights reserved.</p>
      </footer>

      {/* BOOKING MODAL */}
      {selectedPig && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
          backgroundColor: 'rgba(6, 18, 12, 0.85)', backdropFilter: 'blur(8px)',
          display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
        }}>
          <div style={{
            background: 'rgba(15, 38, 27, 0.98)', padding: '40px', borderRadius: '20px',
            width: '100%', maxWidth: '450px', color: '#ffffff',
            boxShadow: '0 25px 50px -12px rgba(0,0,0,0.7)', border: '1px solid rgba(42, 82, 59, 0.7)'
          }}>
            
            {bookingStatus === 'success' ? (
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '4rem', marginBottom: '15px' }}>🎉</div>
                <h2 style={{ fontSize: '1.6rem', marginBottom: '10px', fontWeight: '900' }}>Booking Request Sent!</h2>
                <p style={{ color: '#a3c2b0', marginBottom: '25px', lineHeight: '1.6' }}>
                  The farm owner has been notified. They will call you at <strong style={{ color: '#ffffff' }}>{customerPhone}</strong> to confirm your purchase of <strong style={{ color: '#ffffff' }}>{selectedPig.tagNumber}</strong>.
                </p>
                <button onClick={closeModal} style={{ width: '100%', padding: '14px', background: '#15803d', color: '#ffffff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '700', fontSize: '1rem' }}>
                  Back to Store
                </button>
              </div>
            ) : (
              <>
                <h2 style={{ marginBottom: '5px', fontSize: '1.6rem', fontWeight: '900' }}>Reserve {selectedPig.tagNumber}</h2>
                <p style={{ color: '#a3c2b0', marginBottom: '25px', fontSize: '1rem' }}>
                  Price: <strong style={{ color: '#4ade80', fontSize: '1.2rem' }}>KSh {selectedPig.price?.toLocaleString()}</strong>
                </p>

                {bookingStatus === 'error' && (
                  <div style={{ background: 'rgba(239, 68, 68, 0.2)', color: '#f87171', padding: '12px', borderRadius: '8px', marginBottom: '20px', fontSize: '0.95rem', fontWeight: '600' }}>
                    {errorMessage}
                  </div>
                )}

                <form onSubmit={handleBook}>
                  <div style={{ marginBottom: '15px' }}>
                    <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '0.9rem', color: '#a3c2b0' }}>Your Full Name</label>
                    <input 
                      type="text" 
                      value={customerName} 
                      onChange={(e) => setCustomerName(e.target.value)} 
                      required 
                      placeholder="e.g. John Doe"
                      style={{ width: '100%', padding: '12px', background: '#0a1c13', border: '1px solid rgba(42, 82, 59, 0.7)', borderRadius: '8px', color: '#ffffff', fontSize: '1rem' }}
                    />
                  </div>

                  <div style={{ marginBottom: '25px' }}>
                    <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '0.9rem', color: '#a3c2b0' }}>Phone Number</label>
                    <input 
                      type="tel" 
                      value={customerPhone} 
                      onChange={(e) => setCustomerPhone(e.target.value)} 
                      required 
                      placeholder="e.g. 0712345678"
                      style={{ width: '100%', padding: '12px', background: '#0a1c13', border: '1px solid rgba(42, 82, 59, 0.7)', borderRadius: '8px', color: '#ffffff', fontSize: '1rem' }}
                    />
                  </div>

                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button type="button" onClick={closeModal} style={{ flex: 1, padding: '12px', background: 'transparent', color: '#a3c2b0', border: '1px solid rgba(42, 82, 59, 0.7)', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' }}>
                      Cancel
                    </button>
                    <button 
                      type="submit" 
                      disabled={bookingStatus === 'submitting'}
                      style={{ flex: 2, padding: '12px', background: '#15803d', color: '#ffffff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '700' }}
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