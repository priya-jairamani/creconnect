import PropTypes from 'prop-types';
import Badge from '@/components/common/Badge';
import PlatformIcon from '@/components/common/PlatformIcon';

const SOCIAL_PLATFORMS = ['instagram', 'facebook', 'linkedin', 'tiktok', 'youtube', 'x'];

function InfoRow({ icon, label, value }) {
  return (
    <div className="rounded-xl p-3 flex items-center gap-3" style={{ background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
      <span className="text-lg flex-shrink-0">{icon}</span>
      <div className="min-w-0">
        <p className="text-fg-muted text-[10px] uppercase tracking-widest">{label}</p>
        <p className="text-fg text-sm font-semibold truncate">{value}</p>
      </div>
    </div>
  );
}
InfoRow.propTypes = { icon: PropTypes.string.isRequired, label: PropTypes.string.isRequired, value: PropTypes.node.isRequired };

export default function CompanyInfoSection({ brand, meta, extras }) {
  const connectedSocials = SOCIAL_PLATFORMS.filter((p) => extras.socialLinks?.[p]);

  return (
    <div className="space-y-4">
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <InfoRow icon="🏢" label="Industry" value={brand.industry || 'General'} />
        <InfoRow icon="📅" label="Founded" value={meta.foundedYear} />
        <InfoRow icon="📍" label="Headquarters" value={meta.headquarters} />
        <InfoRow icon="👥" label="Team Size" value={extras.teamSize} />
        {brand.website && (
          <InfoRow
            icon="🔗"
            label="Website"
            value={<a href={brand.website} target="_blank" rel="noreferrer" className="text-brand-400 hover:underline">{brand.website}</a>}
          />
        )}
        <InfoRow icon="🌍" label="Operating Countries" value={extras.operatingCountries.join(', ')} />
        <InfoRow icon="🗣" label="Languages" value={extras.languages.join(', ')} />
      </div>

      {connectedSocials.length > 0 && (
        <div>
          <p className="text-fg-muted text-[10px] uppercase tracking-widest mb-2">Social Links</p>
          <div className="flex flex-wrap gap-2">
            {connectedSocials.map((p) => (
              <span
                key={p}
                className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm"
                style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', color: 'var(--fg)' }}
              >
                <PlatformIcon platform={p} size={14} /> {p.charAt(0).toUpperCase() + p.slice(1)}
              </span>
            ))}
          </div>
        </div>
      )}

      {meta.verificationBadges?.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {meta.verificationBadges.map((b) => (
            <Badge key={b.key} variant="brand" label={`${b.icon} ${b.label}`} />
          ))}
        </div>
      )}
    </div>
  );
}

CompanyInfoSection.propTypes = {
  brand: PropTypes.object.isRequired,
  meta: PropTypes.object.isRequired,
  extras: PropTypes.object.isRequired,
};
