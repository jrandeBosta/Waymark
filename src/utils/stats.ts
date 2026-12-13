import type { Continent, CountryMeta, TravelProfile } from '../types/travel';
import { CONTINENTS, COUNTRIES } from '../data/countries';

export interface ContinentStat {
  id: Continent;
  labelEs: string;
  labelEn: string;
  visited: number;
  total: number;
  pct: number;
}

export interface BadgeItem {
  id: string;
  icon: string;
  titleEs: string;
  titleEn: string;
  descEs: string;
  descEn: string;
  unlocked: boolean;
}

export interface TravelStats {
  visitedCount: number;
  livedCount: number;
  transitCount: number;
  wishlistCount: number;
  beenTotal: number; // visited + lived
  unBeenCount: number;
  unTotal: number;
  allTotal: number;
  denominator: number;
  worldPct: number;
  continentsVisited: number;
  regionsVisited: number;
  citiesVisited: number;
  airportsVisited: number;
  continentStats: ContinentStat[];
  badges: BadgeItem[];
  years: number[];
}

export function computeStats(profile: TravelProfile, showUnOnly: boolean): TravelStats {
  const pool: CountryMeta[] = COUNTRIES.filter((c) => c.continent !== 'Antarctica');
  const unPool = pool.filter((c) => c.isUN);

  let visitedCount = 0;
  let livedCount = 0;
  let transitCount = 0;
  let wishlistCount = 0;
  let unBeenCount = 0;

  const yearSet = new Set<number>();
  const continentVisitedMap = new Map<Continent, number>();

  for (const country of pool) {
    const rec = profile.countries[country.numericId];
    if (!rec) continue;
    if (rec.status === 'visited') visitedCount++;
    if (rec.status === 'lived') livedCount++;
    if (rec.status === 'transit') transitCount++;
    if (rec.status === 'wishlist') wishlistCount++;

    if (rec.firstYear) yearSet.add(rec.firstYear);
    if (rec.lastYear) yearSet.add(rec.lastYear);

    if (rec.status === 'visited' || rec.status === 'lived') {
      if (country.isUN) unBeenCount++;
      continentVisitedMap.set(
        country.continent,
        (continentVisitedMap.get(country.continent) ?? 0) + 1
      );
    }
  }

  const beenTotal = visitedCount + livedCount;
  const unTotal = unPool.length; // ~193
  const allTotal = pool.length;
  const denominator = showUnOnly ? unTotal : allTotal;
  const counted = showUnOnly ? unBeenCount : beenTotal;
  const worldPct = denominator > 0 ? Math.min(100, (counted / denominator) * 100) : 0;

  const continentStats: ContinentStat[] = CONTINENTS.filter((c) => c.id !== 'Antarctica').map(
    (cont) => {
      const cPool = pool.filter((c) => c.continent === cont.id && (showUnOnly ? c.isUN : true));
      const cVisited = cPool.filter((c) => {
        const s = profile.countries[c.numericId]?.status;
        return s === 'visited' || s === 'lived';
      }).length;
      return {
        id: cont.id,
        labelEs: cont.labelEs,
        labelEn: cont.labelEn,
        visited: cVisited,
        total: cPool.length,
        pct: cPool.length > 0 ? (cVisited / cPool.length) * 100 : 0,
      };
    }
  );

  const continentsVisited = continentStats.filter((c) => c.visited > 0).length;
  const regionsVisited = Object.values(profile.regions).filter(
    (r) => r.status === 'visited' || r.status === 'lived'
  ).length;
  const citiesVisited = Object.values(profile.cities).filter(
    (s) => s === 'visited' || s === 'lived'
  ).length;
  const airportsVisited = Object.values(profile.airports).filter((s) => s === 'visited').length;

  const europeCount = continentStats.find((c) => c.id === 'Europe')?.visited ?? 0;

  const badges: BadgeItem[] = [
    {
      id: 'first-stamp',
      icon: 'Stamp',
      titleEs: 'Primer Sello',
      titleEn: 'First Stamp',
      descEs: 'Visita tu primer país',
      descEn: 'Visit your first country',
      unlocked: beenTotal >= 1,
    },
    {
      id: 'explorer-5',
      icon: 'Compass',
      titleEs: 'Explorador',
      titleEn: 'Explorer',
      descEs: '5 países visitados',
      descEn: '5 countries visited',
      unlocked: beenTotal >= 5,
    },
    {
      id: 'eurotrip',
      icon: 'Landmark',
      titleEs: 'Eurotrip',
      titleEn: 'Eurotrip',
      descEs: '5 países en Europa',
      descEn: '5 countries in Europe',
      unlocked: europeCount >= 5,
    },
    {
      id: 'nomad-15',
      icon: 'Globe',
      titleEs: 'Trotamundos',
      titleEn: 'Globetrotter',
      descEs: '15 países visitados',
      descEn: '15 countries visited',
      unlocked: beenTotal >= 15,
    },
    {
      id: 'continents-3',
      icon: 'Layers',
      titleEs: 'Intercontinental',
      titleEn: 'Intercontinental',
      descEs: '3 continentes visitados',
      descEn: '3 continents visited',
      unlocked: continentsVisited >= 3,
    },
    {
      id: 'continents-6',
      icon: 'Award',
      titleEs: 'Ciudadano Global',
      titleEn: 'Global Citizen',
      descEs: '6 continentes visitados',
      descEn: '6 continents visited',
      unlocked: continentsVisited >= 6,
    },
    {
      id: 'city-lover',
      icon: 'Building2',
      titleEs: 'Urbanita',
      titleEn: 'City Hopper',
      descEs: '10 ciudades registradas',
      descEn: '10 cities logged',
      unlocked: citiesVisited >= 10,
    },
    {
      id: 'aviator',
      icon: 'Plane',
      titleEs: 'Aviador',
      titleEn: 'Aviator',
      descEs: '10 aeropuertos registrados',
      descEn: '10 airports logged',
      unlocked: airportsVisited >= 10,
    },
  ];

  const years = Array.from(yearSet).sort((a, b) => a - b);

  return {
    visitedCount,
    livedCount,
    transitCount,
    wishlistCount,
    beenTotal,
    unBeenCount,
    unTotal,
    allTotal,
    denominator,
    worldPct,
    continentsVisited,
    regionsVisited,
    citiesVisited,
    airportsVisited,
    continentStats,
    badges,
    years,
  };
}
