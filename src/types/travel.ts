export type TravelStatus = 'visited' | 'lived' | 'transit' | 'wishlist';

export type Continent =
  | 'Europe'
  | 'Asia'
  | 'Africa'
  | 'North America'
  | 'South America'
  | 'Oceania'
  | 'Antarctica';

export type MapMode = '2d' | '3d';

export type PaletteId = 'emerald' | 'terracotta' | 'cobalt' | 'sunset' | 'mono';

export type AppTab = 'map' | 'explore' | 'journal' | 'passport' | 'settings';

export type Language = 'es' | 'en';

export interface CountryRecord {
  status: TravelStatus;
  firstYear?: number;
  lastYear?: number;
  visits?: number;
  rating?: number; // 1-5
  notes?: string;
  tags?: string[];
  updatedAt: string;
}

export interface RegionRecord {
  status: Exclude<TravelStatus, 'transit'>;
  year?: number;
  notes?: string;
  updatedAt: string;
}

export interface CustomCity {
  id: string;
  name: string;
  countryIso: string; // ISO alpha-2 e.g. 'ES'
  lat: number;
  lng: number;
  isCustom: true;
}

export interface CustomAirport {
  id: string;
  iata: string;
  name: string;
  city: string;
  countryIso: string;
  lat: number;
  lng: number;
  isCustom: true;
}

export interface TravelProfile {
  id: string;
  name: string;
  homeCountryIso: string;
  avatarEmoji: string;
  createdAt: string;
  countries: Record<string, CountryRecord>; // keyed by ISO numeric string (e.g. '724') matching world-atlas
  regions: Record<string, RegionRecord>; // keyed by `${alpha2}:${regionId}`
  cities: Record<string, TravelStatus>; // keyed by city id
  airports: Record<string, 'visited' | 'wishlist'>; // keyed by IATA code or custom id
  customCities: CustomCity[];
  customAirports: CustomAirport[];
}

export interface AppSettings {
  theme: 'light' | 'dark' | 'system';
  language: Language;
  palette: PaletteId;
  showUnOnly: boolean;
  showDisputed: boolean;
  showCityPins: boolean;
  showAirportPins: boolean;
  showGraticule: boolean;
  isProUnlocked: boolean; // For Play Store billing gate integration later
}

export interface AppState {
  version: number;
  activeProfileId: string;
  profiles: TravelProfile[];
  settings: AppSettings;
}

export interface CountryMeta {
  numericId: string; // world-atlas countries-110m feature.id (3-digit string)
  alpha2: string;
  nameEs: string;
  nameEn: string;
  continent: Continent;
  isUN: boolean;
  isDisputed?: boolean;
  flag: string;
  capital: string;
  capitalCoords?: [number, number]; // [lng, lat]
  hasRegions?: boolean;
}

export interface RegionItem {
  id: string;
  countryIso: string; // alpha2
  name: string;
  type: 'state' | 'province' | 'community' | 'region' | 'prefecture' | 'country' | 'canton';
}

export interface CityItem {
  id: string;
  name: string;
  countryIso: string; // alpha2
  lat: number;
  lng: number;
  isCustom?: boolean;
}

export interface AirportItem {
  id: string;
  iata: string;
  name: string;
  city: string;
  countryIso: string; // alpha2
  lat: number;
  lng: number;
  isCustom?: boolean;
}

export interface MapPalette {
  id: PaletteId;
  nameEs: string;
  nameEn: string;
  visited: string;
  visitedStroke: string;
  lived: string;
  transit: string;
  wishlist: string;
  cityPin: string;
  airportPin: string;
}
