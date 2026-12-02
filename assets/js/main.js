/* ==========================================================================
   Daksh Raj Singh Solanki · Portfolio interactions
   Vanilla JS, no dependencies. Every feature degrades gracefully:
   without JS the page is fully readable; with reduced motion, nothing moves.
   ========================================================================== */
(() => {
  'use strict';

  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => Array.from(el.querySelectorAll(sel));
  const root = document.documentElement;
  const mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mqFine = window.matchMedia('(hover: hover) and (pointer: fine)');
  const reduceMotion = () => mqReduce.matches;
  const hasIO = 'IntersectionObserver' in window;

  const EMAIL = 'dakshrajsinghsolanki.drs@gmail.com';
  const LINKEDIN = 'https://www.linkedin.com/in/daksh-raj-s-64b851122';
  const RESUME = 'assets/docs/Daksh-Raj-Singh-Solanki-Resume.pdf';

  const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------------------------------------------------------------- toast */
  const toastEl = $('[data-toast]');
  let toastTimer = 0;
  function toast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-on'), 2600);
  }

  /* ---------------------------------------------------------------- theme */
  const themeBtn = $('[data-theme-toggle]');
  const themeMetas = $$('meta[name="theme-color"]');
  const currentTheme = () => (root.dataset.theme === 'light' ? 'light' : 'dark');

  function syncThemeUI() {
    const t = currentTheme();
    if (themeBtn) themeBtn.setAttribute('aria-label', t === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    themeMetas.forEach((m) => m.setAttribute('content', t === 'dark' ? '#050b14' : '#f5f7fb'));
  }

  function applyTheme(t, persist) {
    root.dataset.theme = t;
    if (persist) { try { localStorage.setItem('theme', t); } catch (e) { /* ignore */ } }
    syncThemeUI();
    document.dispatchEvent(new CustomEvent('themechange'));
  }

  function toggleTheme(origin) {
    const next = currentTheme() === 'dark' ? 'light' : 'dark';
    if (!document.startViewTransition || reduceMotion()) { applyTheme(next, true); return; }
    let x = window.innerWidth - 40;
    let y = 36;
    if (origin && origin.getBoundingClientRect && origin.offsetParent !== null) {
      const r = origin.getBoundingClientRect();
      x = r.left + r.width / 2;
      y = r.top + r.height / 2;
    }
    const end = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    const vt = document.startViewTransition(() => applyTheme(next, true));
    vt.ready.then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
        { duration: 650, easing: 'cubic-bezier(.65,0,.35,1)', pseudoElement: '::view-transition-new(root)' }
      );
    }).catch(() => {});
  }

  if (themeBtn) themeBtn.addEventListener('click', () => toggleTheme(themeBtn));
  syncThemeUI();

  // Follow the OS setting until the visitor picks a theme explicitly.
  const mqLight = window.matchMedia('(prefers-color-scheme: light)');
  const onSystemTheme = (e) => {
    let stored = null;
    try { stored = localStorage.getItem('theme'); } catch (err) { /* ignore */ }
    if (!stored) applyTheme(e.matches ? 'light' : 'dark', false);
  };
  if (mqLight.addEventListener) mqLight.addEventListener('change', onSystemTheme);

  /* ------------------------------------------------- platform shortcut hint */
  const isMac = /Mac|iPhone|iPad|iPod/i.test((navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || navigator.userAgent);
  $$('[data-kbd-mod]').forEach((k) => { k.textContent = isMac ? '⌘' : 'Ctrl'; });
  $$('[data-year]').forEach((el) => { el.textContent = String(new Date().getFullYear()); });

  /* ------------------------------------------- header, progress, active nav */
  const header = $('[data-header]');
  const progress = $('[data-progress]');
  const navList = $('[data-nav]');
  const navLinks = navList ? $$('a', navList) : [];
  const indicator = $('[data-nav-indicator]');
  let activeLink = null;

  function moveIndicator(link) {
    if (!indicator || !navList) return;
    if (!link) { indicator.style.opacity = '0'; return; }
    const parent = navList.getBoundingClientRect();
    const r = link.getBoundingClientRect();
    indicator.style.opacity = '1';
    indicator.style.width = `${r.width}px`;
    indicator.style.transform = `translateX(${r.left - parent.left}px)`;
  }
  navLinks.forEach((a) => a.addEventListener('mouseenter', () => moveIndicator(a)));
  if (navList) navList.addEventListener('mouseleave', () => moveIndicator(activeLink));

  function setActive(id) {
    activeLink = navLinks.find((a) => a.getAttribute('href') === `#${id}`) || null;
    navLinks.forEach((a) => {
      const on = a === activeLink;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
    moveIndicator(activeLink);
  }

  if (hasIO) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach((s) => spy.observe(s));
  }

  /* ------------------------------------------------------------- timeline */
  const timeline = $('[data-timeline]');
  const tlItems = timeline ? $$('.tl-item', timeline) : [];
  function updateTimeline() {
    if (!timeline) return;
    const r = timeline.getBoundingClientRect();
    const line = window.innerHeight * 0.62;
    const p = Math.max(0, Math.min(1, (line - r.top) / r.height));
    timeline.style.setProperty('--fill', p.toFixed(4));
    tlItems.forEach((item) => {
      const marker = $('.tl-marker', item);
      if (marker) item.classList.toggle('is-reached', marker.getBoundingClientRect().top < line);
    });
  }

  let scrollTicking = false;
  function onScroll() {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (header) header.classList.toggle('is-scrolled', y > 12);
      if (progress) progress.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : '0');
      updateTimeline();
      scrollTicking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => { moveIndicator(activeLink); onScroll(); });
  onScroll();

  /* ---------------------------------------------------------- mobile menu */
  const menuBtn = $('[data-menu-toggle]');
  const menu = $('[data-mobile-menu]');
  const inertTargets = [$('main'), $('.site-footer')].filter(Boolean);

  function setMenu(open) {
    if (!menu || !menuBtn) return;
    const isOpen = menu.classList.contains('is-open');
    if (open === isOpen) return;
    menu.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.classList.toggle('menu-open', open);
    inertTargets.forEach((el) => { if (open) el.setAttribute('inert', ''); else el.removeAttribute('inert'); });
    if (open) {
      const first = $('a', menu);
      if (first) setTimeout(() => first.focus({ preventScroll: true }), 60);
    }
  }
  if (menuBtn) menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
  if (menu) menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu && menu.classList.contains('is-open')) { setMenu(false); if (menuBtn) menuBtn.focus(); }
  });
  const mqDesktopNav = window.matchMedia('(min-width: 1081px)');
  if (mqDesktopNav.addEventListener) mqDesktopNav.addEventListener('change', (e) => { if (e.matches) setMenu(false); });

  /* ------------------------------------------------------- typed headline */
  const typedEl = $('[data-typed]');
  if (typedEl && !reduceMotion()) {
    const phrases = [
      'secure, scalable REST APIs',
      'event-driven services with Kafka',
      'cloud-native backends on Azure',
      'observable, production-ready systems',
      'zero-downtime delivery pipelines'
    ];
    let phrase = 0;
    let chars = phrases[0].length;
    let deleting = true;
    const tick = () => {
      const word = phrases[phrase];
      if (deleting) {
        chars -= 1;
        typedEl.textContent = word.slice(0, chars);
        if (chars <= 0) { deleting = false; phrase = (phrase + 1) % phrases.length; setTimeout(tick, 380); return; }
        setTimeout(tick, 26);
        return;
      }
      chars += 1;
      typedEl.textContent = word.slice(0, chars);
      if (chars >= word.length) { deleting = true; setTimeout(tick, 2300); return; }
      setTimeout(tick, 48 + Math.random() * 45);
    };
    setTimeout(tick, 3200);
  }

  /* --------------------------------------------------- reveal on scroll */
  $$('[data-stagger]').forEach((group) => {
    $$(':scope > [data-reveal]', group).forEach((el, i) => el.style.setProperty('--i', String(i)));
  });
  $$('[data-code] .cl').forEach((line, i) => line.style.setProperty('--ln', String(i)));

  const revealEls = $$('[data-reveal]');
  if (hasIO && !reduceMotion()) {
    const revealer = new IntersectionObserver((entries, obs) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-in');
        obs.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });
    revealEls.forEach((el) => revealer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-in'));
  }

  /* ------------------------------------------------------------ counters */
  const counters = $$('[data-count]');
  function runCounter(el) {
    const target = parseInt(el.dataset.count, 10);
    if (Number.isNaN(target)) return;
    const duration = 1300 + target * 10;
    const start = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - start) / duration);
      el.textContent = String(Math.round(target * (1 - Math.pow(1 - p, 4))));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  if (hasIO && !reduceMotion()) {
    const counterObs = new IntersectionObserver((entries, obs) => {
      entries.forEach((e) => { if (e.isIntersecting) { runCounter(e.target); obs.unobserve(e.target); } });
    }, { threshold: 0.6 });
    counters.forEach((el) => { el.textContent = '0'; counterObs.observe(el); });
  }

  /* ------------------------------------------------- tabs (career ladder) */
  $$('[data-tabs]').forEach((list) => {
    const tabs = $$('[role="tab"]', list);
    const panels = tabs.map((t) => document.getElementById(t.getAttribute('aria-controls')));
    const select = (tab, focus) => {
      tabs.forEach((t, i) => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        if (panels[i]) panels[i].hidden = !on;
      });
      list.style.setProperty('--sel', String(tabs.indexOf(tab)));
      if (focus) tab.focus();
    };
    tabs.forEach((t) => t.addEventListener('click', () => select(t, false)));
    list.addEventListener('keydown', (e) => {
      const i = tabs.indexOf(document.activeElement);
      if (i < 0) return;
      let next = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = tabs[(i + 1) % tabs.length];
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = tabs[(i - 1 + tabs.length) % tabs.length];
      else if (e.key === 'Home') next = tabs[0];
      else if (e.key === 'End') next = tabs[tabs.length - 1];
      if (next) { e.preventDefault(); select(next, true); }
    });
    select(tabs.find((t) => t.getAttribute('aria-selected') === 'true') || tabs[tabs.length - 1], false);
  });

  /* ---------------------------------------------------------- work filters */
  const filterBtns = $$('[data-filter]');
  const workCards = $$('[data-cats]');
  const applyFilter = (f) => {
    workCards.forEach((c) => {
      const show = f === 'all' || c.dataset.cats.split(' ').includes(f);
      c.classList.toggle('is-hidden', !show);
      if (show) c.classList.add('is-in');
    });
  };
  filterBtns.forEach((btn) => btn.addEventListener('click', () => {
    if (btn.getAttribute('aria-pressed') === 'true') return;
    const f = btn.dataset.filter;
    filterBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    if (document.startViewTransition && !reduceMotion()) {
      workCards.forEach((c, i) => { c.style.viewTransitionName = `wc-${i}`; });
      const vt = document.startViewTransition(() => applyFilter(f));
      vt.finished.finally(() => workCards.forEach((c) => { c.style.viewTransitionName = ''; }));
    } else {
      applyFilter(f);
    }
  }));

  /* --------------------------------------------------------- skill search */
  const skillInput = $('[data-skill-search]');
  const skillsSection = $('#skills');
  if (skillInput && skillsSection) {
    const chips = $$('.chip', skillsSection);
    const cards = $$('.skill-card', skillsSection);
    const countEl = $('[data-skill-count]');
    const norm = (s) => s.toLowerCase().replace(/[^a-z0-9#+.]/g, '');
    skillInput.addEventListener('input', () => {
      const q = norm(skillInput.value.trim());
      skillsSection.classList.toggle('is-searching', q.length > 0);
      let n = 0;
      chips.forEach((chip) => {
        const hay = norm(`${chip.textContent} ${chip.dataset.k || ''}`);
        const match = q.length > 0 && hay.includes(q);
        chip.classList.toggle('is-match', match);
        if (match) n += 1;
      });
      cards.forEach((card) => card.classList.toggle('has-match', !!$('.chip.is-match', card)));
      if (countEl) countEl.textContent = q ? (n ? `${n} match${n > 1 ? 'es' : ''}` : 'No match') : '';
    });
  }

  /* ---------------------------------------- 40 scheduled-job cells (viz) */
  const jobs = $('[data-jobs]');
  if (jobs) {
    const frag = document.createDocumentFragment();
    for (let i = 0; i < 40; i += 1) {
      const cell = document.createElement('i');
      cell.style.setProperty('--i', String(i));
      cell.style.setProperty('--r', (Math.random() * 1.4).toFixed(2));
      frag.appendChild(cell);
    }
    jobs.appendChild(frag);
  }

  /* ------------------------------------------ pointer-driven flourishes */
  if (mqFine.matches) {
    $$('[data-spotlight]').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        el.style.setProperty('--mx', `${x}px`);
        el.style.setProperty('--my', `${y}px`);
        if (reduceMotion()) return;
        // 3D tilt toward the cursor; wide cards tilt less so text stays easy to read.
        const max = r.width > 560 ? 2.2 : 5;
        el.style.setProperty('--tilt-y', `${((x / r.width - 0.5) * 2 * max).toFixed(2)}deg`);
        el.style.setProperty('--tilt-x', `${((0.5 - y / r.height) * 2 * max).toFixed(2)}deg`);
        el.classList.add('is-tilting');
      });
      el.addEventListener('pointerleave', () => {
        el.style.setProperty('--tilt-x', '0deg');
        el.style.setProperty('--tilt-y', '0deg');
        el.classList.remove('is-tilting');
      });
    });
  }

  if (mqFine.matches && !reduceMotion()) {
    $$('[data-magnetic]').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        el.style.translate = `${(dx * 0.16).toFixed(1)}px ${(dy * 0.26).toFixed(1)}px`;
      });
      el.addEventListener('pointerleave', () => { el.style.translate = ''; });
    });

    const tilt = $('[data-tilt]');
    const heroVisual = $('.hero-visual');
    if (tilt && heroVisual) {
      heroVisual.addEventListener('pointermove', (e) => {
        const r = heroVisual.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        tilt.style.setProperty('--ry', `${(px * 10).toFixed(2)}deg`);
        tilt.style.setProperty('--rx', `${(-py * 8).toFixed(2)}deg`);
      });
      heroVisual.addEventListener('pointerleave', () => {
        tilt.style.setProperty('--ry', '0deg');
        tilt.style.setProperty('--rx', '0deg');
      });
    }

    const glow = $('.cursor-glow');
    if (glow) {
      let gx = window.innerWidth / 2; let gy = window.innerHeight / 2;
      let tx = gx; let ty = gy; let raf = 0;
      const follow = () => {
        gx += (tx - gx) * 0.12;
        gy += (ty - gy) * 0.12;
        glow.style.transform = `translate3d(${gx.toFixed(1)}px, ${gy.toFixed(1)}px, 0)`;
        raf = Math.abs(tx - gx) > 0.5 || Math.abs(ty - gy) > 0.5 ? requestAnimationFrame(follow) : 0;
      };
      window.addEventListener('pointermove', (e) => {
        tx = e.clientX; ty = e.clientY;
        glow.classList.add('is-on');
        if (!raf) raf = requestAnimationFrame(follow);
      }, { passive: true });
      document.documentElement.addEventListener('pointerleave', () => glow.classList.remove('is-on'));
    }
  }

  if (reduceMotion()) $$('svg').forEach((svg) => { if (svg.pauseAnimations) svg.pauseAnimations(); });

  /* ------------------------------------------------------ copy to clipboard */
  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
      ta.remove();
      return ok;
    }
  }
  const copyEmail = () => copyText(EMAIL).then((ok) => toast(ok ? 'Email copied to clipboard' : EMAIL));
  $$('[data-copy]').forEach((btn) => btn.addEventListener('click', () => {
    const value = btn.dataset.copy;
    copyText(value).then((ok) => toast(ok ? 'Email copied to clipboard' : value));
  }));

  /* ---------------------------------------------------------- contact form */
  const form = $('[data-contact-form]');
  if (form) {
    const rules = [
      ['name', (v) => v.trim().length >= 2],
      ['email', (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())],
      ['message', (v) => v.trim().length >= 5]
    ];
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let firstInvalid = null;
      rules.forEach(([name, test]) => {
        const input = form.elements[name];
        const valid = test(input.value);
        input.closest('.field').classList.toggle('is-invalid', !valid);
        input.setAttribute('aria-invalid', String(!valid));
        if (!valid && !firstInvalid) firstInvalid = input;
      });
      if (firstInvalid) { firstInvalid.focus(); return; }
      const name = form.elements.name.value.trim();
      const from = form.elements.email.value.trim();
      const message = form.elements.message.value.trim();
      const subject = `Hello from ${name}`;
      const body = `${message}\n\n${name}\n${from}`;
      window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      toast('Opening your email app…');
    });
    form.addEventListener('input', (e) => {
      const field = e.target.closest('.field');
      if (field && field.classList.contains('is-invalid')) {
        field.classList.remove('is-invalid');
        e.target.removeAttribute('aria-invalid');
      }
    });
  }

  /* ------------------------------------------------------- command palette */
  const dialog = $('#palette');
  const pInput = $('#palette-input');
  const pList = $('#palette-list');
  const icon = (id) => `<svg class="icon" aria-hidden="true"><use href="#i-${id}"/></svg>`;
  const goTo = (hash) => () => {
    const target = $(hash);
    if (!target) return;
    target.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth' });
    history.replaceState(null, '', hash);
  };
  const commands = [
    { g: 'Navigate', label: 'Home', icon: 'home', k: 'top start hero', run: goTo('#home') },
    { g: 'Navigate', label: 'About', icon: 'user', k: 'bio summary profile', run: goTo('#about') },
    { g: 'Navigate', label: 'Experience', icon: 'briefcase', k: 'career jobs history maersk tcs', run: goTo('#experience') },
    { g: 'Navigate', label: 'Selected work', icon: 'layers', k: 'projects highlights impact', run: goTo('#work') },
    { g: 'Navigate', label: 'Skills & toolbox', icon: 'code', k: 'stack technologies tech', run: goTo('#skills') },
    { g: 'Navigate', label: 'Certifications & education', icon: 'award', k: 'az-104 credentials degree', run: goTo('#credentials') },
    { g: 'Navigate', label: 'Contact', icon: 'send', k: 'hire message reach', run: goTo('#contact') },
    { g: 'Actions', label: 'Copy email address', icon: 'copy', hint: EMAIL, k: 'mail clipboard', run: copyEmail },
    { g: 'Actions', label: 'Send an email', icon: 'mail', k: 'mailto write', run: () => { window.location.href = `mailto:${EMAIL}`; } },
    {
      g: 'Actions', label: 'Download résumé (PDF)', icon: 'download', k: 'resume cv pdf', run: () => {
        const a = document.createElement('a');
        a.href = RESUME;
        a.download = 'Daksh-Raj-Singh-Solanki-Resume.pdf';
        document.body.appendChild(a);
        a.click();
        a.remove();
      }
    },
    { g: 'Actions', label: 'Open LinkedIn profile', icon: 'linkedin', k: 'social network', run: () => window.open(LINKEDIN, '_blank', 'noopener,noreferrer') },
    { g: 'Preferences', label: 'Toggle light / dark theme', icon: 'sun', k: 'theme mode appearance dark light', run: () => toggleTheme(themeBtn) }
  ];
  let filtered = commands;
  let activeIdx = 0;

  function renderPalette() {
    const q = pInput.value.trim().toLowerCase();
    filtered = commands.filter((c) => !q || `${c.label} ${c.k} ${c.g}`.toLowerCase().includes(q));
    if (activeIdx >= filtered.length) activeIdx = 0;
    if (!filtered.length) {
      pList.innerHTML = `<li class="pl-empty" role="presentation">No results for “${escapeHtml(q)}”</li>`;
      pInput.removeAttribute('aria-activedescendant');
      return;
    }
    let html = '';
    let group = '';
    filtered.forEach((c, i) => {
      if (c.g !== group) { group = c.g; html += `<li class="pl-group" role="presentation">${group}</li>`; }
      html += `<li class="pl-item" role="option" id="pl-${i}" data-i="${i}" aria-selected="${i === activeIdx}">`
        + `<span class="pl-icon">${icon(c.icon)}</span><span class="pl-label">${c.label}</span>`
        + (c.hint ? `<span class="pl-hint">${c.hint}</span>` : '')
        + '</li>';
    });
    pList.innerHTML = html;
    pInput.setAttribute('aria-activedescendant', `pl-${activeIdx}`);
  }

  function setActiveIdx(i, scroll) {
    if (!filtered.length) return;
    activeIdx = (i + filtered.length) % filtered.length;
    $$('.pl-item', pList).forEach((el) => {
      const on = Number(el.dataset.i) === activeIdx;
      el.setAttribute('aria-selected', String(on));
      if (on && scroll) el.scrollIntoView({ block: 'nearest' });
    });
    pInput.setAttribute('aria-activedescendant', `pl-${activeIdx}`);
  }

  function openPalette() {
    if (!dialog || dialog.open || typeof dialog.showModal !== 'function') return;
    setMenu(false);
    pInput.value = '';
    activeIdx = 0;
    renderPalette();
    dialog.showModal();
    pInput.focus();
  }
  function closePalette() { if (dialog && dialog.open) dialog.close(); }
  function runCommand(i) {
    const cmd = filtered[i];
    if (!cmd) return;
    closePalette();
    setTimeout(cmd.run, 60);
  }

  if (dialog && pInput && pList) {
    pInput.addEventListener('input', () => { activeIdx = 0; renderPalette(); });
    pInput.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); setActiveIdx(activeIdx + 1, true); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setActiveIdx(activeIdx - 1, true); }
      else if (e.key === 'Enter') { e.preventDefault(); runCommand(activeIdx); }
    });
    pList.addEventListener('click', (e) => {
      const item = e.target.closest('.pl-item');
      if (item) runCommand(Number(item.dataset.i));
    });
    pList.addEventListener('mousemove', (e) => {
      const item = e.target.closest('.pl-item');
      if (item && Number(item.dataset.i) !== activeIdx) setActiveIdx(Number(item.dataset.i), false);
    });
    dialog.addEventListener('click', (e) => { if (e.target === dialog) closePalette(); });
    $$('[data-open-palette]').forEach((b) => b.addEventListener('click', openPalette));
    window.addEventListener('keydown', (e) => {
      const tag = document.activeElement ? document.activeElement.tagName : '';
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(tag) || (document.activeElement && document.activeElement.isContentEditable);
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (dialog.open) closePalette(); else openPalette();
      } else if (e.key === '/' && !dialog.open && !typing) {
        e.preventDefault();
        openPalette();
      }
    });
  }

  /* -------------------------------------------- hero "route network" canvas */
  const canvas = $('[data-net]');
  if (canvas && canvas.getContext) initNetwork(canvas);

  function initNetwork(cv) {
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    const TAU = Math.PI * 2;
    const rand = (a, b) => a + Math.random() * (b - a);
    const randInt = (n) => Math.floor(Math.random() * n);
    const mouse = { x: -1e4, y: -1e4 };
    // Parallax: every node has a depth (z, 0 = far, 1 = near) and shifts by it.
    const par = { x: 0, y: 0, tx: 0, ty: 0 };
    const colors = {};
    let W = 0; let H = 0; let DPR = 1;
    let nodes = []; let edges = []; let adj = []; let packets = [];
    let raf = 0; let onScreen = true; let lastW = 0; let lastH = 0;

    const readColors = () => {
      const cs = getComputedStyle(root);
      ['--net-line', '--net-node', '--net-a', '--net-b', '--net-c'].forEach((k) => {
        colors[k] = cs.getPropertyValue(k).trim() || '150, 180, 220';
      });
    };
    const rgba = (c, a) => `rgba(${c}, ${a.toFixed(3)})`;

    function build() {
      const r = cv.getBoundingClientRect();
      W = Math.max(1, r.width); H = Math.max(1, r.height);
      lastW = W; lastH = H;
      DPR = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(W * DPR);
      cv.height = Math.round(H * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

      const target = W < 640 ? 18 : W < 1100 ? 30 : 42;
      const cols = Math.max(3, Math.round(Math.sqrt((target * W) / H)));
      const rows = Math.max(3, Math.round(target / cols));
      nodes = [];
      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          nodes.push({
            x: (col + 0.5 + rand(-0.38, 0.38)) * (W / cols),
            y: (row + 0.5 + rand(-0.38, 0.38)) * (H / rows),
            r: rand(1, 2.1),
            z: Math.random(),
            px: 0,
            py: 0,
            hub: Math.random() < 0.14,
            flash: 0
          });
        }
      }
      edges = [];
      const seen = new Set();
      nodes.forEach((n, i) => {
        nodes
          .map((m, j) => ({ j, d: (m.x - n.x) ** 2 + (m.y - n.y) ** 2 }))
          .filter((o) => o.j !== i)
          .sort((a, b) => a.d - b.d)
          .slice(0, Math.random() < 0.35 ? 3 : 2)
          .forEach(({ j }) => {
            const key = i < j ? `${i}-${j}` : `${j}-${i}`;
            if (seen.has(key)) return;
            seen.add(key);
            const A = nodes[i]; const B = nodes[j]; const k = rand(-0.22, 0.22);
            const cx = (A.x + B.x) / 2 - (B.y - A.y) * k; const cy = (A.y + B.y) / 2 + (B.x - A.x) * k;
            edges.push({ a: i, b: j, cx, cy, px: cx, py: cy, dz: (A.z + B.z) / 2 - 0.5 });
          });
      });
      adj = nodes.map(() => []);
      edges.forEach((e, idx) => { adj[e.a].push(idx); adj[e.b].push(idx); });
      const count = W < 640 ? 7 : 16;
      packets = Array.from({ length: count }, () => {
        const ei = randInt(edges.length);
        const roll = Math.random();
        return {
          e: ei,
          from: Math.random() < 0.5 ? edges[ei].a : edges[ei].b,
          t: Math.random(),
          v: rand(0.004, 0.009),
          c: roll < 0.2 ? '--net-c' : roll < 0.6 ? '--net-a' : '--net-b',
          trail: []
        };
      });
    }

    function pointOn(e, from, t) {
      const A = nodes[from];
      const B = nodes[from === e.a ? e.b : e.a];
      const u = 1 - t;
      return { x: u * u * A.px + 2 * u * t * e.px + t * t * B.px, y: u * u * A.py + 2 * u * t * e.py + t * t * B.py };
    }

    function draw(advance) {
      ctx.clearRect(0, 0, W, H);
      ctx.lineWidth = 1;
      // Near nodes drift further than far ones (mouse, idle sway, scroll): reads as 3D depth.
      if (advance) { par.x += (par.tx - par.x) * 0.05; par.y += (par.ty - par.y) * 0.05; }
      const now = performance.now() / 1000;
      const sx = par.x * 90 + Math.sin(now * 0.23) * 18;
      const sy = par.y * 60 + Math.cos(now * 0.19) * 12 - Math.min(window.scrollY, H) * 0.45;
      for (const n of nodes) { n.px = n.x + sx * (n.z - 0.5); n.py = n.y + sy * (n.z - 0.5); }
      for (const e of edges) {
        const A = nodes[e.a]; const B = nodes[e.b];
        e.px = e.cx + sx * e.dz; e.py = e.cy + sy * e.dz;
        const boost = Math.max(0, 1 - Math.hypot(e.px - mouse.x, e.py - mouse.y) / 240);
        ctx.strokeStyle = rgba(colors['--net-line'], (0.06 + (e.dz + 0.5) * 0.14) + boost * 0.4);
        ctx.beginPath();
        ctx.moveTo(A.px, A.py);
        ctx.quadraticCurveTo(e.px, e.py, B.px, B.py);
        ctx.stroke();
      }
      for (const n of nodes) {
        const boost = Math.max(0, 1 - Math.hypot(n.px - mouse.x, n.py - mouse.y) / 200);
        const depth = 0.5 + n.z * 0.9;
        const radius = (n.r + (n.hub ? 1.2 : 0)) * depth + boost * 1.8;
        ctx.fillStyle = rgba(n.hub ? colors['--net-a'] : colors['--net-node'], ((n.hub ? 0.7 : 0.38) * (0.45 + n.z * 0.55)) + boost * 0.5);
        ctx.beginPath();
        ctx.arc(n.px, n.py, radius, 0, TAU);
        ctx.fill();
        if (n.flash > 0.02) {
          ctx.strokeStyle = rgba(colors['--net-a'], n.flash * 0.6);
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(n.px, n.py, radius + (1 - n.flash) * 14, 0, TAU);
          ctx.stroke();
          ctx.lineWidth = 1;
          if (advance) n.flash *= 0.94;
        }
      }
      for (const p of packets) {
        if (advance) {
          p.t += p.v;
          if (p.t >= 1) {
            const e = edges[p.e];
            const at = p.from === e.a ? e.b : e.a;
            nodes[at].flash = 1;
            const options = adj[at].filter((k) => k !== p.e);
            p.e = options.length ? options[randInt(options.length)] : p.e;
            p.from = at;
            p.t = 0;
          }
        }
        const pt = pointOn(edges[p.e], p.from, p.t);
        if (advance) { p.trail.push(pt); if (p.trail.length > 18) p.trail.shift(); }
        const col = colors[p.c];
        for (let i = 1; i < p.trail.length; i += 1) {
          const a = i / p.trail.length;
          ctx.strokeStyle = rgba(col, a * 0.55);
          ctx.lineWidth = a * 2.2;
          ctx.beginPath();
          ctx.moveTo(p.trail[i - 1].x, p.trail[i - 1].y);
          ctx.lineTo(p.trail[i].x, p.trail[i].y);
          ctx.stroke();
        }
        const g = ctx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, 9);
        g.addColorStop(0, rgba(col, 0.95));
        g.addColorStop(0.35, rgba(col, 0.35));
        g.addColorStop(1, rgba(col, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 9, 0, TAU);
        ctx.fill();
      }
      ctx.lineWidth = 1;
    }

    const loop = () => { draw(true); raf = requestAnimationFrame(loop); };
    const start = () => { if (!raf && onScreen && !document.hidden && !reduceMotion()) raf = requestAnimationFrame(loop); };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };

    readColors();
    build();
    if (reduceMotion()) draw(false); else start();

    let resizeTimer = 0;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        const r = cv.getBoundingClientRect();
        // Ignore the small height changes mobile browsers make while scrolling.
        if (Math.abs(r.width - lastW) < 2 && Math.abs(r.height - lastH) < 140) return;
        build();
        if (!raf) draw(false);
      }, 200);
    });
    document.addEventListener('themechange', () => { readColors(); if (!raf) draw(false); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else start(); });
    if (hasIO) {
      new IntersectionObserver(([entry]) => {
        onScreen = entry.isIntersecting;
        if (onScreen) start(); else stop();
      }).observe(cv);
    }
    const hero = cv.closest('.hero') || cv;
    hero.addEventListener('pointermove', (e) => {
      const r = cv.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
      par.tx = mouse.x / r.width - 0.5;
      par.ty = mouse.y / r.height - 0.5;
    });
    hero.addEventListener('pointerleave', () => { mouse.x = -1e4; mouse.y = -1e4; par.tx = 0; par.ty = 0; });
  }

  /* ------------------------------------- hero globe: 3D shipping-lane world */
  const globeCanvas = $('[data-globe]');
  if (globeCanvas && globeCanvas.getContext) initGlobe(globeCanvas);

  function initGlobe(cv) {
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    const TAU = Math.PI * 2;
    const D2R = Math.PI / 180;
    // Deliberately coarse continent outlines ([lon, lat] rings): enough to read as a world in dots.
    const LAND = [
      [[-165, 68], [-140, 70], [-120, 72], [-95, 72], [-80, 73], [-65, 62], [-55, 52], [-66, 45], [-70, 42], [-76, 35], [-81, 31], [-80, 25], [-84, 30], [-90, 29], [-97, 27], [-97, 21], [-92, 18], [-87, 21], [-88, 15], [-83, 9], [-79, 8], [-85, 11], [-92, 15], [-105, 20], [-112, 29], [-117, 33], [-124, 40], [-124, 48], [-131, 55], [-140, 60], [-152, 58], [-165, 60]],
      [[-50, 60], [-43, 60], [-22, 70], [-18, 77], [-30, 83], [-55, 82], [-68, 77], [-55, 70]],
      [[-80, 9], [-72, 12], [-62, 10], [-52, 5], [-35, -5], [-39, -15], [-48, -25], [-58, -35], [-65, -42], [-68, -52], [-75, -50], [-74, -40], [-71, -30], [-71, -18], [-76, -14], [-81, -5], [-80, 0]],
      [[-10, 36], [-9, 43], [-2, 44], [-5, 48], [2, 51], [8, 54], [8, 57], [5, 62], [14, 68], [25, 71], [40, 68], [45, 60], [40, 48], [30, 45], [28, 41], [23, 37], [20, 40], [15, 38], [12, 44], [8, 44], [3, 42], [0, 38], [-6, 36]],
      [[30, 45], [40, 48], [45, 60], [40, 68], [60, 70], [80, 73], [100, 77], [130, 72], [160, 70], [180, 68], [180, 62], [165, 60], [160, 52], [142, 46], [135, 43], [130, 42], [127, 38], [122, 40], [120, 35], [122, 30], [120, 24], [110, 20], [108, 15], [109, 11], [105, 9], [103, 1], [100, 6], [98, 10], [98, 16], [94, 17], [92, 22], [88, 22], [80, 15], [77, 8], [72, 20], [67, 25], [60, 25], [57, 26], [50, 30], [48, 29], [56, 24], [58, 20], [52, 16], [44, 12], [42, 16], [38, 22], [35, 28], [33, 31], [35, 36], [27, 37], [27, 41]],
      [[-17, 15], [-17, 21], [-13, 27], [-9, 32], [-6, 36], [10, 37], [11, 33], [20, 31], [25, 32], [33, 31], [35, 28], [38, 22], [43, 12], [51, 12], [48, 5], [40, -3], [40, -10], [35, -20], [33, -27], [27, -34], [20, -35], [18, -30], [12, -17], [13, -10], [9, -1], [9, 4], [3, 6], [-8, 4], [-13, 8]],
      [[44, -16], [50, -13], [50, -18], [47, -25], [44, -23]],
      [[114, -22], [122, -18], [130, -12], [137, -12], [142, -11], [146, -19], [153, -25], [151, -33], [146, -39], [138, -35], [131, -31], [116, -35], [114, -28]],
      [[-5, 50], [1, 51], [0, 53], [-2, 56], [-5, 58], [-6, 55], [-3, 54], [-5, 52]],
      [[130, 31], [135, 34], [140, 35], [141, 41], [145, 44], [141, 45], [139, 40], [136, 36], [130, 34]],
      [[95, 5], [98, 4], [104, -2], [106, -6], [101, -3], [96, 2]],
      [[109, 1], [112, 3], [117, 7], [119, 5], [116, -4], [111, -3]],
      [[131, -1], [138, -2], [146, -5], [150, -10], [142, -9], [138, -8], [132, -4]]
    ].map((ring) => {
      const lons = ring.map((p) => p[0]); const lats = ring.map((p) => p[1]);
      return { ring, x0: Math.min(...lons), x1: Math.max(...lons), y0: Math.min(...lats), y1: Math.max(...lats) };
    });
    // Major container ports [lat, lon, isHq]; lanes join them like a liner network.
    const PORTS = [
      [55.7, 12.6, true], [51.9, 4.1], [36.1, -5.4], [25.0, 55.1], [18.9, 72.9], [6.9, 79.8], [1.3, 103.8], [31.2, 121.5],
      [35.6, 139.8], [33.7, -118.3], [40.7, -74.0], [8.9, -79.6], [-24.0, -46.3], [-29.9, 31.0], [-33.9, 151.2]
    ];
    const LANES = [[0, 1], [1, 2], [1, 10], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 11], [11, 10], [2, 12], [12, 13], [13, 6], [6, 14], [3, 13], [7, 9]];

    const vec = (lat, lon) => { const la = lat * D2R; const lo = lon * D2R; return [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)]; };
    const inRing = (lon, lat, ring) => {
      let inside = false;
      for (let i = 0, j = ring.length - 1; i < ring.length; j = i, i += 1) {
        const [xi, yi] = ring[i]; const [xj, yj] = ring[j];
        if ((yi > lat) !== (yj > lat) && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
      }
      return inside;
    };
    const isLand = (lon, lat) => lat < -68 || LAND.some((l) => lon >= l.x0 && lon <= l.x1 && lat >= l.y0 && lat <= l.y1 && inRing(lon, lat, l.ring));

    const land = []; const sea = [];
    const N = 5200; const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i += 1) {
      const y = 1 - ((i + 0.5) / N) * 2; const r = Math.sqrt(1 - y * y); const th = golden * i;
      const p = [Math.cos(th) * r, y, Math.sin(th) * r];
      if (isLand(Math.atan2(p[0], p[2]) / D2R, Math.asin(y) / D2R)) land.push(p);
      else if (i % 6 === 0) sea.push(p);
    }
    const hubs = PORTS.map(([lat, lon, hq]) => ({ v: vec(lat, lon), hq: !!hq, phase: Math.random() }));
    const SEG = 44;
    const arcs = LANES.map(([a, b]) => {
      const A = hubs[a].v; const B = hubs[b].v;
      const w = Math.acos(Math.max(-1, Math.min(1, A[0] * B[0] + A[1] * B[1] + A[2] * B[2])));
      const sw = Math.sin(w) || 1; const lift = 0.03 + 0.09 * (w / Math.PI);
      const pts = [];
      for (let k = 0; k <= SEG; k += 1) {
        const t = k / SEG; const s1 = Math.sin((1 - t) * w) / sw; const s2 = Math.sin(t * w) / sw; const h = 1 + lift * Math.sin(Math.PI * t);
        pts.push([(A[0] * s1 + B[0] * s2) * h, (A[1] * s1 + B[1] * s2) * h, (A[2] * s1 + B[2] * s2) * h]);
      }
      return { pts, proj: pts.map(() => [0, 0, 0, 0]), t: Math.random(), v: 0.0017 / Math.max(0.35, w) };
    });

    const col = {};
    const readColors = () => {
      const cs = getComputedStyle(root);
      col.node = cs.getPropertyValue('--net-node').trim() || '165, 192, 228';
      col.a = cs.getPropertyValue('--net-a').trim() || '45, 212, 191';
      col.b = cs.getPropertyValue('--net-b').trim() || '56, 189, 248';
      col.c = cs.getPropertyValue('--net-c').trim() || '251, 191, 90';
    };
    const rgba = (c, a) => `rgba(${c}, ${Math.max(0, Math.min(1, a)).toFixed(3)})`;

    let W = 1; let H = 1; let R = 1; let cx = 0; let cy = 0;
    let spin = -0.35; let tilt = 0.42; let tiltTarget = 0.42; let boost = 0; let boostTarget = 0;
    let raf = 0; let last = 0; let onScreen = true;

    function size() {
      // Layout size, not getBoundingClientRect: the portrait is tilted/scaled by CSS transforms.
      W = Math.max(1, cv.clientWidth); H = Math.max(1, cv.clientHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx = W / 2; cy = H / 2; R = W * 0.455;
    }

    function draw(now, animate) {
      const dt = animate && last ? Math.min(3, (now - last) / 16.67) : 0;
      last = now;
      if (animate) {
        boost += (boostTarget - boost) * 0.05;
        tilt += (tiltTarget - tilt) * 0.05;
        spin += (0.0024 + boost) * dt;
      }
      const ca = Math.cos(spin); const sa = Math.sin(spin); const cb = Math.cos(tilt); const sb = Math.sin(tilt);
      const P = (p, out) => {
        const x = p[0] * ca + p[2] * sa; const z1 = -p[0] * sa + p[2] * ca;
        out[0] = cx + x * R; out[1] = cy - (p[1] * cb - z1 * sb) * R; out[2] = p[1] * sb + z1 * cb;
        return out;
      };
      const q = [0, 0, 0];
      ctx.clearRect(0, 0, W, H);

      // Lit sphere body and atmosphere rim.
      const body = ctx.createRadialGradient(cx - R * 0.38, cy - R * 0.42, R * 0.08, cx, cy, R);
      body.addColorStop(0, rgba(col.b, 0.2)); body.addColorStop(0.65, rgba(col.a, 0.05)); body.addColorStop(1, rgba(col.b, 0.14));
      ctx.fillStyle = body; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.fill();
      const rim = ctx.createRadialGradient(cx, cy, R * 0.9, cx, cy, R * 1.09);
      rim.addColorStop(0, rgba(col.b, 0)); rim.addColorStop(0.45, rgba(col.b, 0.45)); rim.addColorStop(1, rgba(col.b, 0));
      ctx.fillStyle = rim; ctx.beginPath(); ctx.arc(cx, cy, R * 1.09, 0, TAU); ctx.fill();

      for (const p of sea) {
        P(p, q); if (q[2] <= 0) continue;
        ctx.fillStyle = rgba(col.node, 0.04 + q[2] * 0.1);
        ctx.fillRect(q[0] - 0.6, q[1] - 0.6, 1.2, 1.2);
      }
      for (const p of land) {
        P(p, q); if (q[2] <= 0.02) continue;
        const s = 0.7 + q[2] * 0.9;
        ctx.fillStyle = rgba(col.node, 0.3 + q[2] * 0.7);
        ctx.beginPath(); ctx.arc(q[0], q[1], s, 0, TAU); ctx.fill();
      }

      // Lanes: hidden where they pass behind the globe, packets travel along them.
      const R2 = R * R;
      for (const arc of arcs) {
        const pr = arc.proj;
        for (let k = 0; k < arc.pts.length; k += 1) {
          const o = P(arc.pts[k], pr[k]);
          o[3] = o[2] > 0 || (o[0] - cx) ** 2 + (o[1] - cy) ** 2 > R2 ? 1 : 0;
        }
        ctx.strokeStyle = rgba(col.a, 0.72); ctx.lineWidth = 1.5;
        ctx.beginPath();
        let pen = false;
        for (const o of pr) {
          if (!o[3]) { pen = false; continue; }
          if (pen) ctx.lineTo(o[0], o[1]); else { ctx.moveTo(o[0], o[1]); pen = true; }
        }
        ctx.stroke();

        arc.t = (arc.t + arc.v * dt) % 1;
        const f = arc.t * (pr.length - 1); const k0 = Math.floor(f); const fr = f - k0;
        for (let j = 0; j < 9; j += 1) {
          const a = pr[k0 - j - 1]; const b = pr[k0 - j];
          if (!a || !b || !a[3] || !b[3]) continue;
          const fade = 1 - j / 9;
          ctx.strokeStyle = rgba(col.b, fade * 0.85); ctx.lineWidth = 0.5 + fade * 2;
          ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
        }
        const h0 = pr[k0]; const h1 = pr[Math.min(pr.length - 1, k0 + 1)];
        if (h0[3] && h1[3]) {
          const hx = h0[0] + (h1[0] - h0[0]) * fr; const hy = h0[1] + (h1[1] - h0[1]) * fr;
          const g = ctx.createRadialGradient(hx, hy, 0, hx, hy, 7);
          g.addColorStop(0, rgba(col.b, 1)); g.addColorStop(0.35, rgba(col.b, 0.4)); g.addColorStop(1, rgba(col.b, 0));
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(hx, hy, 7, 0, TAU); ctx.fill();
        }
      }

      // Ports pulse; the HQ port is amber.
      for (const hb of hubs) {
        P(hb.v, q); if (q[2] <= 0.05) continue;
        const c = hb.hq ? col.c : col.a;
        const ph = ((now / 1000) * 0.55 + hb.phase) % 1;
        ctx.strokeStyle = rgba(c, (1 - ph) * 0.75 * q[2]); ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(q[0], q[1], 2.5 + ph * 9, 0, TAU); ctx.stroke();
        ctx.fillStyle = rgba(c, 0.95); ctx.beginPath(); ctx.arc(q[0], q[1], hb.hq ? 3 : 2.3, 0, TAU); ctx.fill();
      }
    }

    const loop = (now) => { draw(now, true); raf = requestAnimationFrame(loop); };
    const start = () => { if (!raf && onScreen && !document.hidden && !reduceMotion()) { last = 0; raf = requestAnimationFrame(loop); } };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    const still = () => { if (!raf) draw(0, false); };

    readColors();
    size();
    const portrait = cv.closest('.portrait');
    if (portrait) portrait.classList.add('has-globe');
    if (reduceMotion()) still(); else start();

    if ('ResizeObserver' in window) new ResizeObserver(() => { size(); still(); }).observe(cv);
    document.addEventListener('themechange', () => { readColors(); still(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else start(); });
    if (hasIO) {
      new IntersectionObserver(([entry]) => {
        onScreen = entry.isIntersecting;
        if (onScreen) start(); else stop();
      }).observe(cv);
    }
    // The cursor steers the globe: sideways speeds the spin, up/down tips the poles.
    const stage = cv.closest('.hero-visual');
    if (stage && mqFine.matches) {
      stage.addEventListener('pointermove', (e) => {
        const r = stage.getBoundingClientRect();
        boostTarget = ((e.clientX - r.left) / r.width - 0.5) * 0.03;
        tiltTarget = 0.42 + ((e.clientY - r.top) / r.height - 0.5) * 0.5;
      });
      stage.addEventListener('pointerleave', () => { boostTarget = 0; tiltTarget = 0.42; });
    }
  }

  /* ------------------- hero: logos and light trails orbiting in true 3D */
  const orbitHost = $('.portrait');
  if (orbitHost) initOrbit3d(orbitHost);

  function initOrbit3d(host) {
    const back = $('[data-orbit-back]', host);
    const front = $('[data-orbit-front]', host);
    if (!back || !front || !back.getContext) return;
    const bctx = back.getContext('2d');
    const fctx = front.getContext('2d');
    if (!bctx || !fctx) return;
    const orbs = $$('.orb', host);
    const TAU = Math.PI * 2;
    const PERSP = 1100; // matches perspective(1100px) on .portrait, so canvas and DOM logos line up
    // base/min: radius as a share of the portrait size (shrunk to fit the screen, never inside the globe);
    // tilt: lean toward the viewer; roll: sideways bank.
    const RINGS = [
      { base: 0.66, min: 0.56, r: 0.66, tilt: 0.34, roll: -0.16, speed: 0.22, color: 'a', packets: [] },
      { base: 0.84, min: 0.62, r: 0.84, tilt: 0.5, roll: 0.3, speed: -0.34, color: 'b', packets: [0, 2.1, 4.2] }
    ];
    const col = {};
    const readColors = () => {
      const cs = getComputedStyle(root);
      col.a = cs.getPropertyValue('--net-a').trim() || '45, 212, 191';
      col.b = cs.getPropertyValue('--net-b').trim() || '56, 189, 248';
      col.c = cs.getPropertyValue('--net-c').trim() || '251, 191, 90';
    };
    const rgba = (c, a) => `rgba(${c}, ${Math.max(0, Math.min(1, a)).toFixed(3)})`;

    let S = 1; let W = 1; let raf = 0; let onScreen = true;
    const size = () => {
      S = Math.max(1, host.clientWidth);
      W = Math.max(1, back.clientWidth);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      [back, front].forEach((c) => { c.width = Math.round(W * dpr); c.height = Math.round(W * dpr); });
      [bctx, fctx].forEach((c) => c.setTransform(dpr, 0, 0, dpr, 0, 0));
      // Keep the rings on screen: fit the outer ring into the space beside the portrait.
      const rect = host.getBoundingClientRect();
      const centre = rect.left + rect.width / 2;
      const room = Math.min(centre, document.documentElement.clientWidth - centre) - 14;
      const fit = Math.min(1, room / (RINGS[1].base * S * 1.05));
      RINGS.forEach((ring) => { ring.r = Math.max(ring.min, ring.base * fit); });
    };
    // 3D point on a ring: x right, y up, z toward the viewer (portrait centre is the origin).
    const point = (ring, th) => {
      const r = ring.r * S; const x = r * Math.cos(th); const zr = r * Math.sin(th);
      const y1 = -zr * Math.sin(ring.tilt); const z = zr * Math.cos(ring.tilt);
      return [x * Math.cos(ring.roll) - y1 * Math.sin(ring.roll), x * Math.sin(ring.roll) + y1 * Math.cos(ring.roll), z];
    };
    const screen = (p) => { const k = PERSP / (PERSP - p[2]); return [W / 2 + p[0] * k, W / 2 - p[1] * k, k]; };

    function draw(t) {
      bctx.clearRect(0, 0, W, W);
      fctx.clearRect(0, 0, W, W);
      for (const ring of RINGS) {
        // The ring itself: the half facing the viewer is drawn in front of the photo, the rest behind the globe.
        const steps = 160; let prev = null;
        for (let i = 0; i <= steps; i += 1) {
          const p = point(ring, (i / steps) * TAU); const s = screen(p);
          if (prev) {
            const c = (p[2] + prev[2]) / 2 > 0 ? fctx : bctx;
            const depth = (p[2] / (ring.r * S) + 1) / 2;
            c.strokeStyle = rgba(col[ring.color], 0.16 + depth * 0.5);
            c.lineWidth = 0.8 + depth * 1.4;
            c.beginPath(); c.moveTo(prev[3], prev[4]); c.lineTo(s[0], s[1]); c.stroke();
          }
          prev = [p[0], p[1], p[2], s[0], s[1]];
        }
        // Light packets with comet tails.
        ring.packets.forEach((phase, n) => {
          const head = phase + t * ring.speed;
          const dir = Math.sign(ring.speed) || 1;
          const tint = n === 1 ? col.c : col[ring.color];
          let last = null;
          for (let j = 0; j <= 22; j += 1) {
            const p = point(ring, head - dir * j * 0.028); const s = screen(p);
            if (last) {
              const c = p[2] > 0 ? fctx : bctx; const fade = 1 - j / 22;
              c.strokeStyle = rgba(tint, fade * 0.9); c.lineWidth = (0.6 + fade * 3) * s[2];
              c.beginPath(); c.moveTo(last[0], last[1]); c.lineTo(s[0], s[1]); c.stroke();
            }
            last = s;
          }
          const p = point(ring, head); const s = screen(p); const c = p[2] > 0 ? fctx : bctx; const rad = 10 * s[2];
          const g = c.createRadialGradient(s[0], s[1], 0, s[0], s[1], rad);
          g.addColorStop(0, rgba(tint, 1)); g.addColorStop(0.3, rgba(tint, 0.45)); g.addColorStop(1, rgba(tint, 0));
          c.fillStyle = g; c.beginPath(); c.arc(s[0], s[1], rad, 0, TAU); c.fill();
        });
      }
      // Tech logos ride the inner ring as real 3D objects: CSS perspective scales them and the browser hides them behind the globe.
      const ring = RINGS[0];
      orbs.forEach((orb, i) => {
        const p = point(ring, t * ring.speed + (i / orbs.length) * TAU);
        const depth = (p[2] / (ring.r * S) + 1) / 2;
        orb.style.transform = `translate3d(${p[0].toFixed(1)}px, ${(-p[1]).toFixed(1)}px, ${p[2].toFixed(1)}px)`;
        orb.style.opacity = (0.55 + depth * 0.45).toFixed(3);
      });
    }

    const loop = (now) => { draw(now / 1000); raf = requestAnimationFrame(loop); };
    const start = () => { if (!raf && onScreen && !document.hidden && !reduceMotion()) raf = requestAnimationFrame(loop); };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };

    readColors();
    size();
    host.classList.add('orbit-live');
    draw(0);
    start();
    if ('ResizeObserver' in window) new ResizeObserver(() => { size(); if (!raf) draw(0); }).observe(host);
    let resizeTimer = 0;
    window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => { size(); if (!raf) draw(0); }, 150); });
    document.addEventListener('themechange', () => { readColors(); if (!raf) draw(0); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else start(); });
    if (hasIO) {
      new IntersectionObserver(([entry]) => {
        onScreen = entry.isIntersecting;
        if (onScreen) start(); else stop();
      }).observe(host);
    }
  }

  /* ------------------------------------------ skills: 3D tech-logo sphere */
  const sphereEl = $('[data-sphere]');
  if (sphereEl) initSphere(sphereEl);

  function initSphere(el) {
    // [icon file, name, needs dark-mode inversion]
    const LOGOS = [
      ['csharp', 'C#'], ['dotnetcore', '.NET'], ['azure', 'Azure'], ['redis', 'Redis'], ['apachekafka', 'Kafka', 1],
      ['kubernetes', 'Kubernetes'], ['docker', 'Docker'], ['microsoftsqlserver', 'SQL Server', 1], ['postgresql', 'PostgreSQL'],
      ['mongodb', 'MongoDB'], ['cassandra', 'Cassandra', 1], ['amazonwebservices', 'AWS', 1], ['azuredevops', 'Azure DevOps'],
      ['githubactions', 'GitHub Actions'], ['git', 'Git'], ['github', 'GitHub', 1], ['terraform', 'Terraform'], ['sonarqube', 'SonarQube'],
      ['grafana', 'Grafana'], ['prometheus', 'Prometheus'], ['kibana', 'Kibana'], ['angular', 'Angular'], ['nextjs', 'Next.js'],
      ['react', 'React'], ['typescript', 'TypeScript'], ['java', 'Java'], ['html5', 'HTML'], ['css3', 'CSS']
    ];
    const golden = Math.PI * (3 - Math.sqrt(5));
    const items = LOGOS.map(([file, name, mono], i) => {
      const y = 1 - ((i + 0.5) / LOGOS.length) * 2; const r = Math.sqrt(1 - y * y); const th = golden * i;
      const node = document.createElement('span');
      node.className = 'ts-item';
      node.title = name;
      const img = document.createElement('img');
      img.src = `assets/icons/${file}.svg`;
      img.alt = '';
      img.width = 26; img.height = 26;
      img.decoding = 'async';
      img.draggable = false;
      if (mono) img.className = 'logo-mono';
      node.appendChild(img);
      el.appendChild(node);
      return { node, v: [Math.cos(th) * r, y, Math.sin(th) * r] };
    });

    const idle = { x: 0.0012, y: 0.0045 };
    const vel = { x: idle.x, y: idle.y };
    let R = 0; let raf = 0; let onScreen = false; let dragging = false; let lastX = 0; let lastY = 0;

    const rotate = (ax, ay) => {
      const cX = Math.cos(ax); const sX = Math.sin(ax); const cY = Math.cos(ay); const sY = Math.sin(ay);
      for (const it of items) {
        const [x, y, z] = it.v;
        const x1 = x * cY + z * sY; const z1 = -x * sY + z * cY;
        it.v[0] = x1; it.v[1] = y * cX - z1 * sX; it.v[2] = y * sX + z1 * cX;
      }
    };
    const render = () => {
      for (const it of items) {
        const [x, y, z] = it.v; const d = (z + 1) / 2;
        it.node.style.transform = `translate3d(${(x * R).toFixed(1)}px, ${(-y * R).toFixed(1)}px, 0) scale(${(0.55 + d * 0.6).toFixed(3)})`;
        it.node.style.opacity = (0.2 + d * 0.8).toFixed(3);
        it.node.style.zIndex = String(Math.round(d * 100));
      }
    };
    const measure = () => { R = el.clientWidth * 0.4; render(); };

    const loop = () => {
      if (!dragging) {
        vel.x += (idle.x - vel.x) * 0.025;
        vel.y += (idle.y - vel.y) * 0.025;
        rotate(vel.x, vel.y);
        render();
      }
      raf = requestAnimationFrame(loop);
    };
    const start = () => { if (!raf && onScreen && !document.hidden && !reduceMotion()) raf = requestAnimationFrame(loop); };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };

    el.addEventListener('pointerdown', (e) => {
      dragging = true; lastX = e.clientX; lastY = e.clientY;
      el.classList.add('is-dragging');
      if (el.setPointerCapture) el.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const ax = (e.clientY - lastY) * 0.006; const ay = (e.clientX - lastX) * 0.006;
      lastX = e.clientX; lastY = e.clientY;
      rotate(ax, ay); render();
      vel.x = ax; vel.y = ay;
    });
    const release = () => { dragging = false; el.classList.remove('is-dragging'); };
    el.addEventListener('pointerup', release);
    el.addEventListener('pointercancel', release);

    measure();
    if ('ResizeObserver' in window) new ResizeObserver(measure).observe(el);
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else start(); });
    if (hasIO) {
      new IntersectionObserver(([entry]) => {
        onScreen = entry.isIntersecting;
        if (onScreen) start(); else stop();
      }).observe(el);
    } else { onScreen = true; start(); }
  }
})();
