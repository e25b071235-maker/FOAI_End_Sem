import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, X, Send, Trash2, Bot } from 'lucide-react';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { getLocalData, setLocalData } from '../utils/storage';

const Chatbot = ({ issData, news }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState(() => getLocalData('chat_messages', []));
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    setLocalData('chat_messages', messages);
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const clearChat = () => {
    setMessages([]);
    setLocalData('chat_messages', []);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = { role: 'user', content: input.trim() };
    const updatedMessages = [...messages, userMessage].slice(-30);
    setMessages(updatedMessages);
    setInput('');
    setIsTyping(true);

    try {
      // Prepare context from dashboard data
      const dashboardContext = `
You are a dashboard assistant. You MUST ONLY answer questions based on the following real-time dashboard data. 
Do not use any external knowledge. If the answer is not in the data below, say "I don't have that information in the current dashboard data."

CURRENT DASHBOARD DATA:
ISS Location: Latitude ${issData.latitude.toFixed(4)}, Longitude ${issData.longitude.toFixed(4)}
ISS Speed: ${issData.speed.toFixed(2)} km/h
ISS Nearest Location: ${issData.locationName}
People currently in space: ${issData.totalPeople}
Latest News Headlines:
${news.map((n, i) => `${i + 1}. ${n.title} (Source: ${n.source?.name}) - ${n.description}`).join('\n')}
`;

      let responseContent = '';
      
      try {
        const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
        if (!apiKey) {
          throw new Error("Missing VITE_GEMINI_API_KEY");
        }

        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ 
          model: "gemini-2.5-flash",
          systemInstruction: dashboardContext
        });

        const history = messages.map(m => ({
          role: m.role === 'user' ? 'user' : 'model',
          parts: [{ text: m.content }]
        }));

        const chat = model.startChat({ history });
        const result = await chat.sendMessage(input.trim());
        responseContent = result.response.text();
      } catch (err) {
        console.error("Gemini API Error:", err);
        responseContent = "I'm having trouble connecting to Gemini. Please make sure VITE_GEMINI_API_KEY is added to your .env file.";
      }

      setMessages(prev => [...prev, { role: 'assistant', content: responseContent }].slice(-30));
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'assistant', content: "An error occurred." }].slice(-30));
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div style={{ position: 'relative', width: '100%', zIndex: 998, background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-color)' }}>
      {/* The Top Bar */}
      <div 
        onClick={() => setIsOpen(!isOpen)}
        style={{ 
          padding: '0.75rem 2rem', 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          cursor: 'pointer',
          background: 'var(--bg-secondary)',
          transition: 'background-color 0.2s'
        }}
        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-primary)'}
        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-secondary)'}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--text-primary)' }}>
          <Bot size={24} color="var(--accent-primary)" />
          <span style={{ fontWeight: '600', fontSize: '1.1rem' }}>Ask Dashboard AI</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            {isOpen ? 'Close' : 'Click to Chat'}
          </span>
          <button 
            style={{ background: 'var(--accent-primary)', color: 'white', border: 'none', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
          >
            {isOpen ? <X size={16} /> : <MessageSquare size={16} />}
          </button>
        </div>
      </div>

      {/* Expandable Chat Window */}
      {isOpen && (
        <div 
          className="chat-window-dropdown"
          style={{
            position: 'absolute',
            top: '100%',
            left: '0',
            right: '0',
            height: '400px',
            display: 'flex',
            flexDirection: 'column',
            background: 'var(--bg-secondary)',
            boxShadow: '0 10px 25px -5px rgb(0 0 0 / 0.2)',
            borderBottom: '1px solid var(--border-color)',
            zIndex: 999
          }}
        >
          {/* Header Actions */}
          <div style={{ padding: '0.5rem 2rem', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'flex-end', background: 'var(--bg-primary)' }}>
            <button 
              onClick={(e) => { e.stopPropagation(); clearChat(); }}
              className="btn-icon"
              title="Clear Chat"
              style={{ width: '32px', height: '32px' }}
            >
              <Trash2 size={16} />
            </button>
          </div>

          {/* Messages Area */}
          <div style={{
            flex: 1,
            padding: '1rem 2rem',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
            background: 'var(--bg-primary)'
          }}>
            {messages.length === 0 && (
              <div style={{ textAlign: 'center', color: 'var(--text-secondary)', marginTop: '2rem' }}>
                <Bot size={48} style={{ opacity: 0.2, marginBottom: '1rem' }} />
                <p>Ask me anything about the ISS or latest news in this dashboard!</p>
              </div>
            )}
            
            {messages.map((msg, idx) => (
              <div 
                key={idx}
                style={{
                  alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                  background: msg.role === 'user' ? 'var(--accent-primary)' : 'var(--bg-secondary)',
                  color: msg.role === 'user' ? 'white' : 'var(--text-primary)',
                  padding: '0.75rem 1rem',
                  borderRadius: '1rem',
                  borderBottomRightRadius: msg.role === 'user' ? '0.25rem' : '1rem',
                  borderBottomLeftRadius: msg.role === 'assistant' ? '0.25rem' : '1rem',
                  maxWidth: '85%',
                  boxShadow: 'var(--card-shadow)',
                  border: msg.role === 'assistant' ? '1px solid var(--border-color)' : 'none',
                  lineHeight: '1.5'
                }}
              >
                {msg.content}
              </div>
            ))}
            
            {isTyping && (
              <div style={{
                alignSelf: 'flex-start',
                background: 'var(--bg-secondary)',
                padding: '0.75rem 1rem',
                borderRadius: '1rem',
                border: '1px solid var(--border-color)',
                display: 'flex',
                gap: '0.25rem'
              }}>
                <span className="animate-pulse-slow">.</span>
                <span className="animate-pulse-slow" style={{ animationDelay: '0.2s' }}>.</span>
                <span className="animate-pulse-slow" style={{ animationDelay: '0.4s' }}>.</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <form 
            onSubmit={handleSend}
            style={{
              padding: '1rem 2rem',
              borderTop: '1px solid var(--border-color)',
              display: 'flex',
              gap: '1rem',
              background: 'var(--bg-secondary)'
            }}
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about ISS or News..."
              style={{
                flex: 1,
                padding: '0.75rem 1rem',
                borderRadius: '2rem',
                border: '1px solid var(--border-color)',
                background: 'var(--bg-primary)',
                color: 'var(--text-primary)',
                outline: 'none',
                fontSize: '1rem'
              }}
            />
            <button 
              type="submit"
              disabled={!input.trim() || isTyping}
              className="btn-primary"
              style={{ borderRadius: '50%', padding: '0', width: '48px', height: '48px' }}
            >
              <Send size={20} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default Chatbot;
