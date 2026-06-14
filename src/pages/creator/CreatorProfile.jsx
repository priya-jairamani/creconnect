import { useState, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ROUTES } from '@/constants/routes';
import StatCard from '@/components/common/StatCard';
import Button from '@/components/common/Button';
import Skeleton from '@/components/common/Skeleton';
import AnimatedCounter from '@/components/common/AnimatedCounter';
import ProfileHeader from '@/components/portfolio/ProfileHeader';
import PlatformGrid from '@/components/portfolio/PlatformGrid';
import AudienceCharts from '@/components/portfolio/AudienceCharts';
import PerformanceCharts from '@/components/portfolio/PerformanceCharts';
import PortfolioGallery from '@/components/portfolio/PortfolioGallery';
import CollabTimeline from '@/components/portfolio/CollabTimeline';
import ReviewsPanel from '@/components/portfolio/ReviewsPanel';
import { creatorsApi } from '@/api/creators.api';
import { formatFollowers, formatEngagement } from '@/utils/formatters';
import { getScores, getPlatformStats } from '@/utils/mockAnalytics';

export default function CreatorProfile() {
  const navigate      = useNavigate();
  const [params]      = useSearchParams();
  const username      = params.get('username');

  const [profile,    setProfile]    = useState(null);
  const [isLoading,  setIsLoading]  = useState(true);
  const [error,      setError]      = useState(null);
  const isOwnProfile = !username;

  useEffect(() => {
    setIsLoading(true);
    setError(null);

    if (username) {
      creatorsApi.getPublicProfile(username)
        .then(({ data }) => setProfile(data))
        .catch((err) => setError(err?.response?.data?.message || err?.message || 'Could not load profile'))
        .finally(() => setIsLoading(false));
      return;
    }

    Promise.all([
      creatorsApi.getProfile(),
      creatorsApi.getCollaborations({ limit: 5 }).catch(() => ({ data: { data: [] } })),
    ])
      .then(([profileRes, collabRes]) => {
        setProfile({
          ...profileRes.data,
          collaborations: collabRes.data?.data ?? [],
          reviews: [],
        });
      })
      .catch((err) => setError(err?.response?.data?.message || err?.message || 'Could not load profile'))
      .finally(() => setIsLoading(false));
  }, [username]);

  const seed = profile?.username ?? profile?.id ?? 'creator';

  const scores = useMemo(() => getScores(seed), [seed]);

  const aggregate = useMemo(() => {
    const platforms = profile?.platforms ?? [];
    const totalFollowers = platforms.reduce((sum, p) => sum + (p.followerCount ?? 0), 0)
      || profile?.metrics?.totalFollowers || 0;
    let totalViews = 0;
    let totalReach = 0;
    platforms.forEach((p) => {
      const stats = getPlatformStats(`${seed}-${p.platform}-${p.handle}`, p.followerCount ?? 0);
      totalViews += stats.avgViews;
      totalReach += stats.avgReach;
    });
    return { totalFollowers, totalViews, totalReach };
  }, [profile, seed]);

  if (isLoading) {
    return (
      <div className="p-6 space-y-4">
        <Skeleton className="h-40 rounded-2xl" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}
        </div>
        <Skeleton className="h-64 rounded-2xl" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="p-6 text-center py-20 text-fg-muted">
        <p className="text-4xl mb-3">⚠️</p>
        <p className="font-medium text-fg mb-1">{error || 'Creator not found'}</p>
        <Button variant="secondary" size="sm" onClick={() => navigate(-1)} className="mt-4">
          Go Back
        </Button>
      </div>
    );
  }

  const metrics    = profile.metrics    ?? {};
  const platforms  = profile.platforms  ?? [];
  const collabs    = profile.collaborations ?? [];
  const reviews    = profile.reviews    ?? [];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <header className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-fg" style={{ fontFamily: 'Sora, sans-serif' }}>
          {isOwnProfile ? 'My Portfolio' : 'Creator Portfolio'}
        </h1>
        {isOwnProfile && (
          <Button variant="secondary" size="sm" onClick={() => navigate(ROUTES.CREATOR_INFO)}>
            Edit Profile
          </Button>
        )}
      </header>

      <ProfileHeader
        profile={profile}
        scores={scores}
        onReport={isOwnProfile ? undefined : () => navigate(`${ROUTES.CREATOR_REPORT}?userId=${profile.userId}`)}
      />

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          value={<AnimatedCounter value={aggregate.totalFollowers} format={formatFollowers} />}
          label="Total Followers"
          icon="◎"
        />
        <StatCard
          value={formatEngagement((metrics.avgEngagementRate ?? 0) / 100)}
          label="Avg. Engagement Rate"
          icon="◉"
        />
        <StatCard
          value={<AnimatedCounter value={aggregate.totalViews} format={formatFollowers} />}
          label="Avg. Views / Post"
          icon="▶"
        />
        <StatCard
          value={<AnimatedCounter value={aggregate.totalReach} format={formatFollowers} />}
          label="Avg. Reach"
          icon="✦"
        />
      </div>

      <PlatformGrid platforms={platforms} seed={seed} />

      <AudienceCharts seed={seed} />

      <PerformanceCharts seed={seed} baseFollowers={aggregate.totalFollowers || 10000} />

      <PortfolioGallery seed={seed} />

      <CollabTimeline collaborations={collabs} seed={seed} />

      <ReviewsPanel reviews={reviews} seed={seed} />
    </div>
  );
}
