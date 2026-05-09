import React, { useState, useEffect, useCallback } from 'react';
import {
  Users, Zap, BarChart2, Pencil, Trash2, UserPlus, Loader2, RefreshCw
} from 'lucide-react';
import axios from 'axios';
import CandidateModal from './CandidateModal';

const Dashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [loadingAnalytics, setLoadingAnalytics] = useState(true);
  const [loadingCandidates, setLoadingCandidates] = useState(true);
  const [modal, setModal] = useState({ open: false, mode: 'add', candidate: null });
  const [deletingId, setDeletingId] = useState(null);
  const [cardOrder, setCardOrder] = useState(['candidates', 'skills', 'experience']);
  const [draggedIdx, setDraggedIdx] = useState(null);

  const fetchAnalytics = useCallback(async () => {
    setLoadingAnalytics(true);
    try {
      const res = await axios.get('http://localhost:8000/api/analytics');
      setAnalytics(res.data);
    } catch (e) {
      console.error('Failed to load analytics', e);
    } finally {
      setLoadingAnalytics(false);
    }
  }, []);

  const fetchCandidates = useCallback(async () => {
    setLoadingCandidates(true);
    try {
      const res = await axios.get('http://localhost:8000/api/candidates');
      setCandidates(res.data.candidates || []);
    } catch (e) {
      console.error('Failed to load candidates', e);
    } finally {
      setLoadingCandidates(false);
    }
  }, []);

  useEffect(() => {
    fetchAnalytics();
    fetchCandidates();
  }, [fetchAnalytics, fetchCandidates]);

  const refresh = () => {
    fetchAnalytics();
    fetchCandidates();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this candidate?')) return;
    setDeletingId(id);
    try {
      await axios.delete(`http://localhost:8000/api/candidates/${id}`);
      refresh();
    } catch (e) {
      alert('Failed to delete candidate.');
    } finally {
      setDeletingId(null);
    }
  };

  const openAdd = () => setModal({ open: true, mode: 'add', candidate: null });
  const openEdit = (cand) => setModal({ open: true, mode: 'edit', candidate: cand });
  const closeModal = () => setModal({ open: false, mode: 'add', candidate: null });

  return (
    <div className="container" style={{ padding: '0' }}>
      {/* ── Analytics ── */}
      <div className="glass-panel animate-slide-up">
        <div className="dashboard-header">
          <div>
            <h2 className="title">Talent Pool Analytics</h2>
            <p className="subtitle">Live statistics about your candidate database.</p>
          </div>
          <button className="btn-secondary" onClick={refresh} title="Refresh">
            <RefreshCw size={14} />
            Refresh
          </button>
        </div>

        {loadingAnalytics ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            <Loader2 size={16} className="spinner" /> Loading analytics…
          </div>
        ) : analytics ? (
          <div className="analytics-grid draggable">
            {cardOrder.map((cardType, idx) => {
              if (cardType === 'candidates') return (
                <div 
                  key="candidates" 
                  className={`stat-card draggable ${draggedIdx === idx ? 'dragging' : ''}`}
                  draggable
                  onDragStart={() => setDraggedIdx(idx)}
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (draggedIdx === null || draggedIdx === idx) return;
                    const newOrder = [...cardOrder];
                    const temp = newOrder[draggedIdx];
                    newOrder.splice(draggedIdx, 1);
                    newOrder.splice(idx, 0, temp);
                    setCardOrder(newOrder);
                    setDraggedIdx(idx);
                  }}
                  onDragEnd={() => setDraggedIdx(null)}
                >
                  <Users size={22} className="stat-icon" />
                  <div className="stat-value">{analytics.total_candidates}</div>
                  <div className="stat-label">Total Candidates</div>
                </div>
              );
              
              if (cardType === 'skills') return (
                <div 
                  key="skills" 
                  className={`stat-card draggable ${draggedIdx === idx ? 'dragging' : ''}`}
                  style={{ gridColumn: 'span 2' }}
                  draggable
                  onDragStart={() => setDraggedIdx(idx)}
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (draggedIdx === null || draggedIdx === idx) return;
                    const newOrder = [...cardOrder];
                    const temp = newOrder[draggedIdx];
                    newOrder.splice(draggedIdx, 1);
                    newOrder.splice(idx, 0, temp);
                    setCardOrder(newOrder);
                    setDraggedIdx(idx);
                  }}
                  onDragEnd={() => setDraggedIdx(null)}
                >
                  <Zap size={22} className="stat-icon" />
                  <div className="stat-label" style={{ marginBottom: '0.5rem' }}>Top Skills in Pool</div>
                  {analytics.top_skills.length > 0 ? (
                    <div className="skill-tags">
                      {analytics.top_skills.map((skill) => (
                        <span key={skill} className="skill-tag">{skill}</span>
                      ))}
                    </div>
                  ) : (
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>No data yet</span>
                  )}
                </div>
              );

              if (cardType === 'experience') return (
                <div 
                  key="experience" 
                  className={`stat-card draggable ${draggedIdx === idx ? 'dragging' : ''}`}
                  style={{ gridColumn: 'span 2' }}
                  draggable
                  onDragStart={() => setDraggedIdx(idx)}
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (draggedIdx === null || draggedIdx === idx) return;
                    const newOrder = [...cardOrder];
                    const temp = newOrder[draggedIdx];
                    newOrder.splice(draggedIdx, 1);
                    newOrder.splice(idx, 0, temp);
                    setCardOrder(newOrder);
                    setDraggedIdx(idx);
                  }}
                  onDragEnd={() => setDraggedIdx(null)}
                >
                  <BarChart2 size={22} className="stat-icon" />
                  <div className="stat-label" style={{ marginBottom: '0.75rem' }}>Experience Distribution</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {Object.entries(analytics.experience_distribution).map(([band, count]) => {
                      const pct = Math.round((count / analytics.total_candidates) * 100);
                      return (
                        <div key={band}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '0.2rem' }}>
                            <span style={{ color: 'var(--text-secondary)' }}>{band}</span>
                            <span style={{ color: 'var(--accent-primary)', fontWeight: 700 }}>{count} ({pct}%)</span>
                          </div>
                          <div style={{ height: '4px', background: 'rgba(255,255,255,0.06)', borderRadius: '4px', overflow: 'hidden' }}>
                            <div style={{
                              height: '100%',
                              width: `${pct}%`,
                              background: 'linear-gradient(90deg, var(--accent-primary), var(--accent-secondary))',
                              borderRadius: '4px',
                              transition: 'width 0.8s ease'
                            }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
              return null;
            })}
          </div>
        ) : (
          <p style={{ color: 'var(--text-secondary)' }}>Failed to load analytics.</p>
        )}
      </div>

      {/* ── Candidate Table ── */}
      <div className="glass-panel animate-slide-up delay-1">
        <div className="dashboard-header">
          <div>
            <h2 className="title">Candidate Database</h2>
            <p className="subtitle">View, add, edit or remove candidates from your talent pool.</p>
          </div>
          <button className="btn-primary" onClick={openAdd}>
            <UserPlus size={16} />
            Add Candidate
          </button>
        </div>

        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Role</th>
                <th>Skills</th>
                <th>Experience</th>
                <th>Location</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loadingCandidates ? (
                <tr>
                  <td colSpan={6} className="table-loading">
                    <Loader2 size={18} className="spinner" style={{ display: 'inline', marginRight: 8 }} />
                    Loading candidates…
                  </td>
                </tr>
              ) : candidates.length === 0 ? (
                <tr>
                  <td colSpan={6} className="table-empty">
                    No candidates in the database yet. Click "Add Candidate" to get started.
                  </td>
                </tr>
              ) : (
                candidates.map((cand) => (
                  <tr key={cand.id}>
                    <td style={{ fontWeight: 600 }}>{cand.name}</td>
                    <td style={{ color: 'var(--accent-primary)' }}>{cand.role}</td>
                    <td style={{ maxWidth: 200 }}>
                      <div className="skill-tags">
                        {(cand.skills || '').split(',').map((s) => s.trim()).filter(Boolean).map((s) => (
                          <span key={s} className="skill-tag">{s}</span>
                        ))}
                      </div>
                    </td>
                    <td style={{ color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{cand.experience_band}</td>
                    <td style={{ color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{cand.location}</td>
                    <td>
                      <div className="table-actions">
                        <button
                          className="btn-icon"
                          title="Edit"
                          onClick={() => openEdit(cand)}
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          className="btn-danger"
                          title="Delete"
                          onClick={() => handleDelete(cand.id)}
                          disabled={deletingId === cand.id}
                        >
                          {deletingId === cand.id
                            ? <Loader2 size={13} className="spinner" />
                            : <Trash2 size={13} />
                          }
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Modal ── */}
      {modal.open && (
        <CandidateModal
          mode={modal.mode}
          candidate={modal.candidate}
          onClose={closeModal}
          onSaved={refresh}
        />
      )}
    </div>
  );
};

export default Dashboard;
