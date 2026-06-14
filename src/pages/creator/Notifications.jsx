import { useState, useMemo } from 'react';
import { useNotification } from '@/hooks/useNotification';
import NotificationItem, { FILTER_TABS, getCategory } from '@/components/notifications/NotificationItem';
import Button from '@/components/common/Button';
import EmptyState from '@/components/common/EmptyState';

export default function Notifications() {
  const { notifications, unreadCount, markRead, markAllRead } = useNotification();
  const [filter, setFilter] = useState('all');

  const filtered = useMemo(() => {
    if (filter === 'all') return notifications;
    if (filter === 'unread') return notifications.filter((n) => !(n.isRead ?? n.read ?? false));
    return notifications.filter((n) => getCategory(n.type) === filter);
  }, [notifications, filter]);

  const counts = useMemo(() => {
    const c = { all: notifications.length, unread: 0, collaborations: 0, messages: 0, payments: 0, system: 0 };
    notifications.forEach((n) => {
      if (!(n.isRead ?? n.read ?? false)) c.unread += 1;
      const cat = getCategory(n.type);
      if (c[cat] !== undefined) c[cat] += 1;
    });
    return c;
  }, [notifications]);

  return (
    <div className="p-6 space-y-5 max-w-2xl">
      <header className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-fg" style={{ fontFamily: 'Sora, sans-serif' }}>
            Notifications
          </h1>
          {unreadCount > 0 && (
            <p className="text-fg-muted text-sm mt-0.5">
              {unreadCount} unread notification{unreadCount !== 1 ? 's' : ''}
            </p>
          )}
        </div>
        {unreadCount > 0 && (
          <Button variant="ghost" size="sm" onClick={markAllRead}>
            Mark all read
          </Button>
        )}
      </header>

      {/* Filter tabs */}
      <div className="flex gap-2 flex-wrap">
        {FILTER_TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            className="px-3 py-1.5 rounded-full text-xs font-medium transition-all flex items-center gap-1.5"
            style={
              filter === tab.key
                ? { background: 'linear-gradient(135deg, #6d5cff, #4c2dd1)', color: '#fff' }
                : { background: 'var(--surface-2)', color: 'var(--fg-muted)', border: '1px solid var(--border)' }
            }
          >
            {tab.label}
            {counts[tab.key] > 0 && (
              <span
                className="px-1.5 rounded-full text-[10px] font-bold"
                style={
                  filter === tab.key
                    ? { background: 'rgba(255,255,255,0.25)' }
                    : { background: 'rgba(109,92,255,0.15)', color: 'var(--brand-400)' }
                }
              >
                {counts[tab.key]}
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="card rounded-2xl overflow-hidden">
        {filtered.length === 0 ? (
          <EmptyState
            icon="🔔"
            title={filter === 'all' ? 'All caught up' : 'Nothing here'}
            message={
              filter === 'all'
                ? 'No new notifications right now. Check back later.'
                : 'No notifications match this filter yet.'
            }
          />
        ) : (
          filtered.map((n, idx) => (
            <div
              key={n.id}
              style={idx < filtered.length - 1 ? { borderBottom: '1px solid var(--border)' } : {}}
            >
              <NotificationItem notification={n} onMarkRead={markRead} />
            </div>
          ))
        )}
      </div>
    </div>
  );
}
