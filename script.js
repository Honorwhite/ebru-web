/* ==========================================================================
   Uzm. Kl. Psk. Ebru Özkurt Topçu — Interactive Scripts
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  /* ---------- 0. Opening Preloader (Waits for Webfonts to Prevent FOUT) ---------- */
  const preloader = document.getElementById('sitePreloader');
  if (preloader) {
    const alreadySeen = sessionStorage.getItem('eot_intro_seen') === '1';
    const minDuration = alreadySeen ? 120 : 480;
    const maxTimeout = 1800;

    const minTimer = new Promise(resolve => setTimeout(resolve, minDuration));
    const fontsReady =
      document.fonts && document.fonts.ready
        ? document.fonts.ready.catch(() => {})
        : Promise.resolve();
    const safetyCap = new Promise(resolve => setTimeout(resolve, maxTimeout));

    let dismissed = false;
    const hidePreloader = () => {
      if (dismissed) return;
      dismissed = true;
      sessionStorage.setItem('eot_intro_seen', '1');
      preloader.classList.add('is-hidden');
      setTimeout(() => preloader.remove(), 650);
    };

    Promise.race([Promise.all([fontsReady, minTimer]), safetyCap]).then(hidePreloader);
  }

  /* ---------- 1. Header Scroll & Active Navigation ---------- */
  const header = document.getElementById('siteHeader');
  const navLinks = document.querySelectorAll('.desktop-nav .nav-link');
  const sections = document.querySelectorAll('main section[id]');

  const onScroll = () => {
    if (header) {
      header.classList.toggle('scrolled', window.scrollY > 24);
    }

    if (!sections.length) return;
    let currentId = '';
    const scrollPos = window.scrollY + 150;
    sections.forEach(sec => {
      if (scrollPos >= sec.offsetTop && scrollPos < sec.offsetTop + sec.offsetHeight) {
        currentId = sec.id;
      }
    });

    navLinks.forEach(link => {
      const href = link.getAttribute('href') || '';
      if (!href.startsWith('#')) return;
      link.classList.toggle('active', href.slice(1) === currentId);
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 2. Mobile Drawer ---------- */
  const menuToggle = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const drawerOverlay = document.getElementById('drawerOverlay');
  const drawerClose = document.getElementById('drawerClose');

  const setDrawer = (open) => {
    if (!mobileDrawer || !drawerOverlay || !menuToggle) return;
    mobileDrawer.classList.toggle('open', open);
    drawerOverlay.classList.toggle('open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    drawerOverlay.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
  };

  if (menuToggle) menuToggle.addEventListener('click', () => setDrawer(true));
  if (drawerClose) drawerClose.addEventListener('click', () => setDrawer(false));
  if (drawerOverlay) drawerOverlay.addEventListener('click', () => setDrawer(false));
  document.querySelectorAll('.mobile-link, .mobile-cta').forEach(el => {
    el.addEventListener('click', () => setDrawer(false));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setDrawer(false);
  });

  /* ---------- 3. Category Filtering (blog.html & yorumlar.html) ---------- */
  const setupCategoryFilter = (gridSelector, cardSelector, countId, unitLabel) => {
    const grid = document.querySelector(gridSelector);
    if (!grid) return;
    const tabs = document.querySelectorAll('.filter-tab');
    const items = grid.querySelectorAll(cardSelector);
    const countEl = document.getElementById(countId);

    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const filter = tab.dataset.filter;
        tabs.forEach(t => {
          t.classList.toggle('active', t === tab);
          t.setAttribute('aria-selected', String(t === tab));
        });

        let visibleCount = 0;
        items.forEach(item => {
          const categories = (item.dataset.category || '').split(' ');
          const match = filter === 'all' || categories.includes(filter);
          item.classList.toggle('is-hidden', !match);
          if (match) visibleCount += 1;
        });

        if (countEl) {
          countEl.textContent = `${visibleCount} ${unitLabel} listeleniyor`;
        }
      });
    });
  };

  setupCategoryFilter('#blogGrid', '.arch-card', 'blogCount', 'yazı');
  setupCategoryFilter('#reviewsGrid', '.testimonial-card', 'reviewCount', 'yorum');

  /* ---------- 4. About Credentials Tabs ---------- */
  const credTabs = document.querySelectorAll('.cred-tab');
  const credPanels = document.querySelectorAll('.cred-panel');

  if (credTabs.length && credPanels.length) {
    credTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const targetId = `panel-${tab.dataset.tab}`;
        credTabs.forEach(t => {
          t.classList.toggle('active', t === tab);
          t.setAttribute('aria-selected', String(t === tab));
        });
        credPanels.forEach(panel => {
          panel.classList.toggle('active', panel.id === targetId);
        });
      });
    });
  }

  /* ---------- 5. Testimonials Carousel ---------- */
  const track = document.getElementById('testimonialTrack');
  const cards = track ? Array.from(track.children) : [];
  const dotsContainer = document.getElementById('sliderDots');
  const prevBtn = document.getElementById('prevSlide');
  const nextBtn = document.getElementById('nextSlide');

  let currentSlide = 0;

  const getVisibleCount = () => (window.innerWidth <= 760 ? 1 : 2);
  const getMaxSlide = () => Math.max(0, cards.length - getVisibleCount());

  const buildDots = () => {
    if (!dotsContainer) return;
    dotsContainer.innerHTML = '';
    const count = getMaxSlide() + 1;
    for (let i = 0; i < count; i++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'slider-dot' + (i === currentSlide ? ' active' : '');
      btn.setAttribute('aria-label', `${i + 1}. yorum grubu`);
      btn.addEventListener('click', () => goToSlide(i));
      dotsContainer.appendChild(btn);
    }
  };

  const goToSlide = (index) => {
    const max = getMaxSlide();
    currentSlide = Math.max(0, Math.min(index, max));
    const cardWidth = cards[0]?.getBoundingClientRect().width || 0;
    const gap = 28;
    track.style.transform = `translateX(-${currentSlide * (cardWidth + gap)}px)`;

    dotsContainer.querySelectorAll('.slider-dot').forEach((dot, idx) => {
      dot.classList.toggle('active', idx === currentSlide);
    });
  };

  if (cards.length && prevBtn && nextBtn) {
    buildDots();
    prevBtn.addEventListener('click', () => goToSlide(currentSlide === 0 ? getMaxSlide() : currentSlide - 1));
    nextBtn.addEventListener('click', () => goToSlide(currentSlide >= getMaxSlide() ? 0 : currentSlide + 1));

    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (currentSlide > getMaxSlide()) currentSlide = getMaxSlide();
        buildDots();
        goToSlide(currentSlide);
      }, 150);
    });
  }

  /* ---------- 6. FAQ Accordion ---------- */
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    const btn = item.querySelector('.faq-question');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      faqItems.forEach(other => {
        other.classList.remove('open');
        other.querySelector('.faq-question')?.setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ---------- 7. Copy Article Link Helper (blog-detay.html) ---------- */
  const copyLinkBtn = document.getElementById('copyLinkBtn');
  if (copyLinkBtn) {
    copyLinkBtn.addEventListener('click', async () => {
      const label = copyLinkBtn.querySelector('span');
      try {
        await navigator.clipboard.writeText(window.location.href);
        if (label) label.textContent = 'Bağlantı Kopyalandı ✓';
        setTimeout(() => {
          if (label) label.textContent = 'Bağlantıyı Kopyala';
        }, 2200);
      } catch {
        if (label) label.textContent = 'Kopyalanamadı';
      }
    });
  }

  /* ---------- 8. Scroll Reveal Animations ---------- */
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -36px 0px' });

    reveals.forEach(el => observer.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('visible'));
  }

  /* ---------- 9. Dynamic Footer Year ---------- */
  const yearEl = document.getElementById('currentYear');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
});
