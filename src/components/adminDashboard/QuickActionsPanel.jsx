import PropTypes from 'prop-types';

const ICONS = {
  verify: '✅',
  announce: '📣',
  broadcast: '🔔',
  export: '📊',
};

/** Sticky quick-actions panel for common admin operations. */
export default function QuickActionsPanel({ onAction }) {
  const actions = [
    { id: 'verify', label: 'Verify Users' },
    { id: 'announce', label: 'Create Announcement' },
    { id: 'broadcast', label: 'Broadcast Notification' },
    { id: 'export', label: 'Export Analytics' },
  ];

  return (
    <div className="card rounded-2xl p-5 lg:sticky lg:top-6">
      <h3 className="text-sm font-semibold text-fg mb-4" style={{ fontFamily: 'Sora, sans-serif' }}>Quick Actions</h3>
      <div className="grid grid-cols-2 lg:grid-cols-1 gap-2">
        {actions.map((a) => (
          <button
            key={a.id}
            type="button"
            onClick={() => onAction?.(a.id)}
            className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-surface-2 hover:bg-brand-500/12 hover:text-brand-400 text-fg text-sm font-medium transition-colors text-left"
          >
            <span className="text-base">{ICONS[a.id]}</span>
            <span className="truncate">{a.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

QuickActionsPanel.propTypes = {
  onAction: PropTypes.func,
};
