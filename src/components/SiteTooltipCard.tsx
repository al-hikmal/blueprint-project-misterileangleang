import React from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { MarkerCode, SITE_MARKERS } from '../blueprint/siteData';

interface SiteTooltipCardProps {
  selectedCode: MarkerCode;
  onSelectMarker: (code: MarkerCode) => void;
  onClose: () => void;
}

export const SiteTooltipCard: React.FC<SiteTooltipCardProps> = ({
  selectedCode,
  onSelectMarker,
  onClose,
}) => {
  const index = SITE_MARKERS.findIndex((m) => m.code === selectedCode);
  const site = SITE_MARKERS[index];
  if (!site) return null;

  const prevSite = SITE_MARKERS[(index - 1 + SITE_MARKERS.length) % SITE_MARKERS.length];
  const nextSite = SITE_MARKERS[(index + 1) % SITE_MARKERS.length];
  const isCave = site.layerGroup === 'karstCaves';

  return (
    <div
      role="dialog"
      aria-label={`Detail Lokasi ${site.code}: ${site.name}`}
      data-testid="site-tooltip"
      className="w-full max-w-md bg-[#0d1f3a]/95 backdrop-blur-sm border border-[#2b5284] rounded-lg shadow-xl p-4 text-slate-100"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className={`w-8 h-8 rounded-full flex items-center justify-center font-mono text-sm font-bold shrink-0 border ${
              isCave
                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400'
                : 'bg-sky-500/15 text-sky-300 border-sky-400'
            }`}
          >
            {site.code}
          </span>
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-white leading-tight">{site.name}</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {site.category} · <span className="font-mono tabular-nums text-sky-300">{site.elevationM.toFixed(1)} mdpl</span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup detail lokasi"
          className="p-1.5 rounded text-slate-400 hover:text-white hover:bg-[#173258] transition-colors cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="mt-3 pt-3 border-t border-[#1e3a5f] space-y-2 text-xs">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono tabular-nums text-slate-300">
          <span>Koordinat X: <strong className="text-amber-300">{site.positionM.x} m</strong></span>
          <span>Koordinat Y: <strong className="text-amber-300">{site.positionM.y} m</strong></span>
        </div>
        <p className="text-sky-200 font-medium">{site.orientationNote}</p>
        <p className="text-slate-300 leading-relaxed">{site.summary}</p>
        <p className="text-slate-400 leading-relaxed">
          <strong className="text-slate-200">Catatan Level Design:</strong> {site.levelDesignNotes}
        </p>
      </div>

      <div className="mt-3 pt-2.5 border-t border-[#1e3a5f] flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onSelectMarker(prevSite.code)}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded border border-[#1e3a5f] text-slate-200 hover:border-sky-400 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          <span>{prevSite.code}. {prevSite.name.split(' ')[0]}</span>
        </button>
        <button
          type="button"
          onClick={() => onSelectMarker(nextSite.code)}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded border border-[#1e3a5f] text-slate-200 hover:border-sky-400 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>{nextSite.code}. {nextSite.name.split(' ')[0]}</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
