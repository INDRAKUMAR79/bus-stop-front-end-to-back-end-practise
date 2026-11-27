import { useCallback, useEffect, useMemo, useState } from 'react';
import { Bus, Code2, List, Star } from 'lucide-react';
import { ApiContractPanel } from './components/ApiContractPanel';
import { ArrivalBoard } from './components/ArrivalBoard';
import { BusDirectory } from './components/BusDirectory';
import { FavoritesPanel } from './components/FavoritesPanel';
import { SearchBar } from './components/SearchBar';
import { fetchBusArrivals } from './services/busService';
import { BusArrivalResponse, BusStop, FavoriteStop } from './types/bus';

type ActiveView = 'arrivals' | 'favorites' | 'directory' | 'api';

const FAVORITES_STORAGE_KEY = 'sg_bustime_favorites_v1';
const RECENT_STORAGE_KEY = 'sg_bustime_recent_v1';
const ACTIVE_STOP_STORAGE_KEY = 'sg_bustime_active_stop_v1';

const DEFAULT_FAVORITES: FavoriteStop[] = [
  {
    BusStopCode: '09048',
    Description: 'Orchard Stn / Tang Plaza',
    RoadName: 'Orchard Rd',
    Nickname: 'Orchard MRT',
    PinnedServices: ['175', '36'],
    AddedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    BusStopCode: '01012',
    Description: 'Hotel Grand Pacific',
    RoadName: 'Victoria St',
    PinnedServices: ['7', '51'],
    AddedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    BusStopCode: '84009',
    Description: 'Bedok Int',
    RoadName: 'Bedok North Dr',
    PinnedServices: [],
    AddedAt: '2026-01-01T00:00:00.000Z',
  },
];

interface RecentStop {
  BusStopCode: string;
  Description: string;
  RoadName: string;
}

function loadInitialFavorites(): FavoriteStop[] {
  try {
    const raw = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (raw === null) {
      return DEFAULT_FAVORITES;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : DEFAULT_FAVORITES;
  } catch {
    return DEFAULT_FAVORITES;
  }
}

function loadInitialRecent(): RecentStop[] {
  try {
    const raw = window.localStorage.getItem(RECENT_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadInitialActiveStop(): string {
  try {
    const saved = window.localStorage.getItem(ACTIVE_STOP_STORAGE_KEY);
    return saved && /^\d{5}$/.test(saved) ? saved : '09048';
  } catch {
    return '09048';
  }
}

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>('arrivals');
  const [activeCode, setActiveCode] = useState<string>(loadInitialActiveStop);
  const [arrivalData, setArrivalData] = useState<BusArrivalResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [favorites, setFavorites] = useState<FavoriteStop[]>(loadInitialFavorites);
  const [recentStops, setRecentStops] = useState<RecentStop[]>(loadInitialRecent);

  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [autoRefresh, setAutoRefresh] = useState<boolean>(true);
  const [secondsUntilRefresh, setSecondsUntilRefresh] = useState<number>(30);

  // Sync favorites, recents, and active code to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
    } catch {
      // Ignore storage quota errors
    }
  }, [favorites]);

  useEffect(() => {
    try {
      window.localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(recentStops));
    } catch {
      // Ignore storage quota errors
    }
  }, [recentStops]);

  useEffect(() => {
    try {
      window.localStorage.setItem(ACTIVE_STOP_STORAGE_KEY, activeCode);
    } catch {
      // Ignore storage quota errors
    }
  }, [activeCode]);

  const loadStop = useCallback(async (busStopCode: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetchBusArrivals(busStopCode);
      setArrivalData(response);
      setNowMs(Date.now());
      setSecondsUntilRefresh(30);

      setRecentStops((prev) => {
        const filtered = prev.filter((item) => item.BusStopCode !== response.BusStopCode);
        return [
          {
            BusStopCode: response.BusStopCode,
            Description: response.Description,
            RoadName: response.RoadName,
          },
          ...filtered,
        ].slice(0, 6);
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not fetch arrival data.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Load whenever activeCode changes
  useEffect(() => {
    loadStop(activeCode);
  }, [activeCode, loadStop]);

  // 1-second live countdown & auto-refresh ticker
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
      if (autoRefresh) {
        setSecondsUntilRefresh((prev) => {
          if (prev <= 1) {
            loadStop(activeCode);
            return 30;
          }
          return prev - 1;
        });
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [autoRefresh, activeCode, loadStop]);

  const favoriteCodes = useMemo(
    () => new Set(favorites.map((f) => f.BusStopCode)),
    [favorites]
  );

  const activeFavoriteEntry = useMemo(
    () => favorites.find((f) => f.BusStopCode === activeCode),
    [favorites, activeCode]
  );

  function handleSelectStop(busStopCode: string) {
    setActiveCode(busStopCode);
    setActiveView('arrivals');
  }

  function handleToggleFavoriteFromBoard(stop: BusArrivalResponse) {
    setFavorites((prev) => {
      const exists = prev.some((f) => f.BusStopCode === stop.BusStopCode);
      if (exists) {
        return prev.filter((f) => f.BusStopCode !== stop.BusStopCode);
      }
      return [
        {
          BusStopCode: stop.BusStopCode,
          Description: stop.Description,
          RoadName: stop.RoadName,
          PinnedServices: [],
          AddedAt: new Date().toISOString(),
        },
        ...prev,
      ];
    });
  }

  function handleToggleFavoriteFromDirectory(stop: BusStop) {
    setFavorites((prev) => {
      const exists = prev.some((f) => f.BusStopCode === stop.BusStopCode);
      if (exists) {
        return prev.filter((f) => f.BusStopCode !== stop.BusStopCode);
      }
      return [
        {
          BusStopCode: stop.BusStopCode,
          Description: stop.Description,
          RoadName: stop.RoadName,
          PinnedServices: [],
          AddedAt: new Date().toISOString(),
        },
        ...prev,
      ];
    });
  }

  function handleTogglePinnedService(stop: BusArrivalResponse, serviceNo: string) {
    setFavorites((prev) => {
      const existing = prev.find((f) => f.BusStopCode === stop.BusStopCode);
      if (!existing) {
        return [
          {
            BusStopCode: stop.BusStopCode,
            Description: stop.Description,
            RoadName: stop.RoadName,
            PinnedServices: [serviceNo],
            AddedAt: new Date().toISOString(),
          },
          ...prev,
        ];
      }

      return prev.map((f) => {
        if (f.BusStopCode !== stop.BusStopCode) return f;
        const alreadyPinned = f.PinnedServices.includes(serviceNo);
        return {
          ...f,
          PinnedServices: alreadyPinned
            ? f.PinnedServices.filter((s) => s !== serviceNo)
            : [...f.PinnedServices, serviceNo],
        };
      });
    });
  }

  function handleRemoveFavorite(busStopCode: string) {
    setFavorites((prev) => prev.filter((f) => f.BusStopCode !== busStopCode));
  }

  function handleUpdateNickname(busStopCode: string, nickname: string) {
    setFavorites((prev) =>
      prev.map((f) =>
        f.BusStopCode === busStopCode
          ? { ...f, Nickname: nickname || undefined }
          : f
      )
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7F8] text-slate-900 pb-20 lg:pb-0">
      {/* Three-Zone Top Bar Contract */}
      <header className="bg-white border-b border-slate-200 lg:sticky lg:top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => setActiveView('arrivals')}
            className="text-lg font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 rounded"
          >
            SG BusTime
          </button>

          {/* Zone 2: Concise single-line text nav links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
            <button
              type="button"
              onClick={() => setActiveView('arrivals')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeView === 'arrivals'
                  ? 'border-teal-700 text-slate-900 font-semibold'
                  : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
              }`}
            >
              Arrivals
            </button>
            <button
              type="button"
              onClick={() => setActiveView('favorites')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeView === 'favorites'
                  ? 'border-teal-700 text-slate-900 font-semibold'
                  : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
              }`}
            >
              Favorites ({favorites.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveView('directory')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeView === 'directory'
                  ? 'border-teal-700 text-slate-900 font-semibold'
                  : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
              }`}
            >
              Bus Stops
            </button>
            <button
              type="button"
              onClick={() => setActiveView('api')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeView === 'api'
                  ? 'border-teal-700 text-slate-900 font-semibold'
                  : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
              }`}
            >
              API Ready
            </button>
          </nav>

          {/* Zone 3: Single primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => {
                setActiveView('arrivals');
                loadStop(activeCode);
              }}
              className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[38px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2"
            >
              Refresh Board
            </button>
          </div>
        </div>
      </header>

      {/* Main Commuter Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Search Bar Focal Anchor */}
        <section aria-label="Bus stop search" className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
          <div className="mb-3 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
            <h2 className="text-base font-bold text-slate-900 tracking-tight">
              Singapore Bus Stop Lookup
            </h2>
            <p className="text-xs text-slate-500">
              Search by 5-digit stop code, road name, or bus service number
            </p>
          </div>
          <SearchBar
            activeCode={activeCode}
            favoriteCodes={favoriteCodes}
            onSelectStop={handleSelectStop}
          />
        </section>

        {/* Active View Content */}
        {activeView === 'arrivals' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-4 order-2 lg:order-1">
              <FavoritesPanel
                favorites={favorites}
                recentCodes={recentStops}
                activeCode={activeCode}
                onSelectStop={handleSelectStop}
                onRemoveFavorite={handleRemoveFavorite}
                onUpdateNickname={handleUpdateNickname}
                onBrowseDirectory={() => setActiveView('directory')}
              />
            </div>

            <div className="lg:col-span-8 order-1 lg:order-2">
              <ArrivalBoard
                data={arrivalData}
                loading={loading}
                error={error}
                nowMs={nowMs}
                autoRefresh={autoRefresh}
                secondsUntilRefresh={secondsUntilRefresh}
                favoriteEntry={activeFavoriteEntry}
                onToggleFavorite={handleToggleFavoriteFromBoard}
                onTogglePinnedService={handleTogglePinnedService}
                onRefresh={() => loadStop(activeCode)}
                onToggleAutoRefresh={() => setAutoRefresh((prev) => !prev)}
              />
            </div>
          </div>
        )}

        {activeView === 'favorites' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5">
              <FavoritesPanel
                favorites={favorites}
                recentCodes={recentStops}
                activeCode={activeCode}
                onSelectStop={handleSelectStop}
                onRemoveFavorite={handleRemoveFavorite}
                onUpdateNickname={handleUpdateNickname}
                onBrowseDirectory={() => setActiveView('directory')}
              />
            </div>
            <div className="lg:col-span-7">
              <ArrivalBoard
                data={arrivalData}
                loading={loading}
                error={error}
                nowMs={nowMs}
                autoRefresh={autoRefresh}
                secondsUntilRefresh={secondsUntilRefresh}
                favoriteEntry={activeFavoriteEntry}
                onToggleFavorite={handleToggleFavoriteFromBoard}
                onTogglePinnedService={handleTogglePinnedService}
                onRefresh={() => loadStop(activeCode)}
                onToggleAutoRefresh={() => setAutoRefresh((prev) => !prev)}
              />
            </div>
          </div>
        )}

        {activeView === 'directory' && (
          <BusDirectory
            activeCode={activeCode}
            favoriteCodes={favoriteCodes}
            onSelectStop={handleSelectStop}
            onToggleFavoriteStop={handleToggleFavoriteFromDirectory}
          />
        )}

        {activeView === 'api' && <ApiContractPanel />}
      </main>

      {/* Desktop Quiet Footer */}
      <footer className="hidden lg:block border-t border-slate-200 bg-white mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between text-xs text-slate-500">
          <span>SG BusTime · Singapore Bus Arrival Tracker</span>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setActiveView('directory')}
              className="hover:text-slate-900 transition-colors"
            >
              Bus Stops Directory
            </button>
            <button
              type="button"
              onClick={() => setActiveView('api')}
              className="hover:text-slate-900 transition-colors"
            >
              LTA DataMall Schema
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation Bar (<= 15% viewport height cap) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-4 items-center"
      >
        <button
          type="button"
          onClick={() => setActiveView('arrivals')}
          className={`h-full flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
            activeView === 'arrivals' ? 'text-teal-700 font-semibold' : 'text-slate-500'
          }`}
        >
          <Bus className="w-4 h-4" aria-hidden="true" />
          <span>Arrivals</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveView('favorites')}
          className={`h-full flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
            activeView === 'favorites' ? 'text-teal-700 font-semibold' : 'text-slate-500'
          }`}
        >
          <Star className="w-4 h-4" aria-hidden="true" />
          <span>Favorites</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveView('directory')}
          className={`h-full flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
            activeView === 'directory' ? 'text-teal-700 font-semibold' : 'text-slate-500'
          }`}
        >
          <List className="w-4 h-4" aria-hidden="true" />
          <span>Stops</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveView('api')}
          className={`h-full flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
            activeView === 'api' ? 'text-teal-700 font-semibold' : 'text-slate-500'
          }`}
        >
          <Code2 className="w-4 h-4" aria-hidden="true" />
          <span>API</span>
        </button>
      </nav>
    </div>
  );
}
