import React from 'react';

const AIScanner = () => {
  return (
    <div className="ai-scanner-container animate-slide-up">
      <div className="ai-nodes">
        <div className="ai-node"></div>
        <div className="ai-node"></div>
        <div className="ai-node"></div>
      </div>
      
      <div className="scan-line-container">
        <div className="scan-line"></div>
      </div>
      
      <div className="scanning-text">
        Mike AI is scanning your talent pool<span>.</span><span>.</span><span>.</span>
      </div>
      
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', maxWidth: '400px' }}>
        Analyzing job requirements and ranking candidates based on semantic compatibility and experience alignment.
      </p>
    </div>
  );
};

export default AIScanner;
