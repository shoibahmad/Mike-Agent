import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Activity, Clock } from 'lucide-react';

const ActivityFeed = () => {
  const [activities, setActivities] = useState([]);

  const fetchActivities = async () => {
    try {
      const res = await axios.get('http://localhost:8000/api/activities');
      setActivities(res.data.activities || []);
    } catch (e) {
      console.error('Failed to load activities', e);
    }
  };

  useEffect(() => {
    fetchActivities();
    const interval = setInterval(fetchActivities, 10000); // Polling every 10s
    return () => clearInterval(interval);
  }, []);

  const formatTime = (iso) => {
    const date = new Date(iso);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <aside className="activity-feed">
      <h3 className="activity-title">
        <Activity size={18} className="stat-icon" />
        Activity Feed
      </h3>
      
      <div className="activity-list">
        {activities.length === 0 ? (
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>No recent activity.</p>
        ) : (
          activities.map((item) => (
            <div key={item.id} className="activity-item">
              <div className="activity-dot" />
              <div>
                <div className="activity-content">
                  <strong>{item.candidate_name}</strong> {item.action}
                </div>
                <div className="activity-time">
                  <Clock size={10} style={{ marginRight: '4px' }} />
                  {formatTime(item.timestamp)}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </aside>
  );
};

export default ActivityFeed;
