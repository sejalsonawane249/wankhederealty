/* ================================================================
   WANKHEDE REALTY v3.0 — Main JavaScript
   Production-ready | Modular | Vanilla JS
================================================================ */

'use strict';

/* ================================================================
   1. NAVIGATION
================================================================ */
(function initNav() {
  const nav = document.getElementById('nav');
  if (!nav) return;

  const burger = document.getElementById('navBurger');
  const mobile = document.getElementById('navMobile');

  // Scroll behaviour — on-hero / off-hero like homepage
  const updateNav = () => {
    if (window.scrollY > 60) {
      nav.classList.remove('on-hero');
      nav.classList.add('off-hero');
    } else {
      nav.classList.remove('off-hero');
      nav.classList.add('on-hero');
    }
  };
  window.addEventListener('scroll', updateNav, { passive: true });
  updateNav();

  // Hamburger
  if (burger && mobile) {
    burger.addEventListener('click', () => {
      const isOpen = burger.classList.toggle('open');
      mobile.classList.toggle('open', isOpen);
      burger.setAttribute('aria-expanded', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });
    mobile.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        burger.classList.remove('open');
        mobile.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });
  }

  // Active link highlight
  const path = window.location.pathname.split('/').pop() || 'index.html';
  nav.querySelectorAll('a').forEach(link => {
    const href = link.getAttribute('href') || '';
    if (href === path || (path === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });
  if (mobile) {
    mobile.querySelectorAll('a').forEach(link => {
      const href = link.getAttribute('href') || '';
      if (href === path || (path === '' && href === 'index.html')) {
        link.classList.add('active');
      }
    });
  }
})();

/* ================================================================
   2. HERO SLIDESHOW
================================================================ */
(function initHeroSlideshow() {
  const slides = document.querySelectorAll('.hero-slide');
  const dots   = document.querySelectorAll('.hero-counter__dot');
  if (!slides.length) return;

  let current = 0;
  let timer;

  const go = (idx) => {
    slides[current].classList.remove('on');
    dots[current]?.classList.remove('on');
    current = idx;
    slides[current].classList.add('on');
    dots[current]?.classList.add('on');
  };

  const next = () => go((current + 1) % slides.length);

  const reset = () => { clearInterval(timer); timer = setInterval(next, 6000); };

  dots.forEach((d, i) => d.addEventListener('click', () => { go(i); reset(); }));

  slides[0].classList.add('on');
  dots[0]?.classList.add('on');
  timer = setInterval(next, 6000);
})();

/* ================================================================
   3. SCROLL REVEAL (IntersectionObserver)
================================================================ */
(function initReveal() {
  const els = document.querySelectorAll('.reveal, .reveal-l, .reveal-r, .reveal-scale');
  if (!els.length) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('shown');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -48px 0px' });

  els.forEach(el => io.observe(el));
})();

/* ================================================================
   4. ANIMATED COUNTERS
================================================================ */
(function initCounters() {
  const els = document.querySelectorAll('[data-count]');
  if (!els.length) return;

  const format = (n) => n >= 1000 ? (n / 1000).toFixed(n % 1000 === 0 ? 0 : 1) + 'K' : n.toString();

  const animate = (el) => {
    const raw     = el.dataset.count;
    const target  = parseFloat(raw.replace(/[^0-9.]/g, ''));
    const suffix  = el.dataset.suffix || raw.replace(/[0-9.,]/g, '');
    const useK    = raw.includes('K');
    const dur     = 2200;
    const start   = performance.now();

    const tick = (now) => {
      const p    = Math.min((now - start) / dur, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      const cur  = Math.floor(ease * target);
      el.textContent = (useK ? format(cur * 1000) : cur) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { animate(e.target); io.unobserve(e.target); }
    });
  }, { threshold: 0.5 });

  els.forEach(el => io.observe(el));
})();

/* ================================================================
   5. PROPERTY CARD IMAGE SLIDERS
================================================================ */
(function initPropSliders() {
  document.querySelectorAll('.prop-card').forEach(card => {
    const slides = card.querySelectorAll('.prop-card__slide');
    const dots   = card.querySelectorAll('.prop-card__dot');
    const prev   = card.querySelector('.prop-card__arr--prev');
    const next   = card.querySelector('.prop-card__arr--next');
    if (slides.length < 2) return;

    let cur = 0;
    const go = (idx) => {
      slides[cur].classList.remove('on');
      dots[cur]?.classList.remove('on');
      cur = (idx + slides.length) % slides.length;
      slides[cur].classList.add('on');
      dots[cur]?.classList.add('on');
    };

    dots.forEach((d, i) => d.addEventListener('click', (e) => { e.stopPropagation(); go(i); }));
    prev?.addEventListener('click', (e) => { e.stopPropagation(); go(cur - 1); });
    next?.addEventListener('click', (e) => { e.stopPropagation(); go(cur + 1); });

    slides[0].classList.add('on');
    dots[0]?.classList.add('on');
  });
})();

/* ================================================================
   6. PROPERTY SEARCH FILTER
================================================================ */
(function initPropertyFilter() {
  const form   = document.getElementById('prop-search-form');
  if (!form) return;

  const grid   = document.getElementById('props-grid');
  const cards  = () => grid ? [...grid.querySelectorAll('.prop-card-wrap')] : [];
  const noRes  = document.getElementById('no-results');
  const cntEl  = document.getElementById('result-count');

  const normalize = (str) => (str || '').toLowerCase().trim();

  const runFilter = () => {
    const type     = normalize(document.getElementById('sf-type')?.value);
    const beds     = normalize(document.getElementById('sf-beds')?.value);
    const budget   = normalize(document.getElementById('sf-budget')?.value);
    const location = normalize(document.getElementById('sf-location')?.value);
    const status   = normalize(document.getElementById('sf-status')?.value);

    let visible = 0;

    cards().forEach(card => {
      const d = card.dataset;
      const matchType   = !type     || normalize(d.type)     === type;
      const matchBeds   = !beds     || normalize(d.beds)     === beds;
      const matchLoc    = !location || normalize(d.location).includes(location);
      const matchStatus = !status   || normalize(d.status)   === status;

      // Budget matching
      let matchBudget = true;
      if (budget) {
        const price = parseFloat(d.price || '0');
        if (budget === 'under-50')      matchBudget = price < 50;
        else if (budget === '50-100')   matchBudget = price >= 50  && price < 100;
        else if (budget === '100-200')  matchBudget = price >= 100 && price < 200;
        else if (budget === '200plus')  matchBudget = price >= 200;
      }

      const show = matchType && matchBeds && matchLoc && matchStatus && matchBudget;

      // Animate in/out
      if (show) {
        card.style.display = '';
        requestAnimationFrame(() => requestAnimationFrame(() => {
          card.style.opacity  = '1';
          card.style.transform = 'translateY(0)';
        }));
        visible++;
      } else {
        card.style.opacity  = '0';
        card.style.transform = 'translateY(20px)';
        card.addEventListener('transitionend', () => {
          if (card.style.opacity === '0') card.style.display = 'none';
        }, { once: true });
      }
    });

    if (cntEl) cntEl.textContent = visible;
    if (noRes) noRes.classList.toggle('show', visible === 0);
  };

  form.addEventListener('submit', (e) => { e.preventDefault(); runFilter(); });

  // Reset
  const resetBtn = document.getElementById('filter-reset');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      form.reset();
      cards().forEach(c => {
        c.style.display = '';
        c.style.opacity = '1';
        c.style.transform = 'translateY(0)';
      });
      if (cntEl) cntEl.textContent = cards().length;
      if (noRes) noRes.classList.remove('show');
    });
  }
})();

/* ================================================================
   7. PROJECT FILTER TABS
================================================================ */
(function initProjectFilter() {
  const group = document.querySelector('[data-filter-group]');
  if (!group) return;

  const btns  = group.querySelectorAll('[data-filter-btn]');
  const items = document.querySelectorAll('[data-filter-item]');

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const f = btn.dataset.filterBtn;
      items.forEach(item => {
        const match = f === 'all' || item.dataset.filterItem === f;
        if (match) {
          item.style.display = '';
          requestAnimationFrame(() => requestAnimationFrame(() => {
            item.style.opacity  = '1';
            item.style.transform = 'translateY(0)';
          }));
        } else {
          item.style.opacity  = '0';
          item.style.transform = 'translateY(20px)';
          item.addEventListener('transitionend', () => {
            if (item.style.opacity === '0') item.style.display = 'none';
          }, { once: true });
        }
      });
    });
  });
})();

/* ================================================================
   8. CONTACT FORM HANDLER
================================================================ */
(function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn  = form.querySelector('[type="submit"]');
    const orig = btn.innerHTML;
    btn.innerHTML = 'Sending…';
    btn.disabled  = true;

    setTimeout(() => {
      btn.innerHTML = '✓ Message Sent';
      btn.style.background = '#22c55e';
      btn.style.color = '#fff';

      setTimeout(() => {
        btn.innerHTML = orig;
        btn.disabled  = false;
        btn.style.background = '';
        btn.style.color = '';
        form.reset();
      }, 3200);
    }, 1600);
  });
})();

/* ================================================================
   9. PARALLAX HERO
================================================================ */
(function initParallax() {
  const hero = document.querySelector('.hero');
  if (!hero) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > window.innerHeight) return;
    const slides = hero.querySelectorAll('.hero-slide.on');
    slides.forEach(s => {
      s.style.transform = `translateY(${window.scrollY * 0.28}px)`;
    });
  }, { passive: true });
})();

/* ================================================================
   10. SMOOTH ANCHOR SCROLL
================================================================ */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

/* ================================================================
   11. APPLY FORM
================================================================ */
(function initApplyForm() {
  const form = document.getElementById('apply-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = form.querySelector('[type="submit"]');
    btn.innerHTML = '✓ Application Submitted';
    btn.disabled  = true;
    btn.style.background = '#22c55e';
    btn.style.color = '#fff';
    setTimeout(() => {
      btn.disabled = false;
      btn.innerHTML = 'Submit Application';
      btn.style.background = '';
      btn.style.color = '';
      form.reset();
    }, 4000);
  });
})();

/* ================================================================
   12. NAV CATEGORY FILTER TABS (media / careers)
================================================================ */
document.querySelectorAll('.cat-tab-group').forEach(group => {
  const btns = group.querySelectorAll('.cat-tab');
  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });
});
