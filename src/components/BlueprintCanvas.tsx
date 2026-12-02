import React from 'react';
import {
  BLUEPRINT_DIMS,
  BOUNDARY_POLYGON_M,
  Point2D,
  SURVEY_SPECS,
  mToSvg,
  pathPointsToSvgD,
  pointToSvg,
  pointsToSvgString,
} from '../blueprint/geometry';
import {
  BRIDGE_SPAN_M,
  BUILDING_FOOTPRINTS,
  ENTRY_PLAZA_M,
  KARST_BOULDERS_D_M,
  KARST_CLIFF_ZONES_M,
  KARST_GARDEN_ZONE_D_M,
  LayerKey,
  MAIN_GATE_M,
  MAIN_ROAD_POINTS_M,
  MASJID_REF_M,
  MarkerCode,
  RIVER_CENTERLINE_M,
  SITE_MARKERS,
  SOUTH_ROAD_BRANCH_M,
  SiteMarker,
  TRAIL_PATHS_M,
} from '../blueprint/siteData';

interface BlueprintCanvasProps {
  svgRef: React.RefObject<SVGSVGElement | null>;
  layers: Record<LayerKey, boolean>;
  selectedMarker: MarkerCode | null;
  onSelectMarker: (code: MarkerCode) => void;
  onHoverCoords?: (coords: Point2D | null) => void;
}

function buildSmoothRiverPathD(pts: readonly Point2D[]): string {
  if (pts.length < 2) return '';
  const svgPts = pts.map(pointToSvg);
  let d = `M ${svgPts[0].x.toFixed(1)} ${svgPts[0].y.toFixed(1)}`;
  for (let i = 1; i < svgPts.length - 1; i++) {
    const midX = (svgPts[i].x + svgPts[i + 1].x) / 2;
    const midY = (svgPts[i].y + svgPts[i + 1].y) / 2;
    d += ` Q ${svgPts[i].x.toFixed(1)} ${svgPts[i].y.toFixed(1)}, ${midX.toFixed(1)} ${midY.toFixed(1)}`;
  }
  const last = svgPts[svgPts.length - 1];
  d += ` L ${last.x.toFixed(1)} ${last.y.toFixed(1)}`;
  return d;
}

export const BlueprintCanvas: React.FC<BlueprintCanvasProps> = ({
  svgRef,
  layers,
  selectedMarker,
  onSelectMarker,
  onHoverCoords,
}) => {
  const mapW = BLUEPRINT_DIMS.mapSvgWidth; // 1760 (440 m)
  const totalW = BLUEPRINT_DIMS.svgWidth; // 2340 (585 m)
  const totalH = BLUEPRINT_DIMS.svgHeight; // 1480 (370 m)

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!onHoverCoords || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const svgX = ((e.clientX - rect.left) / rect.width) * totalW;
    const svgY = ((e.clientY - rect.top) / rect.height) * totalH;
    const mx = svgX / 4;
    const my = svgY / 4;
    if (mx >= 0 && mx <= BLUEPRINT_DIMS.mapWidthM && my >= 0 && my <= BLUEPRINT_DIMS.mapHeightM) {
      onHoverCoords({ x: Number(mx.toFixed(1)), y: Number(my.toFixed(1)) });
    } else {
      onHoverCoords(null);
    }
  };

  // Generate grid lines (every 20m minor, every 100m major)
  const verticalGridLines: number[] = [];
  for (let m = 0; m <= BLUEPRINT_DIMS.mapWidthM; m += SURVEY_SPECS.gridMinorStepM) {
    verticalGridLines.push(m);
  }
  const horizontalGridLines: number[] = [];
  for (let m = 0; m <= BLUEPRINT_DIMS.mapHeightM; m += SURVEY_SPECS.gridMinorStepM) {
    horizontalGridLines.push(m);
  }

  const riverD = buildSmoothRiverPathD(RIVER_CENTERLINE_M);
  const roadD = buildSmoothRiverPathD(MAIN_ROAD_POINTS_M);
  const southRoadD = buildSmoothRiverPathD(SOUTH_ROAD_BRANCH_M);

  // Legend panel origin X (inside SVG, right side)
  const legendX = mapW + 24; // 1784
  const legendW = totalW - legendX - 24; // 532

  return (
    <svg
      ref={svgRef}
      data-testid="blueprint-svg"
      viewBox={`0 0 ${totalW} ${totalH}`}
      className="w-full h-full select-none"
      onMouseMove={handleMouseMove}
      onMouseLeave={() => onHoverCoords?.(null)}
      role="img"
      aria-label="Blueprint 2D Top-Down Taman Arkeologi Leang-Leang, Maros"
    >
      <defs>
        {/* Subtle diagonal karst cliff hatch pattern */}
        <pattern
          id="karstHatch"
          width="16"
          height="16"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(35)"
        >
          <line x1="0" y1="0" x2="0" y2="16" stroke="#34d399" strokeOpacity="0.22" strokeWidth="1.4" />
        </pattern>

        {/* Subtle blueprint dot pattern inside polygon */}
        <pattern id="parkZoneFill" width="24" height="24" patternUnits="userSpaceOnUse">
          <circle cx="12" cy="12" r="0.9" fill="#38bdf8" fillOpacity="0.18" />
        </pattern>

        {/* River ripple pattern */}
        <pattern id="waterHatch" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(-25)">
          <line x1="0" y1="9" x2="18" y2="9" stroke="#7dd3fc" strokeOpacity="0.25" strokeWidth="1.2" />
        </pattern>

        <clipPath id="mapViewportClip">
          <rect x="20" y="20" width={mapW - 20} height={totalH - 40} />
        </clipPath>
      </defs>

      {/* Deep Technical Blueprint Background (#0a192f) */}
      <rect x="0" y="0" width={totalW} height={totalH} fill="#0a192f" />

      {/* Outer CAD Drawing Border */}
      <rect
        x="16"
        y="16"
        width={totalW - 32}
        height={totalH - 32}
        fill="none"
        stroke="#1e3a5f"
        strokeWidth="2.5"
      />
      <rect
        x="22"
        y="22"
        width={mapW - 22}
        height={totalH - 44}
        fill="#0b1d36"
        stroke="#274b7a"
        strokeWidth="1.5"
      />

      {/* ============================================================
          LAYER 1: METER COORDINATE GRID & 100m SCALE BAR
      ============================================================ */}
      {layers.grid && (
        <g data-layer="grid" clipPath="url(#mapViewportClip)" pointerEvents="none">
          {verticalGridLines.map((m) => {
            const x = mToSvg(m);
            const isMajor = m % SURVEY_SPECS.gridMajorStepM === 0;
            return (
              <g key={`vx-${m}`}>
                <line
                  x1={x}
                  y1={22}
                  x2={x}
                  y2={totalH - 22}
                  stroke={isMajor ? '#2b5284' : '#152d4e'}
                  strokeWidth={isMajor ? 1.4 : 0.75}
                  strokeDasharray={isMajor ? undefined : '4 4'}
                />
                {isMajor && m > 0 && m < BLUEPRINT_DIMS.mapWidthM && (
                  <text
                    x={x + 6}
                    y={44}
                    fill="#60a5fa"
                    fontSize="15"
                    className="mono"
                    opacity="0.85"
                  >
                    {m}m
                  </text>
                )}
              </g>
            );
          })}

          {horizontalGridLines.map((m) => {
            const y = mToSvg(m);
            const isMajor = m % SURVEY_SPECS.gridMajorStepM === 0;
            return (
              <g key={`hy-${m}`}>
                <line
                  x1={22}
                  y1={y}
                  x2={mapW}
                  y2={y}
                  stroke={isMajor ? '#2b5284' : '#152d4e'}
                  strokeWidth={isMajor ? 1.4 : 0.75}
                  strokeDasharray={isMajor ? undefined : '4 4'}
                />
                {isMajor && m > 0 && m < BLUEPRINT_DIMS.mapHeightM && (
                  <text
                    x={32}
                    y={y - 7}
                    fill="#60a5fa"
                    fontSize="15"
                    className="mono"
                    opacity="0.85"
                  >
                    {m}m
                  </text>
                )}
              </g>
            );
          })}

          {/* Precision 100 m Real-Scale Bar at Bottom-Right of Map Canvas */}
          <g transform={`translate(${mToSvg(318)}, ${mToSvg(342)})`}>
            <rect
              x="-18"
              y="-34"
              width={mToSvg(100) + 36}
              height="68"
              rx="4"
              fill="#0a192f"
              fillOpacity="0.92"
              stroke="#2b5284"
              strokeWidth="1.2"
            />
            <text x="0" y="-12" fill="#93c5fd" fontSize="14" fontWeight="600" className="mono">
              SKALA METER PRESISI (1 GRID BESAR = 100 m)
            </text>
            {/* Alternating black/cyan CAD scale bar segments: 0-25-50-100m */}
            <rect x="0" y="0" width={mToSvg(25)} height="12" fill="#38bdf8" stroke="#e2e8f0" strokeWidth="1" />
            <rect x={mToSvg(25)} y="0" width={mToSvg(25)} height="12" fill="#0f294a" stroke="#e2e8f0" strokeWidth="1" />
            <rect x={mToSvg(50)} y="0" width={mToSvg(50)} height="12" fill="#38bdf8" stroke="#e2e8f0" strokeWidth="1" />
            <text x="0" y="28" fill="#e2e8f0" fontSize="14" fontWeight="600" className="mono">
              0 m
            </text>
            <text x={mToSvg(50)} y="28" fill="#e2e8f0" fontSize="14" textAnchor="middle" className="mono">
              50 m
            </text>
            <text x={mToSvg(100)} y="28" fill="#fbbf24" fontSize="15" fontWeight="700" textAnchor="end" className="mono">
              100 m
            </text>
          </g>
        </g>
      )}

      {/* ============================================================
          EXTERNAL CONTEXT: HIGHWAY & MASJID JAMI NURUL AMIEN (IMAGE 1)
      ============================================================ */}
      <g data-layer="context-road" clipPath="url(#mapViewportClip)" pointerEvents="none">
        {/* Main Road Asphalt Ribbon (West side) */}
        <path
          d={roadD}
          fill="none"
          stroke="#1e3a5f"
          strokeWidth="44"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={roadD}
          fill="none"
          stroke="#64748b"
          strokeWidth="2"
          strokeDasharray="14 10"
          opacity="0.7"
        />
        {/* Secondary South Road */}
        <path
          d={southRoadD}
          fill="none"
          stroke="#193254"
          strokeWidth="26"
          strokeLinecap="round"
        />
        <path
          d={southRoadD}
          fill="none"
          stroke="#64748b"
          strokeWidth="1.5"
          strokeDasharray="10 8"
          opacity="0.5"
        />
        <text
          x={mToSvg(41)}
          y={mToSvg(114)}
          fill="#94a3b8"
          fontSize="14"
          fontWeight="600"
          transform={`rotate(-84, ${mToSvg(41)}, ${mToSvg(114)})`}
          textAnchor="middle"
          letterSpacing="1.5"
        >
          JL. POROS PAKALU RAMMANG-RAMMANG
        </text>
        <text
          x={mToSvg(154)}
          y={mToSvg(326)}
          fill="#64748b"
          fontSize="13"
          fontWeight="500"
          textAnchor="end"
        >
          Arah Jl. Kote Kampung (Selatan)
        </text>

        {/* Reference Marker: Masjid Jami Nurul Amien (from Image 1) */}
        <g transform={`translate(${mToSvg(MASJID_REF_M.x)}, ${mToSvg(MASJID_REF_M.y)})`}>
          <rect x="-14" y="-14" width="28" height="28" rx="4" fill="#0f294a" stroke="#60a5fa" strokeWidth="1.5" strokeDasharray="3 2" />
          <path d="M 0 -8 L 7 0 L 5 0 L 5 7 L -5 7 L -5 0 L -7 0 Z" fill="#60a5fa" opacity="0.85" />
          <text x="-22" y="-2" fill="#93c5fd" fontSize="13" fontWeight="600" textAnchor="end">
            Masjid Jami
          </text>
          <text x="-22" y="14" fill="#93c5fd" fontSize="13" fontWeight="600" textAnchor="end">
            Nurul Amien
          </text>
        </g>
      </g>

      {/* ============================================================
          LAYER 2: YELLOW SURVEY BOUNDARY POLYGON (IMAGE 1)
      ============================================================ */}
      {layers.boundary && (
        <g data-layer="boundary" pointerEvents="none">
          {/* Interior park tint */}
          <polygon
            points={pointsToSvgString(BOUNDARY_POLYGON_M)}
            fill="url(#parkZoneFill)"
            stroke="#fbbf24"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <polygon
            points={pointsToSvgString(BOUNDARY_POLYGON_M)}
            fill="#112a4a"
            fillOpacity="0.22"
            stroke="none"
          />

          {/* Survey Vertices */}
          {BOUNDARY_POLYGON_M.map((pt, idx) => {
            const s = pointToSvg(pt);
            return (
              <g key={`vtx-${idx}`}>
                <circle cx={s.x} cy={s.y} r="7.5" fill="#0a192f" stroke="#fbbf24" strokeWidth="2.5" />
                <circle cx={s.x} cy={s.y} r="2.5" fill="#fef08a" />
                <text
                  x={s.x + (idx === 2 ? -14 : pt.x > 250 ? 12 : -12)}
                  y={s.y + (idx === 2 ? -12 : pt.y < 100 ? -10 : 16)}
                  fill="#fcd34d"
                  fontSize="12"
                  fontWeight="600"
                  textAnchor={idx === 2 ? 'end' : pt.x > 250 ? 'start' : 'end'}
                  className="mono"
                  opacity="0.9"
                >
                  P{idx + 1}
                </text>
              </g>
            );
          })}

          {/* Boundary Survey Tag Top-Left */}
          <g transform={`translate(${mToSvg(28)}, ${mToSvg(36)})`}>
            <text x="0" y="0" fill="#fbbf24" fontSize="19" fontWeight="700" letterSpacing="0.8">
              TAMAN ARKEOLOGI LEANG-LEANG, MAROS
            </text>
            <text x="0" y="23" fill="#93c5fd" fontSize="14" className="mono">
              LUAS: 60.730,71 m² · KELILING: 972,15 m · ELEVASI: 28,29 – 58,72 m
            </text>
          </g>
        </g>
      )}

      {/* ============================================================
          LAYER 3: KARST FORMATIONS, CLIFF CONTOURS & CAVES (D, F, G)
      ============================================================ */}
      {layers.karstCaves && (
        <g data-layer="karstCaves" pointerEvents="none">
          {/* Eastern & Southern Karst Hill / Cliff Zones */}
          {KARST_CLIFF_ZONES_M.map((zone, idx) => {
            const cx = zone.points.reduce((acc, p) => acc + p.x, 0) / zone.points.length;
            const cy = zone.points.reduce((acc, p) => acc + p.y, 0) / zone.points.length;
            const innerPoints = zone.points.map((p) => ({
              x: cx + (p.x - cx) * 0.72,
              y: cy + (p.y - cy) * 0.72,
            }));
            return (
              <g key={`cliff-${idx}`}>
                <polygon
                  points={pointsToSvgString(zone.points)}
                  fill="url(#karstHatch)"
                  stroke="#34d399"
                  strokeWidth="1.6"
                  strokeDasharray="6 4"
                  opacity="0.9"
                />
                <path
                  d={pathPointsToSvgD(innerPoints, true)}
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="1.1"
                  strokeOpacity="0.45"
                  strokeDasharray="4 4"
                />
              </g>
            );
          })}

          {/* Cliff Elevation & Ridge Annotations */}
          <text
            x={mToSvg(348)}
            y={mToSvg(232)}
            fill="#6ee7b7"
            fontSize="13"
            fontWeight="700"
            textAnchor="middle"
            transform={`rotate(64, ${mToSvg(348)}, ${mToSvg(232)})`}
            letterSpacing="1.2"
          >
            TEBING KARST (MAX 58,72 m)
          </text>
          <text
            x={mToSvg(306)}
            y={mToSvg(288)}
            fill="#6ee7b7"
            fontSize="12"
            fontWeight="600"
            textAnchor="middle"
            letterSpacing="0.8"
          >
            KAKI BUKIT TENGGARA
          </text>

          {/* Expanded D. Taman Batu Zone Contour (center park to west riverbank) */}
          <polygon
            points={pointsToSvgString(KARST_GARDEN_ZONE_D_M)}
            fill="#064e3b"
            fillOpacity="0.18"
            stroke="#34d399"
            strokeWidth="1.5"
            strokeDasharray="6 4"
            opacity="0.85"
          />

          {/* D. Taman Batu Karst Outcrops */}
          {KARST_BOULDERS_D_M.map((rock, idx) => (
            <g
              key={`rock-${idx}`}
              transform={`translate(${mToSvg(rock.x)}, ${mToSvg(rock.y)}) rotate(${rock.rot})`}
            >
              <ellipse
                cx="0"
                cy="0"
                rx={mToSvg(rock.rx)}
                ry={mToSvg(rock.ry)}
                fill="#0f333c"
                stroke="#34d399"
                strokeWidth="2"
              />
              <ellipse
                cx="-2"
                cy="-2"
                rx={mToSvg(rock.rx * 0.55)}
                ry={mToSvg(rock.ry * 0.55)}
                fill="none"
                stroke="#6ee7b7"
                strokeWidth="1.1"
                strokeDasharray="3 2"
              />
            </g>
          ))}

          {/* F. Leang Petta Kere Cave Alcove Symbol (vertically aligned with E at X=326) */}
          <g transform={`translate(${mToSvg(326)}, ${mToSvg(176)})`}>
            <path
              d="M -18 -20 C 14 -20, 22 -8, 22 0 C 22 8, 14 20, -18 20"
              fill="#064e3b"
              fillOpacity="0.6"
              stroke="#34d399"
              strokeWidth="2.8"
            />
            <path
              d="M -12 -12 C 6 -12, 12 -4, 12 0 C 12 4, 6 12, -12 12"
              fill="none"
              stroke="#a7f3d0"
              strokeWidth="1.4"
              strokeDasharray="3 2"
            />
          </g>

          {/* G. Leang Pettae Cave Alcove Symbol */}
          <g transform={`translate(${mToSvg(304)}, ${mToSvg(258)})`}>
            <path
              d="M -20 -16 C -16 14, -6 22, 0 22 C 8 22, 18 14, 20 -16"
              fill="#064e3b"
              fillOpacity="0.6"
              stroke="#34d399"
              strokeWidth="2.8"
            />
            <path
              d="M -12 -10 C -10 6, -3 12, 0 12 C 5 12, 11 6, 12 -10"
              fill="none"
              stroke="#a7f3d0"
              strokeWidth="1.4"
              strokeDasharray="3 2"
            />
          </g>
        </g>
      )}

      {/* ============================================================
          LAYER 4: RIVER (SUNGAI) & BRIDGES (JEMBATAN)
      ============================================================ */}
      {layers.riverBridge && (
        <g data-layer="riverBridge" pointerEvents="none">
          {/* Outer Riparian Bank */}
          <path
            d={riverD}
            fill="none"
            stroke="#0c4a6e"
            strokeWidth="56"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.7"
          />
          {/* Water Channel */}
          <path
            d={riverD}
            fill="none"
            stroke="#0284c7"
            strokeWidth="36"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.85"
          />
          <path
            d={riverD}
            fill="none"
            stroke="url(#waterHatch)"
            strokeWidth="34"
            strokeLinecap="round"
          />
          {/* Center Streamline */}
          <path
            d={riverD}
            fill="none"
            stroke="#7dd3fc"
            strokeWidth="1.8"
            strokeDasharray="10 8"
            opacity="0.85"
          />

          {/* Flow Direction Chevrons (NE corner P4-P5 -> diagonal SW/SSW toward P10-P11) */}
          {[
            { x: 312, y: 86, rot: 128 },
            { x: 278, y: 136, rot: 120 },
            { x: 210, y: 266, rot: 121 },
          ].map((arrow, idx) => (
            <path
              key={`flow-${idx}`}
              d="M -7 -5 L 4 0 L -7 5"
              fill="none"
              stroke="#e0f2fe"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              transform={`translate(${mToSvg(arrow.x)}, ${mToSvg(arrow.y)}) rotate(${arrow.rot})`}
            />
          ))}

          {/* Single Main Bridge (Jembatan Utama) */}
          <g>
            <rect
              x={mToSvg(BRIDGE_SPAN_M.start.x)}
              y={mToSvg(BRIDGE_SPAN_M.start.y - BRIDGE_SPAN_M.widthM / 2)}
              width={mToSvg(BRIDGE_SPAN_M.end.x - BRIDGE_SPAN_M.start.x)}
              height={mToSvg(BRIDGE_SPAN_M.widthM)}
              rx="3"
              fill="#1e293b"
              stroke="#38bdf8"
              strokeWidth="2.6"
            />
            {/* Bridge Planks */}
            {Array.from({ length: 9 }).map((_, idx) => {
              const px = mToSvg(BRIDGE_SPAN_M.start.x + 3 + idx * 3.8);
              return (
                <line
                  key={`plank-${idx}`}
                  x1={px}
                  y1={mToSvg(BRIDGE_SPAN_M.start.y - BRIDGE_SPAN_M.widthM / 2)}
                  x2={px}
                  y2={mToSvg(BRIDGE_SPAN_M.start.y + BRIDGE_SPAN_M.widthM / 2)}
                  stroke="#94a3b8"
                  strokeWidth="1.2"
                />
              );
            })}
            <text
              x={mToSvg(258)}
              y={mToSvg(191)}
              fill="#0a192f"
              stroke="#0a192f"
              strokeWidth="5"
              strokeLinejoin="round"
              fontSize="13.5"
              fontWeight="700"
              textAnchor="middle"
              letterSpacing="0.8"
            >
              JEMBATAN UTAMA
            </text>
            <text
              x={mToSvg(258)}
              y={mToSvg(191)}
              fill="#e0f2fe"
              fontSize="13.5"
              fontWeight="700"
              textAnchor="middle"
              letterSpacing="0.8"
            >
              JEMBATAN UTAMA
            </text>
          </g>

          {/* River Name Label */}
          <text
            x={mToSvg(229)}
            y={mToSvg(235)}
            fill="#bae6fd"
            fontSize="14"
            fontWeight="600"
            transform={`rotate(-61, ${mToSvg(229)}, ${mToSvg(235)})`}
            textAnchor="middle"
            letterSpacing="1"
          >
            SUNGAI LEANG-LEANG
          </text>
        </g>
      )}

      {/* ============================================================
          LAYER 5: BRANCHING FOOTPATHS & CLIFF STAIRS
      ============================================================ */}
      {layers.trails && (
        <g data-layer="trails" pointerEvents="none">
          {TRAIL_PATHS_M.map((trail) => {
            if (trail.isStairs) {
              // Draw staircase steps up to F (Leang Petta Kere)
              const start = pointToSvg(trail.points[0]);
              const end = pointToSvg(trail.points[1]);
              const steps = 10;
              return (
                <g key={trail.id}>
                  <line
                    x1={start.x}
                    y1={start.y}
                    x2={end.x}
                    y2={end.y}
                    stroke="#f59e0b"
                    strokeWidth="16"
                    strokeOpacity="0.25"
                  />
                  <line
                    x1={start.x}
                    y1={start.y - 8}
                    x2={end.x}
                    y2={end.y - 8}
                    stroke="#fbbf24"
                    strokeWidth="2"
                  />
                  <line
                    x1={start.x}
                    y1={start.y + 8}
                    x2={end.x}
                    y2={end.y + 8}
                    stroke="#fbbf24"
                    strokeWidth="2"
                  />
                  {Array.from({ length: steps }).map((_, idx) => {
                    const t = (idx + 0.5) / steps;
                    const sx = start.x + (end.x - start.x) * t;
                    const sy = start.y + (end.y - start.y) * t;
                    return (
                      <line
                        key={`step-${idx}`}
                        x1={sx}
                        y1={sy - 8}
                        x2={sx}
                        y2={sy + 8}
                        stroke="#fcd34d"
                        strokeWidth="2"
                      />
                    );
                  })}
                  <text
                    x={(start.x + end.x) / 2 - 4}
                    y={start.y - 16}
                    fill="#fcd34d"
                    fontSize="12"
                    fontWeight="600"
                    textAnchor="middle"
                  >
                    Tangga Naik
                  </text>
                </g>
              );
            }

            const d = pathPointsToSvgD(trail.points);
            return (
              <g key={trail.id}>
                <path
                  d={d}
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth="11"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0.22"
                />
                <path
                  d={d}
                  fill="none"
                  stroke="#fbbf24"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray="10 6"
                />
              </g>
            );
          })}
        </g>
      )}

      {/* ============================================================
          LAYER 6: GATE, ENTRY PLAZA & ARCHITECTURAL BUILDINGS (A-C, E)
      ============================================================ */}
      {layers.buildings && (
        <g data-layer="buildings" pointerEvents="none">
          {/* Main Entrance Gate (Gerbang Utama) on West Road Boundary */}
          <g transform={`translate(${mToSvg(MAIN_GATE_M.x)}, ${mToSvg(MAIN_GATE_M.y)})`}>
            {/* Gate Pillars */}
            <rect x="-10" y="-26" width="20" height="14" rx="2" fill="#1e293b" stroke="#fbbf24" strokeWidth="2.4" />
            <rect x="-10" y="12" width="20" height="14" rx="2" fill="#1e293b" stroke="#fbbf24" strokeWidth="2.4" />
            <line x1="0" y1="-12" x2="0" y2="12" stroke="#38bdf8" strokeWidth="2" strokeDasharray="3 3" />
            <text x="-18" y="-12" fill="#fde68a" fontSize="14" fontWeight="700" textAnchor="end">
              GERBANG
            </text>
            <text x="-18" y="6" fill="#fde68a" fontSize="14" fontWeight="700" textAnchor="end">
              UTAMA
            </text>
          </g>

          {/* Entry Plaza ("Anda Di Sini") */}
          <g transform={`translate(${mToSvg(ENTRY_PLAZA_M.x)}, ${mToSvg(ENTRY_PLAZA_M.y)})`}>
            <polygon
              points="-24,-18 24,-18 30,0 24,18 -24,18 -30,0"
              fill="#172554"
              stroke="#38bdf8"
              strokeWidth="2.2"
            />
            <circle cx="0" cy="0" r="5" fill="#f43f5e" stroke="#ffffff" strokeWidth="1.5" />
            <text x="0" y="34" fill="#93c5fd" fontSize="12" fontWeight="600" textAnchor="middle">
              AREA MASUK (PLAZA)
            </text>
          </g>

          {/* Top-Down Architectural Building Footprints A, B, C, E */}
          {BUILDING_FOOTPRINTS.map((bldg) => {
            const c = pointToSvg(bldg.centerM);
            const w = mToSvg(bldg.widthM);
            const h = mToSvg(bldg.heightM);
            return (
              <g
                key={`bldg-${bldg.code}`}
                transform={`translate(${c.x}, ${c.y}) rotate(${bldg.rotationDeg})`}
              >
                {bldg.style === 'stilt-house' && (
                  <g>
                    {/* Timber Stilt Deck Base */}
                    <rect
                      x={-w / 2 - 4}
                      y={-h / 2 - 4}
                      width={w + 8}
                      height={h + 8}
                      fill="#162e4d"
                      stroke="#60a5fa"
                      strokeWidth="1.5"
                      strokeDasharray="4 2"
                    />
                    {/* Gable Roof Plan */}
                    <rect
                      x={-w / 2}
                      y={-h / 2}
                      width={w}
                      height={h}
                      fill="#1e3a5f"
                      stroke="#e2e8f0"
                      strokeWidth="2.4"
                    />
                    {/* Roof Ridge & Hip Lines */}
                    <line x1={-w / 2 + 8} y1="0" x2={w / 2 - 8} y2="0" stroke="#e2e8f0" strokeWidth="2" />
                    <line x1={-w / 2} y1={-h / 2} x2={-w / 2 + 8} y2="0" stroke="#94a3b8" strokeWidth="1.2" />
                    <line x1={-w / 2} y1={h / 2} x2={-w / 2 + 8} y2="0" stroke="#94a3b8" strokeWidth="1.2" />
                    <line x1={w / 2} y1={-h / 2} x2={w / 2 - 8} y2="0" stroke="#94a3b8" strokeWidth="1.2" />
                    <line x1={w / 2} y1={h / 2} x2={w / 2 - 8} y2="0" stroke="#94a3b8" strokeWidth="1.2" />
                  </g>
                )}

                {bldg.style === 'a-frame' && (
                  <g>
                    {/* Tall Triangular A-Frame Roof Plan */}
                    <rect
                      x={-w / 2}
                      y={-h / 2}
                      width={w}
                      height={h}
                      fill="#1e3a5f"
                      stroke="#f8fafc"
                      strokeWidth="2.6"
                    />
                    {/* Steep Triangular Gable Ridges */}
                    <polygon
                      points={`${-w / 2},${h / 2} 0,${-h / 2} ${w / 2},${h / 2}`}
                      fill="#274b7a"
                      stroke="#38bdf8"
                      strokeWidth="1.8"
                    />
                    <line x1="0" y1={-h / 2} x2="0" y2={h / 2} stroke="#f8fafc" strokeWidth="2.2" />
                  </g>
                )}

                {bldg.style === 'complex' && (
                  <g>
                    {/* L-Shaped Multi-Wing Facility Complex (Ruang Rapat, Musala, Toilet) */}
                    <path
                      d={`M ${-w / 2} ${-h / 2} H ${w / 2} V ${-h / 2 + h * 0.48} H ${-w / 2 + w * 0.42} V ${h / 2} H ${-w / 2} Z`}
                      fill="#1e3a5f"
                      stroke="#e2e8f0"
                      strokeWidth="2.4"
                    />
                    {/* Wing dividers */}
                    <line
                      x1={0}
                      y1={-h / 2}
                      x2={0}
                      y2={-h / 2 + h * 0.48}
                      stroke="#94a3b8"
                      strokeWidth="1.4"
                      strokeDasharray="3 2"
                    />
                    <line
                      x1={-w / 2}
                      y1={0}
                      x2={-w / 2 + w * 0.42}
                      y2={0}
                      stroke="#94a3b8"
                      strokeWidth="1.4"
                      strokeDasharray="3 2"
                    />
                  </g>
                )}
              </g>
            );
          })}
        </g>
      )}

      {/* ============================================================
          INTERACTIVE LOCATION MARKERS (A - G)
      ============================================================ */}
      <g data-layer="markers">
        {SITE_MARKERS.map((marker) => {
          const isLayerVisible =
            marker.layerGroup === 'buildings' ? layers.buildings : layers.karstCaves;
          if (!isLayerVisible) return null;

          const pos = pointToSvg(marker.positionM);
          const isSelected = selectedMarker === marker.code;
          const isCave = marker.layerGroup === 'karstCaves';
          const badgeColor = isCave ? '#34d399' : '#38bdf8';

          // Offset label positions carefully so no two labels ever collide or cross the boundary
          const labelConfig: Record<
            MarkerCode,
            { dx: number; dy: number; badgeDy: number; anchor: 'start' | 'middle' | 'end'; line2?: string; line1?: string }
          > = {
            A: { dx: 0, dy: 44, badgeDy: -16, anchor: 'middle' },
            B: {
              dx: 0,
              dy: 40,
              badgeDy: -18,
              anchor: 'middle',
              line1: 'B. Pusat Informasi',
              line2: 'Gambar Prasejarah',
            },
            C: {
              dx: 28,
              dy: -16,
              badgeDy: -18,
              anchor: 'start',
              line1: 'C. Ruang Rapat,',
              line2: 'Musala & Toilet',
            },
            D: { dx: 0, dy: -130, badgeDy: -100, anchor: 'middle' },
            E: { dx: -8, dy: -50, badgeDy: -22, anchor: 'middle' },
            F: { dx: -4, dy: 42, badgeDy: -18, anchor: 'middle' },
            G: { dx: 0, dy: 46, badgeDy: -16, anchor: 'middle' },
          };
          const lc = labelConfig[marker.code];
          const primaryText = lc.line1 ?? `${marker.code}. ${marker.name}`;

          return (
            <g
              key={marker.code}
              role="button"
              tabIndex={0}
              aria-label={`Lokasi ${marker.code}: ${marker.name}`}
              data-testid={`marker-${marker.code}`}
              className="cursor-pointer focus:outline-none"
              onClick={() => onSelectMarker(marker.code)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectMarker(marker.code);
                }
              }}
            >
              {/* Active selection highlight ring (excluded from clean Blender export) */}
              {isSelected && (
                <circle
                  data-export-exclude="true"
                  cx={pos.x}
                  cy={pos.y + lc.badgeDy}
                  r="26"
                  fill="none"
                  stroke="#fbbf24"
                  strokeWidth="3"
                  strokeDasharray="6 4"
                />
              )}

              {/* Generous transparent hit area so marker clicks always register */}
              <circle cx={pos.x} cy={pos.y} r="28" fill="transparent" />
              <circle cx={pos.x} cy={pos.y + lc.badgeDy} r="22" fill="transparent" />

              {/* Callout Badge */}
              <circle
                cx={pos.x}
                cy={pos.y + lc.badgeDy}
                r="16"
                fill={isSelected ? '#fbbf24' : '#0a192f'}
                stroke={isSelected ? '#fef08a' : badgeColor}
                strokeWidth="2.6"
              />
              <text
                x={pos.x}
                y={pos.y + lc.badgeDy + 6}
                fill={isSelected ? '#0a192f' : '#ffffff'}
                fontSize="16"
                fontWeight="700"
                textAnchor="middle"
                className="mono"
              >
                {marker.code}
              </text>

              {/* Crisp Label with dark backing stroke for effortless legibility */}
              <text
                x={pos.x + lc.dx}
                y={pos.y + lc.dy}
                fill="#0a192f"
                stroke="#0a192f"
                strokeWidth="5"
                strokeLinejoin="round"
                fontSize="14.5"
                fontWeight="700"
                textAnchor={lc.anchor}
              >
                {primaryText}
              </text>
              <text
                x={pos.x + lc.dx}
                y={pos.y + lc.dy}
                fill={isSelected ? '#fde68a' : '#f1f5f9'}
                fontSize="14.5"
                fontWeight="700"
                textAnchor={lc.anchor}
              >
                {primaryText}
              </text>
              {lc.line2 && (
                <>
                  <text
                    x={pos.x + lc.dx}
                    y={pos.y + lc.dy + 17}
                    fill="#0a192f"
                    stroke="#0a192f"
                    strokeWidth="5"
                    strokeLinejoin="round"
                    fontSize="14"
                    fontWeight="600"
                    textAnchor={lc.anchor}
                  >
                    {lc.line2}
                  </text>
                  <text
                    x={pos.x + lc.dx}
                    y={pos.y + lc.dy + 17}
                    fill={isSelected ? '#fde68a' : '#cbd5e1'}
                    fontSize="14"
                    fontWeight="600"
                    textAnchor={lc.anchor}
                  >
                    {lc.line2}
                  </text>
                </>
              )}
            </g>
          );
        })}
      </g>

      {/* ============================================================
          NORTH COMPASS ROSE (TOP-RIGHT OF MAP ZONE)
      ============================================================ */}
      <g transform={`translate(${mToSvg(404)}, ${mToSvg(46)})`} aria-label="Kompas Utara">
        <circle cx="0" cy="0" r="46" fill="#0a192f" fillOpacity="0.9" stroke="#38bdf8" strokeWidth="1.6" />
        <circle cx="0" cy="0" r="36" fill="none" stroke="#1e3a5f" strokeWidth="1" strokeDasharray="3 3" />
        {/* North Red/Cyan Pointer */}
        <polygon points="0,-34 -10,4 0,-2" fill="#38bdf8" />
        <polygon points="0,-34 10,4 0,-2" fill="#bae6fd" />
        {/* South Pointer */}
        <polygon points="0,34 -8,4 0,2" fill="#1e3a5f" stroke="#64748b" strokeWidth="1" />
        <polygon points="0,34 8,4 0,2" fill="#0f294a" stroke="#64748b" strokeWidth="1" />
        {/* East/West ticks */}
        <line x1="-30" y1="0" x2="-12" y2="0" stroke="#60a5fa" strokeWidth="1.6" />
        <line x1="12" y1="0" x2="30" y2="0" stroke="#60a5fa" strokeWidth="1.6" />
        <text x="0" y="-54" fill="#fbbf24" fontSize="16" fontWeight="700" textAnchor="middle" letterSpacing="1.5">
          UTARA (N)
        </text>
        <text x="-40" y="5" fill="#94a3b8" fontSize="12" fontWeight="600" textAnchor="end">
          B
        </text>
        <text x="40" y="5" fill="#94a3b8" fontSize="12" fontWeight="600" textAnchor="start">
          T
        </text>
        <text x="0" y="60" fill="#94a3b8" fontSize="12" fontWeight="600" textAnchor="middle">
          S
        </text>
      </g>

      {/* ============================================================
          RIGHT-SIDE CAD LEGEND & SURVEY TITLE BLOCK (EXPORTED WITH MAP)
      ============================================================ */}
      <g transform={`translate(${legendX}, 22)`}>
        <rect
          x="0"
          y="0"
          width={legendW}
          height={totalH - 44}
          fill="#0c1e38"
          stroke="#274b7a"
          strokeWidth="1.8"
        />

        {/* Header Block */}
        <rect x="0" y="0" width={legendW} height="128" fill="#10284a" />
        <line x1="0" y1="128" x2={legendW} y2="128" stroke="#274b7a" strokeWidth="1.5" />
        <text x="24" y="40" fill="#38bdf8" fontSize="14" fontWeight="700" letterSpacing="1.8" className="mono">
          2D TOP-DOWN LEVEL DESIGN BLUEPRINT
        </text>
        <text x="24" y="76" fill="#f8fafc" fontSize="24" fontWeight="700">
          Taman Arkeologi Leang-Leang
        </text>
        <text x="24" y="104" fill="#94a3b8" fontSize="15">
          Kabupaten Maros, Sulawesi Selatan · BPCB Sulsel
        </text>

        {/* Survey Parameters */}
        <g transform="translate(24, 158)">
          <text x="0" y="0" fill="#fbbf24" fontSize="15" fontWeight="700" letterSpacing="1">
            DATA SURVEI &amp; KALIBRASI KOORDINAT
          </text>
          <line x1="0" y1="12" x2={legendW - 48} y2="12" stroke="#1e3a5f" strokeWidth="1" />

          {[
            ['Luas Kawasan', '60.730,71 m²'],
            ['Keliling Poligon', '972,15 m'],
            ['Rentang Elevasi', '28,29 – 58,72 m (Med. 31,98 m)'],
            ['Skala Grid Utama', '100 m × 100 m (Minor 20 m)'],
            ['Penyelarasan', 'Utara Atas · Denah 90° CCW'],
          ].map(([k, v], idx) => (
            <g key={k} transform={`translate(0, ${38 + idx * 32})`}>
              <text x="0" y="0" fill="#94a3b8" fontSize="13">
                {k}
              </text>
              <text x={legendW - 48} y="0" fill="#e2e8f0" fontSize="12.5" fontWeight="600" textAnchor="end" className="mono">
                {v}
              </text>
            </g>
          ))}
        </g>

        {/* Symbology Legend */}
        <g transform="translate(24, 380)">
          <text x="0" y="0" fill="#fbbf24" fontSize="15" fontWeight="700" letterSpacing="1">
            LEGENDA SIMBOL PETA
          </text>
          <line x1="0" y1="12" x2={legendW - 48} y2="12" stroke="#1e3a5f" strokeWidth="1" />

          {/* Symbol 1: Yellow Polygon */}
          <g transform="translate(0, 40)">
            <line x1="0" y1="0" x2="48" y2="0" stroke="#fbbf24" strokeWidth="3.5" />
            <circle cx="0" cy="0" r="4.5" fill="#0a192f" stroke="#fbbf24" strokeWidth="2" />
            <circle cx="48" cy="0" r="4.5" fill="#0a192f" stroke="#fbbf24" strokeWidth="2" />
            <text x="64" y="5" fill="#e2e8f0" fontSize="13.5">
              Batas Poligon Resmi (Google Earth)
            </text>
          </g>

          {/* Symbol 2: River & Bridge */}
          <g transform="translate(0, 78)">
            <line x1="0" y1="0" x2="48" y2="0" stroke="#0284c7" strokeWidth="12" strokeLinecap="round" />
            <rect x="18" y="-8" width="12" height="16" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.6" />
            <text x="64" y="5" fill="#e2e8f0" fontSize="13.5">
              Aliran Sungai &amp; Jembatan Penghubung
            </text>
          </g>

          {/* Symbol 3: Trails & Stairs */}
          <g transform="translate(0, 116)">
            <line x1="0" y1="0" x2="48" y2="0" stroke="#fbbf24" strokeWidth="3" strokeDasharray="8 5" />
            <text x="64" y="5" fill="#e2e8f0" fontSize="13.5">
              Jalur Setapak Bercabang &amp; Tangga Tebing
            </text>
          </g>

          {/* Symbol 4: Main Road */}
          <g transform="translate(0, 154)">
            <line x1="0" y1="0" x2="48" y2="0" stroke="#1e3a5f" strokeWidth="14" />
            <line x1="0" y1="0" x2="48" y2="0" stroke="#64748b" strokeWidth="1.5" strokeDasharray="6 4" />
            <text x="64" y="5" fill="#e2e8f0" fontSize="13.5">
              Jalan Raya Utama &amp; Gerbang Barat
            </text>
          </g>

          {/* Symbol 5: Buildings */}
          <g transform="translate(0, 192)">
            <rect x="6" y="-9" width="36" height="18" fill="#1e3a5f" stroke="#e2e8f0" strokeWidth="2" />
            <line x1="12" y1="0" x2="36" y2="0" stroke="#e2e8f0" strokeWidth="1.5" />
            <text x="64" y="5" fill="#e2e8f0" fontSize="13.5">
              Denah Atap Bangunan (A, B, C, E)
            </text>
          </g>

          {/* Symbol 6: Karst & Caves */}
          <g transform="translate(0, 230)">
            <rect x="4" y="-9" width="40" height="18" fill="url(#karstHatch)" stroke="#34d399" strokeWidth="1.6" strokeDasharray="4 2" />
            <text x="64" y="5" fill="#e2e8f0" fontSize="13.5">
              Tebing Karst, Taman Batu &amp; Ceruk Gua
            </text>
          </g>
        </g>

        {/* Official Locations A-G List */}
        <g transform="translate(24, 675)">
          <text x="0" y="0" fill="#fbbf24" fontSize="15" fontWeight="700" letterSpacing="1">
            TITIK LOKASI RESMI (A – G)
          </text>
          <line x1="0" y1="12" x2={legendW - 48} y2="12" stroke="#1e3a5f" strokeWidth="1" />

          {SITE_MARKERS.map((m: SiteMarker, idx: number) => {
            const y = 44 + idx * 94;
            const isCave = m.layerGroup === 'karstCaves';
            return (
              <g key={`leg-${m.code}`} transform={`translate(0, ${y})`}>
                <circle
                  cx="16"
                  cy="0"
                  r="14"
                  fill="#0a192f"
                  stroke={isCave ? '#34d399' : '#38bdf8'}
                  strokeWidth="2"
                />
                <text
                  x="16"
                  y="5"
                  fill="#ffffff"
                  fontSize="14"
                  fontWeight="700"
                  textAnchor="middle"
                  className="mono"
                >
                  {m.code}
                </text>
                <text x="40" y="-2" fill="#f8fafc" fontSize="14" fontWeight="700">
                  {m.name}
                </text>
                <text x="40" y="17" fill="#94a3b8" fontSize="11.5">
                  {m.orientationNote}
                </text>
                <text x="40" y="34" fill="#60a5fa" fontSize="11.5" className="mono">
                  Pos: ({m.positionM.x} m, {m.positionM.y} m) · Elev: {m.elevationM.toFixed(1)} m
                </text>
              </g>
            );
          })}
        </g>

        {/* Footer Reference Note inside Legend */}
        <g transform={`translate(24, ${totalH - 96})`}>
          <line x1="0" y1="0" x2={legendW - 48} y2="0" stroke="#1e3a5f" strokeWidth="1" />
          <text x="0" y="24" fill="#64748b" fontSize="12" className="mono">
            REF: GOOGLE EARTH SATELIT + DENAH BPCB SULSEL
          </text>
          <text x="0" y="42" fill="#64748b" fontSize="12" className="mono">
            SIAP IMPOR BLENDER BACKGROUND IMAGE (1:1 METER)
          </text>
        </g>
      </g>
    </svg>
  );
};
