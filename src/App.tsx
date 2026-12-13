import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Building2,
  Compass,
  Globe2,
  Grid,
  Map as MapIcon,
  Moon,
  Pause,
  Plane,
  Play,
  Settings,
  Stamp,
  Sun,
  Zap,
} from 'lucide-react';
import type { AppTab, MapMode } from './types/travel';
import { useTravelStore } from './store/useTravelStore';
import { MAP_PALETTES } from './config/palettes';
import { TRANSLATIONS } from './i18n/translations';
import { CITIES } from './data/cities';
import { AIRPORTS } from './data/airports';
import { computeStats } from './utils/stats';
import { WorldMap2D } from './components/WorldMap2D';
import { Globe3D } from './components/Globe3D';
import { CountrySheet } from './components/CountrySheet';
import { ExploreView } from './components/ExploreView';
import { JournalView } from './components/JournalView';
import { PassportView } from './components/PassportView';
import { SettingsView } from './components/SettingsView';

export function App() {
  const {
    state,
    activeProfile,
    setCountryRecord,
    setRegionStatus,
    setCityStatus,
    addCustomCity,
    setAirportStatus,
    addCustomAirport,
    updateSettings,
    createProfile,
    switchProfile,
    deleteProfile,
    resetActiveProfile,
    loadSampleIntoActive,
    exportJson,
    importJson,
  } = useTravelStore();

  const { settings } = state;
  const t = TRANSLATIONS[settings.language];
  const palette = MAP_PALETTES[settings.palette];

  const [tab, setTab] = useState<AppTab>('map');
  const [mapMode, setMapMode] = useState<MapMode>('2d');
  const [quickMode, setQuickMode] = useState(false);
  const [selectedCountryId, setSelectedCountryId] = useState<string | null>(null);
  const [filterYear, setFilterYear] = useState<number | null>(null);
  const [isReplaying, setIsReplaying] = useState(false);

  // Resolve effective dark mode
  const [systemDark, setSystemDark] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : true
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const isDark = settings.theme === 'dark' || (settings.theme === 'system' && systemDark);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  const allCities = useMemo(
    () => [...CITIES, ...activeProfile.customCities],
    [activeProfile.customCities]
  );

  const allAirports = useMemo(
    () => [...AIRPORTS, ...activeProfile.customAirports],
    [activeProfile.customAirports]
  );

  const stats = useMemo(
    () => computeStats(activeProfile, settings.showUnOnly),
    [activeProfile, settings.showUnOnly]
  );

  // Timeline replay animation
  useEffect(() => {
    if (!isReplaying || stats.years.length === 0) return;
    const minY = stats.years[0];
    const maxY = stats.years[stats.years.length - 1];
    if (filterYear === null || filterYear >= maxY) {
      setFilterYear(minY);
    }
    const timer = window.setInterval(() => {
      setFilterYear((prev) => {
        if (prev === null) return minY;
        if (prev >= maxY) {
          setIsReplaying(false);
          return null;
        }
        return prev + 1;
      });
    }, 650);
    return () => window.clearInterval(timer);
  }, [isReplaying, stats.years, filterYear]);

  const handleMapCountryTap = (numericId: string) => {
    if (!quickMode) {
      setSelectedCountryId(numericId);
      return;
    }
    const existing = activeProfile.countries[numericId];
    if (existing) {
      setCountryRecord(numericId, null);
    } else {
      setCountryRecord(numericId, { status: 'visited', lastYear: new Date().getFullYear() });
    }
  };

  const handleQuickToggleCountry = (numericId: string) => {
    const existing = activeProfile.countries[numericId];
    if (!existing) {
      setCountryRecord(numericId, { status: 'visited', lastYear: new Date().getFullYear() });
    } else if (existing.status === 'visited') {
      setCountryRecord(numericId, { status: 'lived' });
    } else if (existing.status === 'lived') {
      setCountryRecord(numericId, { status: 'wishlist' });
    } else {
      setCountryRecord(numericId, null);
    }
  };

  const navItems: { id: AppTab; label: string; icon: React.ReactNode }[] = [
    { id: 'map', label: t.tabs.map, icon: <MapIcon className="w-5 h-5" /> },
    { id: 'explore', label: t.tabs.explore, icon: <Compass className="w-5 h-5" /> },
    { id: 'journal', label: t.tabs.journal, icon: <BookOpen className="w-5 h-5" /> },
    { id: 'passport', label: t.tabs.passport, icon: <Stamp className="w-5 h-5" /> },
    { id: 'settings', label: t.tabs.settings, icon: <Settings className="w-5 h-5" /> },
  ];

  const countedCountries = settings.showUnOnly ? stats.unBeenCount : stats.beenTotal;

  return (
    <div className="h-screen w-screen flex flex-col bg-[var(--wm-bg)] text-[var(--wm-text)] overflow-hidden">
      {/* Top Header */}
      <header className="shrink-0 flex items-center justify-between px-4 h-14 border-b border-[var(--wm-border)] bg-[var(--wm-surface)]/85 backdrop-blur-md z-30">
        <div className="flex items-center gap-2.5">
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center text-white font-bold shadow-sm"
            style={{ backgroundColor: palette.visited }}
          >
            <Globe2 className="w-4.5 h-4.5" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-display text-2xl leading-none tracking-tight">Waymark</span>
            <span className="hidden sm:inline text-[11px] font-medium text-[var(--wm-text-muted)]">
              {activeProfile.avatarEmoji} {activeProfile.name}
            </span>
          </div>
        </div>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--wm-surface-2)' : 'transparent',
                  color: active ? palette.visited : 'var(--wm-text-muted)',
                }}
              >
                <span className="[&>svg]:w-4 [&>svg]:h-4">{item.icon}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setTab('passport')}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl surface-subtle border border-[var(--wm-border)] text-xs font-bold cursor-pointer"
          >
            <span style={{ color: palette.visited }}>{countedCountries}</span>
            <span className="text-[var(--wm-text-muted)] font-medium">
              / {stats.denominator}
            </span>
            <span className="hidden sm:inline text-[11px] text-[var(--wm-text-muted)]">
              • {stats.worldPct.toFixed(1)}%
            </span>
          </button>

          <button
            onClick={() => updateSettings({ theme: isDark ? 'light' : 'dark' })}
            className="w-8 h-8 rounded-xl flex items-center justify-center surface-subtle border border-[var(--wm-border)] text-[var(--wm-text)] hover:opacity-80 cursor-pointer"
            aria-label="Toggle theme"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 min-h-0 overflow-hidden relative">
        {tab === 'map' && (
          <div className="h-full flex flex-col p-3 sm:p-4 gap-3 pb-20 md:pb-4 max-w-7xl mx-auto w-full">
            {/* Top Map Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              {/* 2D / 3D Switch */}
              <div className="inline-flex p-1 rounded-xl surface-card">
                <button
                  onClick={() => setMapMode('2d')}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer"
                  style={{
                    backgroundColor: mapMode === '2d' ? palette.visited : 'transparent',
                    color: mapMode === '2d' ? '#ffffff' : 'var(--wm-text-muted)',
                  }}
                >
                  {t.map.view2d}
                </button>
                <button
                  onClick={() => setMapMode('3d')}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer"
                  style={{
                    backgroundColor: mapMode === '3d' ? palette.visited : 'transparent',
                    color: mapMode === '3d' ? '#ffffff' : 'var(--wm-text-muted)',
                  }}
                >
                  {t.map.view3d}
                </button>
              </div>

              {/* Layer toggles */}
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  onClick={() => setQuickMode((q) => !q)}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold border transition cursor-pointer"
                  style={{
                    backgroundColor: quickMode ? palette.visited : 'var(--wm-surface)',
                    borderColor: quickMode ? palette.visited : 'var(--wm-border)',
                    color: quickMode ? '#ffffff' : 'var(--wm-text)',
                  }}
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>{t.map.quickMode}</span>
                </button>
                <button
                  onClick={() => updateSettings({ showCityPins: !settings.showCityPins })}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold border transition cursor-pointer"
                  style={{
                    backgroundColor: settings.showCityPins ? 'var(--wm-surface-2)' : 'var(--wm-surface)',
                    borderColor: settings.showCityPins ? palette.cityPin : 'var(--wm-border)',
                    color: 'var(--wm-text)',
                  }}
                >
                  <Building2 className="w-3.5 h-3.5" style={{ color: palette.cityPin }} />
                  <span>{t.map.cities}</span>
                </button>
                <button
                  onClick={() => updateSettings({ showAirportPins: !settings.showAirportPins })}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold border transition cursor-pointer"
                  style={{
                    backgroundColor: settings.showAirportPins ? 'var(--wm-surface-2)' : 'var(--wm-surface)',
                    borderColor: settings.showAirportPins ? palette.airportPin : 'var(--wm-border)',
                    color: 'var(--wm-text)',
                  }}
                >
                  <Plane className="w-3.5 h-3.5" style={{ color: palette.airportPin }} />
                  <span>{t.map.airports}</span>
                </button>
                <button
                  onClick={() => updateSettings({ showGraticule: !settings.showGraticule })}
                  className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold border transition cursor-pointer"
                  style={{
                    backgroundColor: settings.showGraticule ? 'var(--wm-surface-2)' : 'var(--wm-surface)',
                    borderColor: settings.showGraticule ? palette.visited : 'var(--wm-border)',
                    color: 'var(--wm-text)',
                  }}
                >
                  <Grid className="w-3.5 h-3.5" />
                  <span>{t.map.grid}</span>
                </button>
              </div>
            </div>

            {/* Map Canvas */}
            <div className="flex-1 min-h-[260px] relative">
              {mapMode === '2d' ? (
                <WorldMap2D
                  profile={activeProfile}
                  palette={palette}
                  isDark={isDark}
                  language={settings.language}
                  showDisputed={settings.showDisputed}
                  showCityPins={settings.showCityPins}
                  showAirportPins={settings.showAirportPins}
                  showGraticule={settings.showGraticule}
                  filterYear={filterYear}
                  cities={allCities}
                  airports={allAirports}
                  onSelectCountry={handleMapCountryTap}
                  onToggleCity={(cityId) => setCityStatus(cityId, null)}
                  onToggleAirport={(airportId) => setAirportStatus(airportId, null)}
                />
              ) : (
                <Globe3D
                  profile={activeProfile}
                  palette={palette}
                  isDark={isDark}
                  showDisputed={settings.showDisputed}
                  showCityPins={settings.showCityPins}
                  showAirportPins={settings.showAirportPins}
                  showGraticule={settings.showGraticule}
                  filterYear={filterYear}
                  cities={allCities}
                  airports={allAirports}
                  onSelectCountry={handleMapCountryTap}
                />
              )}

              {/* Subtle floating hint */}
              <div className="pointer-events-none absolute left-3 top-3 px-2.5 py-1 rounded-lg bg-[var(--wm-surface)]/80 backdrop-blur border border-[var(--wm-border)] text-[10px] font-medium text-[var(--wm-text-muted)]">
                {filterYear
                  ? `${filterYear}`
                  : quickMode
                    ? t.map.quickModeHint
                    : t.map.tapCountryHint}
              </div>
            </div>

            {/* Legend & Timeline Replay Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-2xl surface-card">
              <div className="flex items-center gap-3 flex-wrap text-[11px] font-medium text-[var(--wm-text-muted)]">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: palette.visited }} />
                  {t.status.visited} ({stats.visitedCount})
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: palette.lived }} />
                  {t.status.lived} ({stats.livedCount})
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: palette.transit }} />
                  {t.status.transit} ({stats.transitCount})
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: palette.wishlist }} />
                  {t.status.wishlist} ({stats.wishlistCount})
                </span>
              </div>

              {stats.years.length > 0 && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsReplaying((r) => !r)}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold text-white cursor-pointer"
                    style={{ backgroundColor: palette.visited }}
                  >
                    {isReplaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                    <span>{t.map.replay}</span>
                  </button>
                  <input
                    type="range"
                    min={stats.years[0]}
                    max={stats.years[stats.years.length - 1]}
                    value={filterYear ?? stats.years[stats.years.length - 1]}
                    onChange={(e) => {
                      setIsReplaying(false);
                      setFilterYear(Number(e.target.value));
                    }}
                    className="w-24 sm:w-32 accent-teal-600"
                  />
                  <button
                    onClick={() => {
                      setIsReplaying(false);
                      setFilterYear(null);
                    }}
                    className="text-[11px] font-semibold text-[var(--wm-text-muted)] hover:text-[var(--wm-text)] cursor-pointer"
                  >
                    {filterYear ?? t.map.allYears}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'explore' && (
          <ExploreView
            profile={activeProfile}
            palette={palette}
            language={settings.language}
            cities={allCities}
            airports={allAirports}
            onSelectCountry={setSelectedCountryId}
            onQuickToggleCountry={handleQuickToggleCountry}
            onSetRegionStatus={setRegionStatus}
            onSetCityStatus={setCityStatus}
            onSetAirportStatus={setAirportStatus}
            onAddCustomCity={addCustomCity}
            onAddCustomAirport={addCustomAirport}
          />
        )}

        {tab === 'journal' && (
          <JournalView
            profile={activeProfile}
            palette={palette}
            language={settings.language}
            onSelectCountry={setSelectedCountryId}
            onMarkVisited={(id) =>
              setCountryRecord(id, { status: 'visited', lastYear: new Date().getFullYear() })
            }
          />
        )}

        {tab === 'passport' && (
          <PassportView
            profile={activeProfile}
            stats={stats}
            palette={palette}
            language={settings.language}
            showUnOnly={settings.showUnOnly}
          />
        )}

        {tab === 'settings' && (
          <SettingsView
            profiles={state.profiles}
            activeProfile={activeProfile}
            settings={settings}
            onUpdateSettings={updateSettings}
            onCreateProfile={createProfile}
            onSwitchProfile={switchProfile}
            onDeleteProfile={deleteProfile}
            onExportJson={exportJson}
            onImportJson={importJson}
            onResetProfile={resetActiveProfile}
            onLoadSample={loadSampleIntoActive}
          />
        )}
      </main>

      {/* Mobile Bottom Tab Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 flex items-center justify-around px-2 pt-2 safe-bottom bg-[var(--wm-surface)]/95 backdrop-blur-md border-t border-[var(--wm-border)]">
        {navItems.map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className="flex flex-col items-center justify-center gap-0.5 py-1 px-2.5 rounded-xl transition cursor-pointer"
              style={{
                color: active ? palette.visited : 'var(--wm-text-muted)',
              }}
            >
              {item.icon}
              <span className="text-[10px] font-semibold">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Country Detail Bottom Sheet */}
      <CountrySheet
        numericId={selectedCountryId}
        profile={activeProfile}
        palette={palette}
        language={settings.language}
        onClose={() => setSelectedCountryId(null)}
        onSaveCountry={setCountryRecord}
        onSetRegionStatus={setRegionStatus}
      />
    </div>
  );
}

export default App;
