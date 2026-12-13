import { useCallback, useEffect, useState } from 'react';
import type {
  AppSettings,
  AppState,
  CountryRecord,
  CustomAirport,
  CustomCity,
  RegionRecord,
  TravelProfile,
  TravelStatus,
} from '../types/travel';
import { COUNTRY_BY_ID } from '../data/countries';
import { CITIES } from '../data/cities';
import { AIRPORTS } from '../data/airports';

const STORAGE_KEY = 'waymark_state_v1';

export function createSampleProfile(id = 'profile-main', name = 'Mi Atlas'): TravelProfile {
  const now = new Date().toISOString();
  return {
    id,
    name,
    homeCountryIso: 'ES',
    avatarEmoji: '🧭',
    createdAt: now,
    countries: {
      '724': {
        status: 'lived',
        firstYear: 2010,
        lastYear: 2026,
        visits: 1,
        rating: 5,
        notes: 'País base. Imprescindibles: el norte verde, Andalucía y las Islas Baleares.',
        updatedAt: now,
      },
      '620': {
        status: 'visited',
        firstYear: 2018,
        lastYear: 2024,
        visits: 4,
        rating: 5,
        notes: 'Lisboa, Oporto y el Algarve. Gran gastronomía y atardeceres inolvidables.',
        updatedAt: now,
      },
      '250': {
        status: 'visited',
        firstYear: 2019,
        lastYear: 2023,
        visits: 3,
        rating: 4,
        notes: 'París en otoño y ruta por la Provenza.',
        updatedAt: now,
      },
      '380': {
        status: 'visited',
        firstYear: 2021,
        lastYear: 2025,
        visits: 3,
        rating: 5,
        notes: 'Roma, Florencia y la Toscana en tren.',
        updatedAt: now,
      },
      '826': {
        status: 'visited',
        firstYear: 2017,
        lastYear: 2022,
        visits: 2,
        rating: 4,
        notes: 'Londres y escapada por Escocia.',
        updatedAt: now,
      },
      '504': {
        status: 'visited',
        firstYear: 2022,
        lastYear: 2022,
        visits: 1,
        rating: 4,
        notes: 'Marrakech y noche en el desierto.',
        updatedAt: now,
      },
      '840': {
        status: 'visited',
        firstYear: 2023,
        lastYear: 2023,
        visits: 1,
        rating: 5,
        notes: 'Nueva York y roadtrip por California.',
        updatedAt: now,
      },
      '484': {
        status: 'visited',
        firstYear: 2024,
        lastYear: 2024,
        visits: 1,
        rating: 5,
        notes: 'Ciudad de México, Oaxaca y cenotes en Yucatán.',
        updatedAt: now,
      },
      '392': {
        status: 'visited',
        firstYear: 2025,
        lastYear: 2025,
        visits: 1,
        rating: 5,
        notes: 'Tokio, Kioto y Osaka durante la floración del cerezo.',
        updatedAt: now,
      },
      '276': {
        status: 'transit',
        firstYear: 2024,
        lastYear: 2024,
        visits: 1,
        notes: 'Escala en Fráncfort camino a Japón.',
        updatedAt: now,
      },
      '352': {
        status: 'wishlist',
        notes: 'Ver auroras boreales y recorrer la Ring Road.',
        updatedAt: now,
      },
      '300': {
        status: 'wishlist',
        notes: 'Islas Cícladas en septiembre.',
        updatedAt: now,
      },
      '032': {
        status: 'wishlist',
        notes: 'Patagonia, Mendoza y Buenos Aires.',
        updatedAt: now,
      },
    },
    regions: {
      'ES:madrid': { status: 'lived', updatedAt: now },
      'ES:catalu-a': { status: 'visited', year: 2023, updatedAt: now },
      'ES:andaluc-a': { status: 'visited', year: 2024, updatedAt: now },
      'ES:pa-s-vasco': { status: 'visited', year: 2022, updatedAt: now },
      'ES:galicia': { status: 'visited', year: 2023, updatedAt: now },
      'ES:islas-baleares': { status: 'visited', year: 2025, updatedAt: now },
      'US:new-york': { status: 'visited', year: 2023, updatedAt: now },
      'US:california': { status: 'visited', year: 2023, updatedAt: now },
      'JP:tokio': { status: 'visited', year: 2025, updatedAt: now },
      'JP:kioto': { status: 'visited', year: 2025, updatedAt: now },
      'IT:lacio': { status: 'visited', year: 2021, updatedAt: now },
      'IT:toscana': { status: 'visited', year: 2025, updatedAt: now },
    },
    cities: {
      madrid: 'lived',
      barcelona: 'visited',
      sevilla: 'visited',
      lisboa: 'visited',
      oporto: 'visited',
      paris: 'visited',
      roma: 'visited',
      florencia: 'visited',
      londres: 'visited',
      marrakech: 'visited',
      'nueva-york': 'visited',
      'san-francisco': 'visited',
      cdmx: 'visited',
      tokio: 'visited',
      kioto: 'visited',
      osaka: 'visited',
      reikiavik: 'wishlist',
      santorini: 'wishlist',
    },
    airports: {
      MAD: 'visited',
      BCN: 'visited',
      PMI: 'visited',
      LIS: 'visited',
      CDG: 'visited',
      LHR: 'visited',
      FCO: 'visited',
      FRA: 'visited',
      JFK: 'visited',
      SFO: 'visited',
      MEX: 'visited',
      HND: 'visited',
      RAK: 'visited',
      KEF: 'wishlist',
    },
    customCities: [],
    customAirports: [],
  };
}

export function createEmptyProfile(id: string, name: string, emoji = '✈️'): TravelProfile {
  return {
    id,
    name,
    homeCountryIso: 'ES',
    avatarEmoji: emoji,
    createdAt: new Date().toISOString(),
    countries: {},
    regions: {},
    cities: {},
    airports: {},
    customCities: [],
    customAirports: [],
  };
}

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
  language: 'es',
  palette: 'emerald',
  showUnOnly: true,
  showDisputed: true,
  showCityPins: true,
  showAirportPins: false,
  showGraticule: true,
  isProUnlocked: true,
};

function loadInitialState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppState;
      if (parsed && Array.isArray(parsed.profiles) && parsed.profiles.length > 0) {
        return {
          ...parsed,
          settings: { ...DEFAULT_SETTINGS, ...parsed.settings },
        };
      }
    }
  } catch {
    // Fallback to initial state
  }
  const initialProfile = createSampleProfile();
  return {
    version: 1,
    activeProfileId: initialProfile.id,
    profiles: [initialProfile],
    settings: DEFAULT_SETTINGS,
  };
}

export function useTravelStore() {
  const [state, setState] = useState<AppState>(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  const activeProfile =
    state.profiles.find((p) => p.id === state.activeProfileId) ?? state.profiles[0];

  const updateActiveProfile = useCallback(
    (updater: (profile: TravelProfile) => TravelProfile) => {
      setState((prev) => ({
        ...prev,
        profiles: prev.profiles.map((p) =>
          p.id === prev.activeProfileId ? updater(p) : p
        ),
      }));
    },
    []
  );

  const setCountryRecord = useCallback(
    (numericId: string, record: Partial<CountryRecord> | null) => {
      updateActiveProfile((profile) => {
        const nextCountries = { ...profile.countries };
        if (record === null) {
          delete nextCountries[numericId];
          const meta = COUNTRY_BY_ID[numericId];
          if (meta) {
            const alpha2 = meta.alpha2;
            const nextRegions = { ...profile.regions };
            for (const key of Object.keys(nextRegions)) {
              if (key.startsWith(`${alpha2}:`)) delete nextRegions[key];
            }
            const nextCities = { ...profile.cities };
            for (const city of [...CITIES, ...profile.customCities]) {
              if (city.countryIso === alpha2) delete nextCities[city.id];
            }
            const nextAirports = { ...profile.airports };
            for (const ap of [...AIRPORTS, ...profile.customAirports]) {
              if (ap.countryIso === alpha2) delete nextAirports[ap.id];
            }
            return {
              ...profile,
              countries: nextCountries,
              regions: nextRegions,
              cities: nextCities,
              airports: nextAirports,
            };
          }
        } else {
          const existing = nextCountries[numericId];
          nextCountries[numericId] = {
            status: record.status ?? existing?.status ?? 'visited',
            firstYear: record.firstYear ?? existing?.firstYear,
            lastYear: record.lastYear ?? existing?.lastYear,
            visits: record.visits ?? existing?.visits,
            rating: record.rating ?? existing?.rating,
            notes: record.notes !== undefined ? record.notes : existing?.notes,
            tags: record.tags ?? existing?.tags,
            updatedAt: new Date().toISOString(),
          };
        }
        return { ...profile, countries: nextCountries };
      });
    },
    [updateActiveProfile]
  );

  const setRegionStatus = useCallback(
    (regionId: string, status: Exclude<TravelStatus, 'transit'> | null, year?: number) => {
      updateActiveProfile((profile) => {
        const nextRegions = { ...profile.regions };
        if (status === null) {
          delete nextRegions[regionId];
        } else {
          const rec: RegionRecord = {
            status,
            year: year ?? nextRegions[regionId]?.year,
            notes: nextRegions[regionId]?.notes,
            updatedAt: new Date().toISOString(),
          };
          nextRegions[regionId] = rec;
        }
        return { ...profile, regions: nextRegions };
      });
    },
    [updateActiveProfile]
  );

  const setCityStatus = useCallback(
    (cityId: string, status: TravelStatus | null) => {
      updateActiveProfile((profile) => {
        const nextCities = { ...profile.cities };
        if (status === null) {
          delete nextCities[cityId];
        } else {
          nextCities[cityId] = status;
        }
        return { ...profile, cities: nextCities };
      });
    },
    [updateActiveProfile]
  );

  const addCustomCity = useCallback(
    (city: Omit<CustomCity, 'id' | 'isCustom'>, initialStatus: TravelStatus = 'visited') => {
      const newCity: CustomCity = {
        ...city,
        id: `custom-city-${Date.now()}`,
        isCustom: true,
      };
      updateActiveProfile((profile) => ({
        ...profile,
        customCities: [...profile.customCities, newCity],
        cities: { ...profile.cities, [newCity.id]: initialStatus },
      }));
    },
    [updateActiveProfile]
  );

  const setAirportStatus = useCallback(
    (airportId: string, status: 'visited' | 'wishlist' | null) => {
      updateActiveProfile((profile) => {
        const nextAirports = { ...profile.airports };
        if (status === null) {
          delete nextAirports[airportId];
        } else {
          nextAirports[airportId] = status;
        }
        return { ...profile, airports: nextAirports };
      });
    },
    [updateActiveProfile]
  );

  const addCustomAirport = useCallback(
    (airport: Omit<CustomAirport, 'id' | 'isCustom'>) => {
      const newAirport: CustomAirport = {
        ...airport,
        iata: airport.iata.toUpperCase().slice(0, 4),
        id: `custom-ap-${Date.now()}`,
        isCustom: true,
      };
      updateActiveProfile((profile) => ({
        ...profile,
        customAirports: [...profile.customAirports, newAirport],
        airports: { ...profile.airports, [newAirport.id]: 'visited' },
      }));
    },
    [updateActiveProfile]
  );

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const createProfile = useCallback((name: string, emoji = '🌍') => {
    const newProfile = createEmptyProfile(`profile-${Date.now()}`, name.trim() || 'Nuevo perfil', emoji);
    setState((prev) => ({
      ...prev,
      activeProfileId: newProfile.id,
      profiles: [...prev.profiles, newProfile],
    }));
  }, []);

  const switchProfile = useCallback((id: string) => {
    setState((prev) => ({ ...prev, activeProfileId: id }));
  }, []);

  const deleteProfile = useCallback((id: string) => {
    setState((prev) => {
      if (prev.profiles.length <= 1) return prev;
      const next = prev.profiles.filter((p) => p.id !== id);
      return {
        ...prev,
        profiles: next,
        activeProfileId: prev.activeProfileId === id ? next[0].id : prev.activeProfileId,
      };
    });
  }, []);

  const renameProfile = useCallback((id: string, name: string) => {
    setState((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) => (p.id === id ? { ...p, name } : p)),
    }));
  }, []);

  const resetActiveProfile = useCallback(() => {
    updateActiveProfile((p) => ({
      ...p,
      countries: {},
      regions: {},
      cities: {},
      airports: {},
      customCities: [],
      customAirports: [],
    }));
  }, [updateActiveProfile]);

  const loadSampleIntoActive = useCallback(() => {
    updateActiveProfile((p) => {
      const sample = createSampleProfile(p.id, p.name);
      return { ...sample, avatarEmoji: p.avatarEmoji };
    });
  }, [updateActiveProfile]);

  const exportJson = useCallback(() => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `waymark-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [state]);

  const importJson = useCallback((jsonText: string): boolean => {
    try {
      const parsed = JSON.parse(jsonText) as AppState;
      if (parsed && Array.isArray(parsed.profiles) && parsed.profiles.length > 0) {
        setState({
          ...parsed,
          settings: { ...DEFAULT_SETTINGS, ...parsed.settings },
        });
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }, []);

  return {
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
    renameProfile,
    resetActiveProfile,
    loadSampleIntoActive,
    exportJson,
    importJson,
  };
}
