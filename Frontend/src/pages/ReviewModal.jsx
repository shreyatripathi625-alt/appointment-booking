import { useState } from 'react';
import API from '../services/api';
import { toast } from '../components/Toast';

const ReviewModal = ({ doctor, onClose, onSubmitted }) => {
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await API.post('/reviews/add', {
        doctorId: doctor.user?._id || doctor.user,
        rating,
        comment,
      });
      toast.success('Review added successfully');
      onSubmitted();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not submit review. Please log in first.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <h3>Write a review</h3>
        <p className="modal-sub">Dr. {doctor?.user?.name}</p>

        <form onSubmit={handleSubmit}>
          <label>Your rating</label>
          <div className="star-select">
            {[1, 2, 3, 4, 5].map((n) => (
              <span
                key={n}
                className={n <= (hoverRating || rating) ? 'star filled' : 'star'}
                onMouseEnter={() => setHoverRating(n)}
                onMouseLeave={() => setHoverRating(0)}
                onClick={() => setRating(n)}
              >
                ★
              </span>
            ))}
          </div>

          <label>Your comment (optional)</label>
          <textarea
            rows={3}
            placeholder="How was your experience with this doctor?"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />

          <div className="modal-actions">
            <button type="button" className="btn-cancel" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-confirm" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit review'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReviewModal;
