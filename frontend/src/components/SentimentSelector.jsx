import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { setField } from '../store';
import { Smile, Meh, Frown } from 'lucide-react';

export default function SentimentSelector() {
  const dispatch = useDispatch();
  const sentiment = useSelector(state => state.form.sentiment) || 'Neutral';

  const handleSentimentChange = (e) => {
    dispatch(setField({ field: 'sentiment', value: e.target.value }));
  };

  return (
    <div className="form-group full-width">
      <label className="form-label">Observed/Inferred HCP Sentiment</label>
      <div className="sentiment-container">
        {/* Positive */}
        <label className={`sentiment-option positive ${sentiment === 'Positive' ? 'checked' : ''}`}>
          <input
            type="radio"
            name="sentiment"
            value="Positive"
            checked={sentiment === 'Positive'}
            onChange={handleSentimentChange}
          />
          <div className="sentiment-label">
            <span className="sentiment-emoji">😊</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Smile size={14} /> Positive
            </span>
          </div>
        </label>

        {/* Neutral */}
        <label className={`sentiment-option neutral ${sentiment === 'Neutral' ? 'checked' : ''}`}>
          <input
            type="radio"
            name="sentiment"
            value="Neutral"
            checked={sentiment === 'Neutral'}
            onChange={handleSentimentChange}
          />
          <div className="sentiment-label">
            <span className="sentiment-emoji">😐</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Meh size={14} /> Neutral
            </span>
          </div>
        </label>

        {/* Negative */}
        <label className={`sentiment-option negative ${sentiment === 'Negative' ? 'checked' : ''}`}>
          <input
            type="radio"
            name="sentiment"
            value="Negative"
            checked={sentiment === 'Negative'}
            onChange={handleSentimentChange}
          />
          <div className="sentiment-label">
            <span className="sentiment-emoji">🙁</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Frown size={14} /> Negative
            </span>
          </div>
        </label>
      </div>
    </div>
  );
}
