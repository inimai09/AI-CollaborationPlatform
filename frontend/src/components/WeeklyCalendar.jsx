import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Clock, Minus } from 'lucide-react';
import { getContrastTextColor, getGlassCardBackground } from '../utils/colorContrast';

const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

function getStartOfWeek(date) {
  const d = new Date(date);
  const day = d.getDay(); // 0 = Sun, 1 = Mon
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function formatShortDate(date) {
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function formatHour(hour) {
  const h = hour % 12 === 0 ? 12 : hour % 12;
  const suffix = hour < 12 ? 'AM' : 'PM';
  return `${h}:00 ${suffix}`;
}

function isSameDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

// Assign non-overlapping vertical lanes for tasks in the same day row
function layoutDayTasks(dayTasks) {
  const sorted = [...dayTasks].sort((a, b) => a.startHour - b.startHour || a.endHour - b.endHour);
  const lanes = [];
  const placements = [];

  for (const task of sorted) {
    let placedLane = -1;
    for (let i = 0; i < lanes.length; i++) {
      if (lanes[i] <= task.startHour) {
        placedLane = i;
        lanes[i] = task.endHour;
        break;
      }
    }
    if (placedLane === -1) {
      placedLane = lanes.length;
      lanes.push(task.endHour);
    }
    placements.push({ task, lane: placedLane });
  }

  return { placements, laneCount: Math.max(1, lanes.length) };
}

export default function WeeklyCalendar({
  tasks,
  members,
  onCreateAtSlot,
  onEditTask,
  onMoveTask,
  onResizeTask,
}) {
  const [weekStart, setWeekStart] = useState(() => getStartOfWeek(new Date()));
  const [startRange, setStartRange] = useState(8);
  const [endRange, setEndRange] = useState(18);
  const [intervalHours, setIntervalHours] = useState(1);
  const [draggedTaskId, setDraggedTaskId] = useState(null);

  const today = useMemo(() => new Date(), []);

  const slots = useMemo(() => {
    const list = [];
    for (let h = startRange; h < endRange; h += intervalHours) {
      list.push(h);
    }
    return list;
  }, [startRange, endRange, intervalHours]);

  const totalSpanHours = endRange - startRange;
  const weekEnd = addDays(weekStart, 6);

  const memberMap = useMemo(() => {
    const map = {};
    members.forEach((m) => { map[m.id] = m; });
    return map;
  }, [members]);

  return (
    <section className="glass-panel" style={styles.container}>
      <div style={styles.toolbar}>
        <div style={styles.navGroup}>
          <button
            type="button"
            onClick={() => setWeekStart((d) => addDays(d, -7))}
            style={styles.navBtn}
            aria-label="Previous week"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            type="button"
            onClick={() => setWeekStart(getStartOfWeek(new Date()))}
            style={styles.todayBtn}
          >
            Today
          </button>
          <button
            type="button"
            onClick={() => setWeekStart((d) => addDays(d, 7))}
            style={styles.navBtn}
            aria-label="Next week"
          >
            <ChevronRight size={16} />
          </button>
          <h2 style={styles.weekTitle}>
            {formatShortDate(weekStart)} – {formatShortDate(weekEnd)}, {weekEnd.getFullYear()}
          </h2>
        </div>

        <div style={styles.controlsGroup}>
          <label style={styles.selectWrap}>
            <Clock size={14} style={{ color: 'var(--text-muted)' }} />
            <select
              value={`${startRange}-${endRange}`}
              onChange={(e) => {
                const [s, en] = e.target.value.split('-').map(Number);
                setStartRange(s);
                setEndRange(en);
              }}
              style={styles.select}
              aria-label="Time range"
            >
              <option value="8-18">8 AM – 6 PM</option>
              <option value="6-22">6 AM – 10 PM</option>
              <option value="9-17">9 AM – 5 PM</option>
            </select>
          </label>

          <select
            value={intervalHours}
            onChange={(e) => setIntervalHours(Number(e.target.value))}
            style={styles.select}
            aria-label="Time interval"
          >
            <option value={1}>1h slots</option>
            <option value={2}>2h slots</option>
          </select>

          <button
            type="button"
            onClick={() => onCreateAtSlot(0, startRange)}
            style={styles.newTaskBtn}
          >
            <Plus size={15} />
            <span>New task</span>
          </button>
        </div>
      </div>

      <div style={styles.scrollArea}>
        <div style={{ ...styles.gridWrapper, minWidth: `${Math.max(820, slots.length * 105 + 140)}px` }}>
          {/* Header row: Time slots as columns */}
          <div style={styles.headerRow}>
            <div style={styles.dayCorner}>Day</div>
            <div style={{ ...styles.slotHeaders, gridTemplateColumns: `repeat(${slots.length}, 1fr)` }}>
              {slots.map((hour) => (
                <div key={hour} style={styles.slotHeaderCell}>
                  {formatHour(hour)}
                </div>
              ))}
            </div>
          </div>

          {/* Body: Monday through Sunday as rows */}
          <div style={styles.rowsBody}>
            {DAY_NAMES.map((dayName, dayIndex) => {
              const rowDate = addDays(weekStart, dayIndex);
              const isToday = isSameDay(rowDate, today);
              const dayTasks = tasks.filter((t) => t.dayIndex === dayIndex);
              const { placements, laneCount } = layoutDayTasks(dayTasks);
              const rowHeight = Math.max(78, laneCount * 74 + 12);

              return (
                <div
                  key={dayName}
                  style={{
                    ...styles.dayRow,
                    minHeight: `${rowHeight}px`,
                    background: isToday ? 'var(--today-bg)' : 'transparent',
                    borderColor: isToday ? 'var(--today-border)' : 'var(--border-glass)',
                  }}
                >
                  <div style={styles.dayLabelCell}>
                    <div style={styles.dayNameRow}>
                      <span style={{ fontWeight: 600, fontSize: '13.5px' }}>{dayName}</span>
                      {isToday && <span style={styles.todayPill}>Today</span>}
                    </div>
                    <span style={styles.dayDate}>{formatShortDate(rowDate)}</span>
                  </div>

                  <div
                    style={{
                      ...styles.slotsTrack,
                      gridTemplateColumns: `repeat(${slots.length}, 1fr)`,
                    }}
                  >
                    {slots.map((hour) => (
                      <div
                        key={hour}
                        style={styles.emptySlot}
                        onClick={() => onCreateAtSlot(dayIndex, hour)}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => {
                          e.preventDefault();
                          if (draggedTaskId) {
                            onMoveTask(draggedTaskId, dayIndex, hour);
                            setDraggedTaskId(null);
                          }
                        }}
                        title={`Click to add task on ${dayName} at ${formatHour(hour)}`}
                      />
                    ))}

                    {placements.map(({ task, lane }) => {
                      const clampedStart = Math.max(startRange, task.startHour);
                      const clampedEnd = Math.min(endRange, task.endHour);
                      if (clampedEnd <= startRange || clampedStart >= endRange) return null;

                      const leftPct = ((clampedStart - startRange) / totalSpanHours) * 100;
                      const widthPct = ((clampedEnd - clampedStart) / totalSpanHours) * 100;
                      const assignee = memberMap[task.assigneeId];
                      const textColor = getContrastTextColor(task.color);
                      const bgColor = getGlassCardBackground(task.color, 0.84);

                      return (
                        <div
                          key={task.id}
                          draggable
                          onDragStart={() => setDraggedTaskId(task.id)}
                          onDragEnd={() => setDraggedTaskId(null)}
                          onClick={(e) => {
                            e.stopPropagation();
                            onEditTask(task);
                          }}
                          style={{
                            ...styles.taskCard,
                            left: `calc(${leftPct}% + 3px)`,
                            width: `calc(${widthPct}% - 6px)`,
                            top: `${6 + lane * 72}px`,
                            background: bgColor,
                            color: textColor,
                          }}
                        >
                          <div style={styles.taskTop}>
                            <span style={styles.taskTitle}>{task.title}</span>
                            {assignee && (
                              <span
                                style={{
                                  ...styles.taskAvatar,
                                  borderColor: textColor === '#111827' ? 'rgba(17,24,39,0.2)' : 'rgba(255,255,255,0.25)',
                                }}
                                title={`Assigned to ${assignee.name}`}
                              >
                                {assignee.initials}
                              </span>
                            )}
                          </div>

                          <div style={styles.taskMeta}>
                            <span>{formatHour(task.startHour)} – {formatHour(task.endHour)}</span>
                            {task.deadline && <span>Due {task.deadline}</span>}
                          </div>

                          {task.description && (
                            <div style={styles.taskDesc}>{task.description}</div>
                          )}

                          <div
                            style={styles.resizeControls}
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              type="button"
                              onClick={() => onResizeTask(task.id, -1)}
                              style={{ ...styles.resizeBtn, color: textColor }}
                              title="Shorten by 1h"
                              aria-label="Shorten duration"
                            >
                              <Minus size={11} />
                            </button>
                            <button
                              type="button"
                              onClick={() => onResizeTask(task.id, 1)}
                              style={{ ...styles.resizeBtn, color: textColor }}
                              title="Extend by 1h"
                              aria-label="Extend duration"
                            >
                              <Plus size={11} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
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
  toolbar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '12px',
    padding: '14px 18px',
    borderBottom: '1px solid var(--border-glass)',
  },
  navGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  navBtn: {
    width: '30px',
    height: '30px',
    borderRadius: '8px',
    border: '1px solid var(--border-glass)',
    background: 'var(--surface-subtle)',
    color: 'var(--text-primary)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
  },
  todayBtn: {
    padding: '5px 11px',
    borderRadius: '8px',
    border: '1px solid var(--border-glass)',
    background: 'var(--surface-subtle)',
    color: 'var(--text-primary)',
    fontSize: '12.5px',
    fontWeight: 500,
    cursor: 'pointer',
  },
  weekTitle: {
    margin: '0 0 0 8px',
    fontSize: '15px',
    fontWeight: 600,
    letterSpacing: '-0.01em',
  },
  controlsGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  selectWrap: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '0 8px',
    borderRadius: '8px',
    border: '1px solid var(--border-glass)',
    background: 'var(--surface-subtle)',
  },
  select: {
    padding: '6px 4px',
    border: 'none',
    background: 'transparent',
    color: 'var(--text-primary)',
    fontSize: '12.5px',
    outline: 'none',
    cursor: 'pointer',
  },
  newTaskBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '7px 12px',
    borderRadius: '9px',
    border: 'none',
    background: 'var(--accent)',
    color: '#ffffff',
    fontSize: '13px',
    fontWeight: 500,
    cursor: 'pointer',
  },
  scrollArea: {
    flex: 1,
    overflow: 'auto',
  },
  gridWrapper: {
    display: 'flex',
    flexDirection: 'column',
  },
  headerRow: {
    display: 'flex',
    borderBottom: '1px solid var(--border-glass)',
    background: 'var(--surface-subtle)',
    position: 'sticky',
    top: 0,
    zIndex: 5,
  },
  dayCorner: {
    width: '138px',
    flexShrink: 0,
    padding: '10px 14px',
    fontSize: '12px',
    fontWeight: 600,
    color: 'var(--text-muted)',
    borderRight: '1px solid var(--border-glass)',
  },
  slotHeaders: {
    flex: 1,
    display: 'grid',
  },
  slotHeaderCell: {
    padding: '10px 8px',
    fontSize: '11.5px',
    fontWeight: 500,
    color: 'var(--text-muted)',
    borderRight: '1px solid var(--border-glass)',
  },
  rowsBody: {
    display: 'flex',
    flexDirection: 'column',
  },
  dayRow: {
    display: 'flex',
    borderBottom: '1px solid var(--border-glass)',
    transition: 'background 0.2s ease',
  },
  dayLabelCell: {
    width: '138px',
    flexShrink: 0,
    padding: '12px 14px',
    borderRight: '1px solid var(--border-glass)',
    display: 'flex',
    flexDirection: 'column',
    gap: '3px',
  },
  dayNameRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
  todayPill: {
    fontSize: '10px',
    fontWeight: 600,
    padding: '2px 6px',
    borderRadius: '999px',
    background: 'var(--accent-soft)',
    color: 'var(--accent)',
  },
  dayDate: {
    fontSize: '12px',
    color: 'var(--text-muted)',
  },
  slotsTrack: {
    flex: 1,
    display: 'grid',
    position: 'relative',
  },
  emptySlot: {
    borderRight: '1px solid var(--border-glass)',
    cursor: 'pointer',
    minHeight: '100%',
  },
  taskCard: {
    position: 'absolute',
    height: '64px',
    borderRadius: '10px',
    padding: '6px 9px',
    backdropFilter: 'blur(8px)',
    WebkitBackdropFilter: 'blur(8px)',
    border: '1px solid rgba(255,255,255,0.28)',
    boxShadow: 'var(--shadow-card)',
    cursor: 'grab',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    overflow: 'hidden',
    zIndex: 2,
  },
  taskTop: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '6px',
  },
  taskTitle: {
    fontSize: '12.5px',
    fontWeight: 600,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  taskAvatar: {
    width: '20px',
    height: '20px',
    borderRadius: '50%',
    border: '1px solid',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '9.5px',
    fontWeight: 700,
    flexShrink: 0,
  },
  taskMeta: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    fontSize: '10.5px',
    opacity: 0.85,
  },
  taskDesc: {
    fontSize: '10.5px',
    opacity: 0.8,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  resizeControls: {
    position: 'absolute',
    right: '4px',
    bottom: '3px',
    display: 'flex',
    gap: '2px',
  },
  resizeBtn: {
    width: '16px',
    height: '16px',
    borderRadius: '4px',
    border: 'none',
    background: 'rgba(255,255,255,0.22)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    padding: 0,
  },
};
