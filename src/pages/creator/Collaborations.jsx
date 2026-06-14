import { useEffect, useMemo, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCampaignContext } from '@/context/CampaignContext';
import { ROUTES } from '@/constants/routes';
import { KANBAN_STAGES } from '@/constants/collaborationOptions';
import {
  getCollaborationIntel, getDeliverables, getPaymentBreakdown, getPerformanceMetrics,
  getContract, getCollaborationSummary, getCollaborationNotifications, getSyntheticInvitations,
} from '@/utils/mockCollaborationIntel';

import CollabKPIBar from '@/components/collaboration/CollabKPIBar';
import CollabFiltersBar from '@/components/collaboration/CollabFiltersBar';
import KanbanBoard from '@/components/collaboration/KanbanBoard';
import {
  CollabListView, CollabTableView, CollabCalendarView, CollabTimelineView,
} from '@/components/collaboration/CollabViews';
import CollabDrawer from '@/components/collaboration/CollabDrawer';
import CollabNotificationsPanel from '@/components/collaboration/CollabNotificationsPanel';
import CollabCopilotModal from '@/components/collaboration/CollabCopilotModal';
import CollabEmptyState from '@/components/collaboration/CollabEmptyState';

const STAGE_OVERRIDES_KEY = 'cc-collab-stage-overrides';
const SAVED_VIEWS_KEY = 'cc-collab-saved-views';

const DEFAULT_FILTERS = { stages: [], priorities: [], paymentStatuses: [] };

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function normalizeCollaboration(c) {
  return {
    id: c.id,
    rawStatus: c.status ?? c.rawStatus ?? 'ACTIVE',
    brandName: c.brand?.companyName ?? c.campaign?.brand?.profile?.companyName ?? c.brandName ?? 'Brand',
    brandLogo: c.brand?.logoUrl ?? c.campaign?.brand?.profile?.logoUrl ?? c.brandLogo ?? null,
    industry: c.brand?.industry ?? c.industry ?? 'General',
    campaignTitle: c.campaign?.title ?? c.title ?? 'Campaign',
    campaignType: c.campaign?.contentType ?? c.campaignType ?? 'Sponsored Post',
    deadline: c.endDate ?? c.deadline ?? null,
    budget: c.agreedRate ?? c.budgetPKR ?? c.budget ?? 0,
    createdAt: c.createdAt ?? c.startDate ?? null,
  };
}

export default function Collaborations() {
  const { campaigns, fetchMyCampaigns, isLoading } = useCampaignContext();
  const navigate = useNavigate();

  useEffect(() => { fetchMyCampaigns(); }, [fetchMyCampaigns]);

  const [stageOverrides, setStageOverrides] = useState(() => loadJSON(STAGE_OVERRIDES_KEY, {}));
  const [savedViews, setSavedViews] = useState(() => loadJSON(SAVED_VIEWS_KEY, []));

  const [viewMode, setViewMode] = useState('kanban');
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  const [selectedItem, setSelectedItem] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [copilotOpen, setCopilotOpen] = useState(false);

  const items = useMemo(() => {
    const real = (campaigns ?? []).map(normalizeCollaboration);
    const synthetic = real.length > 0 ? getSyntheticInvitations(2) : [];
    return [...synthetic, ...real];
  }, [campaigns]);

  const enriched = useMemo(() => items.map((item) => {
    const baseIntel = getCollaborationIntel(item);
    const override = stageOverrides[item.id];
    const intel = override && KANBAN_STAGES.includes(override) ? { ...baseIntel, stage: override } : baseIntel;
    const deliverables = getDeliverables(item);
    const payment = getPaymentBreakdown(item, intel);
    const performance = getPerformanceMetrics(item);
    const contract = getContract(item);
    return { item, intel, deliverables, payment, performance, contract };
  }), [items, stageOverrides]);

  const summary = useMemo(() => getCollaborationSummary(items), [items]);
  const notifications = useMemo(() => getCollaborationNotifications(items), [items]);

  const filteredEnriched = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enriched.filter(({ item, intel }) => {
      if (q && !`${item.brandName} ${item.campaignTitle}`.toLowerCase().includes(q)) return false;
      if (filters.stages.length && !filters.stages.includes(intel.stage)) return false;
      if (filters.priorities.length && !filters.priorities.includes(intel.priority)) return false;
      if (filters.paymentStatuses.length && !filters.paymentStatuses.includes(intel.paymentStatus)) return false;
      return true;
    });
  }, [enriched, search, filters]);

  const columns = useMemo(() => {
    const map = Object.fromEntries(KANBAN_STAGES.map((s) => [s, []]));
    filteredEnriched.forEach((entry) => { map[entry.intel.stage]?.push(entry); });
    return map;
  }, [filteredEnriched]);

  const handleMoveStage = useCallback((itemId, newStage) => {
    setStageOverrides((prev) => {
      const next = { ...prev, [itemId]: newStage };
      localStorage.setItem(STAGE_OVERRIDES_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const handleOpen = useCallback((item) => {
    setSelectedItem(item);
    setDrawerOpen(true);
  }, []);

  const handleMessage = useCallback(() => {
    navigate(ROUTES.CREATOR_MESSAGES);
  }, [navigate]);

  const handleSubmit = useCallback((item) => {
    setSelectedItem(item);
    setDrawerOpen(true);
  }, []);

  const handleSaveView = useCallback((name) => {
    setSavedViews((prev) => {
      const next = [...prev.filter((v) => v.name !== name), { name, viewMode, search, filters }];
      localStorage.setItem(SAVED_VIEWS_KEY, JSON.stringify(next));
      return next;
    });
  }, [viewMode, search, filters]);

  const handleApplyView = useCallback((view) => {
    setViewMode(view.viewMode);
    setSearch(view.search);
    setFilters(view.filters);
  }, []);

  const handleDeleteView = useCallback((name) => {
    setSavedViews((prev) => {
      const next = prev.filter((v) => v.name !== name);
      localStorage.setItem(SAVED_VIEWS_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const handleOpenNotificationItem = useCallback((item) => {
    setNotificationsOpen(false);
    handleOpen(item);
  }, [handleOpen]);

  const isEmpty = !isLoading && (campaigns ?? []).length === 0;

  return (
    <div className="p-6 space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-fg" style={{ fontFamily: 'Sora, sans-serif' }}>
            Collaborations
          </h1>
          <p className="text-fg-muted text-sm mt-0.5">Your central workspace for brand partnerships, deliverables, contracts, and payments.</p>
        </div>
      </header>

      {isEmpty ? (
        <CollabEmptyState navigate={navigate} />
      ) : (
        <>
          <CollabKPIBar summary={summary} />

          <CollabFiltersBar
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            search={search}
            onSearchChange={setSearch}
            filters={filters}
            onFiltersChange={setFilters}
            savedViews={savedViews}
            onSaveView={handleSaveView}
            onApplyView={handleApplyView}
            onDeleteView={handleDeleteView}
            onOpenCopilot={() => setCopilotOpen(true)}
            onOpenNotifications={() => setNotificationsOpen(true)}
            notificationCount={notifications.length}
          />

          {viewMode === 'kanban' && (
            <KanbanBoard columns={columns} onOpen={handleOpen} onMessage={handleMessage} onSubmit={handleSubmit} onMoveStage={handleMoveStage} />
          )}
          {viewMode === 'list' && <CollabListView enriched={filteredEnriched} onOpen={handleOpen} />}
          {viewMode === 'table' && <CollabTableView enriched={filteredEnriched} onOpen={handleOpen} />}
          {viewMode === 'calendar' && <CollabCalendarView enriched={filteredEnriched} onOpen={handleOpen} />}
          {viewMode === 'timeline' && <CollabTimelineView enriched={filteredEnriched} onOpen={handleOpen} />}
        </>
      )}

      <CollabDrawer item={selectedItem} isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} />

      <CollabNotificationsPanel
        isOpen={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
        notifications={notifications}
        onOpenItem={handleOpenNotificationItem}
      />

      <CollabCopilotModal isOpen={copilotOpen} onClose={() => setCopilotOpen(false)} enriched={enriched} />
    </div>
  );
}
