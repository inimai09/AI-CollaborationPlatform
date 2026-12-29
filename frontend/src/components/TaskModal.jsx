import { useState, useEffect } from 'react';
import { X, Trash2 } from 'lucide-react';
import { TASK_COLOR_PRESETS } from '../data/mockWorkspace';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export default function TaskModal({
  isOpen,
  initialTask,
  members,
  onClose,
  onSave,
  onDelete,
}) {
  const [title, setTitle] = useState('');
  const [dayIndex, setDayIndex] = useState(0);
  const [startHour, setStartHour] = useState(9);
  const [endHour, setEndHour] = useState(10);
  const [deadline, setDeadline] = useState('');
  const [assigneeId, setAssigneeId] = useState(members[0]?.id || '');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState(TASK_COLOR_PRESETS[0].value);

  useEffect(() => {
    if (!initialTask) return;
    setTitle(initialTask.title || '');
    setDayIndex(initialTask.dayIndex ?? 0);
    setStartHour(initialTask.startHour ?? 9);
    setEndHour(initialTask.endHour ?? 10);
    setDeadline(initialTask.deadline || '');
    setAssigneeId(initialTask.assigneeId || members[0]?.id || '');
    setDescription(initialTask.description || '');
    setColor(initialTask.color || TASK_COLOR_PRESETS[0].value);
  }, [initialTask, members]);

  if (!isOpen) return null;

  const isEditing = Boolean(initialTask?.id);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    const validEnd = Math.max(startHour + 1, endHour);
    onSave({
      ...initialTask,
      id: initialTask?.id || `task-${Date.now()}`,
      title: title.trim(),
      dayIndex: Number(dayIndex),
      startHour: Number(startHour),
      endHour: Number(validEnd),
      deadline,
      assigneeId,
      description: description.trim(),
      color,
    });
  };

  return (
    <div style={styles.backdrop} onClick={onClose}>
      <div
        className="glass-panel"
        style={styles.modal}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={isEditing ? 'Edit task' : 'Create task'}
      >
        <div style={styles.header}>
          <h2 style={styles.heading}>{isEditing ? 'Edit task' : 'New task'}</h2>
          <button type="button" onClick={onClose} style={styles.iconBtn} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          <label style={styles.label}>
            <span>Title</span>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Sprint planning"
              style={styles.input}
            />
          </label>

          <div style={styles.row3}>
            <label style={styles.label}>
              <span>Day</span>
              <select
                value={dayIndex}
                onChange={(e) => setDayIndex(Number(e.target.value))}
                style={styles.input}
              >
                {DAYS.map((d, i) => (
                  <option key={d} value={i}>{d}</option>
                ))}
              </select>
            </label>

            <label style={styles.label}>
              <span>Start</span>
              <input
                type="number"
                min={6}
                max={21}
                value={startHour}
                onChange={(e) => setStartHour(Number(e.target.value))}
                style={styles.input}
              />
            </label>

            <label style={styles.label}>
              <span>End</span>
              <input
                type="number"
                min={startHour + 1}
                max={22}
                value={endHour}
                onChange={(e) => setEndHour(Number(e.target.value))}
                style={styles.input}
              />
            </label>
          </div>

          <div style={styles.row2}>
            <label style={styles.label}>
              <span>Assignee</span>
              <select
                value={assigneeId}
                onChange={(e) => setAssigneeId(e.target.value)}
                style={styles.input}
              >
                {members.map((m) => (
                  <option key={m.id} value={m.id}>{m.name} ({m.role})</option>
                ))}
              </select>
            </label>

            <label style={styles.label}>
              <span>Deadline</span>
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                style={styles.input}
              />
            </label>
          </div>

          <label style={styles.label}>
            <span>Description (optional)</span>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short context for the team..."
              style={{ ...styles.input, resize: 'vertical' }}
            />
          </label>

          <div style={styles.label}>
            <span>Card colour</span>
            <div style={styles.colorRow}>
              {TASK_COLOR_PRESETS.map((preset) => (
                <button
                  key={preset.value}
                  type="button"
                  title={preset.name}
                  onClick={() => setColor(preset.value)}
                  style={{
                    ...styles.swatch,
                    background: preset.value,
                    outline: color === preset.value ? '2px solid var(--accent)' : 'none',
                    outlineOffset: '2px',
                  }}
                />
              ))}
              <label style={styles.customColorWrap} title="Custom colour">
                <input
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  style={styles.colorInput}
                />
                <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Custom</span>
              </label>
            </div>
          </div>

          <div style={styles.actions}>
            {isEditing ? (
              <button
                type="button"
                onClick={() => onDelete(initialTask.id)}
                style={styles.deleteBtn}
              >
                <Trash2 size={14} />
                <span>Delete</span>
              </button>
            ) : <span />}

            <div style={{ display: 'flex', gap: '8px' }}>
              <button type="button" onClick={onClose} style={styles.cancelBtn}>
                Cancel
              </button>
              <button type="submit" style={styles.saveBtn}>
                {isEditing ? 'Save changes' : 'Create task'}
              </button>
            </div>
          </div>
        </form>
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
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '16px',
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
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  row2: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '10px',
  },
  row3: {
    display: 'grid',
    gridTemplateColumns: '1.4fr 0.8fr 0.8fr',
    gap: '10px',
  },
  label: {
    display: 'flex',
    flexDirection: 'column',
    gap: '5px',
    fontSize: '12.5px',
    fontWeight: 500,
    color: 'var(--text-secondary)',
  },
  input: {
    padding: '8px 10px',
    borderRadius: '9px',
    border: '1px solid var(--border-glass)',
    background: 'var(--surface-subtle)',
    color: 'var(--text-primary)',
    fontSize: '13.5px',
    outline: 'none',
  },
  colorRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    flexWrap: 'wrap',
    paddingTop: '2px',
  },
  swatch: {
    width: '24px',
    height: '24px',
    borderRadius: '50%',
    border: '1px solid var(--border-strong)',
    cursor: 'pointer',
  },
  customColorWrap: {
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
    cursor: 'pointer',
    marginLeft: '4px',
  },
  colorInput: {
    width: '24px',
    height: '24px',
    border: 'none',
    background: 'transparent',
    cursor: 'pointer',
    padding: 0,
  },
  actions: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: '8px',
  },
  deleteBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '8px 12px',
    borderRadius: '9px',
    border: 'none',
    background: 'var(--danger-soft)',
    color: 'var(--danger)',
    fontSize: '13px',
    fontWeight: 500,
    cursor: 'pointer',
  },
  cancelBtn: {
    padding: '8px 14px',
    borderRadius: '9px',
    border: '1px solid var(--border-glass)',
    background: 'transparent',
    color: 'var(--text-secondary)',
    fontSize: '13px',
    fontWeight: 500,
    cursor: 'pointer',
  },
  saveBtn: {
    padding: '8px 16px',
    borderRadius: '9px',
    border: 'none',
    background: 'var(--accent)',
    color: '#ffffff',
    fontSize: '13px',
    fontWeight: 500,
    cursor: 'pointer',
  },
};
