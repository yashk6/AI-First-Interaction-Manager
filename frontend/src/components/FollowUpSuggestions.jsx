import React from 'react';
import { useSelector } from 'react-redux';
import { Sparkles } from 'lucide-react';

export default function FollowUpSuggestions({ onSelectSuggestion }) {
  const suggestions = useSelector(state => state.form.suggested_follow_ups) || [];

  if (suggestions.length === 0) {
    return null;
  }

  return (
    <div className="form-group" style={{ marginTop: '14px' }}>
      <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#6b21a8' }}>
        <Sparkles size={14} className="chat-header-spark" /> AI Suggested Follow-ups (Click to add)
      </label>
      <div className="ai-suggestion-list">
        {suggestions.map((suggestion, index) => (
          <div
            key={index}
            className="ai-suggestion-tag"
            onClick={() => onSelectSuggestion(suggestion)}
          >
            {suggestion}
          </div>
        ))}
      </div>
    </div>
  );
}
