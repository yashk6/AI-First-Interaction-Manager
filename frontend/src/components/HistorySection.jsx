import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { setForm } from '../store';
import { History, Calendar, CheckSquare } from 'lucide-react';

export default function HistorySection() {
  const dispatch = useDispatch();
  const history = useSelector(state => state.metadata.history);
  
  const formatDate = (isoString) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleCardClick = (interaction) => {
    // Populate form with this interaction
    dispatch(setForm(interaction));
    // Scroll form into view if needed
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="history-section">
      <h3 className="section-title" style={{ marginTop: '20px' }}>
        <History size={16} /> Recent Logged Interactions ({history.length})
      </h3>
      
      {history.length === 0 ? (
        <div style={{ color: '#94a3b8', fontStyle: 'italic', padding: '16px', textAlign: 'center' }}>
          No logged interactions found. Seed the database or log a new one to see history.
        </div>
      ) : (
        <div className="history-list">
          {history.map(item => (
            <div 
              key={item.id} 
              className="history-card"
              onClick={() => handleCardClick(item)}
              title="Click to load and edit this interaction"
            >
              <div className="history-card-header">
                <span className="history-card-name">{item.hcp_name}</span>
                <span className="history-card-type">{item.type}</span>
              </div>
              
              <div className="history-card-date" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Calendar size={11} /> {formatDate(item.datetime)}
              </div>
              
              {item.topics && (
                <div className="history-card-topics">
                  <strong>Topics:</strong> {item.topics}
                </div>
              )}
              
              <div className="history-card-footer">
                <span className={`history-badge ${item.sentiment.toLowerCase()}`}>
                  Sentiment: {item.sentiment}
                </span>
                <span style={{ fontSize: '11px', color: '#94a3b8' }}>
                  ID: #{item.id}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
