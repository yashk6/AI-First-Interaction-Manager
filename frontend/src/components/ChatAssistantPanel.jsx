import React, { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { addMessage, setChatLoading, setChatError, setForm, clearForm } from '../store';
import { addHistoryItem } from '../store';
import { Send, Sparkles, SendHorizontal, LogIn, Save } from 'lucide-react';

export default function ChatAssistantPanel() {
  const dispatch = useDispatch();
  const messages = useSelector(state => state.chat.messages);
  const isLoading = useSelector(state => state.chat.isLoading);
  const currentForm = useSelector(state => state.form);

  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  // Auto scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSendMessage = async (e) => {
    if (e) e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');

    // 1. Add user message to Redux chat list
    dispatch(addMessage({ role: 'user', text: userMessage }));
    dispatch(setChatLoading(true));

    try {
      // Create request history list format for API
      const apiHistory = messages.map(msg => ({
        role: msg.role,
        content: msg.text
      }));

      // 2. Call backend chat API
      const response = await fetch('http://localhost:8000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage,
          chat_history: apiHistory,
          current_form: currentForm
        })
      });

      if (!response.ok) {
        throw new Error("Chat server error. Verify backend is running.");
      }

      const result = await response.json();

      // 3. Add AI response message
      dispatch(addMessage({ role: 'assistant', text: result.response }));

      // 4. If AI extracted data, auto-fill/update the left form!
      if (result.extracted_data && Object.keys(result.extracted_data).length > 0) {
        dispatch(setForm(result.extracted_data));
      }
    } catch (err) {
      dispatch(setChatError(err.message));
      dispatch(addMessage({ 
        role: 'assistant', 
        text: `⚠️ Error: Could not connect to the AI Agent. Please check that the FastAPI server is running on port 8000.\n\nDetails: ${err.message}` 
      }));
    } finally {
      dispatch(setChatLoading(false));
    }
  };

  // Direct Log submit from Chat Panel
  const handleDirectLog = async () => {
    if (!currentForm.hcp_name) {
      alert("No HCP selected in the form. Please fill in the details first.");
      return;
    }

    try {
      dispatch(setChatLoading(true));
      const response = await fetch('http://localhost:8000/api/interactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(currentForm)
      });

      if (!response.ok) {
        throw new Error("Failed to log interaction.");
      }

      const savedItem = await response.json();
      dispatch(addHistoryItem(savedItem));
      
      dispatch(addMessage({
        role: 'assistant',
        text: `🎉 **Success!** I have logged the interaction with **${savedItem.hcp_name}** in the database. Record ID: #${savedItem.id}.`
      }));
      
      dispatch(clearForm());
    } catch (err) {
      alert(`Error: ${err.message}`);
    } finally {
      dispatch(setChatLoading(false));
    }
  };

  return (
    <div className="chat-panel">
      <div className="chat-header">
        <div className="chat-header-title">
          <Sparkles size={16} className="chat-header-spark" />
          <span>AI CRM Assistant (LangGraph Agent)</span>
        </div>
        
        {/* Direct Log Button in chat header or footer */}
        {currentForm.hcp_name && (
          <button
            onClick={handleDirectLog}
            className="btn btn-primary"
            style={{ padding: '6px 12px', fontSize: '12px' }}
            title="Log the currently auto-filled interaction"
          >
            <Save size={12} /> Log Interaction
          </button>
        )}
      </div>

      <div className="chat-messages">
        {messages.map((msg, idx) => (
          <div 
            key={idx} 
            className={`chat-bubble ${msg.role === 'user' ? 'user' : 'assistant'}`}
            dangerouslySetInnerHTML={{ 
              __html: msg.text
                .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                .replace(/\*(.*?)\*/g, '<em>$1</em>')
                .replace(/\n/g, '<br/>') 
            }}
          />
        ))}

        {isLoading && (
          <div className="chat-loading">
            <span>AI agent is thinking</span>
            <div className="typing-dot" />
            <div className="typing-dot" />
            <div className="typing-dot" />
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="chat-input-container">
        <form onSubmit={handleSendMessage} className="chat-input-bar">
          <input
            type="text"
            className="chat-input"
            placeholder="E.g. Met Dr. Chen, discussed efficacy, sentiment positive..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isLoading}
          />
          <button 
            type="submit" 
            className="chat-send-btn"
            disabled={isLoading || !input.trim()}
          >
            <SendHorizontal size={18} />
          </button>
        </form>
        <div className="chat-input-meta">
          <span>Targeting: Groq gemma2-9b-it / llama-3.3-70b</span>
          <span>Requires active backend connection</span>
        </div>
      </div>
    </div>
  );
}
