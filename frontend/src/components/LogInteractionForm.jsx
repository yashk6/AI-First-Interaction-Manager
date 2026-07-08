import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { setField, clearForm, setSavingState } from '../store';
import { addHistoryItem, updateHistoryItem } from '../store';
import HCPSearchSelect from './HCPSearchSelect';
import MaterialsSection from './MaterialsSection';
import SentimentSelector from './SentimentSelector';
import FollowUpSuggestions from './FollowUpSuggestions';
import { Calendar, Users, MessageSquare, Clipboard, FileCheck, Mic, Trash2, Save, FilePlus } from 'lucide-react';

export default function LogInteractionForm({ onVoiceTranscribe }) {
  const dispatch = useDispatch();
  const formData = useSelector(state => state.form);
  const history = useSelector(state => state.metadata.history);

  const [attendeeInput, setAttendeeInput] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [consentGiven, setConsentGiven] = useState(false);

  const handleFieldChange = (field, value) => {
    dispatch(setField({ field, value }));
  };

  const handleAddAttendee = (e) => {
    if (e.key === 'Enter' && attendeeInput.trim()) {
      e.preventDefault();
      if (!formData.attendees.includes(attendeeInput.trim())) {
        const newAttendees = [...formData.attendees, attendeeInput.trim()];
        handleFieldChange('attendees', newAttendees);
      }
      setAttendeeInput('');
    }
  };

  const handleRemoveAttendee = (name) => {
    const newAttendees = formData.attendees.filter(a => a !== name);
    handleFieldChange('attendees', newAttendees);
  };

  // Click suggestion callback to append to Follow-up Actions textarea
  const handleSelectSuggestion = (suggestion) => {
    const currentText = formData.outcomes || '';
    const separator = currentText ? '\n' : '';
    handleFieldChange('outcomes', `${currentText}${separator}• ${suggestion}`);
  };

  // Mock Voice Recording Flow
  const handleVoiceNoteClick = () => {
    if (!consentGiven) {
      const consent = window.confirm(
        "Voice Note Consent Request:\n\nDo you consent to recording your voice note for CRM logging purposes? The audio will be transcribed and analyzed by the AI Agent."
      );
      if (consent) {
        setConsentGiven(true);
        startRecordingFlow();
      }
    } else {
      startRecordingFlow();
    }
  };

  const startRecordingFlow = () => {
    if (isRecording) {
      // Stop recording early
      setIsRecording(false);
    } else {
      setIsRecording(true);
      // Mock recording for 3.5 seconds
      setTimeout(() => {
        setIsRecording(false);
        // Trigger parent callback with mock transcription
        const mockTranscriptions = [
          "Met Dr. Robert Chen today. Discussed GlucoGuard 5mg Sample stock. He was neutral about efficacy. Provided Safety Profile Booklet. Follow up in 2 weeks.",
          "Discussed LipidLow starter pack distribution with Dr. Jane Smith. Sentiment was highly positive. She requested 3 starter packs and clinical trials study. Scheduled follow up call in 1 week.",
          "Email exchange with Dr. Sarah Patel regarding RespiClear Inhaler Trial Kit. Discussed pediatric dosing questions. She was positive. Need to schedule dinner meeting."
        ];
        // Select random transcription
        const randomTx = mockTranscriptions[Math.floor(Math.random() * mockTranscriptions.length)];
        onVoiceTranscribe(randomTx);
      }, 3500);
    }
  };

  // Form Submit (Save to DB)
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.hcp_name) {
      alert("HCP Name is required to log an interaction.");
      return;
    }

    dispatch(setSavingState(true));
    try {
      const isEdit = !!formData.id;
      const url = isEdit 
        ? `http://localhost:8000/api/interactions/${formData.id}`
        : 'http://localhost:8000/api/interactions';
      
      const method = isEdit ? 'PUT' : 'POST';
      
      // Adapt payload structure to fit Pydantic schema
      const payload = {
        hcp_name: formData.hcp_name,
        type: formData.type,
        datetime: formData.datetime,
        attendees: formData.attendees,
        topics: formData.topics,
        sentiment: formData.sentiment,
        outcomes: formData.outcomes,
        suggested_follow_ups: formData.suggested_follow_ups,
        materials_shared: formData.materials_shared,
        samples_distributed: formData.samples_distributed
      };

      const response = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error("Failed to save interaction.");
      }

      const savedItem = await response.json();
      
      if (isEdit) {
        dispatch(updateHistoryItem(savedItem));
        alert("Interaction updated successfully in CRM database!");
      } else {
        dispatch(addHistoryItem(savedItem));
        alert("New interaction logged successfully to CRM database!");
      }
      
      dispatch(clearForm());
    } catch (err) {
      alert(`Error saving interaction: ${err.message}`);
    } finally {
      dispatch(setSavingState(false));
    }
  };

  return (
    <form className="form-card" onSubmit={handleSubmit}>
      <h2 className="section-title">
        <FilePlus size={18} /> {formData.id ? `Edit Interaction #${formData.id}` : 'Log HCP Interaction'}
      </h2>
      
      <div className="form-grid">
        {/* HCP Name */}
        <div className="form-group">
          <label className="form-label">HCP Name (Search / Select)</label>
          <HCPSearchSelect
            value={formData.hcp_name}
            onChange={(val) => handleFieldChange('hcp_name', val)}
          />
        </div>

        {/* Interaction Type */}
        <div className="form-group">
          <label className="form-label">Interaction Type</label>
          <select
            className="form-select"
            value={formData.type}
            onChange={(e) => handleFieldChange('type', e.target.value)}
          >
            <option value="Meeting">Meeting</option>
            <option value="Call">Call</option>
            <option value="Email">Email</option>
            <option value="Co-marketing">Co-marketing</option>
            <option value="Advisory Board">Advisory Board</option>
            <option value="Conference">Conference</option>
            <option value="Lunch & Learn">Lunch & Learn</option>
            <option value="Webcast">Webcast</option>
            <option value="Other">Other</option>
          </select>
        </div>

        {/* Date and Time */}
        <div className="form-group">
          <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Calendar size={14} /> Date and Time
          </label>
          <input
            type="datetime-local"
            className="form-input"
            value={formData.datetime}
            onChange={(e) => handleFieldChange('datetime', e.target.value)}
          />
        </div>

        {/* Attendees */}
        <div className="form-group">
          <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Users size={14} /> Attendees (Type name & press Enter)
          </label>
          <input
            type="text"
            className="form-input"
            placeholder="Add attendee..."
            value={attendeeInput}
            onChange={(e) => setAttendeeInput(e.target.value)}
            onKeyDown={handleAddAttendee}
          />
          <div className="tag-list-container">
            {formData.attendees.map(name => (
              <span key={name} className="tag-item">
                {name}
                <button
                  type="button"
                  className="tag-remove-btn"
                  onClick={() => handleRemoveAttendee(name)}
                >
                  &times;
                </button>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Topics Discussed */}
      <div className="form-group" style={{ marginBottom: '20px' }}>
        <label className="form-label" style={{ display: 'flex', alignItems: 'center', justifyBetween: 'space-between', width: '100%' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><MessageSquare size={14} /> Topics Discussed</span>
        </label>
        <textarea
          className="form-textarea"
          placeholder="What clinical data or product concerns were discussed?"
          value={formData.topics}
          onChange={(e) => handleFieldChange('topics', e.target.value)}
        />
        
        {/* Voice Note Button */}
        <div className="voice-note-container">
          <button
            type="button"
            className={`voice-note-btn ${isRecording ? 'recording' : ''}`}
            onClick={handleVoiceNoteClick}
          >
            <Mic size={16} /> 
            {isRecording ? 'Recording... Click to Stop' : 'Summarize from Voice Note (Requires Consent)'}
          </button>
          <span className="voice-status-text">
            {isRecording 
              ? 'Listening...' 
              : consentGiven 
                ? 'Consent active. Click to record.' 
                : 'Clicking will request consent first.'}
          </span>
        </div>
      </div>

      {/* Materials and Samples Section */}
      <MaterialsSection />

      {/* Sentiment selector */}
      <SentimentSelector />

      {/* Outcomes & Follow-up actions */}
      <div className="form-grid" style={{ marginTop: '20px' }}>
        <div className="form-group">
          <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Clipboard size={14} /> Outcomes / Next Steps Description
          </label>
          <textarea
            className="form-textarea"
            placeholder="Key discussion outcomes or rep follow-up notes..."
            value={formData.outcomes}
            onChange={(e) => handleFieldChange('outcomes', e.target.value)}
          />
        </div>

        {/* AI Suggested Follow-ups rendering */}
        <FollowUpSuggestions onSelectSuggestion={handleSelectSuggestion} />
      </div>

      {/* Form Action Buttons */}
      <div className="form-actions" style={{ marginTop: '24px' }}>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={formData.isSaving}
        >
          <Save size={16} />
          {formData.isSaving ? 'Saving...' : formData.id ? 'Update Record' : 'Log Interaction'}
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => dispatch(clearForm())}
        >
          <Trash2 size={16} /> Clear Form
        </button>
      </div>
    </form>
  );
}
