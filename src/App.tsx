import React, { useRef, useState } from 'react';
import { Code2, Download, FileImage, Maximize2, ZoomIn, ZoomOut } from 'lucide-react';
import { Point2D } from './blueprint/geometry';
import {
  downloadBlueprintPng,
  downloadBlueprintSvg,
  downloadStandaloneHtml,
} from './blueprint/exporters';
import { BLUEPRINT_LAYERS, LayerKey, MarkerCode, SITE_MARKERS } from './blueprint/siteData';
import { BlueprintCanvas } from './components/BlueprintCanvas';
import { LayerControlPanel } from './components/LayerControlPanel';
import { SiteTooltipCard } from './components/SiteTooltipCard';

const INITIAL_LAYERS: Record<LayerKey, boolean> = {
  boundary: true,
  grid: true,
  riverBridge: true,
  trails: true,
  buildings: true,
  karstCaves: true,
};

export default function App() {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [layers, setLayers] = useState<Record<LayerKey, boolean>>(INITIAL_LAYERS);
  const [selectedMarker, setSelectedMarker] = useState<MarkerCode | null>(null);
  const [hoverCoords, setHoverCoords] = useState<Point2D | null>(null);
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<Point2D>({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState<boolean>(false);
  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const panOriginRef = useRef<{ clientX: number; clientY: number; panX: number; panY: number } | null>(null);

  const handleToggleLayer = (key: LayerKey) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleEnableAllLayers = () => {
    setLayers({ ...INITIAL_LAYERS });
  };

  const handleZoom = (delta: number) => {
    setZoom((prev) => Math.min(3, Math.max(0.75, Number((prev + delta).toFixed(2)))));
  };

  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Only initiate pan on primary button click outside interactive buttons/markers
    if (e.button !== 0) return;
    const target = e.target as HTMLElement;
    if (target.closest('[role="button"]') || target.closest('button')) return;
    setIsPanning(true);
    panOriginRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isPanning || !panOriginRef.current) return;
    const dx = e.clientX - panOriginRef.current.clientX;
    const dy = e.clientY - panOriginRef.current.clientY;
    setPan({
      x: panOriginRef.current.panX + dx,
      y: panOriginRef.current.panY + dy,
    });
  };

  const handlePointerUp = () => {
    setIsPanning(false);
    panOriginRef.current = null;
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (e.ctrlKey || e.metaKey || Math.abs(e.deltaY) > 0) {
      const step = e.deltaY < 0 ? 0.15 : -0.15;
      handleZoom(step);
    }
  };

  const handleDownloadSvg = () => {
    if (!svgRef.current) return;
    downloadBlueprintSvg(svgRef.current, 'taman-arkeologi-leang-leang-blueprint.svg');
    setExportStatus('File .svg siap untuk Blender');
    window.setTimeout(() => setExportStatus(null), 2500);
  };

  const handleDownloadPng = async () => {
    if (!svgRef.current) return;
    try {
      setExportStatus('Merender PNG resolusi tinggi...');
      await downloadBlueprintPng(svgRef.current, 'taman-arkeologi-leang-leang-blueprint-4680x2960.png', 2);
      setExportStatus('File .png resolusi tinggi terunduh');
      window.setTimeout(() => setExportStatus(null), 2500);
    } catch {
      setExportStatus('Gagal mengekspor PNG');
      window.setTimeout(() => setExportStatus(null), 3000);
    }
  };

  const handleDownloadHtml = () => {
    if (!svgRef.current) return;
    downloadStandaloneHtml(
      svgRef.current,
      SITE_MARKERS,
      BLUEPRINT_LAYERS,
      'taman-arkeologi-leang-leang-blueprint.html'
    );
    setExportStatus('File single-file .html interaktif terunduh');
    window.setTimeout(() => setExportStatus(null), 2500);
  };

  return (
    <div className="min-h-screen lg:h-screen flex flex-col bg-[#0a192f] text-slate-100 overflow-x-hidden">
      {/* Compact Top Blueprint Header */}
      <header className="h-14 px-4 lg:px-6 border-b border-[#1e3a5f] bg-[#0b1c36] flex items-center justify-between gap-6 shrink-0">
        <div className="min-w-0 flex items-center gap-3">
          <h1 className="text-sm sm:text-base font-bold tracking-tight text-white whitespace-nowrap truncate">
            Taman Arkeologi Leang-Leang
          </h1>
          <span className="hidden md:inline text-xs text-slate-400 whitespace-nowrap">
            Blueprint 2D Level Design · Maros
          </span>
        </div>

        {/* Live Cursor Metric Coordinate Readout */}
        <div className="hidden xl:flex items-center gap-4 text-xs font-mono tabular-nums text-slate-300">
          <span>
            Kursor:{' '}
            {hoverCoords ? (
              <strong className="text-sky-300">
                X {hoverCoords.x.toFixed(1)} m / Y {hoverCoords.y.toFixed(1)} m
              </strong>
            ) : (
              <span className="text-slate-500">Arahkan ke peta</span>
            )}
          </span>
          {exportStatus && <span className="text-amber-300 font-sans font-medium">{exportStatus}</span>}
        </div>

        {/* Export Actions (HTML5 Single-File, SVG & High-Res PNG without UI controls) */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleDownloadHtml}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded border border-[#274b7a] bg-[#112747] text-slate-200 hover:border-sky-400 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>Download HTML5</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadSvg}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded border border-sky-500/60 bg-sky-500/10 text-sky-200 hover:bg-sky-500/20 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download SVG</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadPng}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded bg-amber-400 text-[#0a192f] hover:bg-amber-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileImage className="w-3.5 h-3.5" />
            <span>Download PNG</span>
          </button>
        </div>
      </header>

      {/* Main Split Workspace: Controls Left + Interactive SVG Stage Right */}
      <main className="flex-1 flex flex-col lg:flex-row min-h-0">
        <LayerControlPanel
          layers={layers}
          onToggleLayer={handleToggleLayer}
          onEnableAllLayers={handleEnableAllLayers}
          selectedMarker={selectedMarker}
          onSelectMarker={setSelectedMarker}
        />

        {/* Blueprint Viewport Stage */}
        <section
          aria-label="Kanvas Blueprint Interaktif"
          className="relative flex-1 bg-[#0a192f] overflow-hidden flex items-center justify-center p-2 sm:p-4 min-h-[480px]"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          onWheel={handleWheel}
        >
          {/* Floating Zoom Controls (excluded from SVG/PNG export) */}
          <div className="absolute top-3 left-3 z-10 flex items-center gap-1 bg-[#0d1f3a]/90 border border-[#1e3a5f] rounded-md p-1 shadow-md">
            <button
              type="button"
              onClick={() => handleZoom(0.2)}
              aria-label="Perbesar peta"
              className="p-1.5 text-slate-300 hover:text-white hover:bg-[#173258] rounded transition-colors cursor-pointer"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <span className="px-1.5 text-xs font-mono tabular-nums text-slate-300">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => handleZoom(-0.2)}
              aria-label="Perkecil peta"
              className="p-1.5 text-slate-300 hover:text-white hover:bg-[#173258] rounded transition-colors cursor-pointer"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleResetView}
              aria-label="Reset tampilan peta"
              className="p-1.5 text-slate-300 hover:text-white hover:bg-[#173258] rounded transition-colors cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Interactive Blueprint Container */}
          <div
            className={`w-full h-full flex items-center justify-center ${
              isPanning ? 'cursor-grabbing' : 'cursor-crosshair'
            }`}
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              transformOrigin: 'center center',
              transition: isPanning ? 'none' : 'transform 120ms ease-out',
            }}
          >
            <BlueprintCanvas
              svgRef={svgRef}
              layers={layers}
              selectedMarker={selectedMarker}
              onSelectMarker={setSelectedMarker}
              onHoverCoords={setHoverCoords}
            />
          </div>

          {/* Active Location Tooltip Card (Marker A–G) */}
          {selectedMarker && (
            <div className="absolute bottom-3 left-3 z-20 max-w-[calc(100%-1.5rem)]">
              <SiteTooltipCard
                selectedCode={selectedMarker}
                onSelectMarker={setSelectedMarker}
                onClose={() => setSelectedMarker(null)}
              />
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
