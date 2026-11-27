import { useState } from 'react';
import { Check, Clock, Pencil, Star, Trash2, X } from 'lucide-react';
import { FavoriteStop } from '../types/bus';

interface FavoritesPanelProps {
  favorites: FavoriteStop[];
  recentCodes: Array<{ BusStopCode: string; Description: string; RoadName: string }>;
  activeCode: string;
  onSelectStop: (busStopCode: string) => void;
  onRemoveFavorite: (busStopCode: string) => void;
  onUpdateNickname: (busStopCode: string, nickname: string) => void;
  onBrowseDirectory: () => void;
}

export function FavoritesPanel({
  favorites,
  recentCodes,
  activeCode,
  onSelectStop,
  onRemoveFavorite,
  onUpdateNickname,
  onBrowseDirectory,
}: FavoritesPanelProps) {
  const [editingCode, setEditingCode] = useState<string | null>(null);
  const [draftName, setDraftName] = useState('');

  function startEdit(fav: FavoriteStop) {
    setEditingCode(fav.BusStopCode);
    setDraftName(fav.Nickname ?? '');
  }

  function saveEdit(code: string) {
    onUpdateNickname(code, draftName.trim());
    setEditingCode(null);
    setDraftName('');
  }

  return (
    <aside className="space-y-6">
      {/* Saved Favorites Section */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-4 py-3.5 border-b border-slate-200 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Star className="w-4 h-4 text-amber-500 fill-amber-500" aria-hidden="true" />
            <h2 className="text-sm font-bold text-slate-900 tracking-tight">
              Favorite Stops
            </h2>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-500">
            {favorites.length} saved
          </span>
        </div>

        {favorites.length === 0 ? (
          <div className="px-4 py-8 text-center">
            <p className="text-sm font-medium text-slate-700">No favorite stops yet</p>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Star any bus stop on the arrival board for one-tap access during your daily commute.
            </p>
            <button
              type="button"
              onClick={onBrowseDirectory}
              className="mt-4 px-4 py-2 text-xs font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 rounded-lg transition-colors min-h-[40px]"
            >
              Browse Bus Stops
            </button>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {favorites.map((fav) => {
              const isSelected = fav.BusStopCode === activeCode;
              const isEditing = editingCode === fav.BusStopCode;

              return (
                <li
                  key={fav.BusStopCode}
                  className={`transition-colors ${
                    isSelected ? 'bg-teal-50/60' : 'hover:bg-slate-50'
                  }`}
                >
                  {isEditing ? (
                    <div className="p-3 space-y-2">
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span className="font-mono tabular-nums font-semibold text-slate-800">
                          {fav.BusStopCode}
                        </span>
                        <span className="truncate ml-2">{fav.Description}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={draftName}
                          onChange={(e) => setDraftName(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') saveEdit(fav.BusStopCode);
                            if (e.key === 'Escape') setEditingCode(null);
                          }}
                          placeholder="Label (e.g. Home, Office)"
                          maxLength={28}
                          autoFocus
                          className="flex-1 h-9 px-2.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-teal-700"
                        />
                        <button
                          type="button"
                          onClick={() => saveEdit(fav.BusStopCode)}
                          aria-label="Save nickname"
                          className="min-h-[36px] min-w-[36px] flex items-center justify-center bg-teal-700 text-white rounded-md hover:bg-teal-800"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingCode(null)}
                          aria-label="Cancel editing"
                          className="min-h-[36px] min-w-[36px] flex items-center justify-center text-slate-500 hover:text-slate-800 rounded-md"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-stretch">
                      <button
                        type="button"
                        onClick={() => onSelectStop(fav.BusStopCode)}
                        className="flex-1 text-left px-4 py-3 min-h-[56px] min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-700"
                      >
                        <div className="flex items-baseline gap-2">
                          <span
                            className={`font-mono tabular-nums text-xs font-bold shrink-0 ${
                              isSelected ? 'text-teal-800' : 'text-slate-600'
                            }`}
                          >
                            {fav.BusStopCode}
                          </span>
                          <span className="text-sm font-semibold text-slate-900 truncate">
                            {fav.Nickname || fav.Description}
                          </span>
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5 truncate">
                          {fav.Nickname ? `${fav.Description} · ${fav.RoadName}` : fav.RoadName}
                          {fav.PinnedServices.length > 0 && (
                            <>
                              {' · '}
                              <span className="font-mono text-slate-700">
                                Pinned: {fav.PinnedServices.join(', ')}
                              </span>
                            </>
                          )}
                        </div>
                      </button>

                      <div className="flex items-center pr-2 gap-0.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEdit(fav)}
                          aria-label={`Rename favorite stop ${fav.BusStopCode}`}
                          title="Add or edit nickname"
                          className="min-h-[40px] min-w-[36px] flex items-center justify-center text-slate-400 hover:text-slate-700 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveFavorite(fav.BusStopCode)}
                          aria-label={`Remove stop ${fav.BusStopCode} from favorites`}
                          title="Remove from favorites"
                          className="min-h-[40px] min-w-[36px] flex items-center justify-center text-slate-400 hover:text-red-600 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Recent Lookups Section */}
      {recentCodes.length > 0 && (
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-500" aria-hidden="true" />
              <h2 className="text-sm font-bold text-slate-900 tracking-tight">
                Recent Stops
              </h2>
            </div>
            <span className="text-xs text-slate-500">Quick return</span>
          </div>

          <ul className="divide-y divide-slate-100">
            {recentCodes.map((item) => {
              const isSelected = item.BusStopCode === activeCode;
              return (
                <li key={item.BusStopCode}>
                  <button
                    type="button"
                    onClick={() => onSelectStop(item.BusStopCode)}
                    className={`w-full text-left px-4 py-2.5 min-h-[48px] flex items-center justify-between gap-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-700 ${
                      isSelected ? 'bg-slate-100' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-2">
                        <span className="font-mono tabular-nums text-xs font-bold text-slate-700 shrink-0">
                          {item.BusStopCode}
                        </span>
                        <span className="text-xs font-semibold text-slate-900 truncate">
                          {item.Description}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 truncate">{item.RoadName}</p>
                    </div>
                    <span className="text-xs text-slate-400 shrink-0">Open</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </aside>
  );
}
