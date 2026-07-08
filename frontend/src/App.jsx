import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { 
  setMetadata, 
  setHistory, 
  setMetadataLoading, 
  addMessage, 
  setChatLoading, 
  setChatError, 
  setForm 
} from './store';
import LogInteractionForm from './components/LogInteractionForm';
import ChatAssistantPanel from './components/ChatAssistantPanel';
import HistorySection from './components/HistorySection';
import { Sparkles, Activity } from 'lucide-react';
import API_BASE_URL from './config';

export default function App() {
  const dispatch = useDispatch();
  const currentForm = useSelector(state => state.form);
  const messages = useSelector(state => state.chat.messages);

  // Fetch initial metadata and history logs from API
  useEffect(() => {
    async function loadInitialData() {
      dispatch(setMetadataLoading(true));
      try {
        const [hcpsRes, materialsRes, samplesRes, historyRes] = await Promise.all([
          fetch(`${API_BASE_URL}/api/hcps`),
          fetch(`${API_BASE_URL}/api/materials`),
          fetch(`${API_BASE_URL}/api/samples`),
          fetch(`${API_BASE_URL}/api/interactions`)
        ]);

        if (!hcpsRes.ok || !materialsRes.ok || !samplesRes.ok || !historyRes.ok) {
          throw new Error("Failed to load initial CRM lists from API.");
        }

        const [hcps, materials, samples, history] = await Promise.all([
          hcpsRes.json(),
          materialsRes.json(),
          samplesRes.json(),
          historyRes.json()
        ]);

        dispatch(setMetadata({ hcps, materials, samples }));
        dispatch(setHistory(history));
      } catch (err) {
        console.error("Error loading metadata: ", err);
      } finally {
        dispatch(setMetadataLoading(false));
      }
    }

    loadInitialData();
  }, [dispatch]);

  // Voice Note Transcription callback: pipes mock voice notes into the AI Agent
  const handleVoiceTranscribe = async (transcribedText) => {
    // 1. Add transcription message to chat
    dispatch(addMessage({ 
      role: 'user', 
      text: `🎤 *Voice Note Transcription:* "${transcribedText}"` 
    }));
    dispatch(setChatLoading(true));

    try {
      const apiHistory = messages.map(msg => ({
        role: msg.role,
        content: msg.text
      }));

      // 2. Call backend chat API to parse the transcription
      const response = await fetch(`${API_BASE_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: transcribedText,
          chat_history: apiHistory,
          current_form: currentForm
        })
      });

      if (!response.ok) {
        throw new Error("Failed to contact chat server.");
      }

      const result = await response.json();

      // 3. Add AI Agent response
      dispatch(addMessage({ role: 'assistant', text: result.response }));

      // 4. Populate form
      if (result.extracted_data && Object.keys(result.extracted_data).length > 0) {
        dispatch(setForm(result.extracted_data));
      }
    } catch (err) {
      dispatch(setChatError(err.message));
      dispatch(addMessage({
        role: 'assistant',
        text: `⚠️ Voice Note extraction failed: ${err.message}`
      }));
    } finally {
      dispatch(setChatLoading(false));
    }
  };

  return (
    <div className="app-container">
      {/* App Header */}
      <header className="app-header">
        <div className="header-left">
          <span className="logo-badge">CRM HCP</span>
          <h1>AI-First Interaction Manager</h1>
        </div>
        <div className="header-right">
          <div className="connection-status">
            <span className="status-dot"></span>
            <span>API Server Connected</span>
          </div>
        </div>
      </header>

      {/* Main Split Screen Panel */}
      <main className="app-main">
        {/* Left Side: Structured input form & history */}
        <section className="split-left">
          <LogInteractionForm onVoiceTranscribe={handleVoiceTranscribe} />
          <HistorySection />
        </section>

        {/* Right Side: Chat Assistant panel */}
        <section className="split-right">
          <ChatAssistantPanel />
        </section>
      </main>
    </div>
  );
}
