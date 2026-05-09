import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Loader2, Briefcase, MapPin, Search, CheckCircle, Calendar, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';

const STAGES = [
  { id: 'Matched', label: 'Matched', icon: Sparkles, class: 'stage-matched' },
  { id: 'Shortlisted', label: 'Shortlisted', icon: Search, class: 'stage-shortlisted' },
  { id: 'Interviewing', label: 'Interviewing', icon: Calendar, class: 'stage-interviewing' },
  { id: 'Offered', label: 'Offered', icon: CheckCircle, class: 'stage-offered' }
];

const Pipeline = () => {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dragOverColumn, setDragOverColumn] = useState(null);

  const fetchCandidates = async () => {
    setLoading(true);
    try {
      const res = await axios.get('http://localhost:8000/api/candidates');
      setCandidates(res.data.candidates || []);
    } catch (e) {
      console.error('Failed to load candidates', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCandidates();
  }, []);

  const onDragStart = (e, id) => {
    e.dataTransfer.setData('candidateId', id);
  };

  const onDragOver = (e, stageId) => {
    e.preventDefault();
    setDragOverColumn(stageId);
  };

  const onDragLeave = () => {
    setDragOverColumn(null);
  };

  const triggerConfetti = () => {
    const duration = 3 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };
    const randomInRange = (min, max) => Math.random() * (max - min) + min;

    const interval = setInterval(function() {
      const timeLeft = animationEnd - Date.now();
      if (timeLeft <= 0) return clearInterval(interval);

      const particleCount = 50 * (timeLeft / duration);
      confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
      confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
    }, 250);
  };

  const onDrop = async (e, newStatus) => {
    e.preventDefault();
    setDragOverColumn(null);
    const id = e.dataTransfer.getData('candidateId');
    
    if (newStatus === 'Offered') {
      triggerConfetti();
    }

    const originalCandidates = [...candidates];
    setCandidates(prev => prev.map(c => c.id === id ? { ...c, status: newStatus } : c));

    try {
      await axios.put(`http://localhost:8000/api/candidates/${id}/status`, { status: newStatus });
    } catch (e) {
      console.error('Failed to update status', e);
      setCandidates(originalCandidates);
      alert('Failed to update status.');
    }
  };

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
      <Loader2 className="spinner" size={32} />
    </div>
  );

  return (
    <div className="kanban-board animate-slide-up">
      {STAGES.map((stage) => {
        const stageCandidates = candidates.filter(c => (c.status || 'Matched') === stage.id);
        const Icon = stage.icon;

        return (
          <div 
            key={stage.id} 
            className={`kanban-column ${stage.class} ${dragOverColumn === stage.id ? 'drag-over' : ''}`}
            onDragOver={(e) => onDragOver(e, stage.id)}
            onDragLeave={onDragLeave}
            onDrop={(e) => onDrop(e, stage.id)}
          >
            <div className="kanban-header">
              <div className="kanban-title">
                <Icon size={16} />
                {stage.label}
              </div>
              <div className="kanban-count">{stageCandidates.length}</div>
            </div>

            <div className="kanban-cards-area">
              {stageCandidates.length > 0 ? (
                stageCandidates.map((cand) => (
                  <div 
                    key={cand.id}
                    className="kanban-card"
                    draggable
                    onDragStart={(e) => onDragStart(e, cand.id)}
                  >
                    <div className="kanban-card-name">{cand.name}</div>
                    <div className="kanban-card-role">{cand.role}</div>
                    <div className="kanban-card-meta">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <MapPin size={12} />
                        {cand.location}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Briefcase size={12} />
                        {cand.experience_band}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="kanban-empty">
                  <Icon size={24} />
                  <span>No candidates here</span>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default Pipeline;
