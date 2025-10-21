import React, { useState, useEffect } from 'react';

const CounsellorDashboard = () => {
  console.log('COUNSELLOR DASHBOARD RENDERED');
  const [currentView, setCurrentView] = useState('dashboard');

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-white p-2 rounded-lg">
              <img src="/img/logo plain.png" alt="GrowED KDU" className="h-8 w-8" />
            </div>
            <div className="text-white">
              <span className="text-xl font-semibold">Grow</span>
              <span className="text-xl font-semibold text-orange-400">ED KDU</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="bg-white bg-opacity-20 p-2 rounded-full">
              <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-6-3a2 2 0 11-4 0 2 2 0 014 0zm-2 4a5 5 0 00-4.546 2.916A5.986 5.986 0 0010 16a5.986 5.986 0 004.546-2.084A5 5 0 0010 11z" clipRule="evenodd" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-8">
        <h1 className="text-2xl font-bold text-center text-gray-800 mb-12">GrowED KDU - Administration</h1>
        
        {currentView === 'dashboard' && (
          <div className="grid md:grid-cols-2 gap-8">
            {/* Appointments Card */}
            <div 
              onClick={() => setCurrentView('appointments')}
              className="bg-gradient-to-br from-blue-400 to-blue-500 rounded-3xl p-8 cursor-pointer hover:shadow-xl transition-all duration-300 transform hover:scale-105"
            >
              <div className="text-center">
                <h3 className="text-2xl font-bold text-white mb-6">Appointments</h3>
                
                {/* Illustration Container */}
                <div className="bg-white bg-opacity-20 rounded-2xl p-8 mb-6 mx-auto w-48 h-48 flex items-center justify-center">
                  {/* Calendar and Person Illustration */}
                  <div className="relative">
                    {/* Calendar */}
                    <div className="bg-white rounded-lg p-4 shadow-lg">
                      <div className="bg-blue-500 text-white text-xs px-2 py-1 rounded-t text-center font-bold">
                        Calendar
                      </div>
                      <div className="grid grid-cols-3 gap-1 mt-2">
                        <div className="w-3 h-3 bg-blue-100 rounded"></div>
                        <div className="w-3 h-3 bg-blue-200 rounded"></div>
                        <div className="w-3 h-3 bg-blue-100 rounded"></div>
                        <div className="w-3 h-3 bg-blue-300 rounded"></div>
                        <div className="w-3 h-3 bg-orange-400 rounded"></div>
                        <div className="w-3 h-3 bg-blue-100 rounded"></div>
                      </div>
                    </div>
                    
                    {/* Person Figure */}
                    <div className="absolute -top-2 -right-6">
                      <div className="bg-orange-400 w-8 h-8 rounded-full flex items-center justify-center">
                        <div className="bg-orange-200 w-3 h-3 rounded-full"></div>
                      </div>
                      <div className="bg-orange-400 w-2 h-6 mx-auto mt-1 rounded"></div>
                    </div>
                  </div>
                </div>
                
                <p className="text-white text-sm opacity-90">View students counselling appointments</p>
              </div>
            </div>

            {/* Self-Help Resources Card */}
            <div className="bg-gradient-to-br from-orange-400 to-orange-500 rounded-3xl p-8 cursor-pointer hover:shadow-xl transition-all duration-300 transform hover:scale-105">
              <div className="text-center">
                <h3 className="text-2xl font-bold text-white mb-6">Self-Help Resources</h3>
                
                {/* Illustration Container */}
                <div className="bg-white bg-opacity-20 rounded-2xl p-8 mb-6 mx-auto w-48 h-48 flex items-center justify-center">
                  {/* People Collaboration Illustration */}
                  <div className="relative">
                    {/* Laptop/Device */}
                    <div className="bg-white rounded-lg p-3 shadow-lg">
                      <div className="bg-blue-500 w-16 h-10 rounded"></div>
                      <div className="bg-gray-200 w-16 h-2 rounded mt-1"></div>
                    </div>
                    
                    {/* People Figures */}
                    <div className="absolute -top-2 -left-4">
                      <div className="bg-blue-400 w-6 h-6 rounded-full flex items-center justify-center">
                        <div className="bg-blue-200 w-2 h-2 rounded-full"></div>
                      </div>
                      <div className="bg-blue-400 w-1 h-4 mx-auto mt-1 rounded"></div>
                    </div>
                    
                    <div className="absolute -top-2 -right-4">
                      <div className="bg-orange-300 w-6 h-6 rounded-full flex items-center justify-center">
                        <div className="bg-orange-100 w-2 h-2 rounded-full"></div>
                      </div>
                      <div className="bg-orange-300 w-1 h-4 mx-auto mt-1 rounded"></div>
                    </div>
                    
                    {/* Settings Gear */}
                    <div className="absolute top-0 right-0">
                      <div className="bg-gray-400 w-4 h-4 rounded-full"></div>
                    </div>
                  </div>
                </div>
                
                <p className="text-white text-sm opacity-90">Upload counselling tips</p>
              </div>
            </div>
          </div>
        )}
        
        {currentView === 'appointments' && (
          <div>
            <button 
              onClick={() => setCurrentView('dashboard')}
              className="mb-4 px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
            >
              Back to Dashboard
            </button>
            
            <div className="bg-white p-6 rounded-xl shadow">
              <h2 className="text-xl font-bold text-center mb-6">Student Counselling Services</h2>
              
              <AppointmentsList />
              
              <div className="flex justify-center gap-4 mt-6">
                <button className="px-6 py-2 bg-green-500 text-white rounded hover:bg-green-600">
                  Approve Selected
                </button>
                <button className="px-6 py-2 bg-red-500 text-white rounded hover:bg-red-600">
                  Reject Selected
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// AppointmentsList Component
const AppointmentsList = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      const response = await fetch('http://localhost:4000/api/appointments', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setAppointments(data.appointments || []);
      } else {
        console.error('Failed to fetch appointments');
      }
    } catch (error) {
      console.error('Error fetching appointments:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateAppointmentStatus = async (appointmentId, status) => {
    try {
      const response = await fetch(`http://localhost:4000/api/appointments/${appointmentId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status })
      });
      
      if (response.ok) {
        // Refresh appointments list
        fetchAppointments();
      } else {
        console.error('Failed to update appointment status');
      }
    } catch (error) {
      console.error('Error updating appointment:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center p-8">
        <div className="text-gray-500">Loading appointments...</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {appointments.length === 0 ? (
        <div className="text-center p-8 text-gray-500">
          <p>No appointments found</p>
        </div>
      ) : (
        appointments.map((appointment) => (
          <div key={appointment.id} className="flex items-center justify-between p-4 bg-gray-50 rounded">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-200 rounded-full flex items-center justify-center">
                <span className="text-blue-600 font-bold">
                  {appointment.student_name ? appointment.student_name.charAt(0) : 'S'}
                </span>
              </div>
              <div>
                <div className="font-semibold">
                  {appointment.student_name || 'Unknown Student'}
                </div>
                <div className="text-sm text-gray-600">{appointment.student_id}</div>
                <div className="text-xs text-gray-500">
                  {new Date(appointment.request_date_time).toLocaleDateString()} at{' '}
                  {new Date(appointment.request_date_time).toLocaleTimeString()}
                </div>
                <div className="text-xs text-blue-600">{appointment.notes}</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                appointment.status === 'PENDING' ? 'bg-yellow-200 text-yellow-800' :
                appointment.status === 'APPROVED' ? 'bg-green-200 text-green-800' :
                appointment.status === 'DECLINED' ? 'bg-red-200 text-red-800' :
                'bg-gray-200 text-gray-800'
              }`}>
                {appointment.status}
              </span>
              {appointment.status === 'PENDING' && (
                <div className="flex gap-1">
                  <button 
                    onClick={() => updateAppointmentStatus(appointment.id, 'APPROVED')}
                    className="px-2 py-1 bg-green-500 text-white rounded text-xs hover:bg-green-600"
                  >
                    ✓
                  </button>
                  <button 
                    onClick={() => updateAppointmentStatus(appointment.id, 'DECLINED')}
                    className="px-2 py-1 bg-red-500 text-white rounded text-xs hover:bg-red-600"
                  >
                    ✗
                  </button>
                </div>
              )}
            </div>
          </div>
        ))
      )}
      
      <div className="flex justify-center gap-4 mt-6">
        <button 
          onClick={() => {
            const pendingAppointments = appointments.filter(a => a.status === 'PENDING');
            pendingAppointments.forEach(appointment => 
              updateAppointmentStatus(appointment.id, 'APPROVED')
            );
          }}
          className="px-6 py-2 bg-green-500 text-white rounded hover:bg-green-600"
        >
          Approve All Pending
        </button>
        <button 
          onClick={() => {
            const pendingAppointments = appointments.filter(a => a.status === 'PENDING');
            pendingAppointments.forEach(appointment => 
              updateAppointmentStatus(appointment.id, 'DECLINED')
            );
          }}
          className="px-6 py-2 bg-red-500 text-white rounded hover:bg-red-600"
        >
          Decline All Pending
        </button>
      </div>
    </div>
  );
};

export default CounsellorDashboard;
