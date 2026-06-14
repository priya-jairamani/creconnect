import { useEffect, useState } from 'react';
import { useCampaignContext } from '@/context/CampaignContext';
import CampaignCard from '@/components/cards/CampaignCard';
import Button from '@/components/common/Button';
import EmptyState from '@/components/common/EmptyState';
import CampaignWizard from '@/components/campaigns/CampaignWizard';
import { useToast } from '@/hooks/useToast';

const STATUS_TABS = ['all', 'DRAFT', 'PUBLISHED', 'COMPLETED', 'PAUSED'];

export default function Campaigns() {
  const { campaigns, fetchCampaigns, createCampaign } = useCampaignContext();
  const toast = useToast();
  const [tab,       setTab]       = useState('all');
  const [showWizard, setShowWizard] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => { fetchCampaigns(); }, [fetchCampaigns]);

  const filtered = tab === 'all' ? campaigns : campaigns.filter((c) => c.status?.toUpperCase() === tab);

  const handleCreate = async (payload) => {
    setIsCreating(true);
    try {
      await createCampaign(payload);
      setShowWizard(false);
      toast.success('Campaign launched successfully.');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to create campaign.');
    }
    setIsCreating(false);
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-fg" style={{ fontFamily: 'Sora, sans-serif' }}>
            Campaigns
          </h1>
          <p className="text-fg-muted text-sm mt-0.5">Manage and track all your brand campaigns.</p>
        </div>
        <Button variant="primary" onClick={() => setShowWizard(true)}>
          + New Campaign
        </Button>
      </header>

      {/* Status tabs */}
      <div
        className="flex gap-1 p-1 rounded-xl w-fit"
        style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
      >
        {STATUS_TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className="px-4 py-1.5 rounded-lg text-sm font-medium capitalize transition-all"
            style={
              tab === t
                ? { background: 'linear-gradient(135deg, #6d5cff, #4c2dd1)', color: '#fff' }
                : { background: 'transparent', color: 'var(--fg-muted)' }
            }
          >
            {t === 'all' ? 'All' : t.charAt(0) + t.slice(1).toLowerCase()}
            {t !== 'all' && (
              <span className="ml-1.5 text-[10px] opacity-60">
                {campaigns.filter(c => c.status?.toUpperCase() === t).length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Cards */}
      {filtered.length === 0 ? (
        <EmptyState
          icon="◈"
          title="No campaigns yet"
          message="Create your first campaign to start connecting with creators."
          action={<Button variant="primary" onClick={() => setShowWizard(true)}>Create Campaign</Button>}
        />
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((c) => <CampaignCard key={c.id} campaign={c} />)}
        </div>
      )}

      <CampaignWizard
        isOpen={showWizard}
        onClose={() => setShowWizard(false)}
        onSubmit={handleCreate}
        isSubmitting={isCreating}
      />
    </div>
  );
}
