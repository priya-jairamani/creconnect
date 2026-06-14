import PropTypes from 'prop-types';
import Badge from '@/components/common/Badge';
import Button from '@/components/common/Button';
import { formatPKR } from '@/utils/formatters';

export default function ActiveOpportunitiesSection({ campaigns, onApply, isApplying, applyState }) {
  if (!campaigns.length) {
    return <p className="text-fg-muted text-sm">This brand has no open campaigns right now. Save or follow them to get notified when new ones launch.</p>;
  }

  return (
    <div className="grid sm:grid-cols-2 gap-3">
      {campaigns.map((c) => (
        <div key={c.id} className="rounded-xl p-4 flex flex-col gap-3" style={{ background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
          <div className="flex items-start justify-between gap-3">
            <h4 className="text-fg text-sm font-semibold leading-snug" style={{ fontFamily: 'Sora, sans-serif' }}>{c.title}</h4>
            <Badge variant="success" label={`${formatPKR(c.budgetMin)} – ${formatPKR(c.budgetMax)}`} />
          </div>
          <p className="text-fg-muted text-xs">⏱ Timeline: {c.timeline}</p>
          <div className="flex flex-wrap gap-1.5">
            {c.niches.map((n) => <Badge key={n} variant="brand" label={n} />)}
          </div>
          <div>
            <p className="text-fg-muted text-[10px] uppercase tracking-widest mb-1">Requirements</p>
            <ul className="text-fg-muted text-xs space-y-0.5 list-disc list-inside">
              {c.requirements.map((r) => <li key={r}>{r}</li>)}
            </ul>
          </div>
          <div>
            <p className="text-fg-muted text-[10px] uppercase tracking-widest mb-1">Deliverables</p>
            <ul className="text-fg-muted text-xs space-y-0.5 list-disc list-inside">
              {c.deliverables.map((d) => <li key={d}>{d}</li>)}
            </ul>
          </div>
          <Button
            variant="primary"
            size="sm"
            isLoading={isApplying}
            disabled={applyState === 'done'}
            onClick={() => onApply()}
            className="mt-1"
          >
            {applyState === 'done' ? '✓ Applied' : 'Apply Directly'}
          </Button>
        </div>
      ))}
    </div>
  );
}

ActiveOpportunitiesSection.propTypes = {
  campaigns:  PropTypes.array.isRequired,
  onApply:    PropTypes.func.isRequired,
  isApplying: PropTypes.bool,
  applyState: PropTypes.string,
};
