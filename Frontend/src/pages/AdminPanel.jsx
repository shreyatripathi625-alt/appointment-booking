import { useState, useEffect } from 'react';
import API from '../services/api';
import { toast } from '../components/Toast';

const AdminPanel = () => {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const loadDoctors = async () => {
    try {
      const { data } = await API.get('/admin/doctors');
      setDoctors(data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not load doctors');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user.role === 'admin') {
      loadDoctors();
    } else {
      setLoading(false);
    }
  }, []);

  const toggleVerified = async (doc) => {
    setBusyId(doc._id);
    try {
      await API.put(`/admin/doctors/${doc._id}/verify`, { isVerified: !doc.isVerified });
      setDoctors((prev) =>
        prev.map((d) => (d._id === doc._id ? { ...d, isVerified: !d.isVerified } : d))
      );
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update doctor');
    } finally {
      setBusyId(null);
    }
  };

  if (user.role !== 'admin') {
    return (
      <div className="page">
        <div className="empty-state">
          <p className="empty-title">Admin access only</p>
          <p className="empty-hint">Please log in with an admin account.</p>
        </div>
      </div>
    );
  }

  const waiting = doctors.filter((d) => !d.isVerified).length;

  return (
    <div className="page">
      <div className="page-header">
        <h2>Admin panel</h2>
        <p>Check each doctor's registration number, then verify or remove verification. {waiting} waiting.</p>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : doctors.length === 0 ? (
        <div className="empty-state">
          <p className="empty-title">No doctors yet</p>
          <p className="empty-hint">Doctors appear here after they save their profile.</p>
        </div>
      ) : (
        <div className="admin-list">
          {doctors.map((doc) => (
            <div key={doc._id} className="admin-row">
              <div className="admin-info">
                <h3>Dr. {doc.user?.name}</h3>
                <p>{doc.user?.email}</p>
                <p>
                  <strong>{doc.specialization}</strong> &middot; Reg. no: {doc.registrationNumber || 'not added'}
                </p>
              </div>
              <div className="admin-actions">
                <span className={doc.isVerified ? 'status-badge status-confirmed' : 'status-badge status-pending'}>
                  {doc.isVerified ? 'VERIFIED' : 'NOT VERIFIED'}
                </span>
                <button
                  className={doc.isVerified ? 'admin-btn remove' : 'admin-btn verify'}
                  disabled={busyId === doc._id}
                  onClick={() => toggleVerified(doc)}
                >
                  {doc.isVerified ? 'Remove' : 'Verify'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminPanel;
