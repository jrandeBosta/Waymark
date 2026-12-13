import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import type { Feature, FeatureCollection, Geometry } from 'geojson';
import worldData from 'world-atlas/countries-110m.json';
import { COUNTRY_BY_ID, getFeatureKey } from '../data/countries';

export interface WorldCountryFeature extends Feature<Geometry, { name?: string }> {
  featureKey: string;
}

let cachedFeatures: WorldCountryFeature[] | null = null;

export function getWorldFeatures(showDisputed = true): WorldCountryFeature[] {
  if (!cachedFeatures) {
    const topo = worldData as unknown as Topology<{ countries: GeometryCollection<{ name?: string }> }>;
    const collection = feature(topo, topo.objects.countries) as FeatureCollection<
      Geometry,
      { name?: string }
    >;
    cachedFeatures = collection.features
      .map((f) => ({
        ...f,
        featureKey: getFeatureKey(f),
      }))
      .filter((f) => f.featureKey !== '010'); // exclude huge Antarctica bar for cleaner atlas framing
  }
  if (showDisputed) return cachedFeatures;
  return cachedFeatures.filter((f) => !COUNTRY_BY_ID[f.featureKey]?.isDisputed);
}
