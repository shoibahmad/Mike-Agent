import React, { useState } from 'react';
import { Sparkles, LayoutDashboard, GitMerge, Search, User } from 'lucide-react';
import JobCard from './components/JobCard';
import MatchResults from './components/MatchResults';
import Dashboard from './components/Dashboard';
import Pipeline from './components/Pipeline';


import AIScanner from './components/AIScanner';

function App() {
  const [activeTab, setActiveTab] = useState('match');
  const [candidates, setCandidates] = useState([]);
  const [shortlist, setShortlist] = useState([]);
  const [matchingLoading, setMatchingLoading] = useState(false);

  return (
    <div className="app-shell">
      {/* ── Main Content Area ── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <header className="app-header">
          <div className="app-logo">
            <div className="logo-icon">
              <Sparkles size={18} color="#fff" />
            </div>
            Mike AI
          </div>

          <nav className="tab-nav">
            <button
              className={`tab-btn ${activeTab === 'match' ? 'active' : ''}`}
              onClick={() => setActiveTab('match')}
            >
              Find Matches
            </button>
            <button
              className={`tab-btn ${activeTab === 'pipeline' ? 'active' : ''}`}
              onClick={() => setActiveTab('pipeline')}
            >
              Pipeline
            </button>
            <button
              className={`tab-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => setActiveTab('dashboard')}
            >
              Dashboard
            </button>
          </nav>

          <div className="header-actions" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div className="search-pill" style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.5rem', 
              background: 'rgba(255,255,255,0.05)', 
              padding: '0.4rem 0.75rem', 
              borderRadius: '20px',
              border: '1px solid rgba(255,255,255,0.05)',
              color: 'var(--text-secondary)',
              fontSize: '0.8rem'
            }}>
              <Search size={14} />
              <span>Search...</span>
            </div>
            <div className="user-avatar" style={{ 
              width: '32px', 
              height: '32px', 
              borderRadius: '50%', 
              background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}>
              <User size={16} color="#fff" />
            </div>
          </div>
        </header>

        <main className="page-content">
          {activeTab === 'match' && (
            <div className="container">
              <JobCard onResults={setCandidates} setLoading={setMatchingLoading} />
              {matchingLoading ? (
                <div className="glass-panel">
                  <AIScanner />
                </div>
              ) : (
                <MatchResults
                  candidates={candidates}
                  shortlist={shortlist}
                  setShortlist={setShortlist}
                />
              )}
            </div>
          )}
          {activeTab === 'pipeline' && <Pipeline />}
          {activeTab === 'dashboard' && <Dashboard />}
        </main>
      </div>
    </div>
  );
}

export default App;
