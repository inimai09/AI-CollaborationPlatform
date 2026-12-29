import { useState } from 'react';
import {
  CalendarDays,
  MessageSquare,
  FolderKanban,
  CheckSquare,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  LogOut,
  ChevronUp,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: CalendarDays },
  { id: 'chat', label: 'Chat', icon: MessageSquare },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'tasks', label: 'Tasks', icon: CheckSquare },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({
  activeTab,
  onSelectTab,
  collapsed,
  onToggleCollapse,
  user,
  onLogout,
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  const initials = (user?.username || 'U').slice(0, 2).toUpperCase();

  return (
    <aside
      className="glass-panel"
      style={{
        ...styles.sidebar,
        width: collapsed ? '68px' : '228px',
      }}
    >
      <div style={styles.topRow}>
        {!collapsed && (
          <div style={styles.brand}>
            <div style={styles.logoMark}>D</div>
            <span style={styles.brandName}>DevCollab</span>
          </div>
        )}
        <button
          type="button"
          onClick={onToggleCollapse}
          style={styles.collapseBtn}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
        </button>
      </div>

      <nav style={styles.nav} aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              title={collapsed ? item.label : undefined}
              style={{
                ...styles.navItem,
                justifyContent: collapsed ? 'center' : 'flex-start',
                ...(active ? styles.navItemActive : {}),
              }}
            >
              <Icon size={17} />
              {!collapsed && <span>{item.label}</span>}
            </button>
          );
        })}
      </nav>

      <div style={styles.footer}>
        {menuOpen && !collapsed && (
          <div className="glass-card" style={styles.profileMenu}>
            <div style={styles.profileEmail}>{user?.email}</div>
            <button type="button" onClick={onLogout} style={styles.logoutBtn}>
              <LogOut size={14} />
              <span>Sign out</span>
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          style={{
            ...styles.userBtn,
            justifyContent: collapsed ? 'center' : 'space-between',
          }}
          title={user?.username}
        >
          <div style={styles.userInfo}>
            <div style={styles.avatar}>{initials}</div>
            {!collapsed && (
              <div style={styles.userText}>
                <span style={styles.username}>{user?.username || 'Member'}</span>
              </div>
            )}
          </div>
          {!collapsed && <ChevronUp size={15} style={{ color: 'var(--text-muted)' }} />}
        </button>
      </div>
    </aside>
  );
}

const styles = {
  sidebar: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    borderRadius: '14px',
    padding: '14px 10px',
    transition: 'width 0.22s ease',
    flexShrink: 0,
  },
  topRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '2px 4px 14px',
    borderBottom: '1px solid var(--border-glass)',
    marginBottom: '12px',
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: '9px',
  },
  logoMark: {
    width: '28px',
    height: '28px',
    borderRadius: '8px',
    background: 'var(--accent-soft)',
    color: 'var(--accent)',
    border: '1px solid var(--border-glass)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 700,
    fontSize: '14px',
  },
  brandName: {
    fontWeight: 600,
    fontSize: '15px',
    letterSpacing: '-0.01em',
  },
  collapseBtn: {
    width: '30px',
    height: '30px',
    borderRadius: '8px',
    border: 'none',
    background: 'transparent',
    color: 'var(--text-secondary)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
  },
  nav: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    flex: 1,
  },
  navItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '9px 10px',
    borderRadius: '9px',
    border: '1px solid transparent',
    background: 'transparent',
    color: 'var(--text-secondary)',
    fontSize: '13.5px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'background 0.15s ease, color 0.15s ease',
  },
  navItemActive: {
    background: 'var(--surface-glass-strong)',
    color: 'var(--text-primary)',
    border: '1px solid var(--border-glass)',
    boxShadow: 'var(--shadow-card)',
  },
  footer: {
    position: 'relative',
    paddingTop: '10px',
    borderTop: '1px solid var(--border-glass)',
  },
  profileMenu: {
    position: 'absolute',
    bottom: '54px',
    left: 0,
    right: 0,
    borderRadius: '10px',
    padding: '8px',
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    zIndex: 20,
  },
  profileEmail: {
    fontSize: '11.5px',
    color: 'var(--text-muted)',
    padding: '4px 6px',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  logoutBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '7px 8px',
    borderRadius: '7px',
    border: 'none',
    background: 'var(--danger-soft)',
    color: 'var(--danger)',
    fontSize: '12.5px',
    fontWeight: 500,
    cursor: 'pointer',
  },
  userBtn: {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    padding: '6px',
    borderRadius: '10px',
    border: 'none',
    background: 'transparent',
    color: 'var(--text-primary)',
    cursor: 'pointer',
  },
  userInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '9px',
    minWidth: 0,
  },
  avatar: {
    width: '30px',
    height: '30px',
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
  userText: {
    display: 'flex',
    flexDirection: 'column',
    minWidth: 0,
  },
  username: {
    fontSize: '13px',
    fontWeight: 500,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
};
