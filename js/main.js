/* =============================================
   CremyCloud – main.js
   Integrates Codrops OnScrollTypographyAnimations
   via Splitting.js + GSAP ScrollTrigger
   ============================================= */

/* ── Hero image-sequence engine ──────────────── */
(function initHeroSequence() {
  /* Accessibility: respect prefers-reduced-motion */
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const canvas  = document.getElementById('hero-canvas');
  if (!canvas) return;
  const ctx     = canvas.getContext('2d');

  const TOTAL   = 80;          // frames 000–079
  const FPS     = 24;          // target playback speed
  const PREFIX  = 'hero/Ice_cream_scene_transition_1080p_202608081709_';
  const frames  = new Array(TOTAL);
  let   loaded  = 0;
  let   ready   = false;
  let   current = 0;
  let   lastTs  = 0;
  const interval = 1000 / FPS; // ~41.67 ms per frame

  /* Mark canvas as loading so CSS shimmer shows */
  canvas.classList.add('loading');

  /* Resize canvas to fill its CSS box exactly */
  function resize() {
    canvas.width  = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    if (ready) drawFrame(frames[current]);
  }
  window.addEventListener('resize', resize, { passive: true });
  resize();

  /* Draw a single Image with object-fit: cover semantics */
  function drawFrame(img) {
    if (!img || !img.complete) return;
    const cw = canvas.width, ch = canvas.height;
    const iw = img.naturalWidth, ih = img.naturalHeight;
    const scale = Math.max(cw / iw, ch / ih);
    const dw = iw * scale, dh = ih * scale;
    const dx = (cw - dw) / 2, dy = (ch - dh) / 2;
    ctx.drawImage(img, dx, dy, dw, dh);
  }

  /* Animation loop — advances frame at target FPS */
  function tick(ts) {
    if (!ready) return;
    if (ts - lastTs >= interval) {
      lastTs   = ts;
      current  = (current + 1) % TOTAL;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      drawFrame(frames[current]);
    }
    requestAnimationFrame(tick);
  }

  /* Preload all frames concurrently.
     If reduced motion: only load frame 0 as a static still. */
  const framesToLoad = reducedMotion ? 1 : TOTAL;
  for (let i = 0; i < framesToLoad; i++) {
    const img = new Image();
    const idx = i;
    /* Zero-padded index: 000, 001 … 079 */
    img.src = PREFIX + String(idx).padStart(3, '0') + '.jpg';
    img.decoding = 'async';
    img.onload = () => {
      frames[idx] = img;
      loaded++;
      /* Paint frame 0 immediately so there's no blank white flash */
      if (idx === 0) {
        canvas.classList.remove('loading');
        drawFrame(img);
      }
      /* Once ALL frames are loaded, start the animation loop */
      if (!reducedMotion && loaded === TOTAL && !ready) {
        ready = true;
        requestAnimationFrame(tick);
      }
    };
    img.onerror = () => { loaded++; }; // skip broken frames gracefully
    frames[i] = img;
  }
})();

/* Global reducedMotion for the rest of main.js */
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ── Navbar scroll ───────────────────────────── */
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
}, { passive: true });

/* ── Mobile menu ─────────────────────────────── */
const hamburger   = document.getElementById('hamburger');
const mobileMenu  = document.getElementById('mobile-menu');
hamburger.addEventListener('click', () => {
  const isOpen = mobileMenu.classList.toggle('open');
  hamburger.querySelector('i').className = isOpen ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
  hamburger.setAttribute('aria-expanded', isOpen);
});
document.querySelectorAll('#mobile-menu a').forEach(a => {
  a.addEventListener('click', () => {
    mobileMenu.classList.remove('open');
    hamburger.querySelector('i').className = 'fa-solid fa-bars';
    hamburger.setAttribute('aria-expanded', 'false');
  });
});

/* ── FAQ Accordion ───────────────────────────── */
document.querySelectorAll('.faq-q').forEach(btn => {
  btn.addEventListener('click', () => {
    const item   = btn.closest('.faq-item');
    const isOpen = item.classList.contains('open');
    document.querySelectorAll('.faq-item').forEach(i => {
      i.classList.remove('open');
      i.querySelector('.faq-q').setAttribute('aria-expanded', 'false');
    });
    if (!isOpen) {
      item.classList.add('open');
      btn.setAttribute('aria-expanded', 'true');
    }
  });
});

/* ── Scroll Reveal (non-typography elements) ─── */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.remove('hidden');
      revealObserver.unobserve(e.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach(el => {
  el.classList.add('hidden');
  revealObserver.observe(el);
});

/* ── Counter animation ───────────────────────── */
function animateCounter(el, target, suffix = '') {
  if (reducedMotion) { el.textContent = target + suffix; return; }
  let start = 0;
  const step = ts => {
    if (!start) start = ts;
    const p = Math.min((ts - start) / 1600, 1);
    el.textContent = Math.floor(p * target) + suffix;
    if (p < 1) requestAnimationFrame(step);
    else el.textContent = target + suffix;
  };
  requestAnimationFrame(step);
}
const statsObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.querySelectorAll('[data-count]').forEach(num => {
        animateCounter(num, parseInt(num.dataset.count), num.dataset.suffix || '');
      });
      statsObserver.unobserve(e.target);
    }
  });
}, { threshold: 0.4 });
const statsSection = document.getElementById('stats');
if (statsSection) statsObserver.observe(statsSection);

/* ── Hero parallax ───────────────────────────── */
window.addEventListener('scroll', () => {
  if (reducedMotion) return;
  const heroBg = document.querySelector('.hero-bg');
  if (heroBg) heroBg.style.transform = `translateY(${window.scrollY * 0.22}px)`;
}, { passive: true });

/* ── Newsletter form ─────────────────────────── */
const newsletterForm = document.getElementById('newsletter-form');
if (newsletterForm) {
  newsletterForm.addEventListener('submit', e => {
    e.preventDefault();
    const input = newsletterForm.querySelector('input[type="email"]');
    const btn   = newsletterForm.querySelector('button');
    btn.textContent = '🎉 You\'re In!';
    btn.disabled = true;
    input.value = '';
    setTimeout(() => { btn.textContent = 'Claim 20% Off'; btn.disabled = false; }, 3500);
  });
}

/* ══════════════════════════════════════════════
   CODROPS TYPOGRAPHY ANIMATIONS
   Ported from OnScrollTypographyAnimations
   (MIT licence – Codrops)
   ══════════════════════════════════════════════ */

/* Helper: wrap each char in an overflow-hidden span (for fx11/fx12) */
function wrapChars(chars) {
  chars.forEach(char => {
    const wrap = document.createElement('span');
    wrap.className = 'char-wrap';
    char.parentNode.insertBefore(wrap, char);
    wrap.appendChild(char);
  });
}

function initTypographyAnimations() {
  if (reducedMotion || !window.gsap || !window.ScrollTrigger || !window.Splitting) return;

  /* Run Splitting on every element that needs it */
  Splitting();

  const gsapST = gsap; // alias

  /* ── Effect 2 – yPercent bounce-up per char (Features heading) ── */
  document.querySelectorAll('[data-splitting][data-effect2]').forEach(title => {
    const chars = title.querySelectorAll('.char');
    gsapST.fromTo(chars,
      { willChange: 'opacity, transform', opacity: 0, yPercent: 120, scaleY: 2.3, scaleX: 0.7, transformOrigin: '50% 0%' },
      {
        duration: 1, ease: 'back.inOut(2)', opacity: 1,
        yPercent: 0, scaleY: 1, scaleX: 1, stagger: 0.03,
        scrollTrigger: {
          trigger: title, start: 'center bottom+=50%',
          end: 'bottom top+=40%', scrub: true
        }
      }
    );
  });

  /* ── Effect 3 – scaleY flip-up (FAQ heading) ── */
  document.querySelectorAll('[data-splitting][data-effect3]').forEach(title => {
    const chars = title.querySelectorAll('.char');
    gsapST.fromTo(chars,
      { willChange: 'transform', transformOrigin: '50% 0%', scaleY: 0 },
      {
        ease: 'back', opacity: 1, scaleY: 1, yPercent: 0, stagger: 0.03,
        scrollTrigger: {
          trigger: title, start: 'center bottom-=5%',
          end: 'top top-=20%', scrub: true
        }
      }
    );
  });

  /* ── Effect 6 – 3D rotationX per char (Why heading) ── */
  document.querySelectorAll('[data-splitting][data-effect6]').forEach(title => {
    title.querySelectorAll('.word').forEach(word => {
      const chars = word.querySelectorAll('.char');
      chars.forEach(c => gsapST.set(c.parentNode, { perspective: 2000 }));
      gsapST.fromTo(chars,
        { willChange: 'opacity, transform', opacity: 0, rotationX: -90, yPercent: 50 },
        {
          ease: 'power1.inOut', opacity: 1, rotationX: 0, yPercent: 0,
          stagger: { each: 0.03, from: 0 },
          scrollTrigger: {
            trigger: word, start: 'center bottom+=40%',
            end: 'bottom center-=30%', scrub: 0.9
          }
        }
      );
    });
  });

  /* ── Effect 8 – scramble decode (Testimonials heading) ── */
  const glyphs = 'abcdefghijklmnopqrstuvwxyz!@#$%^&*-_+=;:<>,';
  document.querySelectorAll('[data-splitting][data-effect8]').forEach(title => {
    title.querySelectorAll('.char').forEach((char, pos) => {
      const orig = char.innerHTML;
      gsapST.fromTo(char,
        { opacity: 0 },
        {
          duration: 0.03,
          innerHTML: () => glyphs[Math.floor(Math.random() * glyphs.length)],
          repeat: 1, repeatRefresh: true, opacity: 1, repeatDelay: 0.03,
          delay: (pos + 1) * 0.16,
          onComplete: () => gsapST.set(char, { innerHTML: orig, delay: 0.03 }),
          scrollTrigger: {
            trigger: title, start: 'top bottom', end: 'bottom center',
            toggleActions: 'play resume resume reset',
            onEnter: () => gsapST.set(char, { opacity: 0 })
          }
        }
      );
    });
  });

  /* ── Effect 10 – blur-fade in random order (About heading) ── */
  document.querySelectorAll('[data-splitting][data-effect10]').forEach(title => {
    const chars = title.querySelectorAll('.char');
    gsapST.fromTo(chars,
      { willChange: 'opacity', opacity: 0, filter: 'blur(18px)' },
      {
        duration: 0.28, ease: 'power1.inOut', opacity: 1, filter: 'blur(0px)',
        stagger: { each: 0.05, from: 'random' },
        scrollTrigger: {
          trigger: title, start: 'top bottom', end: 'center center',
          toggleActions: 'play resume resume reset'
        }
      }
    );
  });

  /* ── Effect 11 – slide-in from right with clipping (Flavors heading) ── */
  document.querySelectorAll('[data-splitting][data-effect11]').forEach(title => {
    const chars = title.querySelectorAll('.char');
    wrapChars(chars);
    gsapST.fromTo(chars,
      { willChange: 'transform', transformOrigin: '0% 50%', xPercent: 105 },
      {
        duration: 1, ease: 'expo', xPercent: 0, stagger: 0.042,
        scrollTrigger: {
          trigger: title, start: 'top bottom', end: 'top top+=10%',
          toggleActions: 'play resume resume reset'
        }
      }
    );
  });

  /* ── Effect 12 – diagonal sweep (CTA heading) ── */
  document.querySelectorAll('[data-splitting][data-effect12]').forEach(title => {
    const chars = title.querySelectorAll('.char');
    wrapChars(chars);
    gsapST.fromTo(chars,
      { willChange: 'transform', xPercent: -250, rotationZ: 45, scaleX: 6, transformOrigin: '100% 50%' },
      {
        duration: 1, ease: 'power2', xPercent: 0, rotationZ: 0, scaleX: 1, stagger: -0.06,
        scrollTrigger: {
          trigger: title, start: 'top bottom+=10%',
          end: 'bottom top+=10%', scrub: true
        }
      }
    );
  });
}

/* ── GSAP Hero entrance (runs immediately) ───── */
function initHeroAnimation() {
  if (reducedMotion || !window.gsap) return;
  gsap.from('.hero-badge',   { duration: 0.8, y: 24, opacity: 0, delay: 0.2,  ease: 'power3.out' });
  gsap.from('.hero-title',   { duration: 1.0, y: 32, opacity: 0, delay: 0.4,  ease: 'power3.out' });
  gsap.from('.hero-sub',     { duration: 0.8, y: 24, opacity: 0, delay: 0.65, ease: 'power3.out' });
  gsap.from('.hero-actions', { duration: 0.8, y: 20, opacity: 0, delay: 0.85, ease: 'power3.out' });
  gsap.from('.hero-scroll',  { duration: 0.8, y: 16, opacity: 0, delay: 1.1,  ease: 'power3.out' });
}

/* ── Boot ────────────────────────────────────── */
// Wait for Splitting to be ready (loaded via <script> in HTML)
function boot() {
  initHeroAnimation();
  // Small delay to ensure Splitting is parsed and available
  if (window.Splitting) {
    initTypographyAnimations();
  } else {
    // Splitting loads async via unpkg; wait for it
    const interval = setInterval(() => {
      if (window.Splitting) {
        clearInterval(interval);
        initTypographyAnimations();
      }
    }, 50);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
