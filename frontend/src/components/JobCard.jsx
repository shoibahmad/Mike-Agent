import React, { useState } from 'react';
import { Sparkles, Loader2 } from 'lucide-react';
import axios from 'axios';

const JobCard = ({ onResults, setLoading }) => {
  const [jdText, setJdText] = useState("We are looking for a Senior React Developer with 5+ years of experience. Must have strong skills in Next.js, Tailwind CSS, and TypeScript. Experience with Python/FastAPI is a plus. Remote role.");
  const [localLoading, setLocalLoading] = useState(false);

  const handleFindMatches = async () => {
    if (!jdText.trim()) return;
    
    setLocalLoading(true);
    setLoading(true);
    try {
      // Assuming backend is running on localhost:8000
      const response = await axios.post('http://localhost:8000/api/mike/match', {
        job_description: jdText
      });
      
      onResults(response.data.candidates || []);
    } catch (error) {
      console.error("Error finding matches:", error);
      alert("Failed to find matches. Please ensure the backend is running.");
    } finally {
      setLocalLoading(false);
      setLoading(false);
    }
  };

  return (
    <div className="glass-panel animate-slide-up">
      <div className="mike-badge">
        <Sparkles size={14} /> Matched by Mike
      </div>
      <h2 className="title">Job Description</h2>
      <p className="subtitle">Paste the JD below to let Mike find the best candidates in your database.</p>
      
      <textarea 
        className="textarea-jd"
        value={jdText}
        onChange={(e) => setJdText(e.target.value)}
        placeholder="Paste Job Description here..."
      />
      
      <button 
        className="btn-primary" 
        onClick={handleFindMatches}
        disabled={localLoading}
      >
        {localLoading ? (
          <>
            <Loader2 size={18} className="spinner" /> 
            Mike is analyzing...
          </>
        ) : (
          <>
            <Sparkles size={18} /> 
            Find Matches
          </>
        )}
      </button>
    </div>
  );
};

export default JobCard;
