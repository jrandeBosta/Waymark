import React, { useEffect, useState } from 'react';
import { X, Star, Trash2, MapPin, Check, Heart, Home, Plane } from 'lucide-react';
import type {
  CountryRecord,
  Language,
  MapPalette,
  TravelProfile,
  TravelStatus,
} from '../types/travel';
import { CONTINENTS, COUNTRY_BY_ID } from '../data/countries';
import { REGIONS_BY_COUNTRY } from '../data/regions';
import { TRANSLATIONS } from '../i18n/translations';

interface CountrySheetProps {
  numericId: string | null;
  profile: TravelProfile;
  palette: MapPalette;
  language: Language;
  onClose: () => void;
  onSaveCountry: (numericId: string, record: Partial<CountryRecord> | null) => void;
  onSetRegionStatus: (regionId: string, status: Exclude<TravelStatus, 'transit'> | null) => void;
}

export const CountrySheet: React.FC<CountrySheetProps> = ({
  numericId,
  profile,
  palette,
  language,
  onClose,
  onSaveCountry,
  onSetRegionStatus,
}) => {
  const t = TRANSLATIONS[language];
  const meta = numericId ? COUNTRY_BY_ID[numericId] : null;
  const existing = numericId ? profile.countries[numericId] : undefined;

  const [notes, setNotes] = useState(existing?.notes ?? '');
  const [firstYear, setFirstYear] = useState(existing?.firstYear ? String(existing.firstYear) : '');
  const [lastYear, setLastYear] = useState(existing?.lastYear ? String(existing.lastYear) : '');
  const [visits, setVisits] = useState(existing?.visits ? String(existing.visits) : '');
  const [rating, setRating] = useState(existing?.rating ?? 0);

  useEffect(() => {
    setNotes(existing?.notes ?? '');
    setFirstYear(existing?.firstYear ? String(existing.firstYear) : '');
    setLastYear(existing?.lastYear ? String(existing.lastYear) : '');
    setVisits(existing?.visits ? String(existing.visits) : '');
    setRating(existing?.rating ?? 0);
  }, [numericId, existing?.notes, existing?.firstYear, existing?.lastYear, existing?.visits, existing?.rating]);

  if (!numericId || !meta) return null;

  const regions = REGIONS_BY_COUNTRY[meta.alpha2] ?? [];
  const activeStatus = existing?.status;

  const handleStatusClick = (status: TravelStatus) => {
    if (activeStatus === status) {
      onSaveCountry(numericId, null);
      return;
    }
    onSaveCountry(numericId, {
      status,
      notes: notes.trim() || undefined,
      firstYear: firstYear ? Number(firstYear) : undefined,
      lastYear: lastYear ? Number(lastYear) : undefined,
      visits: visits ? Number(visits) : undefined,
      rating: rating || undefined,
    });
  };

  const handleSaveDetails = () => {
    onSaveCountry(numericId, {
      status: activeStatus ?? 'visited',
      notes: notes.trim() || undefined,
      firstYear: firstYear ? Number(firstYear) : undefined,
      lastYear: lastYear ? Number(lastYear) : undefined,
      visits: visits ? Number(visits) : undefined,
      rating: rating || undefined,
    });
  };

  const statusButtons: { id: TravelStatus; label: string; color: string; icon: React.ReactNode }[] = [
    { id: 'visited', label: t.status.visited, color: palette.visited, icon: <Check className="w-4 h-4" /> },
    { id: 'lived', label: t.status.lived, color: palette.lived, icon: <Home className="w-4 h-4" /> },
    { id: 'transit', label: t.status.transit, color: palette.transit, icon: <Plane className="w-4 h-4" /> },
    { id: 'wishlist', label: t.status.wishlist, color: palette.wishlist, icon: <Heart className="w-4 h-4" /> },
  ];

  const regionVisitedCount = regions.filter((r) => {
    const rs = profile.regions[r.id]?.status;
    return rs === 'visited' || rs === 'lived';
  }).length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl surface-card shadow-2xl animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-5 pt-5 pb-4 bg-[var(--wm-surface)]/95 backdrop-blur border-b border-[var(--wm-border)]">
          <div className="flex items-center gap-3">
            <span className="text-4xl leading-none">{meta.flag}</span>
            <div>
              <h2 className="text-xl font-bold tracking-tight text-[var(--wm-text)]">
                {language === 'es' ? meta.nameEs : meta.nameEn}
              </h2>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--wm-text-muted)]">
                <span>{t.country.capital}: {meta.capital}</span>
                <span>•</span>
                <span>
                  {(() => {
                    const cm = CONTINENTS.find((x) => x.id === meta.continent);
                    return cm ? (language === 'es' ? cm.labelEs : cm.labelEn) : meta.continent;
                  })()}
                </span>
                {meta.isUN && (
                  <>
                    <span>•</span>
                    <span className="font-medium text-teal-600 dark:text-teal-400">{t.country.unMember}</span>
                  </>
                )}
                {meta.isDisputed && (
                  <>
                    <span>•</span>
                    <span className="font-medium text-amber-600 dark:text-amber-400">{t.country.disputed}</span>
                  </>
                )}
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center surface-subtle text-[var(--wm-text-muted)] hover:text-[var(--wm-text)] cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Status selector */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {statusButtons.map((btn) => {
              const isSelected = activeStatus === btn.id;
              return (
                <button
                  key={btn.id}
                  onClick={() => handleStatusClick(btn.id)}
                  className="flex flex-col items-center justify-center gap-1.5 py-3 px-2 rounded-2xl border text-xs font-semibold transition cursor-pointer"
                  style={{
                    backgroundColor: isSelected ? btn.color : 'transparent',
                    borderColor: isSelected ? btn.color : 'var(--wm-border)',
                    color: isSelected ? '#ffffff' : 'var(--wm-text)',
                  }}
                >
                  {btn.icon}
                  <span>{btn.label}</span>
                </button>
              );
            })}
          </div>

          {activeStatus && (
            <button
              onClick={() => {
                onSaveCountry(numericId, null);
                onClose();
              }}
              className="flex items-center gap-1.5 text-xs font-medium text-rose-500 hover:text-rose-600 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {t.status.remove}
            </button>
          )}

          {/* Metadata inputs */}
          <div className="grid grid-cols-3 gap-2.5">
            <label className="space-y-1">
              <span className="text-[11px] font-medium text-[var(--wm-text-muted)]">
                {t.country.firstYear}
              </span>
              <input
                type="number"
                min={1920}
                max={2035}
                placeholder="2023"
                value={firstYear}
                onChange={(e) => setFirstYear(e.target.value)}
                className="w-full px-3 py-2 rounded-xl text-sm surface-subtle border border-[var(--wm-border)] text-[var(--wm-text)] outline-none focus:border-teal-500"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] font-medium text-[var(--wm-text-muted)]">
                {t.country.lastYear}
              </span>
              <input
                type="number"
                min={1920}
                max={2035}
                placeholder="2025"
                value={lastYear}
                onChange={(e) => setLastYear(e.target.value)}
                className="w-full px-3 py-2 rounded-xl text-sm surface-subtle border border-[var(--wm-border)] text-[var(--wm-text)] outline-none focus:border-teal-500"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] font-medium text-[var(--wm-text-muted)]">
                {t.country.visits}
              </span>
              <input
                type="number"
                min={1}
                max={999}
                placeholder="1"
                value={visits}
                onChange={(e) => setVisits(e.target.value)}
                className="w-full px-3 py-2 rounded-xl text-sm surface-subtle border border-[var(--wm-border)] text-[var(--wm-text)] outline-none focus:border-teal-500"
              />
            </label>
          </div>

          {/* Rating */}
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--wm-text-muted)]">
              {t.country.rating}
            </span>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(rating === star ? 0 : star)}
                  className="p-1 cursor-pointer transition hover:scale-110"
                >
                  <Star
                    className={`w-5 h-5 ${
                      star <= rating
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-[var(--wm-text-muted)]/40'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Private notes */}
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-[var(--wm-text-muted)]">
              {t.country.notes}
            </span>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t.country.notesPlaceholder}
              className="w-full px-3.5 py-2.5 rounded-2xl text-sm surface-subtle border border-[var(--wm-border)] text-[var(--wm-text)] outline-none focus:border-teal-500 resize-none"
            />
            <div className="flex justify-end">
              <button
                onClick={handleSaveDetails}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white transition hover:opacity-90 cursor-pointer"
                style={{ backgroundColor: palette.visited }}
              >
                {t.country.save}
              </button>
            </div>
          </div>

          {/* Regions drill-down */}
          {regions.length > 0 && (
            <div className="pt-3 border-t border-[var(--wm-border)] space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-sm font-bold text-[var(--wm-text)]">
                  <MapPin className="w-4 h-4 text-teal-500" />
                  <span>{t.country.regionsTitle}</span>
                </div>
                <span className="text-xs font-semibold text-[var(--wm-text-muted)]">
                  {regionVisitedCount} / {regions.length}
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full surface-subtle overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${(regionVisitedCount / regions.length) * 100}%`,
                    backgroundColor: palette.visited,
                  }}
                />
              </div>
              <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto pt-1">
                {regions.map((reg) => {
                  const rs = profile.regions[reg.id]?.status;
                  const activeBg =
                    rs === 'visited'
                      ? palette.visited
                      : rs === 'lived'
                        ? palette.lived
                        : rs === 'wishlist'
                          ? palette.wishlist
                          : undefined;
                  return (
                    <button
                      key={reg.id}
                      onClick={() => {
                        const next =
                          !rs
                            ? 'visited'
                            : rs === 'visited'
                              ? 'lived'
                              : rs === 'lived'
                                ? 'wishlist'
                                : null;
                        onSetRegionStatus(reg.id, next);
                      }}
                      className="px-2.5 py-1.5 rounded-xl text-xs font-medium border transition cursor-pointer"
                      style={{
                        backgroundColor: activeBg ?? 'transparent',
                        borderColor: activeBg ?? 'var(--wm-border)',
                        color: activeBg ? '#ffffff' : 'var(--wm-text)',
                      }}
                    >
                      {reg.name}
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-[var(--wm-text-muted)]">
                {language === 'es'
                  ? 'Toca una región para alternar: Visitada → Vivida → Deseada → Quitar'
                  : 'Tap a region to cycle: Visited → Lived → Wishlist → Clear'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
