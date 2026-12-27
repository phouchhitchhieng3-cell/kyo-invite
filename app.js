/* =========================================================
   k. y ō — Café x Club · Special Guest Web Link Invite
========================================================= */

const DEFAULT_INVITE = {
  to: 'Xiao ping',
  title: 'k. y ō — Café x Club',
  subtitle: 'Heavy grooves, low strobe lights & late-night pours. Step into the booth side.',
  date: 'Saturday, 24 Jan',
  time: '11:00 - 2:00',
  venue: 'k. y ō Lounge — Street 21',
  address: 'Entrance via the bronze shutter door',
  edition: 'NO. 001',
};

const SVG_NS = 'http://www.w3.org/2000/svg';

/**
 * Generates the exact 8-blade octagonal aperture mark matching the k. y ō logo.
 */
function buildApertureSvg(svgEl, { stroke = '#a8621e', strokeWidth = 5.2, outerR = 100, alphaDeg = 36 } = {}) {
  if (!svgEl) return;
  svgEl.innerHTML = '';

  const n = 8;
  const step = (2 * Math.PI) / n;
  const alpha = (alphaDeg * Math.PI) / 180;
  const innerR = outerR * (Math.cos(alpha + Math.PI / n) / Math.cos(Math.PI / n));

  const outer = [];
  const inner = [];

  for (let i = 0; i < n; i++) {
    const thetaOuter = i * step - Math.PI / 2;
    outer.push({
      x: outerR * Math.cos(thetaOuter),
      y: outerR * Math.sin(thetaOuter),
    });

    const thetaInner = thetaOuter - alpha;
    inner.push({
      x: innerR * Math.cos(thetaInner),
      y: innerR * Math.sin(thetaInner),
    });
  }

  const group = document.createElementNS(SVG_NS, 'g');
  group.setAttribute('fill', 'none');
  group.setAttribute('stroke', stroke);
  group.setAttribute('stroke-width', String(strokeWidth));
  group.setAttribute('stroke-linejoin', 'round');
  group.setAttribute('stroke-linecap', 'round');

  const outerPoly = document.createElementNS(SVG_NS, 'polygon');
  outerPoly.setAttribute('points', outer.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' '));
  outerPoly.setAttribute('class', 'aperture-blade');
  group.appendChild(outerPoly);

  for (let i = 0; i < n; i++) {
    const v = outer[i];
    const p1 = inner[i];
    const p2 = inner[(i - 1 + n) % n];

    const line = document.createElementNS(SVG_NS, 'polyline');
    line.setAttribute(
      'points',
      `${v.x.toFixed(2)},${v.y.toFixed(2)} ${p1.x.toFixed(2)},${p1.y.toFixed(2)} ${p2.x.toFixed(2)},${p2.y.toFixed(2)}`
    );
    line.setAttribute('class', 'aperture-blade');
    group.appendChild(line);
  }

  svgEl.appendChild(group);
}

buildApertureSvg(document.getElementById('heroApertureSvg'), { stroke: 'currentColor', strokeWidth: 6.2 });
buildApertureSvg(document.getElementById('portalApertureSvg'), { stroke: '#cf8538', strokeWidth: 3.4 });
buildApertureSvg(document.getElementById('miniMarkSvg'), { stroke: 'currentColor', strokeWidth: 10 });
buildApertureSvg(document.getElementById('watermarkApertureSvg'), { stroke: '#cf8538', strokeWidth: 4.5 });
buildApertureSvg(document.getElementById('dividerMarkSvg'), { stroke: '#cf8538', strokeWidth: 11 });

// =========================================================
// URL Hydration & State
// =========================================================
const state = {
  slide: 0,
  invite: { ...DEFAULT_INVITE },
};

function readUrlParams() {
  const params = new URLSearchParams(window.location.search);
  const map = ['to', 'title', 'subtitle', 'date', 'time', 'venue', 'address', 'edition'];
  map.forEach((key) => {
    const val = params.get(key);
    if (val && val.trim()) {
      state.invite[key] = val.trim();
    }
  });
}

function applyInviteData() {
  const inv = state.invite;
  document.getElementById('guestName').textContent = inv.to;
  document.getElementById('eventTitle').textContent = inv.title;
  document.getElementById('eventSubtitle').textContent = inv.subtitle;
  document.getElementById('eventDate').textContent = inv.date;
  document.getElementById('eventTime').textContent = inv.time;
  document.getElementById('eventVenue').textContent = inv.venue;
  document.getElementById('eventAddress').textContent = inv.address;
  document.getElementById('cardEdition').textContent = inv.edition;

  document.getElementById('cfgGuest').value = inv.to;
  document.getElementById('cfgTitle').value = inv.title;
  document.getElementById('cfgDate').value = inv.date;
  document.getElementById('cfgTime').value = inv.time;
  document.getElementById('cfgVenue').value = inv.venue;
  updateGeneratedUrl();
}

function buildShareUrl() {
  const url = new URL(window.location.href);
  url.search = '';
  const g = document.getElementById('cfgGuest').value.trim();
  const t = document.getElementById('cfgTitle').value.trim();
  const d = document.getElementById('cfgDate').value.trim();
  const tm = document.getElementById('cfgTime').value.trim();
  const v = document.getElementById('cfgVenue').value.trim();

  if (g && g !== DEFAULT_INVITE.to) url.searchParams.set('to', g);
  if (t && t !== DEFAULT_INVITE.title) url.searchParams.set('title', t);
  if (d && d !== DEFAULT_INVITE.date) url.searchParams.set('date', d);
  if (tm && tm !== DEFAULT_INVITE.time) url.searchParams.set('time', tm);
  if (v && v !== DEFAULT_INVITE.venue) url.searchParams.set('venue', v);
  return url.toString();
}

function updateGeneratedUrl() {
  document.getElementById('generatedUrl').value = buildShareUrl();
}

readUrlParams();
applyInviteData();

// =========================================================
// Slide Engine + Aperture Opening Motion (Logo <-> Card)
// =========================================================
const slideTrack = document.getElementById('slideTrack');
const slides = Array.from(document.querySelectorAll('.slide'));
const dots = Array.from(document.querySelectorAll('.slide-indicator .dot'));
const aperturePortal = document.getElementById('aperturePortal');
const viewport = document.getElementById('viewport');

let portalTimer = null;

function fireAperturePortal() {
  aperturePortal.classList.remove('is-firing');
  void aperturePortal.offsetWidth;
  aperturePortal.classList.add('is-firing');
  clearTimeout(portalTimer);
  portalTimer = setTimeout(() => {
    aperturePortal.classList.remove('is-firing');
  }, 1000);
}

function goToSlide(targetIndex, { withAperture = false } = {}) {
  const next = Math.max(0, Math.min(slides.length - 1, targetIndex));
  const prev = state.slide;

  if (prev === 0 && next > 0 && withAperture) {
    slides[0].classList.add('is-leaving');
    fireAperturePortal();
    setTimeout(() => {
      slides[0].classList.remove('is-leaving');
    }, 900);
  }

  state.slide = next;
  document.body.dataset.slide = String(next);
  slideTrack.style.transform = `translate3d(-${(next * 100) / slides.length}%, 0, 0)`;

  slides.forEach((s, i) => s.classList.toggle('is-active', i === next));
  dots.forEach((d, i) => d.classList.toggle('is-active', i === next));
}

document.body.dataset.slide = '0';

// Clicking the logo opens the aperture and slides straight to the special guest card
document.getElementById('logoTrigger').addEventListener('click', () => {
  goToSlide(1, { withAperture: true });
});

document.getElementById('chromeHomeBtn').addEventListener('click', () => goToSlide(0));

dots.forEach((dot) => {
  dot.addEventListener('click', () => {
    const idx = Number(dot.dataset.slide);
    goToSlide(idx, { withAperture: state.slide === 0 && idx > 0 });
  });
});

document.querySelectorAll('[data-go]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const idx = Number(btn.dataset.go);
    goToSlide(idx, { withAperture: state.slide === 0 && idx > 0 });
  });
});

// Keyboard navigation
window.addEventListener('keydown', (e) => {
  if (!document.getElementById('shareModal').hidden) {
    if (e.key === 'Escape') closeShareModal();
    return;
  }
  const tag = document.activeElement?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA') return;

  if (e.key === 'ArrowRight' || e.key === 'Enter' || e.key === ' ') {
    if (state.slide === 0) {
      e.preventDefault();
      goToSlide(1, { withAperture: true });
    }
  } else if (e.key === 'ArrowLeft') {
    goToSlide(0);
  }
});

// Pointer / Touch swipe navigation
let dragStartX = 0;
let dragStartY = 0;
let isDragging = false;
let dragDeltaX = 0;

function isInteractiveTarget(target) {
  return Boolean(target.closest('input, button, form, .modal-sheet'));
}

viewport.addEventListener('pointerdown', (e) => {
  if (isInteractiveTarget(e.target)) return;
  isDragging = true;
  dragStartX = e.clientX;
  dragStartY = e.clientY;
  dragDeltaX = 0;
  slideTrack.classList.add('is-dragging');
  viewport.classList.add('is-dragging');
});

window.addEventListener('pointermove', (e) => {
  if (!isDragging) return;
  dragDeltaX = e.clientX - dragStartX;
  const deltaY = Math.abs(e.clientY - dragStartY);
  if (deltaY > Math.abs(dragDeltaX) && Math.abs(dragDeltaX) < 16) return;

  const basePercent = -(state.slide * 100) / slides.length;
  const maxDragPx = window.innerWidth * 0.45;
  const clamped = Math.max(-maxDragPx, Math.min(maxDragPx, dragDeltaX));
  const resistance =
    (state.slide === 0 && clamped > 0) || (state.slide === slides.length - 1 && clamped < 0)
      ? 0.22
      : 1;
  const pxOffset = clamped * resistance;
  slideTrack.style.transform = `translate3d(calc(${basePercent}% + ${pxOffset}px), 0, 0)`;
});

window.addEventListener('pointerup', () => {
  if (!isDragging) return;
  isDragging = false;
  slideTrack.classList.remove('is-dragging');
  viewport.classList.remove('is-dragging');

  const threshold = Math.min(95, window.innerWidth * 0.16);
  if (dragDeltaX < -threshold && state.slide < slides.length - 1) {
    goToSlide(state.slide + 1, { withAperture: state.slide === 0 });
  } else if (dragDeltaX > threshold && state.slide > 0) {
    goToSlide(state.slide - 1);
  } else {
    goToSlide(state.slide);
  }
});

// =========================================================
// Subtle 3D Card Tilt & Specular Bronze Glare
// =========================================================
const inviteCard = document.getElementById('inviteCard');
const cardGlare = document.getElementById('cardGlare');

if (inviteCard && !window.matchMedia('(pointer: coarse)').matches) {
  inviteCard.addEventListener('mousemove', (e) => {
    const rect = inviteCard.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotY = (px - 0.5) * 9;
    const rotX = (0.5 - py) * 7;

    inviteCard.classList.add('is-tilting');
    inviteCard.style.transform = `perspective(1200px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale(1.01)`;

    if (cardGlare) {
      cardGlare.style.background = `radial-gradient(circle at ${(px * 100).toFixed(1)}% ${(py * 100).toFixed(1)}%, rgba(226, 154, 74, 0.16), transparent 52%)`;
    }
  });

  inviteCard.addEventListener('mouseleave', () => {
    inviteCard.classList.remove('is-tilting');
    inviteCard.style.transform = '';
  });
}

// =========================================================
// Customize & Share Link Modal
// =========================================================
const shareModal = document.getElementById('shareModal');

function openShareModal() {
  updateGeneratedUrl();
  shareModal.hidden = false;
}

function closeShareModal() {
  shareModal.hidden = true;
}

document.getElementById('openShareBtn').addEventListener('click', openShareModal);
document.getElementById('closeShareBtn').addEventListener('click', closeShareModal);
shareModal.addEventListener('click', (e) => {
  if (e.target === shareModal) closeShareModal();
});

['cfgGuest', 'cfgTitle', 'cfgDate', 'cfgTime', 'cfgVenue'].forEach((id) => {
  document.getElementById(id).addEventListener('input', () => {
    state.invite.to = document.getElementById('cfgGuest').value.trim() || DEFAULT_INVITE.to;
    state.invite.title = document.getElementById('cfgTitle').value.trim() || DEFAULT_INVITE.title;
    state.invite.date = document.getElementById('cfgDate').value.trim() || DEFAULT_INVITE.date;
    state.invite.time = document.getElementById('cfgTime').value.trim() || DEFAULT_INVITE.time;
    state.invite.venue = document.getElementById('cfgVenue').value.trim() || DEFAULT_INVITE.venue;

    document.getElementById('guestName').textContent = state.invite.to;
    document.getElementById('eventTitle').textContent = state.invite.title;
    document.getElementById('eventDate').textContent = state.invite.date;
    document.getElementById('eventTime').textContent = state.invite.time;
    document.getElementById('eventVenue').textContent = state.invite.venue;
    updateGeneratedUrl();
  });
});

document.getElementById('copyUrlBtn').addEventListener('click', async () => {
  const value = document.getElementById('generatedUrl').value;
  try {
    await navigator.clipboard.writeText(value);
    showToast('Invite link copied');
  } catch {
    document.getElementById('generatedUrl').select();
    document.execCommand('copy');
    showToast('Invite link copied');
  }
});

// =========================================================
// Toast Helper
// =========================================================
let toastTimer = null;
function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2400);
}
