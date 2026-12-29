import { useState } from 'react';
import { X, Copy, Check, Share2, Info } from 'lucide-react';

export default function InviteModal({ isOpen, onClose, members }) {
  const [copied, setCopied] = useState(false);
  const [shareNote, setShareNote] = useState('');

  if (!isOpen) return null;

  const prototypeLink = `${window.location.origin}/invite/prototype-workspace`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(prototypeLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setShareNote('Clipboard access unavailable in this browser.');
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Join DevCollab Workspace',
          text: 'Collaborate on our weekly planner in DevCollab.',
          url: prototypeLink,
        });
      } catch {
        // User cancelled share sheet
      }
    } else {
      handleCopy();
      setShareNote('Web Share not supported here — link copied instead.');
    }
  };

  return (
    <div style={styles.backdrop} onClick={onClose}>
      <div
        className="glass-panel"
        style={styles.modal}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Invite members"
      >
        <div style={styles.header}>
          <h2 style={styles.heading}>Invite members</h2>
          <button type="button" onClick={onClose} style={styles.iconBtn} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <div style={styles.prototypeBanner}>
          <Info size={14} style={{ flexShrink: 0 }} />
          <span>
            UI Prototype: Backend invitation endpoints are not yet implemented. This link is a local placeholder.
          </span>
        </div>

        <div style={styles.linkSection}>
          <label style={styles.label}>Invitation link</label>
          <div style={styles.linkRow}>
            <input
              type="text"
              readOnly
              value={prototypeLink}
              style={styles.linkInput}
            />
            <button type="button" onClick={handleCopy} style={styles.actionBtn}>
              {copied ? <Check size={14} /> : <Copy size={14} />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
            <button type="button" onClick={handleShare} style={styles.actionBtn}>
              <Share2 size={14} />
              <span>Share</span>
            </button>
          </div>
          {shareNote && <span style={styles.note}>{shareNote}</span>}
        </div>

        <div style={styles.membersSection}>
          <div style={styles.label}>Workspace members ({members.length})</div>
          <div style={styles.memberList}>
            {members.map((m) => (
              <div key={m.id} style={styles.memberRow}>
                <div style={{ ...styles.avatar, background: m.color }}>
                  {m.initials}
                </div>
                <div style={styles.memberInfo}>
                  <span style={styles.memberName}>{m.name}</span>
                  <span style={styles.memberRole}>{m.role}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  backdrop: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0, 0, 0, 0.35)',
    backdropFilter: 'blur(4px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px',
    zIndex: 100,
  },
  modal: {
    width: '100%',
    maxWidth: '460px',
    borderRadius: '16px',
    padding: '22px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heading: {
    margin: 0,
    fontSize: '16px',
    fontWeight: 600,
  },
  iconBtn: {
    width: '30px',
    height: '30px',
    borderRadius: '8px',
    border: 'none',
    background: 'transparent',
    color: 'var(--text-secondary)',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  prototypeBanner: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '9px 12px',
    borderRadius: '9px',
    background: 'var(--accent-soft)',
    color: 'var(--accent)',
    fontSize: '12px',
    lineHeight: 1.4,
  },
  linkSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  label: {
    fontSize: '12.5px',
    fontWeight: 500,
    color: 'var(--text-secondary)',
  },
  linkRow: {
    display: 'flex',
    gap: '6px',
  },
  linkInput: {
    flex: 1,
    padding: '8px 10px',
    borderRadius: '9px',
    border: '1px solid var(--border-glass)',
    background: 'var(--surface-subtle)',
    color: 'var(--text-secondary)',
    fontSize: '12.5px',
    outline: 'none',
  },
  actionBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
    padding: '8px 11px',
    borderRadius: '9px',
    border: '1px solid var(--border-glass)',
    background: 'var(--surface-glass-strong)',
    color: 'var(--text-primary)',
    fontSize: '12.5px',
    fontWeight: 500,
    cursor: 'pointer',
  },
  note: {
    fontSize: '11.5px',
    color: 'var(--text-muted)',
  },
  membersSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  memberList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    maxHeight: '200px',
    overflowY: 'auto',
  },
  memberRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '6px 8px',
    borderRadius: '9px',
    background: 'var(--surface-subtle)',
  },
  avatar: {
    width: '30px',
    height: '30px',
    borderRadius: '50%',
    color: '#111827',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '11px',
    fontWeight: 700,
  },
  memberInfo: {
    display: 'flex',
    flexDirection: 'column',
  },
  memberName: {
    fontSize: '13px',
    fontWeight: 500,
  },
  memberRole: {
    fontSize: '11.5px',
    color: 'var(--text-muted)',
  },
};
