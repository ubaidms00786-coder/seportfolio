/* =========================================================
   animation.js — Scroll Observer · Counters · Particles
   ========================================================= */

'use strict';

/* ─────────────────────────────────────────────────────────── *
 * 1.  Intersection Observer — Scroll Animations               *
 * ─────────────────────────────────────────────────────────── */
export function initScrollAnimations() {
  const animatables = document.querySelectorAll('[data-animate]');
  if (!animatables.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animated');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -60px 0px' }
  );

  animatables.forEach((el) => observer.observe(el));
}

/* ─────────────────────────────────────────────────────────── *
 * 2.  Timeline Items Animation                                *
 * ─────────────────────────────────────────────────────────── */
export function initTimelineAnimations() {
  const timelineItems = document.querySelectorAll('.timeline-item');
  if (!timelineItems.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.2 }
  );

  timelineItems.forEach((item) => observer.observe(item));
}

/* ─────────────────────────────────────────────────────────── *
 * 3.  Animated Counters                                       *
 * ─────────────────────────────────────────────────────────── */
export function initCounters() {
  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;

  const formatNum = (n, suffix) => {
    if (n >= 1000) return (n / 1000).toFixed(n % 1000 === 0 ? 0 : 1) + 'K' + (suffix || '');
    return n + (suffix || '');
  };

  const animateCounter = (el) => {
    const target   = parseFloat(el.dataset.count);
    const suffix   = el.dataset.suffix  || '';
    const prefix   = el.dataset.prefix  || '';
    const duration = parseInt(el.dataset.duration) || 2000;
    const useFormat= el.dataset.format === 'true';
    const start    = performance.now();

    const step = (now) => {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // easeOutCubic
      const ease     = 1 - Math.pow(1 - progress, 3);
      const current  = Math.round(ease * target);
      el.textContent = prefix + (useFormat ? formatNum(current, suffix) : current + suffix);
      if (progress < 1) requestAnimationFrame(step);
    };

    requestAnimationFrame(step);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !entry.target.dataset.counted) {
          entry.target.dataset.counted = 'true';
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach((el) => observer.observe(el));
}

/* ─────────────────────────────────────────────────────────── *
 * 4.  Progress Bars                                           *
 * ─────────────────────────────────────────────────────────── */
export function initProgressBars() {
  const bars = document.querySelectorAll('.progress-fill');
  if (!bars.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setTimeout(() => entry.target.classList.add('animated'), 200);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.4 }
  );

  bars.forEach((bar) => observer.observe(bar));
}

/* ─────────────────────────────────────────────────────────── *
 * 5.  Particle System (Canvas)                                *
 * ─────────────────────────────────────────────────────────── */
export function initParticles() {
  const canvas = document.getElementById('particles-canvas');
  if (!canvas) return;

  const ctx    = canvas.getContext('2d');
  let W        = canvas.width  = window.innerWidth;
  let H        = canvas.height = window.innerHeight;
  let particles= [];
  let animId;

  const PARTICLE_COUNT = Math.min(80, Math.floor(W * H / 12000));
  const COLORS = ['#10b981', '#3b82f6', '#34d399', '#60a5fa', '#22a862'];

  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x    = Math.random() * W;
      this.y    = Math.random() * H;
      this.vx   = (Math.random() - 0.5) * 0.4;
      this.vy   = (Math.random() - 0.5) * 0.4;
      this.r    = Math.random() * 1.8 + 0.5;
      this.a    = Math.random() * 0.5 + 0.1;
      this.color= COLORS[Math.floor(Math.random() * COLORS.length)];
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      if (this.x < 0 || this.x > W || this.y < 0 || this.y > H) this.reset();
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.globalAlpha = this.a;
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx   = particles[i].x - particles[j].x;
        const dy   = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = '#10b981';
          ctx.globalAlpha = (1 - dist / 120) * 0.12;
          ctx.lineWidth   = 0.5;
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }
    }
  }

  function initP() {
    particles = Array.from({ length: PARTICLE_COUNT }, () => new Particle());
  }

  function animate() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach((p) => { p.update(); p.draw(); });
    drawConnections();
    animId = requestAnimationFrame(animate);
  }

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  window.addEventListener('resize', resize, { passive: true });
  initP();
  animate();

  // Pause when not visible
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(animId);
    else animate();
  });
}

/* ─────────────────────────────────────────────────────────── *
 * 6.  Typing Effect                                           *
 * ─────────────────────────────────────────────────────────── */
export function initTypingEffect(selector, words, speed = 80, pause = 2200) {
  const el = document.querySelector(selector);
  if (!el) return;

  let wordIdx = 0, charIdx = 0, isDeleting = false;

  function type() {
    const word    = words[wordIdx];
    const current = isDeleting ? word.slice(0, charIdx--) : word.slice(0, charIdx++);
    el.textContent = current;

    let delay = isDeleting ? speed / 2 : speed;

    if (!isDeleting && current === word) {
      delay = pause;
      isDeleting = true;
    } else if (isDeleting && current === '') {
      isDeleting = false;
      wordIdx = (wordIdx + 1) % words.length;
      delay = 400;
    }

    setTimeout(type, delay);
  }

  type();
}

/* ─────────────────────────────────────────────────────────── *
 * 7.  Parallax Effect                                         *
 * ─────────────────────────────────────────────────────────── */
export function initParallax() {
  const parallaxEls = document.querySelectorAll('[data-parallax]');
  if (!parallaxEls.length) return;

  let ticking = false;

  function onScroll() {
    if (!ticking) {
      requestAnimationFrame(() => {
        const scrollY = window.scrollY;
        parallaxEls.forEach((el) => {
          const speed  = parseFloat(el.dataset.parallax) || 0.3;
          const offset = scrollY * speed;
          el.style.transform = `translateY(${offset}px)`;
        });
        ticking = false;
      });
      ticking = true;
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
}
