import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BOUNDARY_POLYGON_M,
  SURVEY_SPECS,
  SVG_UNITS_PER_METER,
  isPointInPolygon,
  mToSvg,
  polygonArea,
  polygonPerimeter,
  rotateBoard90CW,
} from './geometry';
import {
  BRIDGE_SPAN_M,
  ENTRY_PLAZA_M,
  KARST_BOULDERS_D_M,
  MAIN_GATE_M,
  RIVER_CENTERLINE_M,
  SITE_MARKERS,
} from './siteData';

test('scaled boundary polygon matches official Google Earth area (60,730.71 m²)', () => {
  const computedArea = polygonArea(BOUNDARY_POLYGON_M);
  assert.ok(
    Math.abs(computedArea - SURVEY_SPECS.areaSqM) < 5,
    `Expected area ~${SURVEY_SPECS.areaSqM}, got ${computedArea.toFixed(2)}`
  );
});

test('scaled boundary polygon perimeter closely matches official 972.15 m measurement', () => {
  const computedPerimeter = polygonPerimeter(BOUNDARY_POLYGON_M);
  assert.ok(
    Math.abs(computedPerimeter - SURVEY_SPECS.perimeterM) < 40,
    `Expected perimeter near ${SURVEY_SPECS.perimeterM} m, got ${computedPerimeter.toFixed(2)} m`
  );
});

test('rotateBoard90CW maps North (u=0) to Top (y=0) and West/Gate (v=1) to Left (x=0)', () => {
  const north = rotateBoard90CW(0, 0.5);
  assert.equal(north.y, 0);
  const westGate = rotateBoard90CW(0.5, 1);
  assert.equal(westGate.x, 0);
  const east = rotateBoard90CW(0.5, 0);
  assert.equal(east.x, 1);
});

test('100 m real-world scale equals exactly 400 SVG units', () => {
  assert.equal(mToSvg(100), 100 * SVG_UNITS_PER_METER);
  assert.equal(mToSvg(100), 400);
});

test('all 7 official site markers A-G and entry plaza lie inside the boundary polygon', () => {
  for (const marker of SITE_MARKERS) {
    assert.equal(
      isPointInPolygon(marker.positionM, BOUNDARY_POLYGON_M),
      true,
      `Marker ${marker.code} (${marker.name}) at (${marker.positionM.x}, ${marker.positionM.y}) must lie inside boundary`
    );
  }
  assert.equal(
    isPointInPolygon(ENTRY_PLAZA_M, BOUNDARY_POLYGON_M),
    true,
    'Entry plaza must lie inside boundary'
  );
  assert.equal(
    isPointInPolygon(BRIDGE_SPAN_M.start, BOUNDARY_POLYGON_M) &&
      isPointInPolygon(BRIDGE_SPAN_M.end, BOUNDARY_POLYGON_M),
    true,
    'Main bridge must lie inside boundary'
  );
  assert.ok(MAIN_GATE_M.x < ENTRY_PLAZA_M.x, 'Main gate must sit on the western edge left of entry plaza');
});

test('river enters from NE corner (P4-P5) and exits SSW near P10-P11 with E across river aligned north of F and expanded D', () => {
  const inlet = RIVER_CENTERLINE_M[0];
  const boundaryEntry = RIVER_CENTERLINE_M[1];
  const outlet = RIVER_CENTERLINE_M[RIVER_CENTERLINE_M.length - 1];
  const markerD = SITE_MARKERS.find((m) => m.code === 'D')!;
  const markerE = SITE_MARKERS.find((m) => m.code === 'E')!;
  const markerA = SITE_MARKERS.find((m) => m.code === 'A')!;
  const markerF = SITE_MARKERS.find((m) => m.code === 'F')!;
  const markerG = SITE_MARKERS.find((m) => m.code === 'G')!;

  assert.ok(inlet.x > 315 && inlet.y < 80, 'River inlet must originate at the Northeast corner near P4-P5');
  assert.ok(boundaryEntry.x >= 315 && boundaryEntry.y <= 85, 'River must cross boundary near P4-P5');
  assert.ok(outlet.x < 200 && outlet.y > 315, 'River outlet must exit SSW between P10 and P11');
  assert.ok(markerE.positionM.x > 310, 'E. Bola Toana must sit across the river on the eastern side');
  assert.equal(markerE.positionM.x, markerF.positionM.x, 'E. Bola Toana must be vertically aligned with F. Leang Petta Kere');
  assert.ok(markerE.positionM.y < markerF.positionM.y, 'E. Bola Toana must sit north of F. Leang Petta Kere');
  assert.ok(markerA.positionM.x < 200 && markerF.positionM.x > 300 && markerG.positionM.x > 280);

  const rockXs = KARST_BOULDERS_D_M.map((r) => r.x);
  assert.ok(markerD.positionM.x >= 205, 'D. Taman Batu center must sit in central west park');
  assert.ok(Math.min(...rockXs) <= 195 && Math.max(...rockXs) >= 260, 'D. Taman Batu boulders must stretch from central park to west riverbank');
});
