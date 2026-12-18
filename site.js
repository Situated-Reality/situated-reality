/* ==========================================================================
   Situated Reality Lab (SiR@HKU) — Adaptive Spatial Interactivity
   ========================================================================== */

(() => {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(pointer: fine)').matches;

  /* 1. Linked FAQ Deep-Link Reveal */
  const revealLinkedFaq = () => {
    let id;
    try {
      id = decodeURIComponent(location.hash.slice(1));
    } catch {
      return;
    }
    if (!id) return;
    const target = document.getElementById(id);
    if (target?.matches('.faq details')) {
      if (target.hidden) {
        document.querySelectorAll('.faq details').forEach((d) => (d.hidden = false));
        document.querySelectorAll('[data-faq-filter]').forEach((b) => {
          b.setAttribute('aria-pressed', String(b.dataset.faqFilter === 'all'));
        });
      }
      target.open = true;
      target.scrollIntoView({ block: 'start' });
    }
  };
  addEventListener('hashchange', revealLinkedFaq);
  revealLinkedFaq();
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href]');
    if (!link) return;
    let url;
    try {
      url = new URL(link.href);
    } catch {
      return;
    }
    if (url.origin === location.origin && url.pathname === location.pathname && url.hash === location.hash) {
      revealLinkedFaq();
    }
  });

  /* 2. Theme Management (System-aware, persistent, zero-FOUC logo + meta sync) */
  const head = document.querySelector('.site-head');
  const nav = document.querySelector('.site-nav');
  const toggle = document.querySelector('.nav-toggle');
  const systemDarkQuery = matchMedia('(prefers-color-scheme: dark)');

  const sunSvg =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>';
  const moonSvg =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';

  const syncThemeAssets = (theme) => {
    document.querySelectorAll('img[data-light-src][data-dark-src]').forEach((img) => {
      const nextSrc = theme === 'dark' ? img.dataset.darkSrc : img.dataset.lightSrc;
      if (nextSrc && img.getAttribute('src') !== nextSrc) {
        img.setAttribute('src', nextSrc);
      }
    });
    let meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'theme-color';
      document.head.appendChild(meta);
    }
    meta.content = theme === 'dark' ? '#050f19' : '#f4f7f6';
  };

  if (head) {
    const progressEl = document.createElement('div');
    progressEl.className = 'scroll-progress';
    progressEl.setAttribute('aria-hidden', 'true');
    head.appendChild(progressEl);

    const themeButton = document.createElement('button');
    themeButton.className = 'theme-toggle';
    themeButton.type = 'button';

    let savedTheme = null;
    try {
      savedTheme = localStorage.getItem('sir-theme');
    } catch {}

    const applyTheme = (theme) => {
      const resolved = theme === 'dark' ? 'dark' : 'light';
      document.documentElement.dataset.theme = resolved;
      themeButton.setAttribute('aria-pressed', String(resolved === 'dark'));
      themeButton.setAttribute('aria-label', resolved === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
      themeButton.title = resolved === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
      themeButton.innerHTML = resolved === 'dark' ? sunSvg : moonSvg;
      syncThemeAssets(resolved);
      dispatchEvent(new CustomEvent('sir:themechange', { detail: { theme: resolved } }));
    };

    const initialTheme =
      savedTheme === 'dark' || savedTheme === 'light'
        ? savedTheme
        : systemDarkQuery.matches
          ? 'dark'
          : 'light';
    applyTheme(initialTheme);

    themeButton.addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try {
        localStorage.setItem('sir-theme', next);
      } catch {}
    });

    systemDarkQuery.addEventListener?.('change', (e) => {
      let stored = null;
      try {
        stored = localStorage.getItem('sir-theme');
      } catch {}
      if (!stored) applyTheme(e.matches ? 'dark' : 'light');
    });

    head.appendChild(themeButton);

    const updateScrollChrome = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      const ratio = Math.min(1, Math.max(0, scrollY / maxScroll));
      head.style.setProperty('--scroll-progress', ratio.toFixed(4));
      head.classList.toggle('is-scrolled', scrollY > 12);
    };
    addEventListener('scroll', updateScrollChrome, { passive: true });
    addEventListener('resize', updateScrollChrome, { passive: true });
    updateScrollChrome();
  }

  /* 3. Mobile Navigation Toggle */
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    });
    nav.addEventListener('click', (event) => {
      if (event.target.closest('a') && nav.classList.contains('is-open')) {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Open navigation');
      }
    });
  }

  /* 4. Intersection Reveal (with instant fallback on programmatic scroll) */
  const revealEls = [...document.querySelectorAll('.reveal')];
  const revealVisible = () => {
    revealEls.forEach((el) => {
      if (el.classList.contains('is-visible')) return;
      const r = el.getBoundingClientRect();
      if (r.top < innerHeight * 1.05 && r.bottom > -40) el.classList.add('is-visible');
    });
  };
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      }),
    { threshold: 0.01, rootMargin: '0px 0px 40px 0px' }
  );
  revealEls.forEach((el) => io.observe(el));
  addEventListener('hashchange', () => setTimeout(revealVisible, 60));
  revealVisible();

  /* 5. Spatial Pointer Spotlight on Cards */
  if (!reducedMotion && finePointer) {
    document.querySelectorAll('[data-spatial-card]').forEach((card) => {
      card.addEventListener(
        'pointermove',
        (event) => {
          const rect = card.getBoundingClientRect();
          card.style.setProperty('--px', `${((event.clientX - rect.left) / rect.width) * 100}%`);
          card.style.setProperty('--py', `${((event.clientY - rect.top) / rect.height) * 100}%`);
        },
        { passive: true }
      );
    });
  }

  /* 6. Campus-Break Parallax */
  if (!reducedMotion) {
    const breaks = [...document.querySelectorAll('.campus-break')];
    if (breaks.length) {
      const move = () => {
        for (const el of breaks) {
          const r = el.getBoundingClientRect();
          if (r.bottom > 0 && r.top < innerHeight) {
            const p = (innerHeight - r.top) / (innerHeight + r.height) - 0.5;
            el.style.setProperty('--parallax', `${(p * 64).toFixed(1)}px`);
          }
        }
      };
      addEventListener('scroll', move, { passive: true });
      move();
    }
  }

  /* 7. Publications Search, Scope Toggle, Topic Chips & Copy Citation */
  const search = document.querySelector('[data-publication-search]');
  if (search) {
    const publicationToggle = document.querySelector('[data-publication-toggle]');
    const publicationStatus = document.querySelector('[data-publication-status]');
    const publications = [...document.querySelectorAll('.pub-list > li')];
    const publicationYears = [...document.querySelectorAll('.pub-year')];
    const isDefaultPublication = (item) => ['conference', 'journal', 'thesis'].includes(item.dataset.publicationType);
    let showAllPublications = false;

    const copyIcon =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
    const checkIcon =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';

    // Inject icon-only citation copy button (zero textContent pollution)
    publications.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pub-copy-btn';
      btn.setAttribute('aria-label', 'Copy citation');
      btn.title = 'Copy citation';
      btn.innerHTML = copyIcon;
      btn.addEventListener('click', async () => {
        const cleanText = item.textContent.replace(/\s+/g, ' ').trim();
        try {
          await navigator.clipboard.writeText(cleanText);
          btn.classList.add('is-copied');
          btn.innerHTML = checkIcon;
          btn.title = 'Copied!';
          setTimeout(() => {
            btn.classList.remove('is-copied');
            btn.innerHTML = copyIcon;
            btn.title = 'Copy citation';
          }, 1600);
        } catch {}
      });
      item.appendChild(btn);
    });

    const filterPublications = () => {
      const query = search.value.toLowerCase().trim();
      const eligible = publications.filter((item) => showAllPublications || isDefaultPublication(item));
      publications.forEach((item) => {
        const inScope = showAllPublications || isDefaultPublication(item);
        item.hidden = !inScope || !item.textContent.toLowerCase().includes(query);
      });
      const visible = publications.filter((item) => !item.hidden);
      visible.forEach((item, index) => {
        item.value = visible.length - index;
      });
      publicationYears.forEach((year) => {
        const firstVisible = year.querySelector('.pub-list > li:not([hidden])');
        year.hidden = !firstVisible;
        if (firstVisible) year.querySelector('.pub-list').start = firstVisible.value;
      });
      if (publicationToggle) {
        publicationToggle.hidden = false;
        publicationToggle.setAttribute('aria-expanded', String(showAllPublications));
        publicationToggle.textContent = showAllPublications ? 'Show full papers & theses' : 'Show all publications';
      }
      if (publicationStatus) {
        const label = showAllPublications ? 'publications' : 'entries (full papers and PhD theses)';
        publicationStatus.textContent = visible.length
          ? `Showing ${visible.length}${query ? ` of ${eligible.length}` : ''} ${label}.`
          : `No matching ${label}.${showAllPublications ? ' Try another search.' : ' Try another search or show all publications.'}`;
      }
    };

    search.addEventListener('input', filterPublications);
    publicationToggle?.addEventListener('click', () => {
      showAllPublications = !showAllPublications;
      filterPublications();
    });
    filterPublications();
  }

  /* 8. Team Interactive Role Filter */
  const teamFilters = [...document.querySelectorAll('[data-team-filter]')];
  if (teamFilters.length) {
    const members = [...document.querySelectorAll('.team-grid .person')];
    const teamStatus = document.querySelector('[data-team-status]');
    const applyTeamFilter = (role) => {
      let visibleCount = 0;
      members.forEach((card) => {
        const match = role === 'all' || card.dataset.role === role;
        card.hidden = !match;
        if (match) visibleCount += 1;
      });
      teamFilters.forEach((btn) => btn.setAttribute('aria-pressed', String(btn.dataset.teamFilter === role)));
      if (teamStatus) {
        teamStatus.textContent =
          role === 'all'
            ? `Showing all ${visibleCount} lab members and collaborators.`
            : `Showing ${visibleCount} ${visibleCount === 1 ? 'member' : 'members'} in this group.`;
      }
    };
    teamFilters.forEach((btn) => btn.addEventListener('click', () => applyTeamFilter(btn.dataset.teamFilter)));
  }

  /* Tap-to-toggle cartoon portrait on touch devices */
  document.querySelectorAll('.person__media').forEach((media) => {
    media.addEventListener('click', () => {
      media.closest('.person')?.classList.toggle('is-cartoon');
    });
  });

  /* 9. Teaching Interactive Institution Filter */
  const teachingFilters = [...document.querySelectorAll('[data-teaching-filter]')];
  if (teachingFilters.length) {
    const groups = [...document.querySelectorAll('.teaching-group[data-institution]')];
    teachingFilters.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.teachingFilter;
        groups.forEach((group) => {
          group.hidden = target !== 'all' && group.dataset.institution !== target;
        });
        teachingFilters.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      });
    });
  }

  /* 10. Join Us Sticky Sub-Nav ScrollSpy & FAQ Expand/Collapse */
  const subnavLinks = [...document.querySelectorAll('.page-subnav a[href*="#"]')];
  if (subnavLinks.length) {
    const targets = subnavLinks
      .map((link) => {
        const hash = link.getAttribute('href').split('#')[1];
        return { link, el: hash ? document.getElementById(hash) : null };
      })
      .filter((item) => item.el);

    const updateSubnav = () => {
      let current = targets[0];
      for (const item of targets) {
        if (item.el.getBoundingClientRect().top <= 180) current = item;
      }
      targets.forEach((item) => item.link.classList.toggle('is-active', item === current));
    };
    addEventListener('scroll', updateSubnav, { passive: true });
    updateSubnav();
  }

  const faqExpand = document.querySelector('[data-faq-expand]');
  const faqCollapse = document.querySelector('[data-faq-collapse]');
  const faqFilters = [...document.querySelectorAll('[data-faq-filter]')];
  if (faqExpand || faqCollapse || faqFilters.length) {
    const faqItems = [...document.querySelectorAll('.faq details')];
    faqExpand?.addEventListener('click', () => faqItems.forEach((d) => { if (!d.hidden) d.open = true; }));
    faqCollapse?.addEventListener('click', () => faqItems.forEach((d) => (d.open = false)));
    faqFilters.forEach((btn) => {
      btn.addEventListener('click', () => {
        const cat = btn.dataset.faqFilter;
        faqItems.forEach((d) => {
          d.hidden = cat !== 'all' && d.dataset.faqCat !== cat;
        });
        faqFilters.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      });
    });
  }

  /* 11. Research Cinematic Scroll & Interactive HUD Chapter Sync */
  const cinematic = document.querySelector('[data-research-cinematic]');
  if (cinematic) {
    const chapter = document.querySelector('[data-cinematic-progress]');
    const hudLinks = [...document.querySelectorAll('.research-hud-nav a')];
    const cinematicSections = [...cinematic.querySelectorAll('.research-scroll__section')];
    let ticking = false;
    const clamp = (n, min = 0, max = 1) => Math.min(max, Math.max(min, n));

    const updateCinematic = () => {
      const rect = cinematic.getBoundingClientRect();
      const travel = Math.max(1, cinematic.offsetHeight - innerHeight);
      const p = clamp(-rect.top / travel);
      cinematic.style.setProperty('--cinematic-progress', p.toFixed(4));
      if (chapter) {
        const active = cinematicSections.reduce(
          (best, section, index) => {
            const card = section.querySelector('.research-scroll__copy');
            const r = (card || section).getBoundingClientRect();
            const visible = Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 74));
            return visible > best.visible ? { index, visible } : best;
          },
          { index: 0, visible: -1 }
        );
        chapter.textContent = String(active.index + 1).padStart(2, '0');
        hudLinks.forEach((a, idx) => a.classList.toggle('is-active', idx === active.index));
      }
      ticking = false;
    };

    const requestCinematic = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateCinematic);
      }
    };
    addEventListener('scroll', requestCinematic, { passive: true });
    addEventListener('resize', requestCinematic, { passive: true });
    updateCinematic();
  }

  /* 12. Interactive Situated Eye & Adaptive Step Selector (Homepage) */
  const aboutEye = document.querySelector('[data-about-eye]');
  if (aboutEye) {
    const world = aboutEye.querySelector('.about-eye-world');
    const windows = [...aboutEye.querySelectorAll('.about-window')];
    const caption = aboutEye.querySelector('[data-eye-caption]');
    const stepButtons = [...document.querySelectorAll('.how-we-work__steps .kpi')];
    const clampGaze = (value) => Math.max(-1, Math.min(1, value));
    const directions = [
      [-1, -0.25],
      [-1, 0.65],
      [0.45, -0.7],
      [1, -0.45],
      [0.45, 0.75],
      [1, 0.55],
    ];

    const setGaze = (x, y) => {
      x = clampGaze(x);
      y = clampGaze(y);
      world.style.setProperty('--gx', x.toFixed(3));
      world.style.setProperty('--gy', y.toFixed(3));
      windows.forEach((item, index) => {
        const [dx, dy] = directions[index] || [0, 0];
        const attention = Math.max(0, dx * x + dy * y);
        const mx = x * 34 * attention;
        const my = y * 22 * attention;
        item.style.setProperty('--mx', `${mx.toFixed(1)}px`);
        item.style.setProperty('--my', `${my.toFixed(1)}px`);
        item.style.setProperty('--scale', (1 + attention * 0.08).toFixed(3));
      });
    };

    const stepPresets = [
      { x: -0.78, y: -0.15, label: 'Phase 01 · Sensing lived context & human intent' },
      { x: 0.72, y: -0.25, label: 'Phase 02 · Prototyping adaptive spatial interfaces' },
      { x: 0.45, y: 0.52, label: 'Phase 03 · Validating in uncontrolled everyday settings' },
    ];

    stepButtons.forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        stepButtons.forEach((b, i) => b.classList.toggle('is-active', i === idx));
        const preset = stepPresets[idx] || stepPresets[0];
        setGaze(preset.x, preset.y);
        if (caption) caption.textContent = preset.label;
      });
    });

    if (!reducedMotion) {
      const scheduleBlink = () => {
        setTimeout(() => {
          world.classList.add('is-blinking');
          setTimeout(() => world.classList.remove('is-blinking'), 145);
          scheduleBlink();
        }, 2500 + Math.random() * 2800);
      };
      scheduleBlink();

      if (finePointer) {
        aboutEye.addEventListener(
          'pointermove',
          (event) => {
            const rect = aboutEye.getBoundingClientRect();
            const gx = (event.clientX - (rect.left + rect.width / 2)) / (rect.width * 0.44);
            const gy = (event.clientY - (rect.top + rect.height * 0.62)) / (rect.height * 0.36);
            setGaze(gx, gy);
          },
          { passive: true }
        );
        aboutEye.addEventListener('pointerleave', () => setGaze(0, 0), { passive: true });
      } else {
        let phase = 0;
        setInterval(() => {
          phase += 0.82;
          setGaze(Math.sin(phase), Math.cos(phase * 0.7) * 0.55);
        }, 1800);
      }
    } else {
      setGaze(0, 0);
    }
  }
  /* 13. Interactive News & Lab Photo Gallery */
  document.querySelectorAll('[data-news-gallery]').forEach((gallery) => {
    const mainImg = gallery.querySelector('[data-gallery-main]');
    const counter = gallery.querySelector('[data-gallery-counter]');
    const caption = gallery.querySelector('[data-gallery-caption]');
    const thumbs = [...gallery.querySelectorAll('[data-gallery-thumb]')];
    const prevBtn = gallery.querySelector('[data-gallery-prev]');
    const nextBtn = gallery.querySelector('[data-gallery-next]');
    if (!mainImg || !thumbs.length) return;
    let index = 0;

    const show = (nextIndex) => {
      index = (nextIndex + thumbs.length) % thumbs.length;
      const btn = thumbs[index];
      mainImg.src = btn.dataset.src;
      mainImg.alt = btn.dataset.alt || '';
      if (counter) counter.textContent = `${index + 1} / ${thumbs.length}`;
      if (caption && btn.dataset.caption) caption.textContent = btn.dataset.caption;
      thumbs.forEach((t, i) => t.setAttribute('aria-pressed', String(i === index)));
    };

    prevBtn?.addEventListener('click', () => show(index - 1));
    nextBtn?.addEventListener('click', () => show(index + 1));
    thumbs.forEach((btn, i) => btn.addEventListener('click', () => show(i)));
  });
})();
