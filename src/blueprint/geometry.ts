export interface Point2D {
  x: number;
  y: number;
}

export const SURVEY_SPECS = {
  areaSqM: 60730.71,
  perimeterM: 972.15,
  elevationMinM: 28.29,
  elevationMedianM: 31.98,
  elevationMaxM: 58.72,
  gridMajorStepM: 100,
  gridMinorStepM: 20,
} as const;

/**
 * Raw polygon vertices traced directly from Image 1 (Google Earth Satellite, 1600x900 aspect)
 * with North oriented straight UP, clockwise starting from the WNW road corner.
 */
const RAW_IMAGE1_POLYGON_PX: Point2D[] = [
  { x: 504, y: 437 }, // P1: WNW road corner
  { x: 758, y: 293 }, // P2: NNW peak
  { x: 805, y: 334 }, // P3: North notch (river entry)
  { x: 933, y: 284 }, // P4: NNE peak (highest north)
  { x: 992, y: 377 }, // P5: ENE shoulder
  { x: 992, y: 466 }, // P6: East middle
  { x: 1010, y: 542 }, // P7: East-SE inflection
  { x: 1067, y: 615 }, // P8: ESE protrusion
  { x: 1059, y: 686 }, // P9: SE corner
  { x: 810, y: 747 }, // P10: South apex
  { x: 526, y: 702 }, // P11: SW road corner
];

export function polygonArea(points: readonly Point2D[]): number {
  let sum = 0;
  for (let i = 0; i < points.length; i++) {
    const curr = points[i];
    const next = points[(i + 1) % points.length];
    sum += curr.x * next.y - next.x * curr.y;
  }
  return Math.abs(sum) / 2;
}

export function polygonPerimeter(points: readonly Point2D[]): number {
  let total = 0;
  for (let i = 0; i < points.length; i++) {
    const curr = points[i];
    const next = points[(i + 1) % points.length];
    total += Math.hypot(next.x - curr.x, next.y - curr.y);
  }
  return total;
}

export function isPointInPolygon(point: Point2D, polygon: readonly Point2D[]): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].x;
    const yi = polygon[i].y;
    const xj = polygon[j].x;
    const yj = polygon[j].y;

    const intersect =
      yi > point.y !== yj > point.y &&
      point.x < ((xj - xi) * (point.y - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

/**
 * Rotates normalized BPCB board coordinates (u: left->right = N->S, v: top->bottom = E->W)
 * by 90 degrees clockwise so North faces UP (y=0) and West/Gate faces LEFT (x=0).
 */
export function rotateBoard90CW(u: number, v: number): Point2D {
  return {
    x: 1 - v,
    y: u,
  };
}

// Compute exact uniform scale from raw pixel polygon to real-world meters (60,730.71 m²)
const RAW_PIXEL_AREA = polygonArea(RAW_IMAGE1_POLYGON_PX);
export const METERS_PER_RAW_PX = Math.sqrt(SURVEY_SPECS.areaSqM / RAW_PIXEL_AREA);

const RAW_MIN_X = Math.min(...RAW_IMAGE1_POLYGON_PX.map((p) => p.x));
const RAW_MIN_Y = Math.min(...RAW_IMAGE1_POLYGON_PX.map((p) => p.y));

// Position the polygon cleanly inside the 440m x 360m map viewport
export const MAP_ORIGIN_OFFSET_M: Point2D = {
  x: 68,
  y: 52,
};

export const BOUNDARY_POLYGON_M: Point2D[] = RAW_IMAGE1_POLYGON_PX.map((p) => ({
  x: Number(((p.x - RAW_MIN_X) * METERS_PER_RAW_PX + MAP_ORIGIN_OFFSET_M.x).toFixed(2)),
  y: Number(((p.y - RAW_MIN_Y) * METERS_PER_RAW_PX + MAP_ORIGIN_OFFSET_M.y).toFixed(2)),
}));

// SVG blueprint coordinate space: 4 SVG units = 1 real meter (100 m = 400 SVG units)
export const SVG_UNITS_PER_METER = 4;

export const BLUEPRINT_DIMS = {
  mapWidthM: 440,
  mapHeightM: 370,
  legendWidthM: 145,
  totalWidthM: 585,
  totalHeightM: 370,
  svgWidth: 585 * SVG_UNITS_PER_METER, // 2340
  svgHeight: 370 * SVG_UNITS_PER_METER, // 1480
  mapSvgWidth: 440 * SVG_UNITS_PER_METER, // 1760
} as const;

export function mToSvg(meters: number): number {
  return meters * SVG_UNITS_PER_METER;
}

export function pointToSvg(p: Point2D): Point2D {
  return {
    x: p.x * SVG_UNITS_PER_METER,
    y: p.y * SVG_UNITS_PER_METER,
  };
}

export function pointsToSvgString(points: readonly Point2D[]): string {
  return points
    .map((p) => `${(p.x * SVG_UNITS_PER_METER).toFixed(1)},${(p.y * SVG_UNITS_PER_METER).toFixed(1)}`)
    .join(' ');
}

export function pathPointsToSvgD(points: readonly Point2D[], closed = false): string {
  if (points.length === 0) return '';
  const cmds = points.map((p, idx) => {
    const sx = (p.x * SVG_UNITS_PER_METER).toFixed(1);
    const sy = (p.y * SVG_UNITS_PER_METER).toFixed(1);
    return `${idx === 0 ? 'M' : 'L'} ${sx} ${sy}`;
  });
  if (closed) cmds.push('Z');
  return cmds.join(' ');
}
