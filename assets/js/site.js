const copy = document.querySelector('#copy');
const entry = document.querySelector('#bibtex code');
const label = copy.querySelector('span');
let timer;

copy.hidden = false;
copy.addEventListener('click', async () => {
  let copied = false;
  try {
    await navigator.clipboard.writeText(entry.textContent);
    copied = true;
  } catch {
    const selection = window.getSelection();
    selection.selectAllChildren(entry);
    if (document.execCommand('copy')) {
      selection.removeAllRanges();
      copied = true;
    }
  }
  label.textContent = copied ? 'Copied' : 'Text selected';
  clearTimeout(timer);
  timer = setTimeout(() => { label.textContent = 'Copy'; }, 2200);
});

// In-page image viewer: figures open in an overlay instead of navigating away.
// Without JavaScript the links still open the full-size image.
const viewer = document.createElement('dialog');
viewer.className = 'viewer';
viewer.setAttribute('aria-label', 'Image viewer');
viewer.innerHTML = `
  <div class="viewer-bar">
    <span class="viewer-title"></span>
    <button type="button" class="viewer-zoom" aria-pressed="false">Actual size</button>
    <button type="button" class="viewer-close" aria-label="Close">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>
    </button>
  </div>
  <div class="viewer-stage"><img alt=""></div>`;
document.body.append(viewer);
const stage = viewer.querySelector('.viewer-stage');
const big = stage.querySelector('img');
const zoom = viewer.querySelector('.viewer-zoom');
const title = viewer.querySelector('.viewer-title');

function setZoom(on, x = .5, y = .5) {
  viewer.classList.toggle('zoomed', on);
  zoom.setAttribute('aria-pressed', String(on));
  zoom.textContent = on ? 'Fit to screen' : 'Actual size';
  if (on) {
    stage.scrollLeft = x * stage.scrollWidth - stage.clientWidth / 2;
    stage.scrollTop = y * stage.scrollHeight - stage.clientHeight / 2;
  }
}

document.querySelectorAll('figure a[href$=".png"], figure a[href$=".jpg"], figure a[href$=".svg"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    const thumb = link.querySelector('img');
    big.src = link.href;
    big.alt = thumb ? thumb.alt : '';
    const caption = link.closest('figure')?.querySelector('figcaption strong');
    title.textContent = caption ? caption.textContent : '';
    setZoom(false);
    viewer.showModal();
  });
});

big.addEventListener('click', (event) => {
  if (viewer.classList.contains('zoomed')) { setZoom(false); return; }
  const box = big.getBoundingClientRect();
  setZoom(true, (event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height);
});
zoom.addEventListener('click', () => setZoom(!viewer.classList.contains('zoomed')));
viewer.querySelector('.viewer-close').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', (event) => { if (event.target === stage || event.target === viewer) viewer.close(); });
viewer.addEventListener('close', () => { big.removeAttribute('src'); });

// Drag to pan when zoomed in.
let drag = null;
stage.addEventListener('pointerdown', (event) => {
  if (!viewer.classList.contains('zoomed') || event.pointerType !== 'mouse') return;
  drag = { x: event.clientX, y: event.clientY, left: stage.scrollLeft, top: stage.scrollTop, moved: false };
  stage.setPointerCapture(event.pointerId);
});
stage.addEventListener('pointermove', (event) => {
  if (!drag) return;
  const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
  if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
  stage.scrollLeft = drag.left - dx;
  stage.scrollTop = drag.top - dy;
});
stage.addEventListener('pointerup', () => { if (drag?.moved) big.addEventListener('click', (e) => e.stopImmediatePropagation(), { once: true, capture: true }); drag = null; });
