import { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { adminApi } from '@/api/admin.api';
import { ROUTES } from '@/constants/routes';

import KPIStatCard from '@/components/adminDashboard/KPIStatCard';
import PlatformHealthRing from '@/components/adminDashboard/PlatformHealthRing';
import ActivityPulseCard from '@/components/adminDashboard/ActivityPulseCard';
import GrowthChart from '@/components/adminDashboard/GrowthChart';
import RevenueChart from '@/components/adminDashboard/RevenueChart';
import InsightCard from '@/components/adminDashboard/InsightCard';
import ActivityFeed from '@/components/adminDashboard/ActivityFeed';
import RiskCard from '@/components/adminDashboard/RiskCard';
import QuickActionsPanel from '@/components/adminDashboard/QuickActionsPanel';
import DashboardFilters from '@/components/adminDashboard/DashboardFilters';
import AdminGlobalSearch from '@/components/adminDashboard/AdminGlobalSearch';

import Badge from '@/components/common/Badge';
import Button from '@/components/common/Button';
import { SkeletonCard } from '@/components/common/Skeleton';
import { formatCompactPKR } from '@/utils/formatters';

import {
  EXECUTIVE_KPIS,
  PLATFORM_HEALTH,
  getHealthStatus,
  computeHealthScore,
  MARKETPLACE_ACTIVITY,
  GROWTH_RANGES,
  getGrowthSeries,
  REVENUE_SUMMARY,
  REVENUE_TREND,
  REVENUE_SOURCES,
  REVENUE_DISTRIBUTION,
  REVENUE_PROJECTION,
  TRUST_SAFETY,
  AI_INSIGHTS,
  getLiveFeed,
  FILTER_OPTIONS,
} from '@/utils/mockAdminDashboard';

const TEMPLATES = ['Platform Maintenance', 'New Collaboration', 'New Message'];

const GROWTH_CHARTS = [
  { key: 'users',     title: 'User Growth',     color: '#6d5cff' },
  { key: 'creators',  title: 'Creator Growth',  color: '#857fff' },
  { key: 'brands',    title: 'Brand Growth',    color: '#f59e0b' },
  { key: 'campaigns', title: 'Campaign Growth', color: '#16b364' },
];

const REVENUE_SUMMARY_CARDS = [
  { key: 'gmv',             label: 'Gross Marketplace Volume' },
  { key: 'platformRevenue', label: 'Platform Revenue' },
  { key: 'escrowBalance',   label: 'Escrow Balance' },
  { key: 'creatorEarnings', label: 'Creator Earnings' },
  { key: 'brandSpend',      label: 'Brand Spend' },
];

function defaultFilters() {
  return {
    dateRange: FILTER_OPTIONS.dateRange[2],
    region: FILTER_OPTIONS.region[0],
    industry: FILTER_OPTIONS.industry[0],
    campaignType: FILTER_OPTIONS.campaignType[0],
    creatorCategory: FILTER_OPTIONS.creatorCategory[0],
  };
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [growthRange, setGrowthRange] = useState('30d');
  const [filters, setFilters] = useState(defaultFilters);

  // Announcement / broadcast composer (Quick Actions)
  const [composerOpen, setComposerOpen] = useState(false);
  const [composerMode, setComposerMode] = useState('announce'); // 'announce' | 'broadcast'
  const [pushMsg, setPushMsg] = useState('');
  const [audience, setAudience] = useState('all');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    adminApi.getAnalytics().catch(() => {}).finally(() => setIsLoading(false));
  }, []);

  const healthScore = useMemo(() => computeHealthScore(PLATFORM_HEALTH.breakdown), []);
  const healthStatus = useMemo(() => getHealthStatus(healthScore), [healthScore]);
  const growthData = useMemo(() => getGrowthSeries(growthRange), [growthRange]);
  const liveFeed = useMemo(() => getLiveFeed(24), []);

  function handleFilterChange(key, value) {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }

  function handleQuickAction(actionId) {
    if (actionId === 'verify') return navigate(ROUTES.ADMIN_USERS);
    if (actionId === 'announce') {
      setComposerMode('announce');
      setComposerOpen(true);
      return;
    }
    if (actionId === 'broadcast') {
      setComposerMode('broadcast');
      setComposerOpen(true);
      return;
    }
    if (actionId === 'export') return exportAnalyticsCsv();
  }

  function exportAnalyticsCsv() {
    const rows = [
      ['Metric', 'Current Value', 'Previous Period'],
      ...EXECUTIVE_KPIS.map((k) => [k.label, k.value, k.prevValue]),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `creconnect-analytics-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleSendComposer(e) {
    e.preventDefault();
    if (!pushMsg.trim()) return;
    setSending(true);
    try {
      await adminApi.sendAnnouncement({
        title: composerMode === 'broadcast' ? 'Platform Broadcast' : 'Platform Announcement',
        body: pushMsg,
        audience,
      });
    } catch {
      /* offline demo — ignore */
    }
    setSending(false);
    setSent(true);
    setTimeout(() => {
      setSent(false);
      setComposerOpen(false);
      setPushMsg('');
    }, 1400);
  }

  return (
    <div className="p-6 space-y-6 page-enter">
      {/* ── Header ───────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-fg" style={{ fontFamily: 'Sora, sans-serif' }}>
              Operations Command Center
            </h1>
            <Badge variant="success" label="Live" dot />
          </div>
          <p className="text-fg-muted text-sm mt-1">
            Real-time overview of the CreConnect marketplace — creators, brands, campaigns &amp; revenue.
          </p>
        </div>
        <AdminGlobalSearch />
      </div>

      {/* ── Global Filters ───────────────────────────────────── */}
      <DashboardFilters filters={filters} onChange={handleFilterChange} />

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6 items-start">
        <div className="space-y-6 min-w-0">

          {/* ── Section 1: Executive Overview ─────────────────── */}
          <section>
            <h2 className="text-lg font-semibold text-fg mb-3" style={{ fontFamily: 'Sora, sans-serif' }}>
              Executive Overview
            </h2>
            {isLoading ? (
              <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
              </div>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                {EXECUTIVE_KPIS.map((kpi) => <KPIStatCard key={kpi.id} kpi={kpi} />)}
              </div>
            )}
          </section>

          {/* ── Section 2: Platform Health Center ─────────────── */}
          <section className="card rounded-2xl p-6">
            <h2 className="text-lg font-semibold text-fg mb-5" style={{ fontFamily: 'Sora, sans-serif' }}>
              Platform Health Center
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-[auto_1fr] gap-8 items-center">
              <div className="flex justify-center">
                <PlatformHealthRing value={healthScore} status={healthStatus} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PLATFORM_HEALTH.breakdown.map((item) => (
                  <div key={item.id} className="rounded-xl bg-surface-2 p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="flex items-center gap-2 text-sm text-fg font-medium">
                        <span>{item.icon}</span>
                        {item.label}
                      </span>
                      <span className="text-sm font-700 text-fg" style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700 }}>
                        {item.value}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-surface overflow-hidden mb-2">
                      <div
                        className="h-full rounded-full bg-brand-gradient"
                        style={{ width: `${item.value}%`, transition: 'width 0.6s cubic-bezier(.22,1,.36,1)' }}
                      />
                    </div>
                    <p className="text-xs text-fg-muted">{item.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ── Section 3: Marketplace Activity ───────────────── */}
          <section>
            <div className="flex items-center gap-2 mb-3">
              <h2 className="text-lg font-semibold text-fg" style={{ fontFamily: 'Sora, sans-serif' }}>
                Marketplace Activity
              </h2>
              <Badge variant="success" label="Updated just now" dot />
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
              {MARKETPLACE_ACTIVITY.map((item) => (
                <ActivityPulseCard key={item.id} {...item} />
              ))}
            </div>
          </section>

          {/* ── Section 4: Growth Analytics ───────────────────── */}
          <section>
            <div className="flex items-center justify-between mb-3 flex-wrap gap-3">
              <h2 className="text-lg font-semibold text-fg" style={{ fontFamily: 'Sora, sans-serif' }}>
                Growth Analytics
              </h2>
              <div className="flex items-center gap-1 bg-surface-2 rounded-full p-1">
                {GROWTH_RANGES.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setGrowthRange(r)}
                    className={
                      'text-xs font-medium px-3 py-1 rounded-full transition-colors ' +
                      (growthRange === r ? 'bg-brand-gradient text-white' : 'text-fg-muted hover:text-fg')
                    }
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {GROWTH_CHARTS.map((chart) => (
                <GrowthChart
                  key={chart.key}
                  title={chart.title}
                  data={growthData}
                  dataKey={chart.key}
                  color={chart.color}
                  total={growthData[growthData.length - 1]?.[chart.key]}
                />
              ))}
            </div>
          </section>

          {/* ── Section 5: Revenue Intelligence ───────────────── */}
          <section>
            <h2 className="text-lg font-semibold text-fg mb-3" style={{ fontFamily: 'Sora, sans-serif' }}>
              Revenue Intelligence
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-4">
              {REVENUE_SUMMARY_CARDS.map((c) => (
                <div key={c.key} className="card rounded-2xl p-4">
                  <p className="text-lg font-700 text-fg leading-none" style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700 }}>
                    {formatCompactPKR(REVENUE_SUMMARY[c.key])}
                  </p>
                  <p className="text-fg-muted text-xs mt-1.5">{c.label}</p>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <RevenueChart type="trend" title="Monthly Revenue Trend" data={REVENUE_TREND} />
              <RevenueChart type="sources" title="Revenue Sources" data={REVENUE_SOURCES} />
              <RevenueChart type="distribution" title="Revenue Distribution" data={REVENUE_DISTRIBUTION} />
              <RevenueChart type="projection" title="Growth Projection" data={REVENUE_PROJECTION} />
            </div>
          </section>

          {/* ── Section 6: Trust & Safety Snapshot ────────────── */}
          <section>
            <h2 className="text-lg font-semibold text-fg mb-3" style={{ fontFamily: 'Sora, sans-serif' }}>
              Trust &amp; Safety Snapshot
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
              {TRUST_SAFETY.map((item) => (
                <RiskCard key={item.id} {...item} onAction={() => navigate(ROUTES.ADMIN_REPORTS)} />
              ))}
            </div>
          </section>

          {/* ── Section 7: AI Insights Center ─────────────────── */}
          <section>
            <div className="flex items-center gap-2 mb-3">
              <h2 className="text-lg font-semibold text-fg" style={{ fontFamily: 'Sora, sans-serif' }}>
                AI Insights Center
              </h2>
              <Badge variant="brand" label="Beta" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {AI_INSIGHTS.map((insight) => (
                <InsightCard key={insight.id} insight={insight} />
              ))}
            </div>
          </section>

          {/* ── Section 8: Live Operations Feed ───────────────── */}
          <section>
            <ActivityFeed items={liveFeed} />
          </section>
        </div>

        {/* ── Quick Action Center ─────────────────────────────── */}
        <aside>
          <QuickActionsPanel onAction={handleQuickAction} />
        </aside>
      </div>

      {/* ── Announcement / Broadcast composer modal ───────────── */}
      {composerOpen && createPortal(
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4"
          onClick={() => !sending && setComposerOpen(false)}
        >
          <div
            className="glass w-full max-w-md rounded-2xl border border-border-subtle shadow-card-lg p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-semibold text-fg mb-1" style={{ fontFamily: 'Sora, sans-serif' }}>
              {composerMode === 'broadcast' ? 'Broadcast Notification' : 'Create Announcement'}
            </h3>
            <p className="text-fg-muted text-sm mb-4">
              {composerMode === 'broadcast'
                ? 'Send an instant push notification to the selected audience.'
                : 'Publish a platform-wide announcement banner.'}
            </p>

            {sent ? (
              <div className="text-center py-6">
                <div className="text-3xl mb-2">✅</div>
                <p className="text-fg font-medium">
                  {composerMode === 'broadcast' ? 'Broadcast sent!' : 'Announcement published!'}
                </p>
              </div>
            ) : (
              <form onSubmit={handleSendComposer} className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  {TEMPLATES.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setPushMsg(t)}
                      className="text-xs font-medium px-2.5 py-1 rounded-full bg-surface-2 text-fg-muted hover:text-fg transition-colors"
                    >
                      {t}
                    </button>
                  ))}
                </div>
                <textarea
                  value={pushMsg}
                  onChange={(e) => setPushMsg(e.target.value)}
                  placeholder="Write your message…"
                  rows={4}
                  className="input-base w-full text-sm rounded-xl resize-none"
                  required
                />
                <select
                  value={audience}
                  onChange={(e) => setAudience(e.target.value)}
                  className="input-base w-full text-sm rounded-xl"
                >
                  <option value="all">All Users</option>
                  <option value="creators">Creators</option>
                  <option value="brands">Brands</option>
                </select>
                <div className="flex items-center justify-end gap-2 pt-1">
                  <Button type="button" variant="ghost" size="sm" onClick={() => setComposerOpen(false)} disabled={sending}>
                    Cancel
                  </Button>
                  <Button type="submit" variant="primary" size="sm" disabled={sending}>
                    {sending ? 'Sending…' : composerMode === 'broadcast' ? 'Send Broadcast' : 'Publish'}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
