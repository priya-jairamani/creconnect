import PropTypes from 'prop-types';
import StatCard from '@/components/common/StatCard';
import AnimatedCounter from '@/components/common/AnimatedCounter';
import { formatPKR } from '@/utils/formatters';

export default function CollabKPIBar({ summary }) {
  const cards = [
    { icon: '🚀', label: 'Active Collaborations', value: summary.activeCollaborations },
    { icon: '✉️', label: 'Pending Invitations', value: summary.pendingInvitations },
    { icon: '🔍', label: 'Awaiting Approval', value: summary.awaitingApproval },
    { icon: '🏁', label: 'Completed Campaigns', value: summary.completedCampaigns },
    { icon: '💰', label: 'Total Earnings', value: summary.totalEarningsRaw, format: formatPKR, highlight: true },
    { icon: '⏰', label: 'Upcoming Deadlines', value: summary.upcomingDeadlines },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
      {cards.map((c) => (
        <StatCard
          key={c.label}
          icon={c.icon}
          label={c.label}
          highlight={c.highlight}
          value={<AnimatedCounter value={c.value} format={c.format ?? ((v) => Math.round(v).toLocaleString())} />}
        />
      ))}
    </div>
  );
}

CollabKPIBar.propTypes = {
  summary: PropTypes.shape({
    activeCollaborations: PropTypes.number,
    pendingInvitations: PropTypes.number,
    awaitingApproval: PropTypes.number,
    completedCampaigns: PropTypes.number,
    totalEarningsRaw: PropTypes.number,
    upcomingDeadlines: PropTypes.number,
  }).isRequired,
};
