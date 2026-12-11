/* ==========================================================================
   Uzm. Kl. Psk. Ebru Özkurt Topçu — Interactive Scripts
   ========================================================================== */

// Capture Android Chrome install prompt as early as possible (before DOMContentLoaded)
let __deferredPwaPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  __deferredPwaPrompt = e;
  window.dispatchEvent(new CustomEvent('eot:pwa-prompt-ready'));
});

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

  /* ---------- 10. Mobile WebApp (PWA) Install Banner (Android Chrome & iOS Safari) ---------- */
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  const DISMISS_KEY = 'eot_pwa_dismissed_at';
  const DISMISS_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 gün
  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true;

  const isDismissedRecently = () => {
    try {
      const ts = Number(localStorage.getItem(DISMISS_KEY) || 0);
      return ts > 0 && Date.now() - ts < DISMISS_TTL_MS;
    } catch {
      return false;
    }
  };

  const ua = navigator.userAgent || '';
  const isAndroid = /Android/i.test(ua);
  const isIOS =
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isIOSSafari =
    isIOS &&
    /Safari/i.test(ua) &&
    !/CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo/i.test(ua);
  const isMobileViewport = () => window.innerWidth <= 760;

  let installBarEl = null;
  let guideModalEl = null;

  const createInstallBar = (mode) => {
    if (installBarEl || isStandalone || isDismissedRecently() || !isMobileViewport()) return;

    const bar = document.createElement('div');
    bar.className = 'pwa-install-bar';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Uygulamayı Ana Ekrana Ekle');
    bar.innerHTML = `
      <span class="pwa-bar-icon">
        <img src="web-app-manifest-192x192.png" alt="Uzm. Kl. Psk. Ebru Özkurt Topçu" />
      </span>
      <div class="pwa-bar-text">
        <strong>Ana Ekrana Ekle</strong>
        <span>${mode === 'ios' ? 'Safari ile uygulama gibi hızlı erişin' : 'Uygulama olarak tek dokunuşla kurun'}</span>
      </div>
      <button type="button" class="pwa-bar-cta" id="pwaInstallBtn">
        ${mode === 'ios' ? 'Nasıl Kurulur?' : 'Kur'}
      </button>
      <button type="button" class="pwa-bar-close" id="pwaDismissBtn" aria-label="Bildirimi Kapat">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
      </button>
    `;

    document.body.appendChild(bar);
    installBarEl = bar;

    requestAnimationFrame(() => {
      setTimeout(() => bar.classList.add('is-visible'), 60);
    });

    bar.querySelector('#pwaDismissBtn').addEventListener('click', () => {
      try {
        localStorage.setItem(DISMISS_KEY, String(Date.now()));
      } catch {}
      bar.classList.remove('is-visible');
      setTimeout(() => bar.remove(), 400);
      installBarEl = null;
    });

    bar.querySelector('#pwaInstallBtn').addEventListener('click', async () => {
      if (mode === 'android') {
        if (__deferredPwaPrompt) {
          __deferredPwaPrompt.prompt();
          try {
            const choice = await __deferredPwaPrompt.userChoice;
            if (choice && choice.outcome === 'accepted') {
              bar.classList.remove('is-visible');
              setTimeout(() => bar.remove(), 400);
              installBarEl = null;
            }
          } catch {}
          __deferredPwaPrompt = null;
        } else {
          openGuideModal('android');
        }
      } else if (mode === 'ios') {
        openGuideModal('ios');
      }
    });
  };

  const openGuideModal = (platform) => {
    if (guideModalEl) {
      guideModalEl.remove();
      guideModalEl = null;
    }

    const isIosGuide = platform === 'ios';
    const stepsHtml = isIosGuide
      ? `
        <li class="ios-step">
          <span class="ios-step-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="m7 8 5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>
          </span>
          <p><strong>1.</strong> Safari alt menüsündeki <strong>Paylaş</strong> simgesine dokunun.</p>
        </li>
        <li class="ios-step">
          <span class="ios-step-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/></svg>
          </span>
          <p><strong>2.</strong> Açılan listede aşağı kaydırıp <strong>“Ana Ekrana Ekle”</strong> seçeneğine dokunun.</p>
        </li>
        <li class="ios-step">
          <span class="ios-step-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
          </span>
          <p><strong>3.</strong> Sağ üst köşedeki <strong>“Ekle”</strong> butonuna dokunarak kurulumu tamamlayın.</p>
        </li>
      `
      : `
        <li class="ios-step">
          <span class="ios-step-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="5" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="12" cy="19" r="1.2"/></svg>
          </span>
          <p><strong>1.</strong> Chrome sağ üst köşedeki <strong>⋮ (Menü)</strong> simgesine dokunun.</p>
        </li>
        <li class="ios-step">
          <span class="ios-step-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 19h14"/></svg>
          </span>
          <p><strong>2.</strong> Açılan menüde <strong>“Ana ekrana ekle”</strong> veya <strong>“Uygulamayı yükle”</strong> seçeneğine dokunun.</p>
        </li>
        <li class="ios-step">
          <span class="ios-step-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
          </span>
          <p><strong>3.</strong> Çıkan pencerede <strong>“Yükle”</strong> veya <strong>“Ekle”</strong> butonuna basarak tamamlayın.</p>
        </li>
      `;

    const overlay = document.createElement('div');
    overlay.className = 'ios-install-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'iosSheetTitle');
    overlay.innerHTML = `
      <div class="ios-install-sheet">
        <div class="ios-sheet-handle" aria-hidden="true"></div>
        <div class="ios-sheet-head">
          <div class="ios-sheet-brand">
            <img src="apple-touch-icon.png" alt="Uzm. Kl. Psk. Ebru Özkurt Topçu" />
            <div>
              <strong id="iosSheetTitle">Ana Ekrana Ekle</strong>
              <span>${isIosGuide ? 'Safari ile 3 Kolay Adım' : 'Chrome ile 3 Kolay Adım'}</span>
            </div>
          </div>
          <button type="button" class="ios-sheet-close" id="iosSheetClose" aria-label="Kapat">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M18 6L6 18M6 6l12 12"/></svg>
          </button>
        </div>

        <p class="ios-sheet-intro">
          Web sitemizi telefonunuzun ana ekranına ekleyerek randevu, blog ve konum bilgilerine uygulama gibi tek dokunuşla ulaşabilirsiniz.
        </p>

        <ol class="ios-steps-list">${stepsHtml}</ol>

        <button type="button" class="ios-sheet-done" id="iosSheetDone">Anladım</button>
      </div>
    `;

    document.body.appendChild(overlay);
    guideModalEl = overlay;

    const closeSheet = () => {
      overlay.classList.remove('is-open');
      document.body.style.overflow = '';
    };

    overlay.querySelector('#iosSheetClose').addEventListener('click', closeSheet);
    overlay.querySelector('#iosSheetDone').addEventListener('click', closeSheet);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeSheet();
    });

    requestAnimationFrame(() => {
      overlay.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    });
  };

  const scheduleInstallBar = (mode) => {
    if (isStandalone || isDismissedRecently() || !isMobileViewport()) return;
    let shown = false;
    const trigger = () => {
      if (shown) return;
      shown = true;
      window.removeEventListener('scroll', onFirstScroll);
      createInstallBar(mode);
    };
    const onFirstScroll = () => {
      if (window.scrollY > 180) trigger();
    };
    window.addEventListener('scroll', onFirstScroll, { passive: true });
    setTimeout(trigger, 2800);
  };

  // Android mobile: show bar reliably; triggers native prompt if Chrome provided it, otherwise opens Chrome guide
  if (isAndroid && isMobileViewport()) {
    scheduleInstallBar('android');
  }

  window.addEventListener('eot:pwa-prompt-ready', () => {
    if (isAndroid && isMobileViewport()) {
      scheduleInstallBar('android');
    }
  });

  window.addEventListener('appinstalled', () => {
    __deferredPwaPrompt = null;
    if (installBarEl) {
      installBarEl.classList.remove('is-visible');
      setTimeout(() => installBarEl?.remove(), 400);
      installBarEl = null;
    }
  });

  // iOS Safari: show install bar and open 3-step guide sheet
  if (isIOSSafari && isMobileViewport()) {
    scheduleInstallBar('ios');
  }
});
