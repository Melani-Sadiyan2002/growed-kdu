import React from 'react';
import { useNavigate } from 'react-router-dom';
import { getUserInfo, logout } from '../utils/auth';

const CounsellorDashboard = () => {
  const navigate = useNavigate();
  const userInfo = getUserInfo();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen" style={{backgroundColor: '#f8fafc'}}>
      {/* Browser-style Header Bar */}
      <div style={{backgroundColor: '#1e3a8a', padding: '0.75rem 1rem'}}>
        <div style={{
          backgroundColor: 'rgba(255, 255, 255, 0.95)', 
          borderRadius: '1.5rem', 
          padding: '0.5rem 1.5rem', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between',
          maxWidth: '600px',
          margin: '0 auto'
        }}>
          <div style={{display: 'flex', alignItems: 'center', gap: '0.75rem'}}>
            <img 
              src="/img/logo plain.png" 
              alt="Logo" 
              style={{
                width: '24px', 
                height: '24px', 
                objectFit: 'contain'
              }}
            />
            <span style={{fontSize: '1rem', fontWeight: '600', color: '#1f2937'}}>
              Grow<span style={{color: '#10b981'}}>ED</span> <span style={{color: '#f97316'}}>KDU</span>
            </span>
          </div>
          <div style={{display: 'flex', alignItems: 'center', gap: '0.5rem'}}>
            <div style={{width: '20px', height: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              🔔
            </div>
            <div style={{width: '20px', height: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              👤
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto py-12 px-4">
        <div style={{textAlign: 'center', marginBottom: '3rem'}}>
          <h2 style={{fontSize: '1.8rem', fontWeight: '600', color: '#374151', marginBottom: '0.5rem'}}>
            GrowED KDU - Administration
          </h2>
        </div>

        {/* Dashboard Cards */}
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', maxWidth: '800px', margin: '0 auto'}}>
          {/* Appointments Card */}
          <div 
            onClick={() => navigate('/counsellor/requests')}
            style={{
              backgroundColor: '#60a5fa',
              borderRadius: '1.5rem',
              padding: '2rem',
              textAlign: 'center',
              cursor: 'pointer',
              transition: 'transform 0.2s ease',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
            }}
            onMouseEnter={(e) => e.target.style.transform = 'translateY(-2px)'}
            onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
          >
            <h3 style={{color: 'white', fontSize: '1.5rem', fontWeight: '600', marginBottom: '1.5rem'}}>
              Appointments
            </h3>
            <div style={{marginBottom: '1.5rem', height: '120px', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              {/* Appointment illustration placeholder */}
              <div style={{
                width: '100px',
                height: '100px',
                backgroundColor: 'rgba(255,255,255,0.2)',
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '2.5rem'
              }}>
                📅
              </div>
            </div>
            <p style={{color: 'rgba(255,255,255,0.9)', fontSize: '0.9rem', margin: 0}}>
              View students counseling appointments
            </p>
          </div>

          {/* Self-Help Resources Card */}
          <div 
            style={{
              backgroundColor: '#fb923c',
              borderRadius: '1.5rem',
              padding: '2rem',
              textAlign: 'center',
              cursor: 'pointer',
              transition: 'transform 0.2s ease',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
            }}
            onMouseEnter={(e) => e.target.style.transform = 'translateY(-2px)'}
            onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
          >
            <h3 style={{color: 'white', fontSize: '1.5rem', fontWeight: '600', marginBottom: '1.5rem'}}>
              Self-Help Resources
            </h3>
            <div style={{marginBottom: '1.5rem', height: '120px', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              {/* Resources illustration placeholder */}
              <div style={{
                width: '100px',
                height: '100px',
                backgroundColor: 'rgba(255,255,255,0.2)',
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '2.5rem'
              }}>
                📚
              </div>
            </div>
            <p style={{color: 'rgba(255,255,255,0.9)', fontSize: '0.9rem', margin: 0}}>
              Upload counselling tips
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default CounsellorDashboard;