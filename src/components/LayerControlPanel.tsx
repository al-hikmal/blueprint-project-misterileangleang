import React from 'react';
import { Eye, EyeOff, RotateCcw } from 'lucide-react';
import { SURVEY_SPECS } from '../blueprint/geometry';
import {
  BLUEPRINT_LAYERS,
  LayerKey,
  MarkerCode,
  SITE_MARKERS,
} from '../blueprint/siteData';

interface LayerControlPanelProps {
  layers: Record<LayerKey, boolean>;
  onToggleLayer: (key: LayerKey) => void;
  onEnableAllLayers: () => void;
  selectedMarker: MarkerCode | null;
  onSelectMarker: (code: MarkerCode) => void;
}

export const LayerControlPanel: React.FC<LayerControlPanelProps> = ({
  layers,
  onToggleLayer,
  onEnableAllLayers,
  selectedMarker,
  onSelectMarker,
}) => {
  const activeCount = Object.values(layers).filter(Boolean).length;

  return (
    <aside
      aria-label="Panel Kontrol Layer dan Lokasi"
      className="w-full lg:w-[296px] shrink-0 bg-[#0d1f3a] border-b lg:border-b-0 lg:border-r border-[#1e3a5f] flex flex-col overflow-y-auto blueprint-scroll"
    >
      {/* Survey Metrics Summary */}
      <div className="px-3.5 py-3 border-b border-[#1e3a5f]">
        <h2 className="text-[11px] font-semibold tracking-wider text-sky-400 uppercase mb-2">
          Parameter Survei Kawasan
        </h2>
        <dl className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
          <div>
            <dt className="text-[11px] text-slate-400">Luas Poligon</dt>
            <dd className="font-mono tabular-nums font-semibold text-amber-300 text-xs">
              {SURVEY_SPECS.areaSqM.toLocaleString('id-ID', { minimumFractionDigits: 2 })} m²
            </dd>
          </div>
          <div>
            <dt className="text-[11px] text-slate-400">Keliling</dt>
            <dd className="font-mono tabular-nums font-semibold text-slate-100 text-xs">
              {SURVEY_SPECS.perimeterM.toLocaleString('id-ID', { minimumFractionDigits: 2 })} m
            </dd>
          </div>
          <div>
            <dt className="text-[11px] text-slate-400">Elevasi Min / Max</dt>
            <dd className="font-mono tabular-nums font-medium text-emerald-300 text-[11px]">
              {SURVEY_SPECS.elevationMinM} – {SURVEY_SPECS.elevationMaxM} m
            </dd>
          </div>
          <div>
            <dt className="text-[11px] text-slate-400">Skala Grid</dt>
            <dd className="font-mono tabular-nums font-medium text-sky-300 text-[11px]">
              100 m / 20 m
            </dd>
          </div>
        </dl>
      </div>

      {/* Interactive Layer Checkboxes */}
      <div className="px-3.5 py-3 border-b border-[#1e3a5f]">
        <div className="flex items-center justify-between gap-2 mb-2">
          <h2 className="text-[11px] font-semibold tracking-wider text-sky-400 uppercase">
            Kontrol Layer Peta ({activeCount}/{BLUEPRINT_LAYERS.length})
          </h2>
          <button
            type="button"
            onClick={onEnableAllLayers}
            className="inline-flex items-center gap-1 text-[11px] text-slate-300 hover:text-sky-300 transition-colors px-2 py-0.5 rounded border border-[#1e3a5f] hover:border-sky-500/50 whitespace-nowrap shrink-0 cursor-pointer"
            title="Aktifkan semua layer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Semua</span>
          </button>
        </div>

        <div className="space-y-1">
          {BLUEPRINT_LAYERS.map((layer) => {
            const checked = layers[layer.key];
            return (
              <label
                key={layer.key}
                className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded border transition-colors cursor-pointer ${
                  checked
                    ? 'bg-[#112747] border-[#274b7a] text-slate-100'
                    : 'bg-[#0a192f]/60 border-[#172e50] text-slate-400 hover:text-slate-200'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => onToggleLayer(layer.key)}
                  className="h-3.5 w-3.5 accent-sky-400 rounded cursor-pointer shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold leading-tight flex items-center gap-2">
                      <span
                        className="inline-block w-2.5 h-2.5 rounded-xs shrink-0"
                        style={{ backgroundColor: layer.swatchColor }}
                        aria-hidden="true"
                      />
                      <span>{layer.label}</span>
                    </span>
                    {checked ? (
                      <Eye className="w-3.5 h-3.5 text-sky-400 shrink-0" aria-hidden="true" />
                    ) : (
                      <EyeOff className="w-3.5 h-3.5 text-slate-500 shrink-0" aria-hidden="true" />
                    )}
                  </div>
                </div>
              </label>
            );
          })}
        </div>
      </div>

      {/* Site Index A-G Quick Selector */}
      <div className="px-3.5 py-3 flex-1">
        <h2 className="text-[11px] font-semibold tracking-wider text-sky-400 uppercase mb-2">
          Indeks Lokasi A–G
        </h2>
        <div className="space-y-0.5">
          {SITE_MARKERS.map((site) => {
            const isActive = selectedMarker === site.code;
            const isCave = site.layerGroup === 'karstCaves';
            return (
              <button
                key={site.code}
                type="button"
                onClick={() => onSelectMarker(site.code)}
                className={`w-full text-left px-2 py-1.5 rounded border transition-colors flex items-center gap-2.5 cursor-pointer ${
                  isActive
                    ? 'bg-amber-400/15 border-amber-400/60 text-amber-100'
                    : 'bg-transparent border-transparent hover:bg-[#112747] hover:border-[#1e3a5f] text-slate-200'
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center font-mono text-xs font-bold shrink-0 border ${
                    isActive
                      ? 'bg-amber-400 text-[#0a192f] border-amber-300'
                      : isCave
                      ? 'bg-[#0a192f] text-emerald-300 border-emerald-400/70'
                      : 'bg-[#0a192f] text-sky-300 border-sky-400/70'
                  }`}
                >
                  {site.code}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold truncate">{site.name}</div>
                  <div className="text-[10.5px] text-slate-400 font-mono tabular-nums">
                    X {site.positionM.x}m · Y {site.positionM.y}m · {site.elevationM.toFixed(1)} mdpl
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
};
