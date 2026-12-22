document.documentElement.classList.add('js');

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Footer year
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// Mobile nav toggle
const navToggle = document.getElementById('navToggle');
const primaryNav = document.getElementById('primaryNav');

if (navToggle && primaryNav) {
  navToggle.addEventListener('click', () => {
    const isOpen = primaryNav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });

  primaryNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      primaryNav.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });

  // Nav link stagger index
  primaryNav.querySelectorAll('a').forEach((a, i) => a.style.setProperty('--n', i));
}

// Active section highlighting on scroll
const sections = document.querySelectorAll('main section[id]');
const navLinks = document.querySelectorAll('[data-nav]');

const setActive = (id) => {
  navLinks.forEach((link) => {
    link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
  });
};

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActive(entry.target.id);
      });
    },
    { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
  );
  sections.forEach((section) => observer.observe(section));
}

// Scroll reveal (once per element, with a light stagger among siblings)
const revealEls = document.querySelectorAll('[data-reveal]');
if ('IntersectionObserver' in window && !reduceMotion) {
  revealEls.forEach((el) => {
    const i = [...el.parentElement.children].filter((c) => c.hasAttribute('data-reveal')).indexOf(el);
    el.style.setProperty('--d', `${Math.min(i, 5) * 0.08}s`);
  });
  const revealer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        revealer.unobserve(entry.target);
      });
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
  );
  revealEls.forEach((el) => revealer.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add('is-in'));
}

// Scroll progress bar + ambient parallax (one rAF-throttled handler)
const progress = document.getElementById('progress');
const siteHeader = document.getElementById('site-header');
const parallaxEls = document.querySelectorAll('[data-parallax]');
let ticking = false;

const onScroll = () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const y = window.scrollY;
  if (siteHeader) siteHeader.classList.toggle('scrolled', y > 24);
  if (progress) progress.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
  if (!reduceMotion) {
    parallaxEls.forEach((el) => {
      el.style.translate = `0 ${y * Number(el.dataset.parallax)}px`;
    });
  }
  ticking = false;
};

window.addEventListener('scroll', () => {
  if (!ticking) {
    ticking = true;
    requestAnimationFrame(onScroll);
  }
}, { passive: true });
onScroll();

// Magnetic buttons (pointer devices only)
if (!reduceMotion && window.matchMedia('(hover: hover)').matches) {
  document.querySelectorAll('.btn-magnetic').forEach((btn) => {
    btn.addEventListener('pointermove', (e) => {
      const r = btn.getBoundingClientRect();
      const x = (e.clientX - (r.left + r.width / 2)) * 0.25;
      const y = (e.clientY - (r.top + r.height / 2)) * 0.35;
      btn.style.transform = `translate(${x}px, ${y - 2}px)`;
    });
    btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
  });
}

// Copy buttons in Contact + toast notification
// Copy buttons in Contact + toast notification
const toastEl = document.getElementById('toast');
let toastTimer;

const showToast = (msg) => {
  if (!toastEl) return;
  toastEl.textContent = `✓ ${msg}`;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
};

const copyTextFallback = (text) => {
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-9999px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    document.execCommand('copy');
    ta.remove();
  } catch {}
};

document.addEventListener('click', async (e) => {
  const btn = e.target.closest('.contact-pill[data-copy]');
  if (!btn) return;

  const value = btn.dataset.copy || '';
  const msg = btn.dataset.label || 'Copied';

  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      copyTextFallback(value);
    }
  } else {
    copyTextFallback(value);
  }

  showToast(msg);
});

// Hero headline: word-by-word rise (skipped with reduced motion)
const heroName = document.querySelector('.hero-name');
if (heroName && !reduceMotion) {
  const words = heroName.textContent.trim().split(/\s+/);
  heroName.setAttribute('aria-label', words.join(' '));
  heroName.innerHTML = words
    .map((w, i) => `<span class="w" aria-hidden="true"><span style="--i:${i}">${w}</span></span>`)
    .join(' ');
}

// Hero pointer parallax (portrait tilt + floating chips)
const hero = document.querySelector('.hero');
const visual = document.querySelector('.hero-visual');
if (hero && visual && !reduceMotion && window.matchMedia('(hover: hover)').matches) {
  hero.addEventListener('pointermove', (e) => {
    const r = hero.getBoundingClientRect();
    visual.style.setProperty('--rx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    visual.style.setProperty('--ry', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  });
  hero.addEventListener('pointerleave', () => {
    visual.style.setProperty('--rx', 0);
    visual.style.setProperty('--ry', 0);
  });
}

// Cursor spotlight on specialty cards
document.querySelectorAll('.spec-card').forEach((card) => {
  card.addEventListener('pointermove', (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - r.left}px`);
    card.style.setProperty('--my', `${e.clientY - r.top}px`);
  });
});

// Count-up for track-record stats
if ('IntersectionObserver' in window && !reduceMotion) {
  const counter = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      counter.unobserve(entry.target);
      const el = entry.target;
      const m = el.textContent.match(/^(\d+)(.*)$/);
      if (!m) return;
      const end = Number(m[1]);
      const t0 = performance.now();
      const tick = (t) => {
        const p = Math.min((t - t0) / 1400, 1);
        el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + m[2];
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.6 });
  document.querySelectorAll('.stat-num').forEach((el) => counter.observe(el));
}

// Section titles: split into words for the rise-in reveal
if (!reduceMotion) {
  document.querySelectorAll('.section-title').forEach((title) => {
    const words = title.textContent.trim().split(/\s+/);
    title.setAttribute('aria-label', words.join(' '));
    title.innerHTML = words
      .map((w, i) => `<span class="w" aria-hidden="true"><span style="--i:${i}">${w}</span></span>`)
      .join(' ');
  });
}

// Grouped cascade: chips, certifications, stats
document.querySelectorAll('.tool-chips, .cert-list, .stat-grid').forEach((group) => {
  group.setAttribute('data-stagger', '');
  [...group.children].forEach((child, i) => child.style.setProperty('--i', i));
});

// Contact: one ordered sequence (label → title → intro → rows) when the section comes into view
const contact = document.getElementById('contact');
if (contact) {
  contact.querySelectorAll('.contact-list li').forEach((li, i) => li.style.setProperty('--i', i));
  if (reduceMotion || !('IntersectionObserver' in window)) {
    contact.classList.add('is-playing');
  } else {
    const seq = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      contact.classList.add('is-playing');
      seq.disconnect();
    }, { threshold: 0.35 });
    seq.observe(contact);
  }
}

// Marquee: repeat the word set so the loop is seamless at any width
document.querySelectorAll('.marquee-track').forEach((t) => { t.innerHTML = t.innerHTML.repeat(4); });

// Search-ranking demo: type the query, then climb from #14 to #1
const serp = document.querySelector('.serp');
if (serp) {
  const rank = serp.querySelector('.serp-rank b');
  const play = () => {
    serp.classList.add('is-run');
    if (reduceMotion) { rank.textContent = '1'; return; }
    setTimeout(() => {
      const t0 = performance.now();
      const tick = (t) => {
        const p = Math.min((t - t0) / 1100, 1);
        rank.textContent = Math.round(14 - 13 * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, 2200);
  };
  if (reduceMotion || !('IntersectionObserver' in window)) {
    play();
  } else {
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      play();
      io.disconnect();
    }, { threshold: 0.6 });
    io.observe(serp);
  }
}
