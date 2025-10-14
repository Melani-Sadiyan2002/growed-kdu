import React, { useState, useEffect } from 'react';

export default function CounsellorRequests() {
  const [requests, setRequests] = useState([]);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [activeTab, setActiveTab] = useState('Pending');
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    setRequests([
      {
        id: 1,
        first_name: 'Melani',
        last_name: 'Sadiyan',
        email: 'A-13765657@kdu.ac.lk',
        status: 'Pending',
        date_time: '2025-05-20 at 10:00 AM',
        reason: 'Academic guidance for final year project selection.'
      },
      {
        id: 2,
        first_name: 'Pasindu',
        last_name: 'Adikari',
        email: 'pasindu@kdu.ac.lk',
        status: 'Pending',
        date_time: '2025-05-20 at 11:00 AM',
        reason: 'Career guidance discussion needed.'
      },
      {
        id: 3,
        first_name: 'Yuvini',
        last_name: 'Wickramarathne',
        email: 'yuvini@kdu.ac.lk',
        status: 'Pending',
        date_time: '2025-05-20 at 02:00 PM',
        reason: 'Personal counselling for stress management.'
      },
      {
        id: 4,
        first_name: 'Sanuji',
        last_name: 'Wickramathunga',
        email: 'sanuji@kdu.ac.lk',
        status: 'Pending',
        date_time: '2025-05-20 at 03:30 PM',
        reason: 'Academic support for course selection.'
      }
    ]);
  }, []);

  const handleRequestClick = (request) => {
    setSelectedRequest(request);
    setShowModal(true);
  };

  const handleApprove = () => {
    setRequests(prev => prev.map(req => 
      req.id === selectedRequest.id ? { ...req, status: 'Approved' } : req
    ));
    setShowModal(false);
  };

  const handleDecline = () => {
    setRequests(prev => prev.map(req => 
      req.id === selectedRequest.id ? { ...req, status: 'Declined' } : req
    ));
    setShowModal(false);
  };

  const filteredRequests = requests.filter(req => {
    if (activeTab === 'Pending') return req.status === 'Pending';
    if (activeTab === 'Approved') return req.status === 'Approved';
    return true;
  });

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#0f172a' }}>
      {/* Header Bar - Dark GrowED Colors */}
      <div style={{ 
        background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #1e40af 100%)',
        padding: '20px 24px',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)'
      }}>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          maxWidth: '1200px',
          margin: '0 auto'
        }}>
          <div style={{ 
            width: '40px', 
            height: '40px', 
            backgroundColor: 'rgba(255, 255, 255, 0.2)', 
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <svg width="20" height="20" fill="white" viewBox="0 0 24 24">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
            </svg>
          </div>
          
          <h1 style={{ 
            color: 'white', 
            fontSize: '26px', 
            fontWeight: '800', 
            margin: 0,
            letterSpacing: '1px',
            textShadow: '0 2px 4px rgba(0, 0, 0, 0.3)'
          }}>
            Grow<span style={{ color: '#f59e0b', textShadow: '0 0 10px rgba(245, 158, 11, 0.5)' }}>ED</span> KDU
          </h1>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ 
              width: '40px', 
              height: '40px',
              backgroundColor: 'rgba(255, 255, 255, 0.2)',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}>
              <svg width="20" height="20" fill="white" viewBox="0 0 24 24">
                <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/>
              </svg>
            </div>
            <div style={{ 
              width: '40px', 
              height: '40px', 
              backgroundColor: 'rgba(255, 255, 255, 0.2)', 
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <svg width="20" height="20" fill="white" viewBox="0 0 24 24">
                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ 
        backgroundColor: '#1e293b',
        minHeight: 'calc(100vh - 80px)',
        padding: '48px 24px'
      }}>
        <div style={{ maxWidth: '900px', margin: '0 auto' }}>
          <h2 style={{ 
            textAlign: 'center', 
            fontSize: '32px', 
            color: '#f1f5f9',
            marginBottom: '48px',
            fontWeight: '700',
            textShadow: '0 2px 8px rgba(0, 0, 0, 0.5)'
          }}>
            Grow<span style={{ color: '#f59e0b' }}>ED</span> KDU - Student Counselling Services
          </h2>

          {/* Dark Container */}
          <div style={{ 
            backgroundColor: '#334155', 
            borderRadius: '20px',
            padding: '40px',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(148, 163, 184, 0.2)'
          }}>
            {/* Tabs */}
            <div style={{ 
              display: 'flex', 
              justifyContent: 'center', 
              marginBottom: '40px',
              borderBottom: '3px solid rgba(148, 163, 184, 0.3)'
            }}>
              <div style={{ display: 'flex' }}>
                <button
                  onClick={() => setActiveTab('Pending')}
                  style={{
                    padding: '16px 32px',
                    fontSize: '16px',
                    fontWeight: '700',
                    border: 'none',
                    background: 'none',
                    color: activeTab === 'Pending' ? '#f59e0b' : '#94a3b8',
                    borderBottom: activeTab === 'Pending' ? '3px solid #f59e0b' : '3px solid transparent',
                    cursor: 'pointer',
                    transition: 'all 0.3s',
                    textShadow: activeTab === 'Pending' ? '0 0 8px rgba(245, 158, 11, 0.5)' : 'none'
                  }}
                >
                  Pending
                </button>
                <button
                  onClick={() => setActiveTab('Approved')}
                  style={{
                    padding: '16px 32px',
                    fontSize: '16px',
                    fontWeight: '700',
                    border: 'none',
                    background: 'none',
                    color: activeTab === 'Approved' ? '#f59e0b' : '#94a3b8',
                    borderBottom: activeTab === 'Approved' ? '3px solid #f59e0b' : '3px solid transparent',
                    cursor: 'pointer',
                    marginLeft: '8px',
                    transition: 'all 0.3s',
                    textShadow: activeTab === 'Approved' ? '0 0 8px rgba(245, 158, 11, 0.5)' : 'none'
                  }}
                >
                  Approved
                </button>
              </div>
            </div>

            {/* Students List */}
            <div>
              {filteredRequests.map((request, index) => (
                <div
                  key={request.id}
                  onClick={() => handleRequestClick(request)}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '20px 16px',
                    borderBottom: index < filteredRequests.length - 1 ? '2px solid rgba(148, 163, 184, 0.2)' : 'none',
                    cursor: 'pointer',
                    borderRadius: '12px',
                    transition: 'all 0.3s',
                    backgroundColor: 'rgba(148, 163, 184, 0.05)'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(245, 158, 11, 0.1)';
                    e.currentTarget.style.boxShadow = '0 8px 25px rgba(245, 158, 11, 0.2)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(148, 163, 184, 0.05)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                    {/* GrowED Brand User Icon */}
                    <div style={{ 
                      width: '52px', 
                      height: '52px', 
                      background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)', 
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: '2px solid #f59e0b',
                      boxShadow: '0 0 15px rgba(245, 158, 11, 0.3)'
                    }}>
                      <svg width="26" height="26" fill="#f59e0b" viewBox="0 0 24 24">
                        <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                      </svg>
                    </div>
                    <div>
                      <div style={{ 
                        fontSize: '18px', 
                        fontWeight: '700', 
                        color: '#f1f5f9',
                        marginBottom: '4px',
                        textShadow: '0 1px 2px rgba(0, 0, 0, 0.5)'
                      }}>
                        {request.first_name} {request.last_name}
                      </div>
                      <div style={{ 
                        fontSize: '14px', 
                        color: '#cbd5e1',
                        fontWeight: '600',
                        letterSpacing: '0.5px'
                      }}>
                        INTERN/STUDENT
                      </div>
                    </div>
                  </div>
                  
                  {/* Status Badge */}
                  <span style={{
                    background: request.status === 'Pending' 
                      ? 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)' 
                      : 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                    color: 'white',
                    padding: '10px 20px',
                    borderRadius: '25px',
                    fontSize: '14px',
                    fontWeight: '700',
                    textShadow: '0 1px 2px rgba(0, 0, 0, 0.3)',
                    boxShadow: request.status === 'Pending' 
                      ? '0 4px 15px rgba(245, 158, 11, 0.4)' 
                      : '0 4px 15px rgba(16, 185, 129, 0.4)',
                    border: '1px solid rgba(255, 255, 255, 0.2)'
                  }}>
                    {request.status}
                  </span>
                </div>
              ))}

              {filteredRequests.length === 0 && (
                <div style={{ 
                  textAlign: 'center', 
                  padding: '60px 0', 
                  color: '#94a3b8',
                  fontSize: '18px',
                  fontWeight: '600'
                }}>
                  No {activeTab.toLowerCase()} requests found.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal */}
      {showModal && selectedRequest && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.6)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '20px'
        }}>
          <div style={{
            background: 'linear-gradient(145deg, #334155 0%, #475569 100%)',
            borderRadius: '20px',
            padding: '32px',
            width: '100%',
            maxWidth: '480px',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7)',
            border: '1px solid rgba(245, 158, 11, 0.2)'
          }}>
            {/* Student Header */}
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'flex-start', 
              marginBottom: '24px' 
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{ 
                  width: '52px', 
                  height: '52px', 
                  background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)', 
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '2px solid #f59e0b',
                  boxShadow: '0 0 15px rgba(245, 158, 11, 0.3)'
                }}>
                  <svg width="26" height="26" fill="#f59e0b" viewBox="0 0 24 24">
                    <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                  </svg>
                </div>
                <div>
                  <div style={{ 
                    fontSize: '20px', 
                    fontWeight: '700', 
                    color: '#f1f5f9',
                    marginBottom: '4px',
                    textShadow: '0 1px 2px rgba(0, 0, 0, 0.5)'
                  }}>
                    {selectedRequest.first_name} {selectedRequest.last_name}
                  </div>
                  <div style={{ 
                    fontSize: '16px', 
                    color: '#cbd5e1' 
                  }}>
                    {selectedRequest.email}
                  </div>
                </div>
              </div>
              <span style={{
                background: selectedRequest.status === 'Pending' 
                  ? 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)' 
                  : 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                color: 'white',
                padding: '8px 16px',
                borderRadius: '20px',
                fontSize: '14px',
                fontWeight: '700',
                textShadow: '0 1px 2px rgba(0, 0, 0, 0.3)',
                boxShadow: selectedRequest.status === 'Pending' 
                  ? '0 4px 15px rgba(245, 158, 11, 0.4)' 
                  : '0 4px 15px rgba(16, 185, 129, 0.4)'
              }}>
                {selectedRequest.status}
              </span>
            </div>

            {/* Details */}
            <div style={{ marginBottom: '32px' }}>
              <div style={{ marginBottom: '20px' }}>
                <div style={{ 
                  fontSize: '14px', 
                  fontWeight: '700', 
                  color: '#f59e0b', 
                  marginBottom: '8px',
                  textTransform: 'uppercase',
                  letterSpacing: '1px'
                }}>
                  Date & Time
                </div>
                <div style={{ 
                  fontSize: '16px', 
                  color: '#f1f5f9',
                  fontWeight: '600'
                }}>
                  {selectedRequest.date_time}
                </div>
              </div>

              <div>
                <div style={{ 
                  fontSize: '14px', 
                  fontWeight: '700', 
                  color: '#f59e0b', 
                  marginBottom: '8px',
                  textTransform: 'uppercase',
                  letterSpacing: '1px'
                }}>
                  Reason
                </div>
                <div style={{ 
                  fontSize: '16px', 
                  color: '#f1f5f9',
                  lineHeight: '1.6',
                  fontWeight: '500'
                }}>
                  {selectedRequest.reason}
                </div>
              </div>
            </div>

            {/* Buttons */}
            <div style={{ display: 'flex', gap: '16px', marginBottom: '16px' }}>
              <button
                onClick={handleApprove}
                style={{
                  flex: 1,
                  background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '15px',
                  padding: '16px 24px',
                  fontSize: '16px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  transition: 'all 0.3s',
                  boxShadow: '0 8px 25px rgba(16, 185, 129, 0.4)',
                  textShadow: '0 1px 2px rgba(0, 0, 0, 0.3)'
                }}
                onMouseEnter={(e) => e.target.style.transform = 'translateY(-2px)'}
                onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
              >
                ✓ Approve
              </button>
              <button
                onClick={handleDecline}
                style={{
                  flex: 1,
                  background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '15px',
                  padding: '16px 24px',
                  fontSize: '16px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  transition: 'all 0.3s',
                  boxShadow: '0 8px 25px rgba(239, 68, 68, 0.4)',
                  textShadow: '0 1px 2px rgba(0, 0, 0, 0.3)'
                }}
                onMouseEnter={(e) => e.target.style.transform = 'translateY(-2px)'}
                onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
              >
                ✗ Decline
              </button>
            </div>

            <button
              onClick={() => setShowModal(false)}
              style={{
                width: '100%',
                backgroundColor: 'transparent',
                border: 'none',
                color: '#94a3b8',
                fontSize: '16px',
                cursor: 'pointer',
                padding: '12px',
                fontWeight: '600'
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}