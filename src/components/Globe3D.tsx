import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  geoOrthographic,
  geoPath,
  geoGraticule10,
  geoContains,
  geoDistance,
} from 'd3-geo';
import { Plus, Minus, Play, Pause } from 'lucide-react';
import type {
  AirportItem,
  CityItem,
  MapPalette,
  TravelProfile,
} from '../types/travel';
import { getWorldFeatures } from '../utils/worldGeo';

interface Globe3DProps {
  profile: TravelProfile;
  palette: MapPalette;
  isDark: boolean;
  showDisputed: boolean;
  showCityPins: boolean;
  showAirportPins: boolean;
  showGraticule: boolean;
  filterYear: number | null;
  cities: CityItem[];
  airports: AirportItem[];
  onSelectCountry: (numericId: string) => void;
}

export const Globe3D: React.FC<Globe3DProps> = ({
  profile,
  palette,
  isDark,
  showDisputed,
  showCityPins,
  showAirportPins,
  showGraticule,
  filterYear,
  cities,
  airports,
  onSelectCountry,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ w: 600, h: 480 });
  const [autoRotate, setAutoRotate] = useState(false);
  const [zoom, setZoom] = useState(1);
  const rotationRef = useRef<[number, number, number]>([6, -24, 0]);
  const dragRef = useRef<{
    active: boolean;
    x: number;
    y: number;
    rot: [number, number, number];
    moved: boolean;
  }>({ active: false, x: 0, y: 0, rot: [0, 0, 0], moved: false });

  const features = useMemo(() => getWorldFeatures(showDisputed), [showDisputed]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      setSize({ w: rect.width, h: rect.height });
    }
    const ro = new ResizeObserver((entries) => {
      const r = entries[0]?.contentRect;
      if (r && r.width > 0 && r.height > 0) {
        setSize({ w: r.width, h: r.height });
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    let rafId = 0;

    const render = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (canvas.width !== Math.round(size.w * dpr) || canvas.height !== Math.round(size.h * dpr)) {
        canvas.width = Math.round(size.w * dpr);
        canvas.height = Math.round(size.h * dpr);
      }
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, size.w, size.h);

      const radius = Math.min(size.w, size.h) * 0.42 * zoom;
      const cx = size.w / 2;
      const cy = size.h / 2;

      const projection = geoOrthographic()
        .scale(radius)
        .translate([cx, cy])
        .rotate(rotationRef.current)
        .clipAngle(90);

      const path = geoPath(projection, ctx);

      // Soft outer atmospheric glow
      const halo = ctx.createRadialGradient(cx, cy, radius * 0.92, cx, cy, radius * 1.18);
      if (isDark) {
        halo.addColorStop(0, 'rgba(20, 184, 166, 0.22)');
        halo.addColorStop(1, 'rgba(12, 25, 39, 0)');
      } else {
        halo.addColorStop(0, 'rgba(15, 118, 110, 0.16)');
        halo.addColorStop(1, 'rgba(213, 227, 236, 0)');
      }
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.18, 0, Math.PI * 2);
      ctx.fillStyle = halo;
      ctx.fill();

      // Ocean sphere shading
      const oceanGrad = ctx.createRadialGradient(
        cx - radius * 0.32,
        cy - radius * 0.32,
        radius * 0.1,
        cx,
        cy,
        radius
      );
      if (isDark) {
        oceanGrad.addColorStop(0, '#183450');
        oceanGrad.addColorStop(0.65, '#0e2236');
        oceanGrad.addColorStop(1, '#081420');
      } else {
        oceanGrad.addColorStop(0, '#edf5fa');
        oceanGrad.addColorStop(0.65, '#c9dfec');
        oceanGrad.addColorStop(1, '#9abbd0');
      }
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fillStyle = oceanGrad;
      ctx.fill();

      // Graticule
      if (showGraticule) {
        ctx.beginPath();
        path(geoGraticule10());
        ctx.strokeStyle = isDark ? 'rgba(148,163,184,0.14)' : 'rgba(15,23,42,0.10)';
        ctx.lineWidth = 0.6;
        ctx.stroke();
      }

      const defaultLand = isDark ? '#213347' : '#e8e6dd';
      const defaultStroke = isDark ? '#324861' : '#bdb9ab';

      // Countries
      for (const f of features) {
        const rec = profile.countries[f.featureKey];
        let fill = defaultLand;
        let alpha = 1;
        if (rec) {
          const year = rec.firstYear ?? rec.lastYear;
          const hiddenByYear = filterYear !== null && rec.status !== 'wishlist' && year && year > filterYear;
          if (!hiddenByYear) {
            if (rec.status === 'visited') fill = palette.visited;
            else if (rec.status === 'lived') fill = palette.lived;
            else if (rec.status === 'transit') fill = palette.transit;
            else if (rec.status === 'wishlist') {
              fill = palette.wishlist;
              alpha = 0.68;
            }
          }
        }
        ctx.beginPath();
        path(f);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = rec ? 'rgba(255,255,255,0.45)' : defaultStroke;
        ctx.lineWidth = 0.6;
        ctx.stroke();
      }

      // Globe center in geo coords for front-hemisphere check
      const centerGeo: [number, number] = [-rotationRef.current[0], -rotationRef.current[1]];

      // City pins
      if (showCityPins) {
        for (const city of cities) {
          const status = profile.cities[city.id];
          if (!status) continue;
          const dist = geoDistance([city.lng, city.lat], centerGeo);
          if (dist > Math.PI / 2 - 0.03) continue;
          const pt = projection([city.lng, city.lat]);
          if (!pt) continue;
          ctx.beginPath();
          ctx.arc(pt[0], pt[1], 3.8, 0, Math.PI * 2);
          ctx.fillStyle = status === 'wishlist' ? palette.wishlist : palette.cityPin;
          ctx.fill();
          ctx.strokeStyle = '#0b121b';
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
      }

      // Airport pins
      if (showAirportPins) {
        for (const ap of airports) {
          if (!profile.airports[ap.id]) continue;
          const dist = geoDistance([ap.lng, ap.lat], centerGeo);
          if (dist > Math.PI / 2 - 0.03) continue;
          const pt = projection([ap.lng, ap.lat]);
          if (!pt) continue;
          ctx.save();
          ctx.translate(pt[0], pt[1]);
          ctx.rotate(Math.PI / 4);
          ctx.fillStyle = palette.airportPin;
          ctx.strokeStyle = '#0b121b';
          ctx.lineWidth = 1;
          ctx.fillRect(-3.2, -3.2, 6.4, 6.4);
          ctx.strokeRect(-3.2, -3.2, 6.4, 6.4);
          ctx.restore();
        }
      }

      // Crisp rim stroke
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.strokeStyle = isDark ? 'rgba(148,163,184,0.22)' : 'rgba(15,23,42,0.16)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.restore();

      if (autoRotate && !dragRef.current.active) {
        rotationRef.current = [
          rotationRef.current[0] + 0.14,
          rotationRef.current[1],
          0,
        ];
      }
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [
    size,
    zoom,
    isDark,
    autoRotate,
    features,
    profile,
    palette,
    showCityPins,
    showAirportPins,
    showGraticule,
    filterYear,
    cities,
    airports,
  ]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    dragRef.current = {
      active: true,
      x: e.clientX,
      y: e.clientY,
      rot: [...rotationRef.current] as [number, number, number],
      moved: false,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      dragRef.current.moved = true;
    }
    const sens = 0.35 / zoom;
    rotationRef.current = [
      dragRef.current.rot[0] + dx * sens,
      Math.max(-80, Math.min(80, dragRef.current.rot[1] - dy * sens)),
      0,
    ];
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const wasMoved = dragRef.current.moved;
    dragRef.current.active = false;
    if (wasMoved) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const radius = Math.min(size.w, size.h) * 0.42 * zoom;
    const projection = geoOrthographic()
      .scale(radius)
      .translate([size.w / 2, size.h / 2])
      .rotate(rotationRef.current)
      .clipAngle(90);

    const inverted = projection.invert?.([px, py]);
    if (!inverted) return;
    for (const f of features) {
      if (geoContains(f, inverted)) {
        onSelectCountry(f.featureKey);
        break;
      }
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full overflow-hidden rounded-2xl border border-[var(--wm-border)]"
      style={{
        background: isDark
          ? 'radial-gradient(circle at 50% 45%, #122436 0%, #09121c 75%)'
          : 'radial-gradient(circle at 50% 45%, #edf4f8 0%, #d3e1ea 100%)',
      }}
    >
      <canvas
        ref={canvasRef}
        className="w-full h-full cursor-grab active:cursor-grabbing touch-none block"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={() => {
          dragRef.current.active = false;
        }}
        onWheel={(e) => {
          e.preventDefault();
          setZoom((z) => Math.max(0.85, Math.min(2.8, z * (e.deltaY < 0 ? 1.12 : 0.9))));
        }}
      />

      <div className="absolute right-3 bottom-3 z-10 flex flex-col gap-1.5">
        <button
          onClick={() => setAutoRotate((a) => !a)}
          className="w-9 h-9 rounded-xl flex items-center justify-center bg-[var(--wm-surface)]/90 backdrop-blur border border-[var(--wm-border)] text-[var(--wm-text)] hover:bg-[var(--wm-surface-2)] shadow-sm transition cursor-pointer"
          aria-label="Toggle auto-rotate"
        >
          {autoRotate ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
        </button>
        <button
          onClick={() => setZoom((z) => Math.min(2.8, z * 1.2))}
          className="w-9 h-9 rounded-xl flex items-center justify-center bg-[var(--wm-surface)]/90 backdrop-blur border border-[var(--wm-border)] text-[var(--wm-text)] hover:bg-[var(--wm-surface-2)] shadow-sm transition cursor-pointer"
          aria-label="Zoom in"
        >
          <Plus className="w-4 h-4" />
        </button>
        <button
          onClick={() => setZoom((z) => Math.max(0.85, z / 1.2))}
          className="w-9 h-9 rounded-xl flex items-center justify-center bg-[var(--wm-surface)]/90 backdrop-blur border border-[var(--wm-border)] text-[var(--wm-text)] hover:bg-[var(--wm-surface-2)] shadow-sm transition cursor-pointer"
          aria-label="Zoom out"
        >
          <Minus className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
