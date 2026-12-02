import { BLUEPRINT_DIMS } from './geometry';

function prepareCleanSvgClone(svgEl: SVGSVGElement): SVGSVGElement {
  const clone = svgEl.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
  clone.setAttribute('viewBox', `0 0 ${BLUEPRINT_DIMS.svgWidth} ${BLUEPRINT_DIMS.svgHeight}`);
  clone.setAttribute('width', String(BLUEPRINT_DIMS.svgWidth));
  clone.setAttribute('height', String(BLUEPRINT_DIMS.svgHeight));
  clone.removeAttribute('style');
  clone.removeAttribute('class');

  // Remove any active pulse/selection ring marked with data-export-exclude="true"
  const excluded = clone.querySelectorAll('[data-export-exclude="true"]');
  excluded.forEach((node) => node.remove());

  // Ensure crisp font-family declarations exist inside <defs> for standalone viewing & Blender import
  let defs = clone.querySelector('defs');
  if (!defs) {
    defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    clone.insertBefore(defs, clone.firstChild);
  }
  const styleEl = document.createElementNS('http://www.w3.org/2000/svg', 'style');
  styleEl.textContent = `
    text { font-family: "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif; }
    .mono { font-family: "JetBrains Mono", "Consolas", "Courier New", monospace; }
  `;
  defs.appendChild(styleEl);

  return clone;
}

export function serializeCleanBlueprintSvg(svgEl: SVGSVGElement): string {
  const clone = prepareCleanSvgClone(svgEl);
  const serializer = new XMLSerializer();
  const raw = serializer.serializeToString(clone);
  return `<?xml version="1.0" encoding="UTF-8"?>\n${raw}`;
}

export function downloadBlueprintSvg(svgEl: SVGSVGElement, filename = 'leang-leang-blueprint.svg'): void {
  const svgString = serializeCleanBlueprintSvg(svgEl);
  const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function downloadBlueprintPng(
  svgEl: SVGSVGElement,
  filename = 'leang-leang-blueprint-4k.png',
  scale = 2
): Promise<void> {
  const svgString = serializeCleanBlueprintSvg(svgEl);
  const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = (err) => reject(err);
      image.src = url;
    });

    const canvas = document.createElement('canvas');
    canvas.width = BLUEPRINT_DIMS.svgWidth * scale;
    canvas.height = BLUEPRINT_DIMS.svgHeight * scale;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable');

    ctx.fillStyle = '#0a192f';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    const pngBlob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error('PNG conversion failed'));
      }, 'image/png');
    });

    const pngUrl = URL.createObjectURL(pngBlob);
    const a = document.createElement('a');
    a.href = pngUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(pngUrl);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function downloadStandaloneHtml(
  svgEl: SVGSVGElement,
  markers: Array<{
    code: string;
    name: string;
    category: string;
    elevationM: number;
    positionM: { x: number; y: number };
    orientationNote: string;
    summary: string;
  }>,
  layers: Array<{ key: string; label: string; swatchColor: string }>,
  filename = 'taman-arkeologi-leang-leang-blueprint.html'
): void {
  const clone = prepareCleanSvgClone(svgEl);
  clone.setAttribute('id', 'blueprint-svg');
  clone.setAttribute('style', 'width:100%;height:100%;display:block;');
  const serializer = new XMLSerializer();
  const svgMarkup = serializer.serializeToString(clone);

  const html = `<!doctype html>
<html lang="id">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Taman Arkeologi Leang-Leang — 2D Level Design Blueprint</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{background:#0a192f;color:#e2e8f0;font-family:"Plus Jakarta Sans","Segoe UI",sans-serif;height:100vh;display:flex;flex-direction:column;overflow:hidden}
  header{height:52px;padding:0 16px;background:#0b1c36;border-bottom:1px solid #1e3a5f;display:flex;align-items:center;justify-content:space-between;gap:12px}
  h1{font-size:15px;font-weight:700;color:#fff}
  .actions{display:flex;gap:8px}
  button{cursor:pointer;border-radius:6px;padding:6px 12px;font-size:12px;font-weight:600;border:1px solid #274b7a;background:#112747;color:#e2e8f0}
  button.primary{background:#fbbf24;color:#0a192f;border-color:#fbbf24}
  main{flex:1;display:flex;min-height:0}
  aside{width:270px;background:#0d1f3a;border-right:1px solid #1e3a5f;padding:14px;overflow-y:auto;display:flex;flex-direction:column;gap:14px}
  .section-title{font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#38bdf8;margin-bottom:8px}
  .layer-item{display:flex;align-items:center;gap:8px;padding:7px 9px;border:1px solid #274b7a;background:#112747;border-radius:6px;font-size:12px;cursor:pointer;margin-bottom:6px}
  .swatch{width:10px;height:10px;border-radius:2px;flex-shrink:0}
  .stage{flex:1;position:relative;display:flex;align-items:center;justify-content:center;padding:12px;overflow:hidden}
  .popup{position:absolute;bottom:14px;left:14px;max-width:390px;background:#0d1f3af2;border:1px solid #2b5284;border-radius:8px;padding:14px;display:none;box-shadow:0 12px 30px rgba(0,0,0,.45)}
  .popup.open{display:block}
  .popup-head{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:8px}
  .popup-title{font-size:14px;font-weight:700;color:#fff}
  .popup-meta{font-size:11px;color:#93c5fd;font-family:monospace;margin-bottom:6px}
  .popup-desc{font-size:12px;color:#cbd5e1;line-height:1.45}
</style>
</head>
<body>
<header>
  <h1>Taman Arkeologi Leang-Leang — 2D Top-Down Blueprint (100m Grid)</h1>
  <div class="actions">
    <button onclick="exportSvg()">Download SVG</button>
    <button class="primary" onclick="exportPng()">Download PNG</button>
  </div>
</header>
<main>
  <aside>
    <div>
      <div class="section-title">Kontrol Layer</div>
      <div id="layer-controls"></div>
    </div>
    <div>
      <div class="section-title">Lokasi Resmi A–G</div>
      <div id="site-list"></div>
    </div>
  </aside>
  <section class="stage">
    ${svgMarkup}
    <div id="popup" class="popup">
      <div class="popup-head">
        <div id="popup-title" class="popup-title"></div>
        <button onclick="closePopup()">Tutup</button>
      </div>
      <div id="popup-meta" class="popup-meta"></div>
      <div id="popup-note" style="font-size:12px;color:#bae6fd;margin-bottom:6px"></div>
      <div id="popup-desc" class="popup-desc"></div>
    </div>
  </section>
</main>
<script>
const LAYERS = ${JSON.stringify(layers)};
const MARKERS = ${JSON.stringify(markers)};
const lc = document.getElementById('layer-controls');
LAYERS.forEach(l => {
  const lbl = document.createElement('label');
  lbl.className = 'layer-item';
  lbl.innerHTML = '<input type="checkbox" checked /> <span class="swatch" style="background:' + l.swatchColor + '"></span><span>' + l.label + '</span>';
  lbl.querySelector('input').addEventListener('change', (e) => {
    const g = document.querySelector('[data-layer="' + l.key + '"]');
    if (g) g.style.display = e.target.checked ? '' : 'none';
  });
  lc.appendChild(lbl);
});
const sl = document.getElementById('site-list');
MARKERS.forEach(m => {
  const btn = document.createElement('button');
  btn.style.cssText = 'width:100%;text-align:left;margin-bottom:5px;padding:7px 9px;';
  btn.textContent = m.code + '. ' + m.name;
  btn.onclick = () => showPopup(m.code);
  sl.appendChild(btn);
  const pin = document.querySelector('[data-testid="marker-' + m.code + '"]');
  if (pin) pin.addEventListener('click', () => showPopup(m.code));
});
function showPopup(code) {
  const m = MARKERS.find(x => x.code === code);
  if (!m) return;
  document.getElementById('popup-title').textContent = m.code + '. ' + m.name;
  document.getElementById('popup-meta').textContent = 'Pos: (' + m.positionM.x + ' m, ' + m.positionM.y + ' m) | Elev: ' + m.elevationM.toFixed(1) + ' m';
  document.getElementById('popup-note').textContent = m.orientationNote;
  document.getElementById('popup-desc').textContent = m.summary;
  document.getElementById('popup').classList.add('open');
}
function closePopup() { document.getElementById('popup').classList.remove('open'); }
function getCleanSvg() {
  const s = document.getElementById('blueprint-svg').cloneNode(true);
  s.removeAttribute('style');
  return '<?xml version="1.0" encoding="UTF-8"?>\\n' + new XMLSerializer().serializeToString(s);
}
function exportSvg() {
  const b = new Blob([getCleanSvg()], { type: 'image/svg+xml;charset=utf-8' });
  const u = URL.createObjectURL(b);
  const a = document.createElement('a'); a.href = u; a.download = 'leang-leang-blueprint.svg'; a.click(); URL.revokeObjectURL(u);
}
function exportPng() {
  const b = new Blob([getCleanSvg()], { type: 'image/svg+xml;charset=utf-8' });
  const u = URL.createObjectURL(b);
  const img = new Image();
  img.onload = () => {
    const c = document.createElement('canvas');
    c.width = ${BLUEPRINT_DIMS.svgWidth * 2}; c.height = ${BLUEPRINT_DIMS.svgHeight * 2};
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#0a192f'; ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(img, 0, 0, c.width, c.height);
    c.toBlob(pb => {
      const pu = URL.createObjectURL(pb);
      const a = document.createElement('a'); a.href = pu; a.download = 'leang-leang-blueprint-4680x2960.png'; a.click(); URL.revokeObjectURL(pu);
    }, 'image/png');
    URL.revokeObjectURL(u);
  };
  img.src = u;
}
</script>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
