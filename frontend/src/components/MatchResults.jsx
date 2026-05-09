import React, { useState, useMemo } from 'react';
import { Award, Bookmark, BookmarkCheck, FilterX } from 'lucide-react';
import FilterBar from './FilterBar';

const MatchResults = ({ candidates, shortlist, setShortlist }) => {
  // ⚠️ ALL hooks must come before any early return (Rules of Hooks)
  const [minScore, setMinScore] = useState(0);
  const [locationFilter, setLocationFilter] = useState('');

  // Derive unique locations from candidates
  const locations = useMemo(() => {
    if (!candidates || candidates.length === 0) return [];
    const locs = new Set();
    candidates.forEach((c) => { if (c.location) locs.add(c.location); });
    return [...locs].sort();
  }, [candidates]);

  // Apply filters
  const filtered = useMemo(() => {
    if (!candidates || candidates.length === 0) return [];
    return candidates.filter((c) => {
      const scoreOk = c.match_score >= minScore;
      const locOk = !locationFilter || c.location === locationFilter;
      return scoreOk && locOk;
    });
  }, [candidates, minScore, locationFilter]);

  // Early return AFTER all hooks
  if (!candidates || candidates.length === 0) return null;

  const toggleShortlist = (cand) => {
    setShortlist((prev) => {
      const exists = prev.some((s) => s.id === cand.id);
      return exists ? prev.filter((s) => s.id !== cand.id) : [...prev, cand];
    });
  };

  const getScoreClass = (score) => {
    if (score >= 80) return 'score-high';
    if (score >= 55) return 'score-medium';
    return 'score-low';
  };

  return (
    <div className="glass-panel animate-slide-up delay-1">
      <div className="results-header">
        <div>
          <h2 className="title">Top Candidates</h2>
          <p className="subtitle">Ranked by semantic match against your job description.</p>
        </div>
        {shortlist.length > 0 && (
          <div className="shortlist-banner">
            <BookmarkCheck size={15} />
            {shortlist.length} shortlisted
          </div>
        )}
      </div>

      {/* Filter Bar */}
      <FilterBar
        minScore={minScore}
        setMinScore={setMinScore}
        locationFilter={locationFilter}
        setLocationFilter={setLocationFilter}
        locations={locations}
      />

      {/* Results count */}
      <div style={{ marginBottom: '1rem' }}>
        <span className="results-count">
          {filtered.length} of {candidates.length} candidates shown
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="no-results">
          <FilterX size={40} />
          <p>No candidates match the current filters.</p>
        </div>
      ) : (
        <div className="results-grid">
          {filtered.map((cand, index) => {
            const isShortlisted = shortlist.some((s) => s.id === cand.id);
            return (
              <div
                key={cand.id || index}
                className={`candidate-card animate-slide-up delay-${(index % 6) + 1} ${isShortlisted ? 'shortlisted' : ''}`}
              >
                <div className="candidate-header">
                  <div className="candidate-name">
                    {cand.match_score > 90 && <span className="pulse-indicator" title="Hot Match" />}
                    {cand.name}
                  </div>
                  <div className="candidate-actions">
                    <div className={`score-badge ${getScoreClass(cand.match_score)}`}>
                      <Award size={13} />
                      {Math.round(cand.match_score)}%
                    </div>
                    <button
                      className={`bookmark-btn ${isShortlisted ? 'active' : ''}`}
                      onClick={() => toggleShortlist(cand)}
                      title={isShortlisted ? 'Remove from shortlist' : 'Add to shortlist'}
                    >
                      {isShortlisted
                        ? <BookmarkCheck size={16} />
                        : <Bookmark size={16} />
                      }
                    </button>
                  </div>
                </div>
                <p className="candidate-rationale">{cand.rationale}</p>

                {/* AI Match Insights */}
                <div className="match-insights">
                  <div className="insight-scores">
                    <div className="insight-score-row">
                      <div className="insight-score-label">
                        <span>Skills</span>
                        <span>{Math.round(cand.skills_score || 0)}%</span>
                      </div>
                      <div className="insight-score-bar-bg">
                        <div className="insight-score-bar-fill" style={{ width: `${cand.skills_score || 0}%` }} />
                      </div>
                    </div>
                    <div className="insight-score-row">
                      <div className="insight-score-label">
                        <span>Experience</span>
                        <span>{Math.round(cand.experience_score || 0)}%</span>
                      </div>
                      <div className="insight-score-bar-bg">
                        <div className="insight-score-bar-fill" style={{ width: `${cand.experience_score || 0}%` }} />
                      </div>
                    </div>
                    <div className="insight-score-row">
                      <div className="insight-score-label">
                        <span>Role Fit</span>
                        <span>{Math.round(cand.role_fit_score || 0)}%</span>
                      </div>
                      <div className="insight-score-bar-bg">
                        <div className="insight-score-bar-fill" style={{ width: `${cand.role_fit_score || 0}%` }} />
                      </div>
                    </div>
                  </div>

                  <div className="pro-con-tags">
                    {(cand.pros || []).map((pro, i) => (
                      <span key={i} className="tag-pro">+{pro}</span>
                    ))}
                    {(cand.cons || []).map((con, i) => (
                      <span key={i} className="tag-con">-{con}</span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MatchResults;
