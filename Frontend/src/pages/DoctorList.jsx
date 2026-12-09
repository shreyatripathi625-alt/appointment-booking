import { useState, useEffect } from 'react';
import API from '../services/api';
import { toast } from '../components/Toast';
import BookAppointment from './BookAppointment';
import ReviewModal from './ReviewModal';

const Stars = ({ value }) => {
  const rounded = Math.round(value || 0);
  return (
    <span className="stars">
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={n <= rounded ? 'star filled' : 'star'}>★</span>
      ))}
    </span>
  );
};

const DoctorList = () => {
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [reviewDoctor, setReviewDoctor] = useState(null);
  const [ratings, setRatings] = useState({});
  const [expandedReviews, setExpandedReviews] = useState(null);

  const fetchRatings = async (doctorList) => {
    const entries = await Promise.all(
      doctorList.map(async (doc) => {
        const userId = doc.user?._id || doc.user;
        try {
          const { data } = await API.get(`/reviews/doctor/${userId}`);
          return [doc._id, data];
        } catch (err) {
          return [doc._id, null];
        }
      })
    );
    setRatings(Object.fromEntries(entries));
  };

  const fetchDoctors = async (query = '') => {
    try {
      const { data } = await API.get(`/doctors/all?specialization=${query}`);
      setDoctors(data);
      fetchRatings(data);
    } catch (err) {
      toast.error('Could not load doctors');
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  const handleSearch = (e) => {
    setSearch(e.target.value);
    fetchDoctors(e.target.value);
  };

  const getInitials = (name = '') =>
    name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();

  const refreshRatingFor = async (doc) => {
    const userId = doc.user?._id || doc.user;
    try {
      const { data } = await API.get(`/reviews/doctor/${userId}`);
      setRatings((prev) => ({ ...prev, [doc._id]: data }));
    } catch (err) {
      // ignore
    }
  };

  return (
    <div>
      <div className="hero">
        <svg className="hero-deco" viewBox="0 0 400 220" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M-10 120 L70 120 L92 58 L120 175 L150 20 L172 120 L410 120"
            stroke="#8EA0FF"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.75"
          />
          <circle cx="335" cy="55" r="4.5" fill="#8EA0FF" opacity="0.9" />
          <circle cx="372" cy="150" r="3.5" fill="#8EA0FF" opacity="0.7" />
          <circle cx="35" cy="175" r="3.5" fill="#8EA0FF" opacity="0.7" />
          <circle cx="230" cy="45" r="3" fill="#8EA0FF" opacity="0.6" />
        </svg>
        <h1>Find available doctors</h1>
        <p className="hero-sub">
          Search by specialization, compare fees and experience, and book a slot in under a minute. Look for the Verified badge.
        </p>
      </div>

      <div className="search-card-wrap">
        <input
          type="text"
          className="search-input"
          placeholder="Search by specialization (e.g., Dentist, Cardiologist)..."
          value={search}
          onChange={handleSearch}
        />
      </div>

      <div className="page" style={{ paddingTop: 32 }}>
        {doctors.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
                <line x1="16.5" y1="16.5" x2="21" y2="21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </div>
            <p className="empty-title">No doctors found</p>
            <p className="empty-hint">Try a different specialization, or check back once doctors are added.</p>
          </div>
        ) : (
          <div className="doctors-grid">
            {doctors.map((doc) => (
              <div key={doc._id} className="doctor-card">
                <div className="doc-top">
                  <div className="doctor-avatar">{getInitials(doc.user?.name)}</div>
                  <div>
                    <h3>Dr. {doc.user?.name}</h3>
                    <span className="specialization-tag">{doc.specialization}</span>
                  {doc.isVerified && <span className="verified-badge">&#10003; Verified</span>}
                  </div>
                </div>
                <div className="doc-meta">
                  <span><strong>{doc.experienceYears}</strong> yrs exp</span>
                  <span><strong>₹{doc.fees}</strong> fee</span>
                </div>

                <div className="rating-row">
                  {ratings[doc._id] && ratings[doc._id].totalReviews > 0 ? (
                    <>
                      <Stars value={ratings[doc._id].avgRating} />
                      <span className="rating-text">
                        {ratings[doc._id].avgRating} ({ratings[doc._id].totalReviews})
                      </span>
                    </>
                  ) : (
                    <span className="rating-text muted">No reviews yet</span>
                  )}
                </div>

                <button className="book-btn" onClick={() => setSelectedDoctor(doc)}>
                  Book Appointment
                </button>

                <div className="card-links">
                  <button className="link-btn" onClick={() => setReviewDoctor(doc)}>
                    Write a review
                  </button>
                  {ratings[doc._id] && ratings[doc._id].totalReviews > 0 && (
                    <button
                      className="link-btn"
                      onClick={() =>
                        setExpandedReviews(expandedReviews === doc._id ? null : doc._id)
                      }
                    >
                      {expandedReviews === doc._id ? 'Hide reviews' : 'See reviews'}
                    </button>
                  )}
                </div>

                {expandedReviews === doc._id && ratings[doc._id] && (
                  <div className="reviews-list">
                    {ratings[doc._id].reviews.map((r) => (
                      <div key={r._id} className="review-item">
                        <div className="review-item-top">
                          <span className="review-author">{r.patient?.name || 'Anonymous'}</span>
                          <Stars value={r.rating} />
                        </div>
                        {r.comment && <p className="review-comment">{r.comment}</p>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedDoctor && (
        <BookAppointment doctor={selectedDoctor} onClose={() => setSelectedDoctor(null)} />
      )}

      {reviewDoctor && (
        <ReviewModal
          doctor={reviewDoctor}
          onClose={() => setReviewDoctor(null)}
          onSubmitted={() => refreshRatingFor(reviewDoctor)}
        />
      )}
    </div>
  );
};

export default DoctorList;
