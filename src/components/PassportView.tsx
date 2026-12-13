import React, { useRef } from 'react';
import { geoNaturalEarth1, geoPath } from 'd3-geo';
import {
  Award,
  Building2,
  Compass,
  Download,
  Globe,
  Landmark,
  Layers,
  Plane,
  Share2,
  Stamp,
} from 'lucide-react';
import type { Language, MapPalette, TravelProfile } from '../types/travel';
import type { TravelStats } from '../utils/stats';
import { getWorldFeatures } from '../utils/worldGeo';
import { COUNTRY_BY_ALPHA2 } from '../data/countries';
import { TRANSLATIONS } from '../i18n/translations';

interface PassportViewProps {
  profile: TravelProfile;
  stats: TravelStats;
  palette: MapPalette;
  language: Language;
  showUnOnly: boolean;
}

const BADGE_ICON: Record<string, React.ReactNode> = {
  Stamp: <Stamp className="w-5 h-5" />,
  Compass: <Compass className="w-5 h-5" />,
  Landmark: <Landmark className="w-5 h-5" />,
  Globe: <Globe className="w-5 h-5" />,
  Layers: <Layers className="w-5 h-5" />,
  Award: <Award className="w-5 h-5" />,
  Building2: <Building2 className="w-5 h-5" />,
  Plane: <Plane className="w-5 h-5" />,
};

export const PassportView: React.FC<PassportViewProps> = ({
  profile,
  stats,
  palette,
  language,
  showUnOnly,
}) => {
  const t = TRANSLATIONS[language];
  const home = COUNTRY_BY_ALPHA2[profile.homeCountryIso];
  const cardBusyRef = useRef(false);

  const generateShareBlob = async (): Promise<Blob | null> => {
    const W = 1080;
    const H = 1350;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    // Background gradient
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#0b1523');
    bg.addColorStop(1, '#0f2336');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Border frame
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 3;
    ctx.strokeRect(48, 48, W - 96, H - 96);

    // Brand header
    ctx.fillStyle = '#5eead4';
    ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('WAYMARK • TRAVEL ATLAS', 88, 128);

    ctx.fillStyle = '#ffffff';
    ctx.font = '400 78px "Instrument Serif", Georgia, serif';
    ctx.fillText(profile.name, 88, 224);

    // Mini world map
    const projection = geoNaturalEarth1().scale(175).translate([W / 2, 540]);
    const path = geoPath(projection, ctx);
    const features = getWorldFeatures(true);
    for (const f of features) {
      const rec = profile.countries[f.featureKey];
      ctx.beginPath();
      path(f);
      if (rec?.status === 'lived') ctx.fillStyle = palette.lived;
      else if (rec?.status === 'visited') ctx.fillStyle = palette.visited;
      else if (rec?.status === 'wishlist') ctx.fillStyle = palette.wishlist;
      else ctx.fillStyle = '#1e324a';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.18)';
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }

    // Hero percentage
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 132px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`${stats.worldPct.toFixed(1)}%`, 88, 960);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 32px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(
      language === 'es' ? 'DEL MUNDO EXPLORADO' : 'OF THE WORLD EXPLORED',
      88,
      1012
    );

    // Metrics row
    const metrics = [
      { label: language === 'es' ? 'PAÍSES' : 'COUNTRIES', val: `${showUnOnly ? stats.unBeenCount : stats.beenTotal}` },
      { label: language === 'es' ? 'CONTINENTES' : 'CONTINENTS', val: `${stats.continentsVisited}/6` },
      { label: language === 'es' ? 'REGIONES' : 'REGIONS', val: `${stats.regionsVisited}` },
      { label: language === 'es' ? 'CIUDADES' : 'CITIES', val: `${stats.citiesVisited}` },
    ];
    metrics.forEach((m, i) => {
      const x = 88 + i * 230;
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 56px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(m.val, x, 1140);
      ctx.fillStyle = '#64748b';
      ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(m.label, x, 1176);
    });

    // Footer
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`waymark.travel • ${new Date().getFullYear()}`, 88, 1260);

    return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  };

  const handleDownloadCard = async () => {
    if (cardBusyRef.current) return;
    cardBusyRef.current = true;
    try {
      const blob = await generateShareBlob();
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `waymark-${profile.name.toLowerCase().replace(/\s+/g, '-')}.png`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      cardBusyRef.current = false;
    }
  };

  const handleNativeShare = async () => {
    const blob = await generateShareBlob();
    if (!blob) return;
    const file = new File([blob], 'waymark-passport.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({
        title: 'Waymark Travel Passport',
        text: `${stats.beenTotal} ${t.map.countries} (${stats.worldPct.toFixed(1)}% ${t.map.worldProgress})`,
        files: [file],
      });
    } else {
      handleDownloadCard();
    }
  };

  const countedCountries = showUnOnly ? stats.unBeenCount : stats.beenTotal;

  return (
    <div className="h-full max-w-4xl mx-auto w-full px-4 pt-4 pb-24 sm:pb-6 overflow-y-auto space-y-5">
      {/* Digital Passport Hero Card */}
      <div
        className="rounded-3xl p-6 text-white shadow-xl relative overflow-hidden"
        style={{
          background: `linear-gradient(135deg, #0b1624 0%, ${palette.visitedStroke} 100%)`,
        }}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="text-[10px] font-bold tracking-[0.25em] uppercase text-white/65">
              Waymark • {t.passport.title}
            </div>
            <h1 className="font-display text-4xl leading-none flex items-center gap-2.5 pt-1">
              <span>{profile.avatarEmoji}</span>
              <span>{profile.name}</span>
            </h1>
            <div className="text-xs text-white/75 pt-1">
              {t.passport.home}: {home?.flag} {language === 'es' ? home?.nameEs : home?.nameEn}
            </div>
          </div>
          <div className="text-right">
            <div className="text-4xl font-extrabold tracking-tight leading-none">
              {stats.worldPct.toFixed(1)}%
            </div>
            <div className="text-[11px] font-medium text-white/70 mt-1">
              {t.passport.worldVisited}
            </div>
          </div>
        </div>

        {/* Stat Strip */}
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 mt-6 pt-5 border-t border-white/15">
          <div>
            <div className="text-2xl font-extrabold leading-none">
              {countedCountries}
              <span className="text-xs font-medium text-white/60">/{stats.denominator}</span>
            </div>
            <div className="text-[10px] uppercase tracking-wider text-white/65 mt-1">
              {showUnOnly ? t.passport.unCountries : t.explore.countries}
            </div>
          </div>
          <div>
            <div className="text-2xl font-extrabold leading-none">
              {stats.continentsVisited}
              <span className="text-xs font-medium text-white/60">/6</span>
            </div>
            <div className="text-[10px] uppercase tracking-wider text-white/65 mt-1">
              {t.passport.continents}
            </div>
          </div>
          <div>
            <div className="text-2xl font-extrabold leading-none">{stats.regionsVisited}</div>
            <div className="text-[10px] uppercase tracking-wider text-white/65 mt-1">
              {t.passport.regions}
            </div>
          </div>
          <div>
            <div className="text-2xl font-extrabold leading-none">{stats.citiesVisited}</div>
            <div className="text-[10px] uppercase tracking-wider text-white/65 mt-1">
              {t.passport.cities}
            </div>
          </div>
          <div>
            <div className="text-2xl font-extrabold leading-none">{stats.airportsVisited}</div>
            <div className="text-[10px] uppercase tracking-wider text-white/65 mt-1">
              {t.passport.airports}
            </div>
          </div>
        </div>

        {/* Share Card Buttons */}
        <div className="flex flex-wrap gap-2 mt-5">
          <button
            onClick={handleDownloadCard}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-white text-slate-900 hover:bg-white/90 transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            {t.passport.downloadPng}
          </button>
          <button
            onClick={handleNativeShare}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-white/15 hover:bg-white/25 text-white border border-white/20 transition cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            {t.passport.shareNative}
          </button>
        </div>
      </div>

      {/* Continent breakdown */}
      <div className="p-5 rounded-3xl surface-card space-y-3.5">
        <h2 className="text-sm font-bold text-[var(--wm-text)]">{t.passport.byContinent}</h2>
        <div className="space-y-3">
          {stats.continentStats.map((c) => (
            <div key={c.id} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[var(--wm-text)]">
                  {language === 'es' ? c.labelEs : c.labelEn}
                </span>
                <span className="text-[var(--wm-text-muted)] font-medium">
                  {c.visited} / {c.total} ({c.pct.toFixed(0)}%)
                </span>
              </div>
              <div className="h-2 rounded-full surface-subtle overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${c.pct}%`, backgroundColor: palette.visited }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Badges */}
      <div className="p-5 rounded-3xl surface-card space-y-3.5">
        <h2 className="text-sm font-bold text-[var(--wm-text)]">{t.passport.badges}</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {stats.badges.map((badge) => (
            <div
              key={badge.id}
              className={`p-3.5 rounded-2xl border text-center space-y-1.5 transition ${
                badge.unlocked
                  ? 'border-teal-500/40 bg-teal-500/10'
                  : 'border-[var(--wm-border)] opacity-50'
              }`}
            >
              <div
                className="w-10 h-10 mx-auto rounded-2xl flex items-center justify-center"
                style={{
                  backgroundColor: badge.unlocked ? palette.visited : 'var(--wm-surface-2)',
                  color: badge.unlocked ? '#ffffff' : 'var(--wm-text-muted)',
                }}
              >
                {BADGE_ICON[badge.icon] ?? <Award className="w-5 h-5" />}
              </div>
              <div className="text-xs font-bold text-[var(--wm-text)]">
                {language === 'es' ? badge.titleEs : badge.titleEn}
              </div>
              <div className="text-[10px] text-[var(--wm-text-muted)]">
                {language === 'es' ? badge.descEs : badge.descEn}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
