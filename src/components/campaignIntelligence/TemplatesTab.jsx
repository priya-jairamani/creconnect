import Badge from '@/components/common/Badge';
import Button from '@/components/common/Button';
import { TEMPLATES } from '@/utils/mockCampaignIntelligence';

/** Campaign Templates Library — reusable campaign blueprints with usage & ROI benchmarks. */
export default function TemplatesTab({ onAction }) {
  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm font-semibold text-fg" style={{ fontFamily: 'Sora, sans-serif' }}>Campaign Templates Library</h3>
        <p className="text-xs text-fg-muted mt-0.5">Pre-built campaign blueprints, ranked by historical usage and average ROI</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {TEMPLATES.map((tpl) => (
          <div key={tpl.id} className="card rounded-2xl p-5 flex flex-col">
            <div className="flex items-start justify-between gap-2 mb-2">
              <div className="w-11 h-11 rounded-xl bg-brand-500/12 text-brand-400 flex items-center justify-center text-xl flex-shrink-0">
                {tpl.icon}
              </div>
              <Badge variant="brand" label={`Avg ROI ${tpl.avgROI}%`} />
            </div>
            <h4 className="text-sm font-semibold text-fg">{tpl.name}</h4>
            <p className="text-xs text-fg-muted mt-1.5 leading-relaxed flex-1">{tpl.description}</p>

            <div className="flex flex-wrap gap-1.5 mt-3">
              {tpl.deliverables.map((d) => (
                <span key={d} className="px-2 py-0.5 rounded-lg text-[11px] bg-surface-2 text-fg-muted">{d}</span>
              ))}
            </div>

            <div className="flex items-center justify-between mt-4 pt-3" style={{ borderTop: '1px solid var(--border)' }}>
              <span className="text-xs text-fg-muted">{tpl.usageCount} campaigns launched</span>
              <Button variant="secondary" size="xs" onClick={() => onAction?.('use_template', tpl)}>Use Template</Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
