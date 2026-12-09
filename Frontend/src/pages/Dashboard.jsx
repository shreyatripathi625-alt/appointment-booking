import { useState, useEffect } from 'react';
import API from '../services/api';
import { toast } from '../components/Toast';

const Dashboard = () => {
  const [appointments, setAppointments] = useState([]);
  const [updatingId, setUpdatingId] = useState(null);
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    fetchMyAppointments();
  }, []);

  const fetchMyAppointments = async () => {
    try {
      const { data } = await API.get('/appointments/my-appointments');
      setAppointments(data);
    } catch (err) {
      toast.error('Could not load appointments');
    }
  };

  const updateStatus = async (id, status) => {
    setUpdatingId(id);
    try {
      await API.put(`/appointments/update-status/${id}`, { status });
      setAppointments((prev) =>
        prev.map((item) => (item._id === id ? { ...item, status } : item))
      );
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update the status');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="page">
      <h2 className="dashboard-welcome">Welcome, {user.name}</h2>
      <p className="dashboard-sub">Here's a look at your appointments.</p>

      {appointments.length === 0 ? (
        <div className="empty-state">No appointments booked yet.</div>
      ) : (
        <div className="appointments-grid">
          {appointments.map((item) => (
            <div key={item._id} className="appointment-card">
              <div className="apt-row">
                <span className="label">{user.role === 'doctor' ? 'Patient' : 'Doctor'}</span>
                <span className="value">
                  {user.role === 'doctor'
                    ? item.patient?.name
                    : `Dr. ${item.doctor?.name}`}
                </span>
              </div>
              <div className="apt-row">
                <span className="label">Date</span>
                <span className="value">{item.date}</span>
              </div>
              <div className="apt-row">
                <span className="label">Time Slot</span>
                <span className="value">{item.timeSlot}</span>
              </div>
              <div className="apt-row">
                <span className="label">Status</span>
                <span className={`status-badge status-${item.status}`}>
                  {item.status.toUpperCase()}
                </span>
              </div>

              {user.role === 'doctor' && item.status === 'pending' && (
                <div className="apt-actions">
                  <button
                    className="apt-action-btn decline"
                    disabled={updatingId === item._id}
                    onClick={() => updateStatus(item._id, 'cancelled')}
                  >
                    Decline
                  </button>
                  <button
                    className="apt-action-btn confirm"
                    disabled={updatingId === item._id}
                    onClick={() => updateStatus(item._id, 'confirmed')}
                  >
                    Confirm
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
