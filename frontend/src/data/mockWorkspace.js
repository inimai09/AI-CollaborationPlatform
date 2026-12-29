// Isolated mock data for visual development of features whose backend APIs
// (workspaces, tasks, invitations, team chat) are not yet implemented.

export const MOCK_MEMBERS = [
  { id: 'm1', name: 'Inimai', role: 'Lead', initials: 'IN', color: '#bfdbfe' },
  { id: 'm2', name: 'Arjun', role: 'Backend', initials: 'AR', color: '#ddd6fe' },
  { id: 'm3', name: 'Maya', role: 'Design', initials: 'MY', color: '#fbcfe8' },
  { id: 'm4', name: 'Liam', role: 'Frontend', initials: 'LM', color: '#bbf7d0' },
];

export const TASK_COLOR_PRESETS = [
  { name: 'Mist Blue', value: '#dbeafe' },
  { name: 'Sage', value: '#dcfce7' },
  { name: 'Lavender', value: '#ede9fe' },
  { name: 'Blush', value: '#fce7f3' },
  { name: 'Sand', value: '#fef3c7' },
  { name: 'Peach', value: '#ffedd5' },
  { name: 'Slate', value: '#e2e8f0' },
];

export const INITIAL_MOCK_TASKS = [
  {
    id: 't1',
    title: 'API Contract Review',
    dayIndex: 0, // Monday
    startHour: 9,
    endHour: 11,
    deadline: '2026-12-30',
    assigneeId: 'm1',
    description: 'Finalize REST endpoints for workspace tasks and invites.',
    color: '#dbeafe',
  },
  {
    id: 't2',
    title: 'Design System Polish',
    dayIndex: 1, // Tuesday
    startHour: 10,
    endHour: 12,
    deadline: '2026-12-31',
    assigneeId: 'm3',
    description: 'Audit glassmorphism contrast in light and dark modes.',
    color: '#fce7f3',
  },
  {
    id: 't3',
    title: 'JWT Filter Hardening',
    dayIndex: 2, // Wednesday
    startHour: 13,
    endHour: 15,
    deadline: '2027-01-02',
    assigneeId: 'm2',
    description: 'Verify token expiration and stateless API security rules.',
    color: '#ede9fe',
  },
  {
    id: 't4',
    title: 'Weekly Sync & Demo',
    dayIndex: 4, // Friday
    startHour: 15,
    endHour: 16,
    deadline: '2027-01-02',
    assigneeId: 'm4',
    description: 'Walk through weekly planner interactions with the team.',
    color: '#dcfce7',
  },
];

export const INITIAL_MOCK_MESSAGES = [
  {
    id: 'msg1',
    senderId: 'm3',
    senderName: 'Maya',
    initials: 'MY',
    timestamp: '09:15 AM',
    text: 'Morning team! Updated the pastel card presets for better dark mode readability.',
  },
  {
    id: 'msg2',
    senderId: 'm2',
    senderName: 'Arjun',
    initials: 'AR',
    timestamp: '09:24 AM',
    text: 'JWT auth tests are passing. Next up is designing the workspace & task persistence endpoints.',
  },
];
