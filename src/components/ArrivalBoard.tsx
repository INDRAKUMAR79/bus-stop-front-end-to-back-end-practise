import { useMemo, useState } from 'react';
import {
  AlertCircle,
  Bookmark,
  Filter,
  Pin,
  RefreshCw,
  Star,
} from 'lucide-react';
import { formatMinutesRemaining } from '../services/busService';
import { BusArrivalInstance, BusArrivalResponse, BusServiceArrival, FavoriteStop } from '../types/bus';
import {
  BusDeckIcon,
  getBusTypeLabel,
  getLoadMeta,
  getOperatorFullName,
  WheelchairIcon,
} from './BusIcons';

interface ArrivalBoardProps {
  data: BusArrivalResponse | null;
  loading: boolean;
  error: string | null;
  nowMs: number;
  autoRefresh: boolean;
  secondsUntilRefresh: number;
  favoriteEntry: FavoriteStop | undefined;
  onToggleFavorite: (stop: BusArrivalResponse) => void;
  onTogglePinnedService: (stop: BusArrivalResponse, serviceNo: string) => void;
  onRefresh: () => void;
  onToggleAutoRefresh: () => void;
}

function BusHorizonCell({
  bus,
  nowMs,
  isPrimary,
}: {
  bus: BusArrivalInstance | null;
  nowMs: number;
  isPrimary?: boolean;
}) {
  if (!bus) {
    return (
      <div className="flex flex-col justify-center py-1 text-slate-400">
        <span className="text-sm font-mono tabular-nums">—</span>
        <span className="text-[11px]">No bus</span>
      </div>
    );
  }

  const timing = formatMinutesRemaining(bus.EstimatedArrival, nowMs);
  const load = getLoadMeta(bus.Load);
  const typeLabel = getBusTypeLabel(bus.Type);

  return (
    <div className="flex flex-col justify-between min-w-0">
      <div className="flex items-baseline gap-2">
        <span
          className={`font-mono tabular-nums tracking-tight ${
            isPrimary
              ? timing.isArriving
                ? 'text-xl font-bold text-teal-700'
                : 'text-xl font-bold text-slate-900'
              : timing.isArriving
                ? 'text-base font-semibold text-teal-700'
                : 'text-base font-semibold text-slate-800'
          }`}
        >
          {timing.label}
        </span>
        <span className="text-xs font-mono tabular-nums text-slate-400">
          {timing.clockTime}
        </span>
      </div>

      {/* Explicit Load Bar + Text Label (Accessible: never color alone) */}
      <div className="mt-1.5 flex items-center gap-2">
        <div className="w-12 h-1.5 bg-slate-100 rounded-sm overflow-hidden shrink-0" aria-hidden="true">
          <div className={`h-full ${load.barColor} ${load.fillPercent}`} />
        </div>
        <span className={`text-[11px] font-medium ${load.textColor} whitespace-nowrap`}>
          {load.label}
        </span>
      </div>

      {/* Vehicle Deck & WAB Metadata (Unboxed inline text) */}
      <div className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-500 whitespace-nowrap">
        <BusDeckIcon type={bus.Type} className="w-4 h-3 text-slate-500 shrink-0" />
        <span>{typeLabel}</span>
        {bus.Feature === 'WAB' && (
          <span className="inline-flex items-center text-slate-500" title="Wheelchair Accessible Bus">
            <span aria-hidden="true" className="mr-1">·</span>
            <WheelchairIcon className="w-3 h-3" />
            <span className="sr-only">Wheelchair accessible</span>
          </span>
        )}
      </div>
    </div>
  );
}

export function ArrivalBoard({
  data,
  loading,
  error,
  nowMs,
  autoRefresh,
  secondsUntilRefresh,
  favoriteEntry,
  onToggleFavorite,
  onTogglePinnedService,
  onRefresh,
  onToggleAutoRefresh,
}: ArrivalBoardProps) {
  const [serviceFilter, setServiceFilter] = useState('');
  const [viewFilter, setViewFilter] = useState<'all' | 'pinned'>('all');

  const isFavorite = Boolean(favoriteEntry);
  const pinnedSet = useMemo(
    () => new Set(favoriteEntry?.PinnedServices ?? []),
    [favoriteEntry]
  );

  const displayedServices = useMemo(() => {
    if (!data) return [];
    const term = serviceFilter.trim().toLowerCase();

    let list = data.Services.filter((svc) => {
      if (viewFilter === 'pinned' && !pinnedSet.has(svc.ServiceNo)) {
        return false;
      }
      if (term) {
        const matchService = svc.ServiceNo.toLowerCase().includes(term);
        const matchDest = (svc.NextBus.DestinationName ?? '').toLowerCase().includes(term);
        return matchService || matchDest;
      }
      return true;
    });

    // Float pinned services to the top while preserving numeric ordering within groups
    if (pinnedSet.size > 0) {
      const pinned = list.filter((s) => pinnedSet.has(s.ServiceNo));
      const others = list.filter((s) => !pinnedSet.has(s.ServiceNo));
      list = [...pinned, ...others];
    }

    return list;
  }, [data, serviceFilter, viewFilter, pinnedSet]);

  if (loading && !data) {
    return (
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden" aria-busy="true">
        <div className="p-6 border-b border-slate-200 space-y-3">
          <div className="h-4 w-28 bg-slate-200 rounded animate-pulse" />
          <div className="h-7 w-72 bg-slate-200 rounded animate-pulse" />
          <div className="h-4 w-48 bg-slate-100 rounded animate-pulse" />
        </div>
        <div className="divide-y divide-slate-100">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="px-6 py-4 flex items-center justify-between gap-4">
              <div className="space-y-2">
                <div className="h-6 w-16 bg-slate-200 rounded animate-pulse" />
                <div className="h-3 w-36 bg-slate-100 rounded animate-pulse" />
              </div>
              <div className="grid grid-cols-3 gap-6 w-72">
                <div className="h-10 bg-slate-100 rounded animate-pulse" />
                <div className="h-10 bg-slate-100 rounded animate-pulse" />
                <div className="h-10 bg-slate-100 rounded animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="bg-white border border-slate-200 rounded-xl p-8 text-center">
        <AlertCircle className="w-8 h-8 text-red-600 mx-auto" aria-hidden="true" />
        <h2 className="mt-3 text-lg font-bold text-slate-900">Unable to load bus arrivals</h2>
        <p className="mt-1 text-sm text-slate-600 max-w-md mx-auto">{error}</p>
        <button
          type="button"
          onClick={onRefresh}
          className="mt-5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium rounded-lg transition-colors min-h-[40px]"
        >
          Try Again
        </button>
      </section>
    );
  }

  if (!data) {
    return null;
  }

  const fetchedLabel = new Date(data.FetchedAt).toLocaleTimeString('en-SG', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  return (
    <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      {/* Stop Identity Header */}
      <div className="p-5 sm:p-6 border-b border-slate-200">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500">
              <span className="font-mono tabular-nums font-bold text-slate-900 text-sm tracking-wide">
                {data.BusStopCode}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-slate-700">{data.RoadName}</span>
              <span aria-hidden="true">·</span>
              <span>{data.Region}</span>
              {data.DataSource === 'lta-v3' ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-emerald-700 font-semibold">
                    Live LTA DataMall v3
                  </span>
                </>
              ) : (
                data.Notice && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-amber-700 font-medium">
                      {data.Notice}
                    </span>
                  </>
                )
              )}
            </div>

            <div className="mt-1.5 flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl sm:text-[28px] font-bold text-slate-900 tracking-tight leading-tight [text-wrap:balance]">
                {favoriteEntry?.Nickname ? (
                  <>
                    {favoriteEntry.Nickname}{' '}
                    <span className="text-lg font-medium text-slate-500">
                      ({data.Description})
                    </span>
                  </>
                ) : (
                  data.Description
                )}
              </h1>
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
              <span className="tabular-nums">{data.Services.length} bus services</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">Updated {fetchedLabel}</span>
              {autoRefresh && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums text-teal-800">
                    Next sync in {secondsUntilRefresh}s
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Primary Stop Actions */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onToggleFavorite(data)}
              aria-pressed={isFavorite}
              className={`min-h-[42px] px-4 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 ${
                isFavorite
                  ? 'bg-amber-50 border-amber-300 text-amber-900 hover:bg-amber-100'
                  : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <Star
                className={`w-4 h-4 ${
                  isFavorite ? 'text-amber-500 fill-amber-500' : 'text-slate-400'
                }`}
                aria-hidden="true"
              />
              <span>{isFavorite ? 'Favorited' : 'Save Favorite'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleAutoRefresh}
              aria-pressed={autoRefresh}
              className={`min-h-[42px] px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 ${
                autoRefresh
                  ? 'bg-teal-50 border-teal-200 text-teal-800 hover:bg-teal-100'
                  : 'bg-white border-slate-300 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {autoRefresh ? 'Auto-sync: On' : 'Auto-sync: Off'}
            </button>

            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              aria-label="Refresh bus arrivals now"
              className="min-h-[42px] px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Service Filter Toolbar */}
        <div className="mt-5 pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
            <button
              type="button"
              onClick={() => setViewFilter('all')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[34px] ${
                viewFilter === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Services ({data.Services.length})
            </button>
            <button
              type="button"
              onClick={() => setViewFilter('pinned')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[34px] flex items-center gap-1.5 ${
                viewFilter === 'pinned'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Bookmark className="w-3 h-3" aria-hidden="true" />
              <span>Pinned ({pinnedSet.size})</span>
            </button>
          </div>

          <div className="relative w-full sm:w-64">
            <Filter
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={serviceFilter}
              onChange={(e) => setServiceFilter(e.target.value)}
              placeholder="Filter service (e.g. 14, 175)..."
              aria-label="Filter bus services at this stop"
              className="w-full h-9 pl-8 pr-3 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-teal-700"
            />
          </div>
        </div>
      </div>

      {/* Column Headers (Desktop) */}
      <div className="hidden md:grid md:grid-cols-12 gap-4 px-6 py-2.5 bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500">
        <div className="col-span-4">Service &amp; Destination</div>
        <div className="col-span-3">Next Bus</div>
        <div className="col-span-3">2nd Bus</div>
        <div className="col-span-2">3rd Bus</div>
      </div>

      {/* Bus Arrival Rows */}
      {displayedServices.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <p className="text-sm font-semibold text-slate-800">
            {viewFilter === 'pinned'
              ? 'No pinned services at this stop yet'
              : `No services matching "${serviceFilter}"`}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {viewFilter === 'pinned'
              ? 'Pin your regular bus numbers using the pin icon next to any service row.'
              : 'Clear the service filter to see all buses arriving at this stop.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setViewFilter('all');
              setServiceFilter('');
            }}
            className="mt-4 px-4 py-2 text-xs font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 rounded-lg transition-colors min-h-[38px]"
          >
            Show All Services
          </button>
        </div>
      ) : (
        <div className="divide-y divide-slate-200/80">
          {displayedServices.map((svc: BusServiceArrival) => {
            const isPinned = pinnedSet.has(svc.ServiceNo);

            return (
              <div
                key={svc.ServiceNo}
                className={`px-5 sm:px-6 py-4 transition-colors ${
                  isPinned ? 'bg-amber-50/25 hover:bg-amber-50/45' : 'hover:bg-slate-50/70'
                }`}
              >
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                  {/* Service Number + Operator + Destination */}
                  <div className="md:col-span-4 flex items-center justify-between md:justify-start gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <button
                        type="button"
                        onClick={() => onTogglePinnedService(data, svc.ServiceNo)}
                        aria-pressed={isPinned}
                        aria-label={
                          isPinned
                            ? `Unpin bus service ${svc.ServiceNo}`
                            : `Pin bus service ${svc.ServiceNo}`
                        }
                        title={isPinned ? 'Unpin service' : 'Pin service to top'}
                        className={`min-h-[40px] min-w-[36px] -ml-1.5 flex items-center justify-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 ${
                          isPinned
                            ? 'text-amber-600 hover:bg-amber-100/70'
                            : 'text-slate-300 hover:text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        <Pin className={`w-4 h-4 ${isPinned ? 'fill-amber-500' : ''}`} />
                      </button>

                      <div className="w-16 shrink-0">
                        <span className="font-mono tabular-nums text-[22px] font-bold text-slate-900 tracking-tight leading-none">
                          {svc.ServiceNo}
                        </span>
                      </div>

                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">
                          to {svc.NextBus.DestinationName ?? 'Interchange'}
                        </p>
                        <p className="text-xs text-slate-500 truncate">
                          {getOperatorFullName(svc.Operator)} ({svc.Operator})
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Mobile Horizon Labels + 3-Column Arrival Grid */}
                  <div className="md:col-span-8 grid grid-cols-3 gap-3 sm:gap-4 pt-2 md:pt-0 border-t border-slate-100 md:border-t-0">
                    <div className="md:hidden col-span-3 grid grid-cols-3 gap-3 text-[11px] font-medium text-slate-400 -mb-2">
                      <span>Next</span>
                      <span>2nd</span>
                      <span>3rd</span>
                    </div>

                    <div className="md:col-span-1">
                      <BusHorizonCell bus={svc.NextBus} nowMs={nowMs} isPrimary />
                    </div>
                    <div className="md:col-span-1">
                      <BusHorizonCell bus={svc.NextBus2} nowMs={nowMs} />
                    </div>
                    <div className="md:col-span-1">
                      <BusHorizonCell bus={svc.NextBus3} nowMs={nowMs} />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Quiet Capacity Legend Footer */}
      <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
          <span className="font-medium text-slate-700">Load indicator:</span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-1.5 bg-emerald-600 rounded-sm" aria-hidden="true" />
            <span>Seats Available</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-1.5 bg-amber-600 rounded-sm" aria-hidden="true" />
            <span>Standing Available</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-1.5 bg-red-600 rounded-sm" aria-hidden="true" />
            <span>Limited Standing</span>
          </span>
        </div>
        <span className="text-[11px] text-slate-400">
          {data.DataSource === 'lta-v3'
            ? 'LTA DataMall BusArrival v3 · 20s refresh'
            : 'Preview feed · Add LTA_ACCOUNT_KEY on server for live LTA DataMall v3'}
        </span>
      </div>
    </section>
  );
}
