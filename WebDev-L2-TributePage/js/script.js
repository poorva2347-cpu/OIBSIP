/* Rohit Sharma — The Art of Perfect Timing
   Vanilla JavaScript, no dependencies. Each feature is one small function. */
(function () {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  /* ---------- Header, mobile menu, back to top ---------- */
  function setUpHeader() {
    const header = $('.site-header');
    const toTop = $('.to-top');
    const toggle = $('.menu-toggle');
    const nav = $('.site-nav');
    const label = $('.menu-toggle__text');

    function onScroll() {
      header.classList.toggle('is-stuck', window.scrollY > 8);
      toTop.classList.toggle('is-visible', window.scrollY > window.innerHeight);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    function setMenu(open) {
      toggle.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('is-open', open);
      document.body.classList.toggle('menu-open', open);
      label.textContent = open ? 'Close' : 'Menu';
    }
    const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';

    toggle.addEventListener('click', () => setMenu(!isOpen()));
    nav.addEventListener('click', (event) => { if (event.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && isOpen()) { setMenu(false); toggle.focus(); }
    });
    // Tabbing past the last link closes the menu instead of moving behind it
    header.addEventListener('focusout', (event) => {
      if (isOpen() && event.relatedTarget && !header.contains(event.relatedTarget)) setMenu(false);
    });
    window.matchMedia('(min-width: 1024px)').addEventListener('change', () => setMenu(false));
  }

  /* ---------- Current section in the navigation ---------- */
  function setUpActiveNav() {
    const links = $$('.site-nav a');
    const sections = links.map((link) => $(link.getAttribute('href')));
    let queued = false;

    function update() {
      queued = false;
      const line = window.innerHeight * 0.35;
      let current = -1;
      sections.forEach((section, i) => { if (section.getBoundingClientRect().top <= line) current = i; });
      links.forEach((link, i) => {
        if (i === current) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    }
    window.addEventListener('scroll', () => {
      if (!queued) { queued = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  /* ---------- 264: one mark for every run ---------- */
  function drawInnings() {
    const holder = $('#innings');
    const marks = document.createDocumentFragment();
    for (let run = 1; run <= 264; run += 1) {
      const mark = document.createElement('i');
      mark.style.setProperty('--n', run);
      if (run % 50 === 0 || run === 264) {
        mark.className = 'is-fifty';
        mark.dataset.run = run;
      }
      marks.append(mark);
    }
    holder.append(marks);
  }

  /* ---------- Timeline axis and filters ---------- */
  function setUpTimeline() {
    const items = $$('.milestone');
    const buttons = $$('.filters button');
    const status = $('#timeline-status');
    const axis = $('#axis');
    const first = 2007;
    const last = 2025;
    const position = (year) => `${((year - first) / (last - first)) * 100}%`;

    for (let year = first; year <= last; year += 1) {
      const tick = document.createElement('span');
      tick.className = 'axis__tick';
      tick.style.left = position(year);
      axis.append(tick);
    }
    const dots = items.map((item) => {
      const dot = document.createElement('a');
      dot.href = `#${item.id}`;
      dot.textContent = item.dataset.year;
      dot.style.left = position(item.dataset.year);
      axis.append(dot);
      return dot;
    });

    function applyFilter(filter) {
      let shown = 0;
      items.forEach((item, i) => {
        const match = filter === 'all' || item.dataset.tags.split(' ').includes(filter);
        item.hidden = !match;
        dots[i].classList.toggle('is-off', !match);
        if (match) { dots[i].removeAttribute('tabindex'); shown += 1; }
        else dots[i].setAttribute('tabindex', '-1');
        // Replay the reveal so the new selection reads as a change
        item.classList.remove('is-seen');
        if (match) requestAnimationFrame(() => requestAnimationFrame(() => item.classList.add('is-seen')));
      });
      buttons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.filter === filter)));
      status.textContent = `Showing ${shown} of ${items.length} dates`;
    }
    buttons.forEach((button) => button.addEventListener('click', () => applyFilter(button.dataset.filter)));
  }

  /* ---------- Scroll reveals ---------- */
  function setUpReveals() {
    const targets = $$('[data-reveal], .milestone, .innings__runs, .hundreds');
    if (!('IntersectionObserver' in window)) {
      targets.forEach((target) => target.classList.add('is-seen'));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-seen');
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    targets.forEach((target) => observer.observe(target));
  }

  /* ---------- Photograph viewer ---------- */
  function setUpLightbox() {
    const dialog = $('#lightbox');
    const image = $('#lightbox-image');
    const caption = $('#lightbox-caption');
    const count = $('#lightbox-count');
    const sheet = $('#contact-sheet');

    // The hero photograph is not a link, so it is added by hand
    const photos = [{
      src: 'assets/images/t20-world-cup-2024-trophy.jpg',
      alt: $('.hero__photo').alt,
      caption: 'Barbados, 2024. World champions, with the T20 trophy.',
    }];
    $$('[data-photo]').forEach((link) => {
      const index = photos.push({
        src: link.getAttribute('href'),
        alt: $('img', link).alt,
        caption: $('figcaption', link.parentElement).textContent.trim(),
      }) - 1;
      link.addEventListener('click', (event) => {
        if (event.ctrlKey || event.metaKey || event.shiftKey) return;
        event.preventDefault();
        open(index);
      });
    });

    photos.forEach((photo, index) => {
      const name = photo.src.split('/').pop().replace(/\.\w+$/, '');
      const item = document.createElement('li');
      const button = document.createElement('button');
      const thumb = new Image(240, 320);
      button.type = 'button';
      button.setAttribute('aria-label', `View photograph ${index + 1}: ${photo.caption}`);
      thumb.loading = 'lazy';
      thumb.alt = '';
      thumb.src = `assets/images/small/${name}-240.webp`;
      button.append(thumb);
      button.addEventListener('click', () => open(index));
      item.append(button);
      sheet.append(item);
    });

    let current = 0;
    function show(index) {
      current = (index + photos.length) % photos.length;
      const photo = photos[current];
      image.classList.remove('is-changing');
      void image.offsetWidth; // restart the fade
      image.classList.add('is-changing');
      image.src = photo.src;
      image.alt = photo.alt;
      caption.textContent = photo.caption;
      count.textContent = `${current + 1} of ${photos.length}`;
      new Image().src = photos[(current + 1) % photos.length].src;
    }
    function open(index) {
      show(index);
      dialog.showModal(); // traps focus, closes on Escape and returns focus
      document.body.classList.add('is-viewing');
    }

    dialog.addEventListener('close', () => document.body.classList.remove('is-viewing'));
    dialog.addEventListener('click', (event) => {
      const step = event.target.closest('[data-step]');
      if (step) show(current + Number(step.dataset.step));
      else if (event.target.closest('[data-close]') || event.target.matches('.lightbox__stage')) dialog.close();
    });
    dialog.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowRight') show(current + 1);
      if (event.key === 'ArrowLeft') show(current - 1);
    });

    let startX = null;
    const stage = $('.lightbox__stage');
    stage.addEventListener('touchstart', (event) => {
      startX = event.touches.length === 1 ? event.touches[0].clientX : null;
    }, { passive: true });
    stage.addEventListener('touchend', (event) => {
      if (startX === null) return;
      const distance = event.changedTouches[0].clientX - startX;
      if (Math.abs(distance) > 45) show(current + (distance < 0 ? 1 : -1));
      startX = null;
    });
  }

  setUpHeader();
  setUpActiveNav();
  drawInnings();
  setUpTimeline();
  setUpReveals();
  setUpLightbox();
}());
