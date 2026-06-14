import { useState, useEffect, useRef, useMemo } from 'react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
} from 'recharts';
import Button from '@/components/common/Button';
import Skeleton from '@/components/common/Skeleton';
import StatCard from '@/components/common/StatCard';
import CollapsibleSection from '@/components/common/CollapsibleSection';
import IdentityPanel from '@/components/intelligence/IdentityPanel';
import ContactBusinessPanel from '@/components/intelligence/ContactBusinessPanel';
import ScorecardPanel from '@/components/intelligence/ScorecardPanel';
import SpecializationPanel from '@/components/intelligence/SpecializationPanel';
import { CollaborationStats, BrandRelationships } from '@/components/intelligence/CollaborationPanel';
import EarningsPanel from '@/components/intelligence/EarningsPanel';
import WorkHistoryPanel from '@/components/intelligence/WorkHistoryPanel';
import PreferencesPanel from '@/components/intelligence/PreferencesPanel';
import AIInsightsPanel from '@/components/intelligence/AIInsightsPanel';
import BenchmarkPanel from '@/components/intelligence/BenchmarkPanel';
import ExportSharingPanel from '@/components/intelligence/ExportSharingPanel';
import AudienceCharts from '@/components/portfolio/AudienceCharts';
import PerformanceCharts from '@/components/portfolio/PerformanceCharts';
import PlatformGrid from '@/components/portfolio/PlatformGrid';
import ReviewsPanel from '@/components/portfolio/ReviewsPanel';
import { creatorsApi } from '@/api/creators.api';
import { uploadApi } from '@/api/upload.api';
import { ROUTES } from '@/constants/routes';
import {
  getScorecard, getAudienceQuality, getBenchmark, getAIInsights,
  getCreatorBadges, getRatingDistribution, getScores,
} from '@/utils/mockAnalytics';

const tooltipStyle = {
  background: 'var(--surface-2)', border: '1px solid var(--border)',
  borderRadius: 8, fontSize: 12, color: 'var(--fg)',
};
const axisTick = { fill: 'var(--fg-muted)', fontSize: 11 };

const EXTRA_DEFAULTS = {
  fullName: '', headline: '', timezone: '', nationality: '', gender: '', availabilityStatus: 'AVAILABLE',
  languages: [], phone: '', portfolioLink: '', mediaKitLink: '',
  linkedin: '', instagram: '', tiktok: '', youtube: '', facebook: '', x: '',
  niches: [], contentFormats: [], contentStyles: [],
  preferredIndustries: [], preferredCampaignTypes: [], budgetMin: '', budgetMax: '',
  collaborationStyle: '', remoteOnsite: '', travelAvailability: '',
};

const BACKEND_FIELDS = ['displayName', 'username', 'bio', 'location', 'websiteUrl'];

export default function CreatorInfo() {
  const [profile, setProfile] = useState(null);
  const [collaborations, setCollaborations] = useState([]);
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const [values, setValues] = useState({ displayName: '', username: '', bio: '', location: '', websiteUrl: '', ...EXTRA_DEFAULTS });
  const [avatarUrl, setAvatarUrl] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    Promise.all([
      creatorsApi.getProfile(),
      creatorsApi.getCollaborations({ limit: 50 }),
      creatorsApi.getStats().catch(() => ({ data: null })),
    ]).then(([profileRes, collabRes, statsRes]) => {
      const p = profileRes.data || {};
      setProfile(p);
      setCollaborations(collabRes.data?.data ?? []);
      setStats(statsRes.data);
      if (p.avatarUrl) setAvatarUrl(p.avatarUrl);

      let extras = {};
      try {
        extras = JSON.parse(localStorage.getItem(`cc-creator-extras-${p.id}`)) || {};
      } catch { /* ignore malformed local data */ }

      setValues({
        displayName: p.displayName || '',
        username: p.username || '',
        bio: p.bio || '',
        location: p.location || '',
        websiteUrl: p.websiteUrl || '',
        ...EXTRA_DEFAULTS,
        ...extras,
      });
    }).catch((err) => setError(err?.response?.data?.message || err?.message || 'Could not load profile'))
      .finally(() => setIsLoading(false));
  }, []);

  const handleChange = (field, value) => setValues((v) => ({ ...v, [field]: value }));

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setUploadError('File must be under 2MB');
      return;
    }
    setIsUploading(true);
    setUploadError(null);
    try {
      const { data } = await uploadApi.avatar(file);
      setAvatarUrl(data.url ?? data.avatarUrl ?? data);
    } catch (err) {
      setUploadError(err?.message || 'Upload failed');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    setError(null);
    try {
      const backendPayload = {};
      BACKEND_FIELDS.forEach((f) => { backendPayload[f] = values[f]; });
      await creatorsApi.updateProfile(backendPayload);

      const extras = { ...values };
      BACKEND_FIELDS.forEach((f) => delete extras[f]);
      if (profile?.id) localStorage.setItem(`cc-creator-extras-${profile.id}`, JSON.stringify(extras));

      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Failed to save changes');
    }
    setIsSaving(false);
  };

  const seed = profile?.username ?? profile?.id ?? 'creator';
  const metrics = useMemo(() => profile?.metrics ?? {}, [profile]);
  const platforms = useMemo(() => profile?.platforms ?? [], [profile]);

  const scorecard = useMemo(() => getScorecard(seed), [seed]);
  const audienceQuality = useMemo(() => getAudienceQuality(seed), [seed]);
  const benchmark = useMemo(() => getBenchmark(seed), [seed]);
  const ratingDistribution = useMemo(() => getRatingDistribution(seed), [seed]);
  const aiInsights = useMemo(() => getAIInsights(profile, stats ?? {}, platforms), [profile, stats, platforms]);
  const badges = useMemo(() => getCreatorBadges({ profile: profile ?? {}, stats: stats ?? {}, scorecard }), [profile, stats, scorecard]);

  const totalFollowers = useMemo(
    () => platforms.reduce((sum, p) => sum + (p.followerCount ?? 0), 0) || metrics.totalFollowers || 0,
    [platforms, metrics]
  );

  const businessMetrics = useMemo(() => {
    const baseScores = getScores(seed);
    const totalCollabs = metrics.totalCollaborations ?? collaborations.length;
    const completedCollabs = metrics.completedCollabs ?? collaborations.filter((c) => c.status === 'COMPLETED').length;
    return {
      responseRate: baseScores.responseRate,
      avgResponseTime: metrics.avgResponseTime ? `${metrics.avgResponseTime}h` : baseScores.avgResponseTime,
      acceptanceRate: Math.round(70 + (baseScores.responseRate % 25)),
      completionRate: totalCollabs > 0 ? Math.round((completedCollabs / totalCollabs) * 100) : Math.round(70 + (baseScores.campaignSuccessRate % 25)),
    };
  }, [seed, metrics, collaborations]);

  const profileUrl = profile?.username
    ? `${window.location.origin}${ROUTES.CREATOR_PROFILE}?username=${profile.username}`
    : '';
  const dateJoined = profile?.createdAt
    ? new Date(profile.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
    : '—';

  if (isLoading) {
    return (
      <div className="p-6 space-y-4">
        <Skeleton className="h-10 w-64 rounded-xl" />
        {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-40 rounded-2xl" />)}
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 pb-28">
      <header className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-fg" style={{ fontFamily: 'Sora, sans-serif' }}>
            Creator Intelligence Center
          </h1>
          <p className="text-fg-muted text-sm mt-0.5">Your complete profile, performance, and brand-relationship intelligence — in one place.</p>
        </div>
      </header>

      {error && (
        <div className="px-4 py-3 rounded-xl text-sm text-danger" style={{ background: 'rgba(240,68,95,0.08)', border: '1px solid rgba(240,68,95,0.2)' }}>
          ⚠ {error}
        </div>
      )}

      <CollapsibleSection icon="🪪" title="Identity & Personal Information" subtitle="Who you are, how you're addressed, and how brands recognize you">
        <IdentityPanel
          values={values}
          onChange={handleChange}
          badges={badges}
          profileUrl={profileUrl}
          dateJoined={dateJoined}
          avatarUrl={avatarUrl}
          isUploading={isUploading}
          uploadError={uploadError}
          onPhotoChange={handlePhotoChange}
          fileInputRef={fileInputRef}
        />
      </CollapsibleSection>

      <CollapsibleSection icon="✉️" title="Contact & Business" subtitle="How brands reach you, and how reliably you respond">
        <ContactBusinessPanel
          values={values}
          onChange={handleChange}
          email={profile?.user?.email}
          businessMetrics={businessMetrics}
        />
      </CollapsibleSection>

      <CollapsibleSection icon="🛡️" title="Creator Scorecard" subtitle="A premium, multi-dimensional trust & performance scorecard">
        <ScorecardPanel scorecard={scorecard} />
      </CollapsibleSection>

      <CollapsibleSection icon="🎯" title="Content Specialization" subtitle="Your niches, formats, and creative style">
        <SpecializationPanel values={values} onChange={handleChange} />
      </CollapsibleSection>

      <CollapsibleSection icon="👥" title="Audience Intelligence" subtitle="Who your audience is and how genuine it is">
        <div className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard value={totalFollowers.toLocaleString()} label="Audience Size" icon="◎" />
            <StatCard value={`${audienceQuality.realFollowers}%`} label="Real Followers" icon="✓" />
            <StatCard value={`${audienceQuality.activeFollowers}%`} label="Active Followers" icon="⚡" />
            <StatCard value={`${audienceQuality.returningViewers}%`} label="Returning Viewers" icon="↻" />
          </div>
          <AudienceCharts seed={seed} />
        </div>
      </CollapsibleSection>

      <CollapsibleSection icon="📈" title="Performance Insights" subtitle="Reach, engagement, growth, and content performance trends">
        <PerformanceCharts seed={seed} baseFollowers={totalFollowers || 10000} />
      </CollapsibleSection>

      <CollapsibleSection icon="🔗" title="Platform Breakdown" subtitle="Per-platform stats, growth, and platform-level scores">
        {platforms.length ? <PlatformGrid platforms={platforms} seed={seed} /> : (
          <p className="text-fg-muted text-sm">Connect your social platforms to see per-platform breakdowns here.</p>
        )}
      </CollapsibleSection>

      <CollapsibleSection icon="🤝" title="Collaboration Intelligence" subtitle="Your track record working with brands">
        <CollaborationStats collaborations={collaborations} metrics={metrics} seed={seed} />
      </CollapsibleSection>

      <CollapsibleSection icon="🏢" title="Brand Relationships" subtitle="Brands you've worked with, and how those relationships look">
        <BrandRelationships collaborations={collaborations} seed={seed} />
      </CollapsibleSection>

      <CollapsibleSection icon="💰" title="Earnings Center" subtitle="Your revenue, payments, and growth over time">
        <EarningsPanel seed={seed} totalEarnings={metrics.totalEarnings ?? 0} collaborations={collaborations} />
      </CollapsibleSection>

      <CollapsibleSection icon="🗂" title="Work History" subtitle="A timeline of campaigns, collaborations, and achievements">
        <WorkHistoryPanel profile={profile} metrics={metrics} collaborations={collaborations} scorecard={scorecard} />
      </CollapsibleSection>

      <CollapsibleSection icon="★" title="Social Proof" subtitle="Testimonials, reviews, and rating analytics">
        <div className="space-y-4">
          <div className="rounded-xl p-4" style={{ background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
            <h3 className="text-fg text-sm font-semibold mb-3" style={{ fontFamily: 'Sora, sans-serif' }}>Rating Distribution</h3>
            <ResponsiveContainer width="100%" height={140}>
              <BarChart data={ratingDistribution} layout="vertical" margin={{ left: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                <XAxis type="number" tick={axisTick} axisLine={false} tickLine={false} unit="%" />
                <YAxis type="category" dataKey="label" tick={axisTick} axisLine={false} tickLine={false} width={32} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v) => `${v}%`} />
                <Bar dataKey="value" fill="#f5a623" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <ReviewsPanel reviews={profile?.reviews ?? []} seed={seed} />
        </div>
      </CollapsibleSection>

      <CollapsibleSection icon="⚙️" title="Creator Preferences" subtitle="Tell brands what kind of work you're looking for">
        <PreferencesPanel values={values} onChange={handleChange} />
      </CollapsibleSection>

      <CollapsibleSection icon="🤖" title="AI Insights" subtitle="Personalized, data-driven recommendations">
        <AIInsightsPanel insights={aiInsights} />
      </CollapsibleSection>

      <CollapsibleSection icon="📊" title="Competitive Benchmarking" subtitle="How you compare to creators in your niche">
        <BenchmarkPanel benchmark={benchmark} />
      </CollapsibleSection>

      <CollapsibleSection icon="📤" title="Export & Sharing" subtitle="Share your profile or export materials for brand pitches">
        <ExportSharingPanel
          profileUrl={profileUrl}
          onCopyLink={() => navigator.clipboard?.writeText(profileUrl)}
          onPrint={() => window.print()}
        />
      </CollapsibleSection>

      {/* Sticky save bar */}
      <div className="fixed bottom-0 left-0 right-0 lg:left-[220px] z-30 px-6 py-4 flex items-center justify-end gap-3" style={{ background: 'var(--surface)', borderTop: '1px solid var(--border)' }}>
        {saved && <span className="text-success text-sm">✓ Saved successfully</span>}
        <Button variant="primary" size="md" isLoading={isSaving} onClick={handleSave}>
          Save Changes
        </Button>
      </div>
    </div>
  );
}
