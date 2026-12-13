import React, { useMemo, useState } from 'react';
import { Calendar, FileText, Heart, Star } from 'lucide-react';
import type { Language, MapPalette, TravelProfile } from '../types/travel';
import { COUNTRY_BY_ID } from '../data/countries';
import { TRANSLATIONS } from '../i18n/translations';

interface JournalViewProps {
  profile: TravelProfile;
  palette: MapPalette;
  language: Language;
  onSelectCountry: (numericId: string) => void;
  onMarkVisited: (numericId: string) => void;
}

export const JournalView: React.FC<JournalViewProps> = ({
  profile,
  palette,
  language,
  onSelectCountry,
  onMarkVisited,
}) => {
  const t = TRANSLATIONS[language];
  const [tab, setTab] = useState<'timeline' | 'notes' | 'wishlist'>('timeline');

  const timelineGroups = useMemo(() => {
    const groups = new Map<string, { id: string; status: string; notes?: string; rating?: number }[]>();
    Object.entries(profile.countries).forEach(([id, rec]) => {
      if (rec.status === 'wishlist') return;
      const yearKey = rec.lastYear ? String(rec.lastYear) : rec.firstYear ? String(rec.firstYear) : t.journal.noYear;
      const list = groups.get(yearKey) ?? [];
      list.push({ id, status: rec.status, notes: rec.notes, rating: rec.rating });
      groups.set(yearKey, list);
    });
    return Array.from(groups.entries()).sort((a, b) => {
      if (a[0] === t.journal.noYear) return 1;
      if (b[0] === t.journal.noYear) return -1;
      return Number(b[0]) - Number(a[0]);
    });
  }, [profile.countries, t.journal.noYear]);

  const notesList = useMemo(
    () =>
      Object.entries(profile.countries)
        .filter(([, rec]) => Boolean(rec.notes && rec.notes.trim().length > 0))
        .sort((a, b) => (b[1].updatedAt || '').localeCompare(a[1].updatedAt || '')),
    [profile.countries]
  );

  const wishlistList = useMemo(
    () =>
      Object.entries(profile.countries).filter(([, rec]) => rec.status === 'wishlist'),
    [profile.countries]
  );

  return (
    <div className="h-full flex flex-col gap-4 max-w-4xl mx-auto w-full px-4 pt-4 pb-24 sm:pb-6 overflow-y-auto">
      <div>
        <h1 className="font-display text-3xl text-[var(--wm-text)] leading-tight">
          {t.journal.title}
        </h1>
        <p className="text-xs text-[var(--wm-text-muted)] mt-0.5">{t.journal.subtitle}</p>
      </div>

      <div className="flex gap-1.5">
        {(
          [
            { id: 'timeline', label: t.journal.timelineTab, icon: <Calendar className="w-3.5 h-3.5" /> },
            { id: 'notes', label: t.journal.notesTab, icon: <FileText className="w-3.5 h-3.5" /> },
            { id: 'wishlist', label: t.journal.wishlistTab, icon: <Heart className="w-3.5 h-3.5" /> },
          ] as const
        ).map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer"
              style={{
                backgroundColor: active ? palette.visited : 'var(--wm-surface)',
                borderColor: active ? palette.visited : 'var(--wm-border)',
                color: active ? '#ffffff' : 'var(--wm-text)',
              }}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {tab === 'timeline' && (
        <div className="space-y-5">
          {timelineGroups.length === 0 ? (
            <div className="p-8 text-center rounded-2xl surface-card text-sm text-[var(--wm-text-muted)]">
              {t.journal.emptyTimeline}
            </div>
          ) : (
            timelineGroups.map(([year, items]) => (
              <div key={year} className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-lg font-extrabold tracking-tight text-[var(--wm-text)]">
                    {year}
                  </span>
                  <span className="h-px flex-1 bg-[var(--wm-border)]" />
                  <span className="text-xs font-medium text-[var(--wm-text-muted)]">
                    {items.length}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {items.map((item) => {
                    const meta = COUNTRY_BY_ID[item.id];
                    if (!meta) return null;
                    return (
                      <div
                        key={item.id}
                        onClick={() => onSelectCountry(item.id)}
                        className="p-3.5 rounded-2xl surface-card hover:border-teal-500/50 transition cursor-pointer flex items-start gap-3"
                      >
                        <span className="text-3xl leading-none">{meta.flag}</span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-bold text-[var(--wm-text)] truncate">
                              {language === 'es' ? meta.nameEs : meta.nameEn}
                            </span>
                            {item.rating ? (
                              <span className="flex items-center gap-0.5 text-[11px] font-semibold text-amber-500">
                                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                                {item.rating}
                              </span>
                            ) : null}
                          </div>
                          {item.notes && (
                            <p className="text-xs text-[var(--wm-text-muted)] mt-1 line-clamp-2">
                              {item.notes}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'notes' && (
        <div className="space-y-2.5">
          {notesList.length === 0 ? (
            <div className="p-8 text-center rounded-2xl surface-card text-sm text-[var(--wm-text-muted)]">
              {t.journal.emptyNotes}
            </div>
          ) : (
            notesList.map(([id, rec]) => {
              const meta = COUNTRY_BY_ID[id];
              if (!meta) return null;
              return (
                <div
                  key={id}
                  onClick={() => onSelectCountry(id)}
                  className="p-4 rounded-2xl surface-card hover:border-teal-500/50 transition cursor-pointer space-y-1.5"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-2xl">{meta.flag}</span>
                    <span className="text-sm font-bold text-[var(--wm-text)]">
                      {language === 'es' ? meta.nameEs : meta.nameEn}
                    </span>
                    {rec.lastYear && (
                      <span className="text-xs text-[var(--wm-text-muted)] ml-auto">
                        {rec.lastYear}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-[var(--wm-text-muted)] leading-relaxed">{rec.notes}</p>
                </div>
              );
            })
          )}
        </div>
      )}

      {tab === 'wishlist' && (
        <div className="space-y-2.5">
          {wishlistList.length === 0 ? (
            <div className="p-8 text-center rounded-2xl surface-card text-sm text-[var(--wm-text-muted)]">
              {t.journal.emptyWishlist}
            </div>
          ) : (
            wishlistList.map(([id, rec]) => {
              const meta = COUNTRY_BY_ID[id];
              if (!meta) return null;
              return (
                <div
                  key={id}
                  onClick={() => onSelectCountry(id)}
                  className="p-4 rounded-2xl surface-card flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-3xl">{meta.flag}</span>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[var(--wm-text)]">
                        {language === 'es' ? meta.nameEs : meta.nameEn}
                      </div>
                      {rec.notes && (
                        <div className="text-xs text-[var(--wm-text-muted)] truncate">
                          {rec.notes}
                        </div>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onMarkVisited(id);
                    }}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold text-white shrink-0 cursor-pointer"
                    style={{ backgroundColor: palette.visited }}
                  >
                    {t.journal.markVisited}
                  </button>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};
