import { useState } from 'react';
import { UserPlus, Sun, Moon } from 'lucide-react';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { getStoredAuth, clearStoredAuth } from './services/authService';
import { INITIAL_MOCK_TASKS, MOCK_MEMBERS } from './data/mockWorkspace';
import AuthView from './components/AuthView';
import Sidebar from './components/Sidebar';
import WeeklyCalendar from './components/WeeklyCalendar';
import TaskModal from './components/TaskModal';
import InviteModal from './components/InviteModal';
import TeamChat from './components/TeamChat';

function WorkspaceApp() {
  const { theme, toggleTheme } = useTheme();
  const [auth, setAuth] = useState(() => getStoredAuth());
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const [tasks, setTasks] = useState(INITIAL_MOCK_TASKS);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [inviteOpen, setInviteOpen] = useState(false);

  if (!auth) {
    return <AuthView onAuthSuccess={(nextAuth) => setAuth(nextAuth)} />;
  }

  const handleLogout = () => {
    clearStoredAuth();
    setAuth(null);
  };

  const handleCreateAtSlot = (dayIndex, hour) => {
    setEditingTask({
      dayIndex,
      startHour: hour,
      endHour: Math.min(22, hour + 1),
      assigneeId: MOCK_MEMBERS[0].id,
      color: '#dbeafe',
    });
    setTaskModalOpen(true);
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
    setTaskModalOpen(true);
  };

  const handleSaveTask = (savedTask) => {
    setTasks((prev) => {
      const exists = prev.some((t) => t.id === savedTask.id);
      if (exists) {
        return prev.map((t) => (t.id === savedTask.id ? savedTask : t));
      }
      return [...prev, savedTask];
    });
    setTaskModalOpen(false);
    setEditingTask(null);
  };

  const handleDeleteTask = (taskId) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    setTaskModalOpen(false);
    setEditingTask(null);
  };

  const handleMoveTask = (taskId, newDayIndex, newStartHour) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        const duration = Math.max(1, t.endHour - t.startHour);
        const clampedStart = Math.min(21, Math.max(6, newStartHour));
        return {
          ...t,
          dayIndex: newDayIndex,
          startHour: clampedStart,
          endHour: Math.min(22, clampedStart + duration),
        };
      })
    );
  };

  const handleResizeTask = (taskId, deltaHours) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        const nextEnd = Math.min(22, Math.max(t.startHour + 1, t.endHour + deltaHours));
        return { ...t, endHour: nextEnd };
      })
    );
  };

  const tabTitles = {
    overview: 'Weekly Planner',
    chat: 'Team Chat',
    projects: 'Projects',
    tasks: 'Tasks',
    settings: 'Settings',
  };

  return (
    <div style={styles.shell}>
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        user={auth.user}
        onLogout={handleLogout}
      />

      <main style={styles.main}>
        <header className="glass-panel" style={styles.topbar}>
          <h1 style={styles.pageTitle}>{tabTitles[activeTab]}</h1>

          <div style={styles.topActions}>
            <div style={styles.avatarStack} aria-label="Workspace members">
              {MOCK_MEMBERS.slice(0, 3).map((m) => (
                <span
                  key={m.id}
                  style={{ ...styles.miniAvatar, background: m.color }}
                  title={m.name}
                >
                  {m.initials}
                </span>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setInviteOpen(true)}
              style={styles.inviteBtn}
            >
              <UserPlus size={15} />
              <span>Invite Members</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              style={styles.themeBtn}
              aria-label="Toggle light or dark theme"
              title="Toggle theme"
            >
              {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
            </button>
          </div>
        </header>

        {activeTab === 'overview' && (
          <WeeklyCalendar
            tasks={tasks}
            members={MOCK_MEMBERS}
            onCreateAtSlot={handleCreateAtSlot}
            onEditTask={handleEditTask}
            onMoveTask={handleMoveTask}
            onResizeTask={handleResizeTask}
          />
        )}

        {activeTab === 'chat' && <TeamChat currentUser={auth.user} />}

        {(activeTab === 'projects' || activeTab === 'tasks' || activeTab === 'settings') && (
          <section className="glass-panel" style={styles.placeholderPanel}>
            <h2 style={{ margin: '0 0 8px', fontSize: '16px', fontWeight: 600 }}>
              {tabTitles[activeTab]}
            </h2>
            <p style={{ margin: 0, fontSize: '13.5px', color: 'var(--text-secondary)' }}>
              This section is ready for integration once the corresponding backend endpoints are implemented.
            </p>
          </section>
        )}
      </main>

      <TaskModal
        isOpen={taskModalOpen}
        initialTask={editingTask}
        members={MOCK_MEMBERS}
        onClose={() => { setTaskModalOpen(false); setEditingTask(null); }}
        onSave={handleSaveTask}
        onDelete={handleDeleteTask}
      />

      <InviteModal
        isOpen={inviteOpen}
        onClose={() => setInviteOpen(false)}
        members={MOCK_MEMBERS}
      />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <div className="app-backdrop" aria-hidden="true" />
      <WorkspaceApp />
    </ThemeProvider>
  );
}

const styles = {
  shell: {
    position: 'relative',
    zIndex: 1,
    display: 'flex',
    gap: '14px',
    height: '100vh',
    padding: '14px',
    overflow: 'hidden',
  },
  main: {
    flex: 1,
    minWidth: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  topbar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '10px 18px',
    borderRadius: '14px',
    flexShrink: 0,
  },
  pageTitle: {
    margin: 0,
    fontSize: '16px',
    fontWeight: 600,
    letterSpacing: '-0.01em',
  },
  topActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  avatarStack: {
    display: 'flex',
    alignItems: 'center',
  },
  miniAvatar: {
    width: '26px',
    height: '26px',
    borderRadius: '50%',
    color: '#111827',
    fontSize: '10px',
    fontWeight: 700,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: '2px solid var(--surface-glass-strong)',
    marginLeft: '-6px',
  },
  inviteBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '7px 12px',
    borderRadius: '9px',
    border: '1px solid var(--border-glass)',
    background: 'var(--surface-glass-strong)',
    color: 'var(--text-primary)',
    fontSize: '13px',
    fontWeight: 500,
    cursor: 'pointer',
  },
  themeBtn: {
    width: '34px',
    height: '34px',
    borderRadius: '9px',
    border: '1px solid var(--border-glass)',
    background: 'var(--surface-glass-strong)',
    color: 'var(--text-primary)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
  },
  placeholderPanel: {
    flex: 1,
    borderRadius: '14px',
    padding: '28px',
  },
};
