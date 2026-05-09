import React, { useState } from 'react';
import { Sparkles, LayoutDashboard } from 'lucide-react';
import JobCard from './components/JobCard';
import MatchResults from './components/MatchResults';
import Dashboard from './components/Dashboard';

function App() {
  const [activeTab, setActiveTab] = useState('match');
  const [candidates, setCandidates] = useState([]);
  const [shortlist, setShortlist] = useState([]);

  return (
    <div className="app-shell">
      {/* ── Sticky Header with Tab Nav ── */}
      <header className="app-header">
        <div className="app-logo">
          <Sparkles size={20} />
          Mike Smart Match
        </div>
        <nav className="tab-nav">
          <button
            id="tab-find-matches"
            className={`tab-btn ${activeTab === 'match' ? 'active' : ''}`}
            onClick={() => setActiveTab('match')}
          >
            <Sparkles size={15} />
            Find Matches
          </button>
          <button
            id="tab-dashboard"
            className={`tab-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <LayoutDashboard size={15} />
            Dashboard
          </button>
        </nav>
      </header>

      {/* ── Page Content ── */}
      <main className="page-content">
        {activeTab === 'match' ? (
          <div className="container">
            <JobCard onResults={setCandidates} />
            <MatchResults
              candidates={candidates}
              shortlist={shortlist}
              setShortlist={setShortlist}
            />
          </div>
        ) : (
          <Dashboard />
        )}
      </main>
    </div>
  );
}

export default App;
