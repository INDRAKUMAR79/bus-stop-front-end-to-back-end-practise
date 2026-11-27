import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, Star, X } from 'lucide-react';
import { isValidBusStopCode, searchBusStops } from '../services/busService';
import { BusStop } from '../types/bus';

interface SearchBarProps {
  activeCode: string;
  favoriteCodes: Set<string>;
  onSelectStop: (busStopCode: string) => void;
}

const QUICK_STOP_CODES = [
  { code: '09048', label: 'Orchard Stn' },
  { code: '01012', label: 'Victoria St' },
  { code: '14141', label: 'VivoCity' },
  { code: '84009', label: 'Bedok Int' },
  { code: '28009', label: 'Jurong East Int' },
];

export function SearchBar({ activeCode, favoriteCodes, onSelectStop }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const [validationError, setValidationError] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => searchBusStops(query).slice(0, 8), [query]);
  const trimmedQuery = query.trim();
  const isDirectCode = isValidBusStopCode(trimmedQuery);
  const exactMatch = results.find((s) => s.BusStopCode === trimmedQuery);

  useEffect(() => {
    setHighlightedIndex(0);
    setValidationError(null);
  }, [query]);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  function commitSelection(code: string) {
    setValidationError(null);
    setIsOpen(false);
    setQuery('');
    onSelectStop(code);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!trimmedQuery) {
      setValidationError('Enter a 5-digit bus stop code (e.g. 09048) or stop name.');
      inputRef.current?.focus();
      return;
    }

    if (isDirectCode) {
      commitSelection(trimmedQuery);
      return;
    }

    if (isOpen && results.length > 0 && highlightedIndex >= 0 && highlightedIndex < results.length) {
      commitSelection(results[highlightedIndex].BusStopCode);
      return;
    }

    if (results.length > 0) {
      commitSelection(results[0].BusStopCode);
      return;
    }

    setValidationError('No matching stop found. Enter any 5-digit stop code (e.g. 09048) or choose from the directory.');
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!isOpen && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setIsOpen(true);
      return;
    }

    const totalItems = results.length + (isDirectCode && !exactMatch ? 1 : 0);

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (totalItems > 0) {
        setHighlightedIndex((prev) => (prev + 1) % totalItems);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (totalItems > 0) {
        setHighlightedIndex((prev) => (prev - 1 + totalItems) % totalItems);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  }

  return (
    <div ref={containerRef} className="relative w-full">
      <form onSubmit={handleSubmit} className="relative flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="text"
            inputMode="search"
            value={query}
            onFocus={() => setIsOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsOpen(true);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Enter 5-digit bus stop code (e.g. 09048) or road name..."
            aria-label="Search Singapore bus stop code or name"
            aria-expanded={isOpen}
            aria-controls="bus-stop-search-results"
            className="w-full h-12 pl-11 pr-10 bg-white border border-slate-300 rounded-lg text-[15px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-700/15 transition-colors"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setValidationError(null);
                inputRef.current?.focus();
              }}
              aria-label="Clear search query"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 min-h-[36px] min-w-[36px] flex items-center justify-center text-slate-400 hover:text-slate-700 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <button
          type="submit"
          className="h-12 px-5 bg-teal-700 hover:bg-teal-800 active:bg-teal-900 text-white text-sm font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2"
        >
          <span>Check Stop</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </form>

      {validationError && (
        <p role="alert" className="mt-2 text-xs font-medium text-red-700">
          {validationError}
        </p>
      )}

      {/* Quick Stop Shortcuts */}
      <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-500">
        <span className="font-medium text-slate-600">Quick codes:</span>
        {QUICK_STOP_CODES.map((item) => {
          const isCurrent = activeCode === item.code;
          return (
            <button
              key={item.code}
              type="button"
              onClick={() => commitSelection(item.code)}
              className={`min-h-[32px] px-2 py-1 rounded transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 ${
                isCurrent
                  ? 'bg-slate-900 text-white font-medium'
                  : 'text-slate-700 hover:bg-slate-200/70 hover:text-slate-900'
              }`}
            >
              <span className="font-mono tabular-nums font-semibold">{item.code}</span>
              <span className={isCurrent ? 'text-slate-300' : 'text-slate-500'}>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Autocomplete Dropdown */}
      {isOpen && (results.length > 0 || (isDirectCode && !exactMatch)) && (
        <div
          id="bus-stop-search-results"
          role="listbox"
          className="absolute left-0 right-0 top-[52px] z-30 bg-white border border-slate-200 rounded-lg shadow-lg overflow-hidden max-h-[360px] overflow-y-auto divide-y divide-slate-100"
        >
          {isDirectCode && !exactMatch && (
            <button
              type="button"
              role="option"
              aria-selected={highlightedIndex === 0}
              onClick={() => commitSelection(trimmedQuery)}
              className={`w-full text-left px-4 py-3 flex items-center justify-between gap-4 min-h-[52px] transition-colors ${
                highlightedIndex === 0 ? 'bg-teal-50' : 'hover:bg-slate-50'
              }`}
            >
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="font-mono tabular-nums text-sm font-bold text-teal-800">
                    {trimmedQuery}
                  </span>
                  <span className="text-sm font-semibold text-slate-900">
                    Look up bus stop {trimmedQuery}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Direct 5-digit Singapore bus stop code lookup
                </p>
              </div>
              <ArrowRight className="w-4 h-4 text-teal-700 shrink-0" />
            </button>
          )}

          {results.map((stop: BusStop, idx: number) => {
            const offsetIdx = isDirectCode && !exactMatch ? idx + 1 : idx;
            const isHighlighted = offsetIdx === highlightedIndex;
            const isFav = favoriteCodes.has(stop.BusStopCode);

            return (
              <button
                key={stop.BusStopCode}
                type="button"
                role="option"
                aria-selected={isHighlighted}
                onClick={() => commitSelection(stop.BusStopCode)}
                onMouseEnter={() => setHighlightedIndex(offsetIdx)}
                className={`w-full text-left px-4 py-3 flex items-center justify-between gap-4 min-h-[56px] transition-colors ${
                  isHighlighted ? 'bg-slate-100' : 'hover:bg-slate-50'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono tabular-nums text-sm font-bold text-slate-900 shrink-0">
                      {stop.BusStopCode}
                    </span>
                    <span className="text-sm font-semibold text-slate-900 truncate">
                      {stop.Description}
                    </span>
                    {isFav && (
                      <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500 shrink-0" aria-label="Favorited" />
                    )}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5 truncate">
                    <span>{stop.RoadName}</span>
                    <span aria-hidden="true">·</span>
                    <span>{stop.Region}</span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate font-mono">
                      {stop.Services.slice(0, 6).map((s) => s.ServiceNo).join(', ')}
                      {stop.Services.length > 6 ? ` +${stop.Services.length - 6}` : ''}
                    </span>
                  </div>
                </div>
                <span className="text-xs font-medium text-teal-700 shrink-0 whitespace-nowrap">
                  View
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
