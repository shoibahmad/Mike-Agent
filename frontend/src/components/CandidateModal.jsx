import React, { useState, useEffect } from 'react';
import { X, Loader2, UserPlus, Pencil } from 'lucide-react';
import axios from 'axios';

const EXPERIENCE_OPTIONS = [
  'Intern (< 1 year)',
  'Junior (1-2 years)',
  'Mid-level (3-5 years)',
  'Senior (5+ years)',
  'Lead / Principal (8+ years)',
];

const EMPTY_FORM = {
  name: '',
  role: '',
  skills: '',
  experience_band: EXPERIENCE_OPTIONS[2],
  location: '',
};

const CandidateModal = ({ mode, candidate, onClose, onSaved }) => {
  const isEdit = mode === 'edit';
  const [form, setForm] = useState(isEdit ? candidate : EMPTY_FORM);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setForm(isEdit ? candidate : EMPTY_FORM);
  }, [candidate, isEdit]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.role.trim()) {
      setError('Name and Role are required.');
      return;
    }
    setLoading(true);
    try {
      if (isEdit) {
        await axios.put(`http://localhost:8000/api/candidates/${candidate.id}`, form);
      } else {
        await axios.post('http://localhost:8000/api/candidates', form);
      }
      onSaved();
      onClose();
    } catch (err) {
      setError(err.response?.data?.detail || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h3 className="modal-title" style={{ marginBottom: 0 }}>
            {isEdit ? 'Edit Candidate' : 'Add New Candidate'}
          </h3>
          <button className="btn-icon" onClick={onClose}><X size={18} /></button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-field">
              <label className="form-label" htmlFor="modal-name">Full Name *</label>
              <input
                id="modal-name"
                className="form-input"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. Alice Smith"
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="modal-role">Role / Title *</label>
              <input
                id="modal-role"
                className="form-input"
                name="role"
                value={form.role}
                onChange={handleChange}
                placeholder="e.g. Senior Frontend Dev"
                required
              />
            </div>

            <div className="form-field full-width">
              <label className="form-label" htmlFor="modal-skills">Skills (comma-separated)</label>
              <input
                id="modal-skills"
                className="form-input"
                name="skills"
                value={form.skills}
                onChange={handleChange}
                placeholder="e.g. React, TypeScript, GraphQL"
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="modal-exp">Experience Band</label>
              <select
                id="modal-exp"
                className="form-select"
                name="experience_band"
                value={form.experience_band}
                onChange={handleChange}
              >
                {EXPERIENCE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="modal-location">Location</label>
              <input
                id="modal-location"
                className="form-input"
                name="location"
                value={form.location}
                onChange={handleChange}
                placeholder="e.g. Remote / New York, NY"
              />
            </div>
          </div>

          {error && (
            <p style={{ color: 'var(--danger)', fontSize: '0.85rem', marginBottom: '1rem' }}>{error}</p>
          )}

          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={onClose} disabled={loading}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? (
                <><Loader2 size={16} className="spinner" /> Saving…</>
              ) : isEdit ? (
                <><Pencil size={16} /> Save Changes</>
              ) : (
                <><UserPlus size={16} /> Add Candidate</>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CandidateModal;
