import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ROUTES } from '@/constants/routes';
import CreatorCard from '@/components/cards/CreatorCard';
import Skeleton from '@/components/common/Skeleton';
import EmptyState from '@/components/common/EmptyState';
import Button from '@/components/common/Button';
import { searchApi } from '@/api/search.api';

const NICHES = ['All', 'Fashion', 'Gaming', 'Food', 'Tech', 'Beauty', 'Lifestyle', 'Travel'];

export default function SearchCreators() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [query,       setQuery]       = useState(() => searchParams.get('q') || '');
  const [activeNiche, setActiveNiche] = useState('All');
  const [results,     setResults]     = useState([]);
  const [total,       setTotal]       = useState(0);
  const [isLoading,   setIsLoading]   = useState(false);

  const doSearch = useCallback(async (q, niche) => {
    setIsLoading(true);
    try {
      const params = {};
      if (q.trim())              params.q     = q.trim();
      if (niche && niche !== 'All') params.niche = niche;
      const { data } = await searchApi.creators(params);
      const list = Array.isArray(data) ? data : (data?.data ?? []);
      setResults(list);
      setTotal(data?.meta?.total ?? list.length);
    } catch {
      setResults([]);
      setTotal(0);
    }
    setIsLoading(false);
  }, []);

  // Debounced search on query/niche change
  useEffect(() => {
    const timer = setTimeout(() => doSearch(query, activeNiche), 350);
    return () => clearTimeout(timer);
  }, [query, activeNiche, doSearch]);

  const clearAll = () => { setQuery(''); setActiveNiche('All'); };

  return (
    <div className="p-6 space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-fg" style={{ fontFamily: 'Sora, sans-serif' }}>
          Discover Creators
        </h1>
        <p className="text-fg-muted text-sm mt-1">
          Search and filter creators to find the perfect match.
        </p>
      </header>

      {/* Search bar */}
      <div className="card rounded-2xl p-4">
        <div className="flex items-center gap-3">
          <span className="text-brand-400 text-base flex-shrink-0">✦</span>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder='Search by name, niche, location…'
            className="flex-1 bg-transparent text-fg text-sm outline-none placeholder:text-fg-muted"
          />
          {query && (
            <button onClick={() => setQuery('')} className="text-fg-muted hover:text-fg text-sm transition-colors">
              ✕
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 mt-3 flex-wrap">
          <span className="text-xs text-fg-muted">Try:</span>
          {['fashion', 'gaming', 'beauty'].map(s => (
            <button
              key={s}
              onClick={() => setQuery(s)}
              className="text-xs px-3 py-1 rounded-full text-fg-muted hover:text-brand-400 transition-colors"
              style={{ border: '1px solid var(--border)', background: 'var(--surface-2)' }}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Niche pills */}
      <div className="flex gap-2 flex-wrap">
        {NICHES.map(n => (
          <button
            key={n}
            onClick={() => setActiveNiche(n)}
            className="px-3 py-1.5 rounded-full text-xs font-medium transition-all"
            style={
              activeNiche === n
                ? { background: 'linear-gradient(135deg, #6d5cff, #4c2dd1)', color: '#fff' }
                : { background: 'var(--surface-2)', color: 'var(--fg-muted)', border: '1px solid var(--border)' }
            }
          >
            {n}
          </button>
        ))}
      </div>

      {/* Results count */}
      {!isLoading && (
        <p className="text-fg-muted text-sm">
          {total} creator{total !== 1 ? 's' : ''} found
        </p>
      )}

      {/* Results */}
      {isLoading ? (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-48 rounded-2xl" />)}
        </div>
      ) : results.length === 0 ? (
        <EmptyState
          icon="🔍"
          title="No creators match your search"
          message="Try adjusting your filters or search query to discover more creators."
          action={<Button variant="secondary" size="sm" onClick={clearAll}>Clear all filters</Button>}
        />
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {results.map((creator) => (
            <CreatorCard
              key={creator.id}
              creator={creator}
              onSave={() => {}}
              onView={() => navigate(`${ROUTES.BRAND_COLLAB_REQUEST}?creatorId=${creator.userId || creator.id}`)}
              onSendOffer={() => navigate(ROUTES.BRAND_COLLAB_REQUEST)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
