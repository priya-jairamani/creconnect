import { useState } from 'react';
import Button from '@/components/common/Button';

const SAMPLE_REMINDERS = [
  { id: 'r1', title: 'Follow up with Laiba Khan',      due: 'Today',    priority: 'high'   },
  { id: 'r2', title: 'Review Summer Collection brief',  due: 'Tomorrow', priority: 'medium' },
  { id: 'r3', title: 'Approve Holiday Campaign post',   due: 'Dec 20',   priority: 'low'    },
];

const PRIORITY = {
  high:   { bg: 'rgba(240,68,95,0.08)',   border: 'rgba(240,68,95,0.2)',   text: '#f0445f', label: 'High'   },
  medium: { bg: 'rgba(245,166,35,0.08)',  border: 'rgba(245,166,35,0.2)',  text: '#f5a623', label: 'Medium' },
  low:    { bg: 'rgba(22,179,100,0.08)',  border: 'rgba(22,179,100,0.2)',  text: '#16b364', label: 'Low'    },
};

export default function BrandReminders() {
  const [reminders, setReminders] = useState(SAMPLE_REMINDERS);
  const [newTitle,  setNewTitle]  = useState('');

  const addReminder = () => {
    if (!newTitle.trim()) return;
    setReminders((p) => [
      ...p,
      { id: Date.now().toString(), title: newTitle.trim(), due: 'No date', priority: 'medium' },
    ]);
    setNewTitle('');
  };

  const dismiss = (id) => setReminders((p) => p.filter((r) => r.id !== id));

  return (
    <div className="p-6 space-y-6 max-w-xl">
      <header>
        <h1 className="text-2xl font-bold text-fg" style={{ fontFamily: 'Sora, sans-serif' }}>
          Reminders
        </h1>
        <p className="text-fg-muted text-sm mt-0.5">Stay on top of your campaign tasks.</p>
      </header>

      {/* Add reminder */}
      <div className="flex gap-3">
        <input
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addReminder()}
          placeholder="Add a new reminder…"
          className="input-base flex-1"
        />
        <Button variant="primary" onClick={addReminder}>Add</Button>
      </div>

      {/* List */}
      <div className="space-y-3">
        {reminders.map(({ id, title, due, priority }) => {
          const p = PRIORITY[priority];
          return (
            <div
              key={id}
              className="flex items-center justify-between px-4 py-3.5 rounded-xl"
              style={{ background: p.bg, border: `1px solid ${p.border}` }}
            >
              <div>
                <p className="font-medium text-fg text-sm">{title}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs" style={{ color: p.text }}>● {p.label}</span>
                  <span className="text-fg-muted text-xs">Due: {due}</span>
                </div>
              </div>
              <button
                onClick={() => dismiss(id)}
                className="text-fg-muted hover:text-danger transition-colors ml-4 text-sm"
              >
                ✕
              </button>
            </div>
          );
        })}

        {reminders.length === 0 && (
          <div className="text-center py-12">
            <p className="text-3xl mb-3">✓</p>
            <p className="text-fg text-sm font-medium">All caught up!</p>
            <p className="text-fg-muted text-xs mt-1">No pending reminders.</p>
          </div>
        )}
      </div>
    </div>
  );
}
