/* =============================================
   CremyCloud – cursor.js
   Premium magnetic cursor: gold dot + lerp ring
   ============================================= */

(function initCursor() {
  /* Skip on touch devices and reduced motion */
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (window.matchMedia('(pointer: coarse)').matches) return;

  /* ── Create DOM elements ──────────────────── */
  const dot  = document.createElement('div');
  const ring = document.createElement('div');
  dot.id  = 'cursor-dot';
  ring.id = 'cursor-ring';
  document.body.appendChild(ring);
  document.body.appendChild(dot);

  /* ── State ────────────────────────────────── */
  let mouseX = -200, mouseY = -200;
  let ringX  = -200, ringY  = -200;
  let raf;

  /* ── Track mouse ──────────────────────────── */
  document.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    dot.style.opacity  = '1';
    ring.style.opacity = '1';
  });

  /* ── Click burst ──────────────────────────── */
  document.addEventListener('mousedown', () => {
    dot.classList.add('clicking');
    ring.classList.add('clicking');
  });
  document.addEventListener('mouseup', () => {
    dot.classList.remove('clicking');
    ring.classList.remove('clicking');
  });

  /* ── Hover detection on interactive elements ─ */
  const HOVER_SELECTORS = 'a, button, [role="button"], input, textarea, select, label, .flavor-btn, .faq-q, .nav-logo, .social-link, .flavor-card, .feature-card';

  document.addEventListener('mouseover', e => {
    if (e.target.closest(HOVER_SELECTORS)) {
      ring.classList.add('hovering');
      dot.classList.add('hovering');
    }
  });
  document.addEventListener('mouseout', e => {
    if (e.target.closest(HOVER_SELECTORS)) {
      ring.classList.remove('hovering');
      dot.classList.remove('hovering');
    }
  });

  /* ── Lerp animation loop ──────────────────── */
  const EASE = 0.15; // ring lag speed

  function loop() {
    dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;

    ringX += (mouseX - ringX) * EASE;
    ringY += (mouseY - ringY) * EASE;
    ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;

    raf = requestAnimationFrame(loop);
  }
  raf = requestAnimationFrame(loop);

  /* ── Hide when cursor leaves window ──────── */
  document.addEventListener('mouseleave', () => {
    dot.style.opacity  = '0';
    ring.style.opacity = '0';
  });
  document.addEventListener('mouseenter', () => {
    dot.style.opacity  = '1';
    ring.style.opacity = '1';
  });
})();
