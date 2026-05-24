import React, { useState, useEffect, useRef } from 'react';
import { Send, MessageSquare } from 'lucide-react';

export default function ChatWindow({ messages, currentBikerId, onSendMessage }) {
  const [text, setText] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    onSendMessage(text.trim());
    setText('');
  };

  return (
    <div className="chat-window-panel glass-panel" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ padding: '1.2rem', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <MessageSquare size={18} style={{ color: 'var(--accent-cyan)' }} />
        <h3 style={{ fontFamily: 'var(--font-title)', fontWeight: 600, fontSize: '1.1rem' }}>Group Chat</h3>
      </div>

      {/* Messages area */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '1.2rem', display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
        {messages.length === 0 ? (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '0.85rem', gap: '0.5rem' }}>
            <MessageSquare size={24} style={{ opacity: 0.3 }} />
            <span>No messages yet. Send a message to get started!</span>
          </div>
        ) : (
          messages.map((msg) => {
            const isSelf = msg.senderId === currentBikerId;
            const time = new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            
            return (
              <div 
                key={msg.id}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignSelf: isSelf ? 'flex-end' : 'flex-start',
                  maxWidth: '80%'
                }}
              >
                {!isSelf && (
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '2px', marginLeft: '6px' }}>
                    {msg.senderName}
                  </span>
                )}
                <div 
                  style={{
                    background: isSelf 
                      ? 'linear-gradient(135deg, rgba(79, 172, 254, 0.25), rgba(0, 242, 254, 0.25))' 
                      : 'rgba(255, 255, 255, 0.05)',
                    border: `1px solid ${isSelf ? 'rgba(0, 242, 254, 0.3)' : 'var(--border-color)'}`,
                    color: 'var(--text-main)',
                    padding: '0.6rem 1rem',
                    borderRadius: isSelf ? '18px 18px 2px 18px' : '18px 18px 18px 2px',
                    fontSize: '0.9rem',
                    lineHeight: '1.4',
                    wordBreak: 'break-word',
                    boxShadow: isSelf ? '0 4px 12px rgba(0, 242, 254, 0.08)' : 'none'
                  }}
                >
                  {msg.message}
                </div>
                <span 
                  style={{ 
                    fontSize: '0.65rem', 
                    color: 'var(--text-muted)', 
                    alignSelf: isSelf ? 'flex-end' : 'flex-start', 
                    marginTop: '2px', 
                    marginRight: isSelf ? '6px' : '0',
                    marginLeft: !isSelf ? '6px' : '0'
                  }}
                >
                  {time}
                </span>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input bar */}
      <form onSubmit={handleSubmit} style={{ padding: '0.8rem 1.2rem', borderTop: '1px solid var(--border-color)', display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type your message..."
          className="cyber-input"
          style={{ height: '40px', padding: '0 1rem' }}
        />
        <button 
          type="submit" 
          className="cyber-btn"
          style={{ width: '40px', height: '40px', padding: 0, borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
        >
          <Send size={16} />
        </button>
      </form>
    </div>
  );
}
