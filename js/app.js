/* =========================================================
   app.js — Main Application Logic
   Nav · Scroll · Slider · Tabs · Form · Intersection
   ========================================================= */

'use strict';

import {
  initScrollAnimations,
  initTimelineAnimations,
  initCounters,
  initProgressBars,
  initParticles,
  initTypingEffect,
  initParallax
} from './animation.js';

/* ── DOM Ready ────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  initLoadingScreen();
  initNavigation();
  initScrollProgress();
  initScrollAnimations();
  initTimelineAnimations();
  initCounters();
  initProgressBars();
  initParticles();
  initParallax();
  initTypingEffect('#typing-target', [
    'Software Engineers',
    'AI Engineers',
    'Cloud Architects',
    'Full Stack Developers',
    'DevOps Engineers',
    'Data Scientists',
    'Cybersecurity Experts'
  ]);
  initTestimonialSlider();
  initCurriculumTabs();
  initContactForm();
  initBackToTop();
  initMobileMenu();
  initNewsletterForm();
});

/* ─────────────────────────────────────────────────────────── *
 * Loading Screen                                              *
 * ─────────────────────────────────────────────────────────── */
function initLoadingScreen() {
  const screen = document.getElementById('loading-screen');
  if (!screen) return;

  // Minimum 1.8s for brand impression
  const minTime = 1800;
  const start   = Date.now();

  window.addEventListener('load', () => {
    const elapsed = Date.now() - start;
    const delay   = Math.max(0, minTime - elapsed);
    setTimeout(() => {
      screen.classList.add('hidden');
      setTimeout(() => screen.remove(), 600);
    }, delay);
  });
}

/* ─────────────────────────────────────────────────────────── *
 * Navigation                                                  *
 * ─────────────────────────────────────────────────────────── */
function initNavigation() {
  const navbar   = document.querySelector('.navbar');
  const navLinks = document.querySelectorAll('.nav-links a, .mobile-menu-links a');
  const sections = document.querySelectorAll('section[id]');

  // Scroll class
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
    highlightActiveSection();
  }, { passive: true });

  // Smooth scroll on nav clicks
  navLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href && href.startsWith('#')) {
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
          const offset = 80;
          const top = target.getBoundingClientRect().top + window.scrollY - offset;
          window.scrollTo({ top, behavior: 'smooth' });
          // Close mobile menu
          closeMobileMenu();
        }
      }
    });
  });

  function highlightActiveSection() {
    const scrollY = window.scrollY + 100;
    sections.forEach((section) => {
      const top    = section.offsetTop;
      const height = section.offsetHeight;
      const id     = section.getAttribute('id');
      const link   = document.querySelector(`.nav-links a[href="#${id}"]`);
      if (!link) return;
      if (scrollY >= top && scrollY < top + height) {
        navLinks.forEach((l) => l.classList.remove('active'));
        link.classList.add('active');
      }
    });
  }
}

/* ─────────────────────────────────────────────────────────── *
 * Mobile Menu                                                 *
 * ─────────────────────────────────────────────────────────── */
function initMobileMenu() {
  const hamburger  = document.querySelector('.hamburger');
  const mobileMenu = document.querySelector('.mobile-menu');

  if (!hamburger || !mobileMenu) return;

  hamburger.addEventListener('click', () => {
    const isOpen = hamburger.classList.toggle('open');
    mobileMenu.classList.toggle('open', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
    hamburger.setAttribute('aria-expanded', isOpen);
  });

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!hamburger.contains(e.target) && !mobileMenu.contains(e.target)) {
      closeMobileMenu();
    }
  });
}

function closeMobileMenu() {
  const hamburger  = document.querySelector('.hamburger');
  const mobileMenu = document.querySelector('.mobile-menu');
  if (!hamburger || !mobileMenu) return;
  hamburger.classList.remove('open');
  mobileMenu.classList.remove('open');
  document.body.style.overflow = '';
}

/* ─────────────────────────────────────────────────────────── *
 * Scroll Progress Bar                                         *
 * ─────────────────────────────────────────────────────────── */
function initScrollProgress() {
  const bar = document.getElementById('scroll-progress');
  if (!bar) return;

  let ticking = false;

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const scrollTop  = window.scrollY;
        const docHeight  = document.documentElement.scrollHeight - window.innerHeight;
        const pct        = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
        bar.style.width  = pct + '%';
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
}

/* ─────────────────────────────────────────────────────────── *
 * Testimonial Slider                                          *
 * ─────────────────────────────────────────────────────────── */
function initTestimonialSlider() {
  const track   = document.querySelector('.testimonials-track');
  const prevBtn = document.getElementById('slider-prev');
  const nextBtn = document.getElementById('slider-next');
  const dotsWrap= document.querySelector('.slider-dots');

  if (!track) return;

  const cards     = track.querySelectorAll('.testimonial-card');
  const total     = cards.length;
  let current     = 0;
  let autoInterval;
  let perView     = getPerView();

  function getPerView() {
    if (window.innerWidth <= 480) return 1;
    if (window.innerWidth <= 768) return 1;
    if (window.innerWidth <= 1024) return 2;
    return 3;
  }

  function getMaxIndex() {
    return Math.max(0, total - perView);
  }

  // Create dots
  if (dotsWrap) {
    const numDots = getMaxIndex() + 1;
    for (let i = 0; i < numDots; i++) {
      const dot = document.createElement('button');
      dot.className = 'slider-dot' + (i === 0 ? ' active' : '');
      dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
      dot.addEventListener('click', () => goTo(i));
      dotsWrap.appendChild(dot);
    }
  }

  function goTo(index) {
    current = Math.max(0, Math.min(index, getMaxIndex()));
    const cardW   = cards[0].offsetWidth + parseInt(getComputedStyle(track).gap);
    track.style.transform = `translateX(-${current * cardW}px)`;
    updateDots();
  }

  function updateDots() {
    if (!dotsWrap) return;
    dotsWrap.querySelectorAll('.slider-dot').forEach((dot, i) => {
      dot.classList.toggle('active', i === current);
    });
  }

  if (prevBtn) prevBtn.addEventListener('click', () => { goTo(current - 1); resetAuto(); });
  if (nextBtn) nextBtn.addEventListener('click', () => { goTo(current + 1); resetAuto(); });

  function autoPlay() {
    autoInterval = setInterval(() => {
      const next = (current + 1) > getMaxIndex() ? 0 : current + 1;
      goTo(next);
    }, 5000);
  }

  function resetAuto() {
    clearInterval(autoInterval);
    autoPlay();
  }

  // Touch/swipe
  let touchStartX = 0;
  track.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend',   (e) => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) {
      diff > 0 ? goTo(current + 1) : goTo(current - 1);
      resetAuto();
    }
  });

  window.addEventListener('resize', () => {
    perView = getPerView();
    goTo(current);
  });

  autoPlay();
}

/* ─────────────────────────────────────────────────────────── *
 * Curriculum Tabs                                             *
 * ─────────────────────────────────────────────────────────── */
function initCurriculumTabs() {
  const tabs   = document.querySelectorAll('.semester-tab');
  const phases = document.querySelectorAll('.roadmap-phase');

  if (!tabs.length) return;

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.phase;

      tabs.forEach((t)  => t.classList.remove('active'));
      phases.forEach((p) => p.classList.remove('active'));

      tab.classList.add('active');
      const phaseEl = document.querySelector(`.roadmap-phase[data-phase="${target}"]`);
      if (phaseEl) phaseEl.classList.add('active');
    });
  });
}

/* ─────────────────────────────────────────────────────────── *
 * Back to Top                                                 *
 * ─────────────────────────────────────────────────────────── */
function initBackToTop() {
  const btn = document.getElementById('back-to-top');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 500);
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ─────────────────────────────────────────────────────────── *
 * Contact Form                                                *
 * ─────────────────────────────────────────────────────────── */
function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = form.querySelector('[type="submit"]');
    const orig = btn.innerHTML;

    btn.disabled  = true;
    btn.innerHTML = '<span>Sending…</span>';

    // Simulate API call
    await delay(1500);

    btn.innerHTML = '✓ Message Sent!';
    btn.style.background = 'var(--clr-emerald)';

    form.reset();

    setTimeout(() => {
      btn.disabled  = false;
      btn.innerHTML = orig;
      btn.style.background = '';
    }, 3000);
  });
}

/* ─────────────────────────────────────────────────────────── *
 * Newsletter Form                                             *
 * ─────────────────────────────────────────────────────────── */
function initNewsletterForm() {
  const form = document.getElementById('newsletter-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn    = form.querySelector('button');
    const input  = form.querySelector('input');
    const orig   = btn.innerHTML;

    btn.disabled  = true;
    btn.innerHTML = '✓';

    await delay(1000);

    input.value   = '';
    btn.innerHTML = '✓ Subscribed!';

    setTimeout(() => {
      btn.disabled  = false;
      btn.innerHTML = orig;
    }, 3000);
  });
}

/* ─────────────────────────────────────────────────────────── *
 * Utility                                                     *
 * ─────────────────────────────────────────────────────────── */
function delay(ms) {
  return new Promise((res) => setTimeout(res, ms));
}
