import { useState } from 'react';
import { Send, Info } from 'lucide-react';
import { INITIAL_MOCK_MESSAGES } from '../data/mockWorkspace';

export default function TeamChat({ currentUser }) {
  const [messages, setMessages] = useState(INITIAL_MOCK_MESSAGES);
  const [draft, setDraft] = useState('');

  const handleSend = (e) => {
    e.preventDefault();
    if (!draft.trim()) return;

    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const name = currentUser?.username || 'You';
    const initials = name.slice(0, 2).toUpperCase();

    setMessages((prev) => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        senderId: 'self',
        senderName: name,
        initials,
        timestamp: now,
        text: draft.trim(),
      },
    ]);
    setDraft('');
  };

  return (
    <section className="glass-panel" style={styles.container}>
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>Team Chat</h2>
          <p style={styles.subtitle}>Shared workspace discussion</p>
        </div>
        <div style={styles.prototypeBadge}>
          <Info size={13} />
          <span>Frontend Prototype (local state only)</span>
        </div>
      </div>

      <div style={styles.messageList}>
        {messages.map((msg) => (
          <div key={msg.id} style={styles.messageRow}>
            <div style={styles.avatar}>{msg.initials}</div>
            <div style={styles.messageBody}>
              <div style={styles.messageMeta}>
                <span style={styles.senderName}>{msg.senderName}</span>
                <span style={styles.timestamp}>{msg.timestamp}</span>
              </div>
              <div className="glass-card" style={styles.bubble}>
                {msg.text}
              </div>
            </div>
          </div>
        ))}
      </div>

      <form onSubmit={handleSend} style={styles.inputBar}>
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Write a message to the team..."
          style={styles.input}
        />
        <button type="submit" style={styles.sendBtn} aria-label="Send message">
          <Send size={15} />
          <span>Send</span>
        </button>
      </form>
    </section>
  );
}

const styles = {
  container: {
    borderRadius: '14px',
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
    minHeight: 0,
    overflow: 'hidden',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '10px',
    padding: '14px 18px',
    borderBottom: '1px solid var(--border-glass)',
  },
  title: {
    margin: 0,
    fontSize: '15px',
    fontWeight: 600,
  },
  subtitle: {
    margin: '2px 0 0',
    fontSize: '12px',
    color: 'var(--text-muted)',
  },
  prototypeBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '5px 10px',
    borderRadius: '999px',
    background: 'var(--accent-soft)',
    color: 'var(--accent)',
    fontSize: '11.5px',
    fontWeight: 500,
  },
  messageList: {
    flex: 1,
    overflowY: 'auto',
    padding: '18px',
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
  },
  messageRow: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '10px',
  },
  avatar: {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    background: 'var(--accent-soft)',
    color: 'var(--accent)',
    border: '1px solid var(--border-glass)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '11.5px',
    fontWeight: 600,
    flexShrink: 0,
  },
  messageBody: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    maxWidth: '680px',
  },
  messageMeta: {
    display: 'flex',
    alignItems: 'baseline',
    gap: '8px',
  },
  senderName: {
    fontSize: '13px',
    fontWeight: 600,
  },
  timestamp: {
    fontSize: '11px',
    color: 'var(--text-muted)',
  },
  bubble: {
    padding: '9px 13px',
    borderRadius: '11px',
    fontSize: '13.5px',
    lineHeight: 1.45,
  },
  inputBar: {
    display: 'flex',
    gap: '8px',
    padding: '14px 18px',
    borderTop: '1px solid var(--border-glass)',
    background: 'var(--surface-subtle)',
  },
  input: {
    flex: 1,
    padding: '10px 12px',
    borderRadius: '10px',
    border: '1px solid var(--border-glass)',
    background: 'var(--surface-glass-strong)',
    color: 'var(--text-primary)',
    fontSize: '13.5px',
    outline: 'none',
  },
  sendBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '0 16px',
    borderRadius: '10px',
    border: 'none',
    background: 'var(--accent)',
    color: '#ffffff',
    fontSize: '13px',
    fontWeight: 500,
    cursor: 'pointer',
  },
};
