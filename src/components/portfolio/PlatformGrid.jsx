import PropTypes from 'prop-types';
import { formatFollowers, formatEngagement } from '@/utils/formatters';
import { getPlatformStats } from '@/utils/mockAnalytics';
import { getPlatformMeta } from '@/components/common/PlatformIcon';

export default function PlatformGrid({ platforms, seed }) {
  if (!platforms?.length) return null;

  return (
    <div className="card rounded-2xl p-5">
      <h2 className="font-semibold text-fg mb-4" style={{ fontFamily: 'Sora, sans-serif' }}>
        Connected Platforms
      </h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {platforms.map(({ platform, handle, followerCount = 0, engagementRate, isConnected }) => {
          const meta = getPlatformMeta(platform);
          const Icon = meta.Icon;
          const stats = getPlatformStats(`${seed}-${platform}-${handle}`, followerCount);
          const isPositive = stats.growth >= 0;

          return (
            <div
              key={platform}
              className="rounded-xl p-4 space-y-3"
              style={{ background: 'var(--surface-2)', border: '1px solid var(--border)' }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span
                    className="w-9 h-9 rounded-lg flex items-center justify-center text-base flex-shrink-0"
                    style={{ background: 'var(--surface)' }}
                  >
                    <Icon size={18} color={meta.color} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-fg text-sm font-semibold">{meta.label}</p>
                    {handle && <p className="text-fg-muted text-xs truncate">{handle}</p>}
                  </div>
                </div>
                <span
                  className="text-[10px] font-semibold px-2 py-0.5 rounded-full flex-shrink-0"
                  style={isConnected
                    ? { background: 'rgba(22,179,100,0.12)', color: '#16b364' }
                    : { background: 'rgba(240,68,95,0.12)', color: '#f0445f' }
                  }
                >
                  {isConnected ? 'Connected' : 'Not connected'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-center">
                <div className="rounded-lg py-2" style={{ background: 'var(--surface)' }}>
                  <p className="text-fg font-bold text-sm" style={{ fontFamily: 'Sora, sans-serif' }}>
                    {formatFollowers(followerCount)}
                  </p>
                  <p className="text-fg-muted text-[10px] mt-0.5">Followers</p>
                </div>
                <div className="rounded-lg py-2" style={{ background: 'var(--surface)' }}>
                  <p className="text-fg font-bold text-sm" style={{ fontFamily: 'Sora, sans-serif' }}>
                    {formatEngagement((engagementRate ?? 0) / (engagementRate > 1 ? 100 : 1))}
                  </p>
                  <p className="text-fg-muted text-[10px] mt-0.5">Engagement</p>
                </div>
                <div className="rounded-lg py-2" style={{ background: 'var(--surface)' }}>
                  <p className="text-fg font-bold text-sm" style={{ fontFamily: 'Sora, sans-serif' }}>
                    {formatFollowers(stats.avgViews)}
                  </p>
                  <p className="text-fg-muted text-[10px] mt-0.5">Avg. Views</p>
                </div>
                <div className="rounded-lg py-2" style={{ background: 'var(--surface)' }}>
                  <p className="text-fg font-bold text-sm" style={{ fontFamily: 'Sora, sans-serif' }}>
                    {formatFollowers(stats.avgReach)}
                  </p>
                  <p className="text-fg-muted text-[10px] mt-0.5">Avg. Reach</p>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <span className="text-fg-muted">Audience quality: <span className="text-fg font-medium">{stats.audienceQuality}%</span></span>
                <span className={isPositive ? 'text-success font-semibold' : 'text-danger font-semibold'}>
                  {isPositive ? '▲' : '▼'} {Math.abs(stats.growth)}%
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

PlatformGrid.propTypes = {
  platforms: PropTypes.arrayOf(PropTypes.shape({
    platform: PropTypes.string,
    handle: PropTypes.string,
    followerCount: PropTypes.number,
    engagementRate: PropTypes.number,
    isConnected: PropTypes.bool,
  })),
  seed: PropTypes.string.isRequired,
};
