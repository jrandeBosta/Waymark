import React, { useMemo, useRef, useState } from 'react';
import { geoNaturalEarth1, geoPath, geoGraticule10 } from 'd3-geo';
import { Plus, Minus, RotateCcw } from 'lucide-react';
import type {
  AirportItem,
  CityItem,
  Language,
  MapPalette,
  TravelProfile,
} from '../types/travel';
import { getWorldFeatures } from '../utils/worldGeo';
import { COUNTRY_BY_ID } from '../data/countries';

interface WorldMap2DProps {
  profile: TravelProfile;
  palette: MapPalette;
  isDark: boolean;
  language: Language;
  showDisputed: boolean;
  showCityPins: boolean;
  showAirportPins: boolean;
  showGraticule: boolean;
  filterYear: number | null;
  cities: CityItem[];
  airports: AirportItem[];
  onSelectCountry: (numericId: string) => void;
  onToggleCity?: (cityId: string) => void;
  onToggleAirport?: (airportId: string) => void;
}

const WIDTH = 960;
const HEIGHT = 500;

export const WorldMap2D: React.FC<WorldMap2DProps> = ({
  profile,
  palette,
  isDark,
  language,
  showDisputed,
  showCityPins,
  showAirportPins,
  showGraticule,
  filterYear,
  cities,
  airports,
  onSelectCountry,
  onToggleCity,
  onToggleAirport,
}) => {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [pointerPos, setPointerPos] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{ active: boolean; startX: number; startY: number; origX: number; origY: number; moved: boolean }>({
    active: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
    moved: false,
  });

  const features = useMemo(() => getWorldFeatures(showDisputed), [showDisputed]);

  const projection = useMemo(
    () =>
      geoNaturalEarth1()
        .scale(175)
        .translate([WIDTH / 2, HEIGHT / 2 + 12]),
    []
  );

  const pathGen = useMemo(() => geoPath(projection), [projection]);
  const graticulePath = useMemo(() => pathGen(geoGraticule10()) || '', [pathGen]);

  const landFill = isDark ? '#1e2c3f' : '#e7e5dc';
  const landStroke = isDark ? '#2d4059' : '#c7c4b7';
  const oceanBg = isDark ? '#0c1927' : '#d5e3ec';
  const gridStroke = isDark ? 'rgba(148,163,184,0.12)' : 'rgba(51,65,85,0.10)';

  const getCountryFill = (key: string) => {
    const rec = profile.countries[key];
    if (!rec) return landFill;
    if (filterYear !== null && rec.status !== 'wishlist') {
      const year = rec.firstYear ?? rec.lastYear;
      if (year && year > filterYear) return landFill;
    }
    switch (rec.status) {
      case 'visited':
        return palette.visited;
      case 'lived':
        return palette.lived;
      case 'transit':
        return palette.transit;
      case 'wishlist':
        return palette.wishlist;
      default:
        return landFill;
    }
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: pan.x,
      origY: pan.y,
      moved: false,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setPointerPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      dragRef.current.moved = true;
    }
    setPan({
      x: dragRef.current.origX + dx,
      y: dragRef.current.origY + dy,
    });
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const handleWheel = (e: React.WheelEvent<SVGSVGElement>) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.18 : 0.85;
    setZoom((z) => Math.max(1, Math.min(8, z * factor)));
  };

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const visibleCities = useMemo(() => {
    if (!showCityPins) return [];
    return cities.filter((city) => Boolean(profile.cities[city.id]));
  }, [showCityPins, cities, profile.cities]);

  const visibleAirports = useMemo(() => {
    if (!showAirportPins) return [];
    return airports.filter((ap) => Boolean(profile.airports[ap.id]));
  }, [showAirportPins, airports, profile.airports]);

  const hoveredMeta = hoveredId ? COUNTRY_BY_ID[hoveredId] : null;
  const hoveredRec = hoveredId ? profile.countries[hoveredId] : null;

  return (
    <div
      className="relative w-full h-full overflow-hidden select-none rounded-2xl border border-[var(--wm-border)]"
      style={{ backgroundColor: oceanBg }}
    >
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="w-full h-full cursor-grab active:cursor-grabbing touch-none"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={() => {
          dragRef.current.active = false;
          setHoveredId(null);
        }}
        onWheel={handleWheel}
      >
        <g transform={`translate(${WIDTH / 2 + pan.x}, ${HEIGHT / 2 + pan.y}) scale(${zoom}) translate(${-WIDTH / 2}, ${-HEIGHT / 2})`}>
          {showGraticule && (
            <path d={graticulePath} fill="none" stroke={gridStroke} strokeWidth={0.6 / zoom} />
          )}

          {features.map((f) => {
            const key = f.featureKey;
            const d = pathGen(f) || '';
            const isHovered = hoveredId === key;
            const rec = profile.countries[key];
            const fill = getCountryFill(key);
            return (
              <path
                key={key}
                d={d}
                fill={fill}
                fillOpacity={rec?.status === 'wishlist' ? 0.6 : 1}
                stroke={isHovered ? '#ffffff' : rec ? 'rgba(255,255,255,0.4)' : landStroke}
                strokeWidth={(isHovered ? 1.4 : 0.6) / zoom}
                strokeDasharray={rec?.status === 'wishlist' ? `${3 / zoom},${2 / zoom}` : undefined}
                className="transition-[fill,fill-opacity] duration-200 cursor-pointer"
                onPointerEnter={() => setHoveredId(key)}
                onPointerLeave={() => setHoveredId((prev) => (prev === key ? null : prev))}
                onClick={(e) => {
                  if (dragRef.current.moved) return;
                  e.stopPropagation();
                  onSelectCountry(key);
                }}
              />
            );
          })}

          {visibleCities.map((city) => {
            const coords = projection([city.lng, city.lat]);
            if (!coords) return null;
            const status = profile.cities[city.id];
            const r = Math.max(2, 4.5 / Math.sqrt(zoom));
            return (
              <g
                key={city.id}
                transform={`translate(${coords[0]}, ${coords[1]})`}
                className="cursor-pointer"
                onClick={(e) => {
                  if (dragRef.current.moved) return;
                  e.stopPropagation();
                  onToggleCity?.(city.id);
                }}
              >
                <title>{city.name} (click para desmarcar)</title>
                <circle r={r * 2.2} fill="transparent" />
                <circle
                  r={r}
                  fill={status === 'wishlist' ? palette.wishlist : palette.cityPin}
                  stroke="#0b121b"
                  strokeWidth={0.9 / Math.sqrt(zoom)}
                />
              </g>
            );
          })}

          {visibleAirports.map((ap) => {
            const coords = projection([ap.lng, ap.lat]);
            if (!coords) return null;
            const r = Math.max(2, 3.8 / Math.sqrt(zoom));
            return (
              <g
                key={ap.id}
                transform={`translate(${coords[0]}, ${coords[1]})`}
                className="cursor-pointer"
                onClick={(e) => {
                  if (dragRef.current.moved) return;
                  e.stopPropagation();
                  onToggleAirport?.(ap.id);
                }}
              >
                <title>{ap.iata} — {ap.city} (click para desmarcar)</title>
                <rect
                  x={-r}
                  y={-r}
                  width={r * 2}
                  height={r * 2}
                  transform="rotate(45)"
                  fill={palette.airportPin}
                  stroke="#0b121b"
                  strokeWidth={0.8 / Math.sqrt(zoom)}
                />
              </g>
            );
          })}
        </g>
      </svg>

      {/* Hover Tooltip */}
      {hoveredMeta && (
        <div
          className="pointer-events-none absolute z-20 hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium shadow-lg backdrop-blur-md bg-[var(--wm-surface)]/95 border border-[var(--wm-border)] text-[var(--wm-text)]"
          style={{
            left: Math.min(pointerPos.x + 14, 720),
            top: Math.max(pointerPos.y - 38, 12),
          }}
        >
          <span className="text-base leading-none">{hoveredMeta.flag}</span>
          <span>{language === 'es' ? hoveredMeta.nameEs : hoveredMeta.nameEn}</span>
          {hoveredRec && (
            <span
              className="w-2 h-2 rounded-full"
              style={{
                backgroundColor:
                  hoveredRec.status === 'visited'
                    ? palette.visited
                    : hoveredRec.status === 'lived'
                      ? palette.lived
                      : hoveredRec.status === 'transit'
                        ? palette.transit
                        : palette.wishlist,
              }}
            />
          )}
        </div>
      )}

      {/* Zoom controls */}
      <div className="absolute right-3 bottom-3 z-10 flex flex-col gap-1.5">
        <button
          onClick={() => setZoom((z) => Math.min(8, z * 1.35))}
          className="w-9 h-9 rounded-xl flex items-center justify-center bg-[var(--wm-surface)]/90 backdrop-blur border border-[var(--wm-border)] text-[var(--wm-text)] hover:bg-[var(--wm-surface-2)] shadow-sm transition cursor-pointer"
          aria-label="Zoom in"
        >
          <Plus className="w-4 h-4" />
        </button>
        <button
          onClick={() => setZoom((z) => Math.max(1, z / 1.35))}
          className="w-9 h-9 rounded-xl flex items-center justify-center bg-[var(--wm-surface)]/90 backdrop-blur border border-[var(--wm-border)] text-[var(--wm-text)] hover:bg-[var(--wm-surface-2)] shadow-sm transition cursor-pointer"
          aria-label="Zoom out"
        >
          <Minus className="w-4 h-4" />
        </button>
        {(zoom > 1.01 || pan.x !== 0 || pan.y !== 0) && (
          <button
            onClick={resetView}
            className="w-9 h-9 rounded-xl flex items-center justify-center bg-[var(--wm-surface)]/90 backdrop-blur border border-[var(--wm-border)] text-[var(--wm-text)] hover:bg-[var(--wm-surface-2)] shadow-sm transition cursor-pointer"
            aria-label="Reset view"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
