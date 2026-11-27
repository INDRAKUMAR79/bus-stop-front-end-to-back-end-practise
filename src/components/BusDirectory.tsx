import { useMemo, useState } from 'react';
import { ArrowUpRight, Search, Star } from 'lucide-react';
import { getAllBusStops } from '../services/busService';
import { BusRegion, BusStop } from '../types/bus';

interface BusDirectoryProps {
  activeCode: string;
  favoriteCodes: Set<string>;
  onSelectStop: (busStopCode: string) => void;
  onToggleFavoriteStop: (stop: BusStop) => void;
}

const REGIONS: Array<'All' | BusRegion> = ['All', 'Central', 'East', 'West', 'North', 'North-East'];

export function BusDirectory({
  activeCode,
  favoriteCodes,
  onSelectStop,
  onToggleFavoriteStop,
}: BusDirectoryProps) {
  const [regionFilter, setRegionFilter] = useState<'All' | BusRegion>('All');
  const [textFilter, setTextFilter] = useState('');

  const allStops = useMemo(() => getAllBusStops(), []);

  const filteredStops = useMemo(() => {
    const q = textFilter.trim().toLowerCase();
    return allStops.filter((stop) => {
      if (regionFilter !== 'All' && stop.Region !== regionFilter) return false;
      if (!q) return true;
      return (
        stop.BusStopCode.includes(q) ||
        stop.Description.toLowerCase().includes(q) ||
        stop.RoadName.toLowerCase().includes(q) ||
        stop.Services.some((s) => s.ServiceNo.toLowerCase().includes(q))
      );
    });
  }, [allStops, regionFilter, textFilter]);

  return (
    <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="p-5 sm:p-6 border-b border-slate-200">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">
              Singapore Bus Stops Directory
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Browse major MRT interchanges and key corridor stops across Singapore, or search by service number.
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={textFilter}
              onChange={(e) => setTextFilter(e.target.value)}
              placeholder="Filter stop, road, or service..."
              aria-label="Filter bus stops directory"
              className="w-full h-10 pl-9 pr-3 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-teal-700"
            />
          </div>
        </div>

        {/* Region Filter Tabs */}
        <div className="mt-4 flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
          {REGIONS.map((region) => {
            const active = regionFilter === region;
            return (
              <button
                key={region}
                type="button"
                onClick={() => setRegionFilter(region)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[34px] ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {region}
              </button>
            );
          })}
        </div>
      </div>

      {filteredStops.length === 0 ? (
        <div className="p-10 text-center">
          <p className="text-sm font-semibold text-slate-800">No bus stops matched your filter</p>
          <button
            type="button"
            onClick={() => {
              setRegionFilter('All');
              setTextFilter('');
            }}
            className="mt-3 px-4 py-2 text-xs font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 rounded-lg min-h-[38px]"
          >
            Reset Directory Filters
          </button>
        </div>
      ) : (
        <div className="divide-y divide-slate-200/80">
          {filteredStops.map((stop) => {
            const isSelected = stop.BusStopCode === activeCode;
            const isFav = favoriteCodes.has(stop.BusStopCode);

            return (
              <div
                key={stop.BusStopCode}
                className={`px-5 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                  isSelected ? 'bg-teal-50/40' : 'hover:bg-slate-50'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-baseline gap-2.5 flex-wrap">
                    <span className="font-mono tabular-nums text-sm font-bold text-slate-900">
                      {stop.BusStopCode}
                    </span>
                    <span className="text-base font-semibold text-slate-900">
                      {stop.Description}
                    </span>
                    <span className="text-xs text-slate-500">
                      {stop.RoadName} · {stop.Region}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500 font-mono truncate">
                    Services: {stop.Services.map((s) => s.ServiceNo).join(', ')}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleFavoriteStop(stop)}
                    aria-pressed={isFav}
                    aria-label={
                      isFav
                        ? `Remove ${stop.Description} from favorites`
                        : `Save ${stop.Description} to favorites`
                    }
                    className={`min-h-[40px] min-w-[40px] px-3 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                      isFav
                        ? 'bg-amber-50 border-amber-300 text-amber-900 hover:bg-amber-100'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <Star
                      className={`w-3.5 h-3.5 ${isFav ? 'text-amber-500 fill-amber-500' : 'text-slate-400'}`}
                      aria-hidden="true"
                    />
                    <span>{isFav ? 'Saved' : 'Save'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onSelectStop(stop.BusStopCode)}
                    className="min-h-[40px] px-4 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>View Arrivals</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
