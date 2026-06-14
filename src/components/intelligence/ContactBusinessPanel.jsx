import PropTypes from 'prop-types';
import Input from '@/components/common/Input';
import StatCard from '@/components/common/StatCard';
import PlatformIcon from '@/components/common/PlatformIcon';

export default function ContactBusinessPanel({ values, onChange, email, businessMetrics }) {
  const set = (field) => (e) => onChange(field, e.target.value);

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-fg text-sm font-semibold mb-3" style={{ fontFamily: 'Sora, sans-serif' }}>Contact</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <Input label="Email" name="email" value={email} disabled />
          <Input label="Phone" name="phone" value={values.phone} onChange={set('phone')} placeholder="+92 3xx xxxxxxx" />
          <Input label="Website" name="websiteUrl" value={values.websiteUrl} onChange={set('websiteUrl')} placeholder="https://yoursite.com" />
          <Input label="Portfolio Link" name="portfolioLink" value={values.portfolioLink} onChange={set('portfolioLink')} placeholder="https://portfolio.example.com" />
          <Input label="Media Kit Link" name="mediaKitLink" value={values.mediaKitLink} onChange={set('mediaKitLink')} placeholder="https://mediakit.example.com" />
        </div>
      </div>

      <div>
        <h3 className="text-fg text-sm font-semibold mb-3" style={{ fontFamily: 'Sora, sans-serif' }}>Social Links</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Input label="LinkedIn" name="linkedin" value={values.linkedin} onChange={set('linkedin')} placeholder="linkedin.com/in/you" prefix={<PlatformIcon platform="LINKEDIN" size={15} />} />
          <Input label="Instagram" name="instagram" value={values.instagram} onChange={set('instagram')} placeholder="@handle" prefix={<PlatformIcon platform="INSTAGRAM" size={15} />} />
          <Input label="TikTok" name="tiktok" value={values.tiktok} onChange={set('tiktok')} placeholder="@handle" prefix={<PlatformIcon platform="TIKTOK" size={15} />} />
          <Input label="YouTube" name="youtube" value={values.youtube} onChange={set('youtube')} placeholder="@channel" prefix={<PlatformIcon platform="YOUTUBE" size={15} />} />
          <Input label="Facebook" name="facebook" value={values.facebook} onChange={set('facebook')} placeholder="facebook.com/page" prefix={<PlatformIcon platform="FACEBOOK" size={15} />} />
          <Input label="X (Twitter)" name="x" value={values.x} onChange={set('x')} placeholder="@handle" prefix={<PlatformIcon platform="X" size={15} />} />
        </div>
      </div>

      <div>
        <h3 className="text-fg text-sm font-semibold mb-3" style={{ fontFamily: 'Sora, sans-serif' }}>Business Metrics</h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard value={`${businessMetrics.responseRate}%`} label="Response Rate" icon="⚡" />
          <StatCard value={businessMetrics.avgResponseTime} label="Avg. Response Time" icon="⏱" />
          <StatCard value={`${businessMetrics.acceptanceRate}%`} label="Collab Acceptance Rate" icon="🤝" />
          <StatCard value={`${businessMetrics.completionRate}%`} label="Completion Rate" icon="✅" />
        </div>
      </div>
    </div>
  );
}

ContactBusinessPanel.propTypes = {
  values: PropTypes.object.isRequired,
  onChange: PropTypes.func.isRequired,
  email: PropTypes.string,
  businessMetrics: PropTypes.shape({
    responseRate: PropTypes.number,
    avgResponseTime: PropTypes.string,
    acceptanceRate: PropTypes.number,
    completionRate: PropTypes.number,
  }).isRequired,
};
