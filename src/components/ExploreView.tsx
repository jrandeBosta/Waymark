import React, { useMemo, useState } from 'react';
import {
  Search,
  Globe,
  MapPin,
  Building2,
  Plane,
  Heart,
  Plus,
  Check,
  X,
} from 'lucide-react';
import type {
  AirportItem,
  CityItem,
  CustomAirport,
  CustomCity,
  Language,
  MapPalette,
  TravelProfile,
  TravelStatus,
} from '../types/travel';
import { CONTINENTS, COUNTRIES, COUNTRY_BY_ALPHA2 } from '../data/countries';
import { REGIONS, REGIONS_BY_COUNTRY } from '../data/regions';
import { TRANSLATIONS } from '../i18n/translations';

type SubTab = 'countries' | 'regions' | 'cities' | 'airports' | 'wishlist';

interface ExploreViewProps {
  profile: TravelProfile;
  palette: MapPalette;
  language: Language;
  cities: CityItem[];
  airports: AirportItem[];
  onSelectCountry: (numericId: string) => void;
  onQuickToggleCountry: (numericId: string) => void;
  onSetRegionStatus: (regionId: string, status: Exclude<TravelStatus, 'transit'> | null) => void;
  onSetCityStatus: (cityId: string, status: TravelStatus | null) => void;
  onSetAirportStatus: (airportId: string, status: 'visited' | 'wishlist' | null) => void;
  onAddCustomCity: (city: Omit<CustomCity, 'id' | 'isCustom'>) => void;
  onAddCustomAirport: (ap: Omit<CustomAirport, 'id' | 'isCustom'>) => void;
}

export const ExploreView: React.FC<ExploreViewProps> = ({
  profile,
  palette,
  language,
  cities,
  airports,
  onSelectCountry,
  onQuickToggleCountry,
  onSetRegionStatus,
  onSetCityStatus,
  onSetAirportStatus,
  onAddCustomCity,
  onAddCustomAirport,
}) => {
  const t = TRANSLATIONS[language];
  const [subTab, setSubTab] = useState<SubTab>('countries');
  const [query, setQuery] = useState('');
  const [regionCountry, setRegionCountry] = useState<string>('ES');
  const [showAddCity, setShowAddCity] = useState(false);
  const [showAddAirport, setShowAddAirport] = useState(false);

  const [newCity, setNewCity] = useState({ name: '', countryIso: 'ES', lat: '40.4', lng: '-3.7' });
  const [newAirport, setNewAirport] = useState({
    iata: '',
    name: '',
    city: '',
    countryIso: 'ES',
    lat: '40.4',
    lng: '-3.7',
  });

  const regionCountries = useMemo(
    () =>
      Object.keys(REGIONS_BY_COUNTRY)
        .map((alpha2) => COUNTRY_BY_ALPHA2[alpha2])
        .filter(Boolean)
        .sort((a, b) =>
          (language === 'es' ? a.nameEs : a.nameEn).localeCompare(
            language === 'es' ? b.nameEs : b.nameEn
          )
        ),
    [language]
  );

  const q = query.trim().toLowerCase();

  const filteredCountries = useMemo(() => {
    return COUNTRIES.filter((c) => c.continent !== 'Antarctica')
      .filter((c) => {
        if (!q) return true;
        return (
          c.nameEs.toLowerCase().includes(q) ||
          c.nameEn.toLowerCase().includes(q) ||
          c.capital.toLowerCase().includes(q) ||
          c.alpha2.toLowerCase().includes(q)
        );
      })
      .sort((a, b) =>
        (language === 'es' ? a.nameEs : a.nameEn).localeCompare(
          language === 'es' ? b.nameEs : b.nameEn
        )
      );
  }, [q, language]);

  const filteredRegions = useMemo(() => {
    const list = REGIONS_BY_COUNTRY[regionCountry] ?? [];
    if (!q) return list;
    return list.filter((r) => r.name.toLowerCase().includes(q));
  }, [regionCountry, q]);

  const filteredCities = useMemo(() => {
    if (!q) return cities;
    return cities.filter((c) => {
      const country = COUNTRY_BY_ALPHA2[c.countryIso];
      return (
        c.name.toLowerCase().includes(q) ||
        country?.nameEs.toLowerCase().includes(q) ||
        country?.nameEn.toLowerCase().includes(q)
      );
    });
  }, [cities, q]);

  const filteredAirports = useMemo(() => {
    if (!q) return airports;
    return airports.filter(
      (a) =>
        a.iata.toLowerCase().includes(q) ||
        a.name.toLowerCase().includes(q) ||
        a.city.toLowerCase().includes(q)
    );
  }, [airports, q]);

  const wishlistItems = useMemo(() => {
    const cList = COUNTRIES.filter((c) => profile.countries[c.numericId]?.status === 'wishlist');
    const rList = REGIONS.filter((r) => profile.regions[r.id]?.status === 'wishlist');
    const cityList = cities.filter((c) => profile.cities[c.id] === 'wishlist');
    const apList = airports.filter((a) => profile.airports[a.id] === 'wishlist');
    return { cList, rList, cityList, apList };
  }, [profile, cities, airports]);

  const tabs: { id: SubTab; label: string; icon: React.ReactNode }[] = [
    { id: 'countries', label: t.explore.countries, icon: <Globe className="w-4 h-4" /> },
    { id: 'regions', label: t.explore.regions, icon: <MapPin className="w-4 h-4" /> },
    { id: 'cities', label: t.explore.cities, icon: <Building2 className="w-4 h-4" /> },
    { id: 'airports', label: t.explore.airports, icon: <Plane className="w-4 h-4" /> },
    { id: 'wishlist', label: t.explore.wishlist, icon: <Heart className="w-4 h-4" /> },
  ];

  const handleSubmitCity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCity.name.trim()) return;
    onAddCustomCity({
      name: newCity.name.trim(),
      countryIso: newCity.countryIso.toUpperCase(),
      lat: parseFloat(newCity.lat) || 0,
      lng: parseFloat(newCity.lng) || 0,
    });
    setNewCity({ name: '', countryIso: 'ES', lat: '40.4', lng: '-3.7' });
    setShowAddCity(false);
  };

  const handleSubmitAirport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAirport.iata.trim() || !newAirport.name.trim()) return;
    onAddCustomAirport({
      iata: newAirport.iata.trim().toUpperCase(),
      name: newAirport.name.trim(),
      city: newAirport.city.trim() || newAirport.name.trim(),
      countryIso: newAirport.countryIso.toUpperCase(),
      lat: parseFloat(newAirport.lat) || 0,
      lng: parseFloat(newAirport.lng) || 0,
    });
    setNewAirport({ iata: '', name: '', city: '', countryIso: 'ES', lat: '40.4', lng: '-3.7' });
    setShowAddAirport(false);
  };

  return (
    <div className="h-full flex flex-col gap-4 max-w-4xl mx-auto w-full px-4 pt-4 pb-24 sm:pb-6">
      {/* Search bar */}
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--wm-text-muted)]" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.explore.searchPlaceholder}
          className="w-full pl-10 pr-10 py-3 rounded-2xl surface-card text-sm text-[var(--wm-text)] outline-none focus:border-teal-500 transition"
        />
        {query && (
          <button
            onClick={() => setQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--wm-text-muted)] hover:text-[var(--wm-text)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Sub-tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {tabs.map((tab) => {
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setSubTab(tab.id)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap border transition cursor-pointer"
              style={{
                backgroundColor: active ? palette.visited : 'var(--wm-surface)',
                borderColor: active ? palette.visited : 'var(--wm-border)',
                color: active ? '#ffffff' : 'var(--wm-text)',
              }}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto space-y-2 pr-1">
        {subTab === 'countries' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {filteredCountries.map((country) => {
              const rec = profile.countries[country.numericId];
              const badgeColor =
                rec?.status === 'visited'
                  ? palette.visited
                  : rec?.status === 'lived'
                    ? palette.lived
                    : rec?.status === 'transit'
                      ? palette.transit
                      : rec?.status === 'wishlist'
                        ? palette.wishlist
                        : undefined;
              return (
                <div
                  key={country.numericId}
                  onClick={() => onSelectCountry(country.numericId)}
                  className="flex items-center justify-between gap-3 p-3 rounded-2xl surface-card hover:border-teal-500/50 transition cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-2xl leading-none">{country.flag}</span>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[var(--wm-text)] truncate">
                        {language === 'es' ? country.nameEs : country.nameEn}
                      </div>
                      <div className="text-[11px] text-[var(--wm-text-muted)] truncate">
                        {country.capital} •{' '}
                        {(() => {
                          const cm = CONTINENTS.find((x) => x.id === country.continent);
                          return cm ? (language === 'es' ? cm.labelEs : cm.labelEn) : country.continent;
                        })()}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onQuickToggleCountry(country.numericId);
                    }}
                    className="w-8 h-8 rounded-xl flex items-center justify-center border shrink-0 transition cursor-pointer"
                    style={{
                      backgroundColor: badgeColor ?? 'transparent',
                      borderColor: badgeColor ?? 'var(--wm-border)',
                      color: badgeColor ? '#ffffff' : 'var(--wm-text-muted)',
                    }}
                    aria-label="Toggle visited"
                  >
                    {rec?.status === 'wishlist' ? (
                      <Heart className="w-3.5 h-3.5 fill-current" />
                    ) : (
                      <Check className="w-4 h-4" />
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {subTab === 'regions' && (
          <div className="space-y-3">
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {regionCountries.map((rc) => {
                const active = regionCountry === rc.alpha2;
                const total = (REGIONS_BY_COUNTRY[rc.alpha2] ?? []).length;
                const count = (REGIONS_BY_COUNTRY[rc.alpha2] ?? []).filter((r) => {
                  const s = profile.regions[r.id]?.status;
                  return s === 'visited' || s === 'lived';
                }).length;
                return (
                  <button
                    key={rc.alpha2}
                    onClick={() => setRegionCountry(rc.alpha2)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap border transition cursor-pointer"
                    style={{
                      backgroundColor: active ? 'var(--wm-surface-2)' : 'var(--wm-surface)',
                      borderColor: active ? palette.visited : 'var(--wm-border)',
                      color: 'var(--wm-text)',
                    }}
                  >
                    <span>{rc.flag}</span>
                    <span>{language === 'es' ? rc.nameEs : rc.nameEn}</span>
                    <span className="text-[10px] text-[var(--wm-text-muted)]">
                      {count}/{total}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {filteredRegions.map((reg) => {
                const rs = profile.regions[reg.id]?.status;
                const bg =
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
                        !rs ? 'visited' : rs === 'visited' ? 'lived' : rs === 'lived' ? 'wishlist' : null;
                      onSetRegionStatus(reg.id, next);
                    }}
                    className="p-3 rounded-2xl border text-left transition cursor-pointer"
                    style={{
                      backgroundColor: bg ?? 'var(--wm-surface)',
                      borderColor: bg ?? 'var(--wm-border)',
                      color: bg ? '#ffffff' : 'var(--wm-text)',
                    }}
                  >
                    <div className="text-xs font-semibold truncate">{reg.name}</div>
                    <div className={`text-[10px] mt-0.5 ${bg ? 'text-white/80' : 'text-[var(--wm-text-muted)]'}`}>
                      {rs ? t.status[rs] : t.status.unvisited}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {subTab === 'cities' && (
          <div className="space-y-3">
            <div className="flex justify-end">
              <button
                onClick={() => setShowAddCity((s) => !s)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-white cursor-pointer"
                style={{ backgroundColor: palette.visited }}
              >
                <Plus className="w-3.5 h-3.5" />
                {t.explore.addCustomCity}
              </button>
            </div>
            {showAddCity && (
              <form onSubmit={handleSubmitCity} className="p-4 rounded-2xl surface-card space-y-2.5">
                <div className="grid grid-cols-2 gap-2">
                  <input
                    required
                    placeholder={language === 'es' ? 'Nombre de ciudad' : 'City name'}
                    value={newCity.name}
                    onChange={(e) => setNewCity({ ...newCity, name: e.target.value })}
                    className="px-3 py-2 rounded-xl text-xs surface-subtle border border-[var(--wm-border)] text-[var(--wm-text)]"
                  />
                  <input
                    maxLength={2}
                    placeholder="ISO (ES, US...)"
                    value={newCity.countryIso}
                    onChange={(e) => setNewCity({ ...newCity, countryIso: e.target.value })}
                    className="px-3 py-2 rounded-xl text-xs surface-subtle border border-[var(--wm-border)] text-[var(--wm-text)]"
                  />
                  <input
                    type="number"
                    step="any"
                    placeholder="Latitud"
                    value={newCity.lat}
                    onChange={(e) => setNewCity({ ...newCity, lat: e.target.value })}
                    className="px-3 py-2 rounded-xl text-xs surface-subtle border border-[var(--wm-border)] text-[var(--wm-text)]"
                  />
                  <input
                    type="number"
                    step="any"
                    placeholder="Longitud"
                    value={newCity.lng}
                    onChange={(e) => setNewCity({ ...newCity, lng: e.target.value })}
                    className="px-3 py-2 rounded-xl text-xs surface-subtle border border-[var(--wm-border)] text-[var(--wm-text)]"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer"
                  style={{ backgroundColor: palette.visited }}
                >
                  {t.country.save}
                </button>
              </form>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {filteredCities.map((city) => {
                const status = profile.cities[city.id];
                const country = COUNTRY_BY_ALPHA2[city.countryIso];
                const bg =
                  status === 'visited'
                    ? palette.visited
                    : status === 'lived'
                      ? palette.lived
                      : status === 'wishlist'
                        ? palette.wishlist
                        : undefined;
                return (
                  <button
                    key={city.id}
                    onClick={() => {
                      const next =
                        !status ? 'visited' : status === 'visited' ? 'lived' : status === 'lived' ? 'wishlist' : null;
                      onSetCityStatus(city.id, next);
                    }}
                    className="flex items-center justify-between p-3 rounded-2xl surface-card hover:border-teal-500/50 transition text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-xl leading-none">{country?.flag ?? '📍'}</span>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[var(--wm-text)] truncate">
                          {city.name}
                        </div>
                        <div className="text-[11px] text-[var(--wm-text-muted)]">
                          {language === 'es' ? country?.nameEs : country?.nameEn}
                        </div>
                      </div>
                    </div>
                    <span
                      className="px-2.5 py-1 rounded-lg text-[10px] font-semibold"
                      style={{
                        backgroundColor: bg ?? 'var(--wm-surface-2)',
                        color: bg ? '#ffffff' : 'var(--wm-text-muted)',
                      }}
                    >
                      {status ? t.status[status] : '+'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {subTab === 'airports' && (
          <div className="space-y-3">
            <div className="flex justify-end">
              <button
                onClick={() => setShowAddAirport((s) => !s)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-white cursor-pointer"
                style={{ backgroundColor: palette.visited }}
              >
                <Plus className="w-3.5 h-3.5" />
                {t.explore.addCustomAirport}
              </button>
            </div>
            {showAddAirport && (
              <form onSubmit={handleSubmitAirport} className="p-4 rounded-2xl surface-card space-y-2.5">
                <div className="grid grid-cols-2 gap-2">
                  <input
                    required
                    maxLength={4}
                    placeholder="IATA (e.g. SVQ)"
                    value={newAirport.iata}
                    onChange={(e) => setNewAirport({ ...newAirport, iata: e.target.value })}
                    className="px-3 py-2 rounded-xl text-xs surface-subtle border border-[var(--wm-border)] text-[var(--wm-text)] uppercase"
                  />
                  <input
                    required
                    placeholder={language === 'es' ? 'Nombre del aeropuerto' : 'Airport name'}
                    value={newAirport.name}
                    onChange={(e) => setNewAirport({ ...newAirport, name: e.target.value })}
                    className="px-3 py-2 rounded-xl text-xs surface-subtle border border-[var(--wm-border)] text-[var(--wm-text)]"
                  />
                  <input
                    placeholder={language === 'es' ? 'Ciudad' : 'City'}
                    value={newAirport.city}
                    onChange={(e) => setNewAirport({ ...newAirport, city: e.target.value })}
                    className="px-3 py-2 rounded-xl text-xs surface-subtle border border-[var(--wm-border)] text-[var(--wm-text)]"
                  />
                  <input
                    maxLength={2}
                    placeholder="ISO (ES)"
                    value={newAirport.countryIso}
                    onChange={(e) => setNewAirport({ ...newAirport, countryIso: e.target.value })}
                    className="px-3 py-2 rounded-xl text-xs surface-subtle border border-[var(--wm-border)] text-[var(--wm-text)]"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer"
                  style={{ backgroundColor: palette.visited }}
                >
                  {t.country.save}
                </button>
              </form>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {filteredAirports.map((ap) => {
                const status = profile.airports[ap.id];
                const country = COUNTRY_BY_ALPHA2[ap.countryIso];
                return (
                  <button
                    key={ap.id}
                    onClick={() => {
                      const next = !status ? 'visited' : status === 'visited' ? 'wishlist' : null;
                      onSetAirportStatus(ap.id, next);
                    }}
                    className="flex items-center justify-between p-3 rounded-2xl surface-card hover:border-sky-500/50 transition text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="px-2 py-1 rounded-lg text-xs font-extrabold tracking-wider shrink-0"
                        style={{
                          backgroundColor:
                            status === 'visited'
                              ? palette.airportPin
                              : status === 'wishlist'
                                ? palette.wishlist
                                : 'var(--wm-surface-2)',
                          color: status ? '#0b121b' : 'var(--wm-text)',
                        }}
                      >
                        {ap.iata}
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[var(--wm-text)] truncate">
                          {ap.city} {country?.flag}
                        </div>
                        <div className="text-[11px] text-[var(--wm-text-muted)] truncate">
                          {ap.name}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {subTab === 'wishlist' && (
          <div className="space-y-4">
            {wishlistItems.cList.length === 0 &&
            wishlistItems.rList.length === 0 &&
            wishlistItems.cityList.length === 0 &&
            wishlistItems.apList.length === 0 ? (
              <div className="p-8 text-center rounded-2xl surface-card text-sm text-[var(--wm-text-muted)]">
                {t.journal.emptyWishlist}
              </div>
            ) : (
              <>
                {wishlistItems.cList.map((c) => (
                  <div
                    key={c.numericId}
                    onClick={() => onSelectCountry(c.numericId)}
                    className="flex items-center justify-between p-3.5 rounded-2xl surface-card cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{c.flag}</span>
                      <div>
                        <div className="text-sm font-semibold text-[var(--wm-text)]">
                          {language === 'es' ? c.nameEs : c.nameEn}
                        </div>
                        <div className="text-[11px] text-[var(--wm-text-muted)]">{t.explore.countries}</div>
                      </div>
                    </div>
                    <Heart className="w-4 h-4 fill-current" style={{ color: palette.wishlist }} />
                  </div>
                ))}
                {wishlistItems.cityList.map((city) => (
                  <div
                    key={city.id}
                    className="flex items-center justify-between p-3.5 rounded-2xl surface-card"
                  >
                    <div>
                      <div className="text-sm font-semibold text-[var(--wm-text)]">{city.name}</div>
                      <div className="text-[11px] text-[var(--wm-text-muted)]">{t.explore.cities}</div>
                    </div>
                    <button
                      onClick={() => onSetCityStatus(city.id, 'visited')}
                      className="px-3 py-1 rounded-lg text-[11px] font-semibold text-white cursor-pointer"
                      style={{ backgroundColor: palette.visited }}
                    >
                      {t.journal.markVisited}
                    </button>
                  </div>
                ))}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
