import React, { useRef, useState } from 'react';
import {
  Check,
  Crown,
  Download,
  Moon,
  Plus,
  RotateCcw,
  Sparkles,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import type { AppSettings, PaletteId, TravelProfile } from '../types/travel';
import { MAP_PALETTES } from '../config/palettes';
import { TRANSLATIONS } from '../i18n/translations';
import { APP_INFO } from '../config/features';

interface SettingsViewProps {
  profiles: TravelProfile[];
  activeProfile: TravelProfile;
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onCreateProfile: (name: string, emoji: string) => void;
  onSwitchProfile: (id: string) => void;
  onDeleteProfile: (id: string) => void;
  onExportJson: () => void;
  onImportJson: (text: string) => boolean;
  onResetProfile: () => void;
  onLoadSample: () => void;
}

const EMOJIS = ['🧭', '✈️', '🌍', '🗺️', '🎒', '🏖️', '⛰️', '🚀'];

export const SettingsView: React.FC<SettingsViewProps> = ({
  profiles,
  activeProfile,
  settings,
  onUpdateSettings,
  onCreateProfile,
  onSwitchProfile,
  onDeleteProfile,
  onExportJson,
  onImportJson,
  onResetProfile,
  onLoadSample,
}) => {
  const t = TRANSLATIONS[settings.language];
  const [newName, setNewName] = useState('');
  const [newEmoji, setNewEmoji] = useState('✈️');
  const [importMsg, setImportMsg] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onCreateProfile(newName.trim(), newEmoji);
    setNewName('');
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = onImportJson(String(reader.result || ''));
      setImportMsg(
        ok
          ? settings.language === 'es'
            ? 'Copia importada correctamente.'
            : 'Backup imported successfully.'
          : settings.language === 'es'
            ? 'Archivo JSON no válido.'
            : 'Invalid JSON file.'
      );
      setTimeout(() => setImportMsg(null), 3000);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="h-full max-w-3xl mx-auto w-full px-4 pt-4 pb-24 sm:pb-6 overflow-y-auto space-y-5">
      <h1 className="font-display text-3xl text-[var(--wm-text)]">{t.settings.title}</h1>

      {/* Profiles */}
      <div className="p-5 rounded-3xl surface-card space-y-3">
        <h2 className="text-sm font-bold text-[var(--wm-text)]">{t.settings.profiles}</h2>
        <div className="space-y-2">
          {profiles.map((p) => {
            const active = p.id === activeProfile.id;
            const count = Object.values(p.countries).filter(
              (c) => c.status === 'visited' || c.status === 'lived'
            ).length;
            return (
              <div
                key={p.id}
                onClick={() => onSwitchProfile(p.id)}
                className="flex items-center justify-between p-3 rounded-2xl border cursor-pointer transition"
                style={{
                  borderColor: active ? MAP_PALETTES[settings.palette].visited : 'var(--wm-border)',
                  backgroundColor: active ? 'var(--wm-surface-2)' : 'transparent',
                }}
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{p.avatarEmoji}</span>
                  <div>
                    <div className="text-sm font-bold text-[var(--wm-text)]">{p.name}</div>
                    <div className="text-[11px] text-[var(--wm-text-muted)]">
                      {count} {t.map.countries}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {active && (
                    <span
                      className="w-6 h-6 rounded-full flex items-center justify-center text-white"
                      style={{ backgroundColor: MAP_PALETTES[settings.palette].visited }}
                    >
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  )}
                  {profiles.length > 1 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteProfile(p.id);
                      }}
                      className="p-1.5 text-rose-500 hover:bg-rose-500/10 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <form onSubmit={handleCreate} className="flex flex-wrap gap-2 pt-2">
          <select
            value={newEmoji}
            onChange={(e) => setNewEmoji(e.target.value)}
            className="px-2 py-2 rounded-xl surface-subtle border border-[var(--wm-border)] text-base"
          >
            {EMOJIS.map((em) => (
              <option key={em} value={em}>
                {em}
              </option>
            ))}
          </select>
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder={t.settings.newProfile}
            className="flex-1 min-w-[140px] px-3 py-2 rounded-xl text-xs surface-subtle border border-[var(--wm-border)] text-[var(--wm-text)] outline-none"
          />
          <button
            type="submit"
            className="flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer"
            style={{ backgroundColor: MAP_PALETTES[settings.palette].visited }}
          >
            <Plus className="w-3.5 h-3.5" />
            {t.country.save}
          </button>
        </form>
      </div>

      {/* Appearance & Language */}
      <div className="p-5 rounded-3xl surface-card space-y-4">
        <div className="space-y-2">
          <span className="text-xs font-bold text-[var(--wm-text)]">{t.settings.appearance}</span>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'light', label: t.settings.light, icon: <Sun className="w-4 h-4" /> },
                { id: 'dark', label: t.settings.dark, icon: <Moon className="w-4 h-4" /> },
                { id: 'system', label: t.settings.system, icon: <Sparkles className="w-4 h-4" /> },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                onClick={() => onUpdateSettings({ theme: opt.id })}
                className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl border text-xs font-semibold cursor-pointer transition"
                style={{
                  borderColor:
                    settings.theme === opt.id
                      ? MAP_PALETTES[settings.palette].visited
                      : 'var(--wm-border)',
                  backgroundColor:
                    settings.theme === opt.id ? 'var(--wm-surface-2)' : 'transparent',
                  color: 'var(--wm-text)',
                }}
              >
                {opt.icon}
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <span className="text-xs font-bold text-[var(--wm-text)]">{t.settings.language}</span>
          <div className="grid grid-cols-2 gap-2">
            {(['es', 'en'] as const).map((lang) => (
              <button
                key={lang}
                onClick={() => onUpdateSettings({ language: lang })}
                className="py-2 rounded-xl border text-xs font-semibold cursor-pointer"
                style={{
                  borderColor:
                    settings.language === lang
                      ? MAP_PALETTES[settings.palette].visited
                      : 'var(--wm-border)',
                  backgroundColor:
                    settings.language === lang ? 'var(--wm-surface-2)' : 'transparent',
                  color: 'var(--wm-text)',
                }}
              >
                {lang === 'es' ? '🇪🇸 Español' : '🇬🇧 English'}
              </button>
            ))}
          </div>
        </div>

        {/* Palette */}
        <div className="space-y-2">
          <span className="text-xs font-bold text-[var(--wm-text)]">{t.settings.palette}</span>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {(Object.keys(MAP_PALETTES) as PaletteId[]).map((pid) => {
              const p = MAP_PALETTES[pid];
              const active = settings.palette === pid;
              return (
                <button
                  key={pid}
                  onClick={() => onUpdateSettings({ palette: pid })}
                  className="p-2.5 rounded-xl border text-left cursor-pointer space-y-1.5 transition"
                  style={{
                    borderColor: active ? p.visited : 'var(--wm-border)',
                    backgroundColor: active ? 'var(--wm-surface-2)' : 'transparent',
                  }}
                >
                  <div className="flex gap-1">
                    <span className="w-4 h-4 rounded-full" style={{ backgroundColor: p.visited }} />
                    <span className="w-4 h-4 rounded-full" style={{ backgroundColor: p.lived }} />
                    <span className="w-4 h-4 rounded-full" style={{ backgroundColor: p.wishlist }} />
                  </div>
                  <div className="text-[11px] font-semibold text-[var(--wm-text)] truncate">
                    {settings.language === 'es' ? p.nameEs : p.nameEn}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Map options */}
      <div className="p-5 rounded-3xl surface-card space-y-3">
        <h2 className="text-sm font-bold text-[var(--wm-text)]">{t.settings.mapOptions}</h2>
        <label className="flex items-center justify-between text-xs font-medium text-[var(--wm-text)] cursor-pointer">
          <span>{t.settings.unOnly}</span>
          <input
            type="checkbox"
            checked={settings.showUnOnly}
            onChange={(e) => onUpdateSettings({ showUnOnly: e.target.checked })}
            className="w-4 h-4 accent-teal-600"
          />
        </label>
        <label className="flex items-center justify-between text-xs font-medium text-[var(--wm-text)] cursor-pointer">
          <span>{t.settings.showDisputed}</span>
          <input
            type="checkbox"
            checked={settings.showDisputed}
            onChange={(e) => onUpdateSettings({ showDisputed: e.target.checked })}
            className="w-4 h-4 accent-teal-600"
          />
        </label>
      </div>

      {/* Pro status */}
      <div className="p-5 rounded-3xl border border-amber-500/30 bg-amber-500/10 space-y-1.5">
        <div className="flex items-center gap-2 text-sm font-bold text-amber-600 dark:text-amber-400">
          <Crown className="w-4 h-4" />
          <span>{t.settings.proSection}</span>
        </div>
        <p className="text-xs text-[var(--wm-text-muted)] leading-relaxed">{t.settings.proDesc}</p>
      </div>

      {/* Backup & data */}
      <div className="p-5 rounded-3xl surface-card space-y-3">
        <h2 className="text-sm font-bold text-[var(--wm-text)]">{t.settings.dataSection}</h2>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={onExportJson}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold surface-subtle border border-[var(--wm-border)] text-[var(--wm-text)] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            {t.settings.exportJson}
          </button>
          <button
            onClick={() => fileRef.current?.click()}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold surface-subtle border border-[var(--wm-border)] text-[var(--wm-text)] cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            {t.settings.importJson}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            onChange={handleFileImport}
            className="hidden"
          />
          <button
            onClick={onLoadSample}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold surface-subtle border border-[var(--wm-border)] text-[var(--wm-text)] cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            {t.settings.sampleData}
          </button>
          <button
            onClick={onResetProfile}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-rose-500 border border-rose-500/30 hover:bg-rose-500/10 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {t.settings.resetData}
          </button>
        </div>
        {importMsg && <p className="text-xs font-medium text-teal-500">{importMsg}</p>}
      </div>

      <div className="text-center text-[11px] text-[var(--wm-text-muted)] pb-2">
        {APP_INFO.name} v{APP_INFO.version} • {APP_INFO.packageId}
      </div>
    </div>
  );
};
