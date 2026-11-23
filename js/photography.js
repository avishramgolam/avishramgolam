/*!
 * Photography gallery + lightbox — TEMPLATE, currently unused.
 *
 * The live photography page does not render a gallery yet, so photography.html
 * does not load this file. It is kept here ready for real photographs.
 *
 * To switch the gallery on:
 *   1. Put your images in assets/photography/ (plus a smaller *-thumb.jpg each).
 *   2. Fill in the `photos` array below. Every entry needs a real `src` and a
 *      descriptive `alt` — the alt text is what gets a photo into image search,
 *      so describe the actual photograph, not the filename.
 *   3. In photography.html, restore the gallery container and lightbox markup,
 *      and re-add <script src="js/photography.js" defer></script>.
 *
 * Deliberately empty: invented photo titles must never ship as if they were
 * real work, because on a live page they misrepresent the portfolio.
 */
(function () {
  'use strict';

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* Example entry:
   * { src: 'assets/photography/souillac-cliffs.jpg',
   *   thumb: 'assets/photography/souillac-cliffs-thumb.jpg',
   *   width: 1600, height: 1067,
   *   alt: 'Basalt cliffs at Souillac with waves breaking at dawn',
   *   title: 'Souillac Cliffs', category: 'landscape', year: '2011' }
   */
  var photos = [];

  document.addEventListener('DOMContentLoaded', function () {
    var grid = $('#galleryGrid');
    if (!grid || !photos.length) return;
    renderGrid(grid);
    initFilters(grid);
    initLightbox();
  });

  /* Real <img> elements, so the photographs are indexable by image search. */
  function renderGrid(grid) {
    var frag = document.createDocumentFragment();
    photos.forEach(function (photo, index) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'photo-tile';
      btn.setAttribute('data-category', photo.category || '');
      btn.setAttribute('aria-label', 'Open photo: ' + (photo.title || photo.alt || ''));

      var img = document.createElement('img');
      img.src = photo.thumb || photo.src;
      img.alt = photo.alt || '';
      img.loading = 'lazy';
      img.decoding = 'async';
      if (photo.width) img.width = photo.width;
      if (photo.height) img.height = photo.height;

      var caption = document.createElement('div');
      caption.className = 'photo-tile-caption';
      var strong = document.createElement('strong');
      strong.textContent = photo.title || '';
      var span = document.createElement('span');
      span.textContent = [photo.category, photo.year].filter(Boolean).join(' · ');
      caption.appendChild(strong);
      caption.appendChild(span);

      btn.appendChild(img);
      btn.appendChild(caption);
      btn.addEventListener('click', function () { openLightbox(index); });
      frag.appendChild(btn);
    });
    grid.appendChild(frag);
  }

  function initFilters(grid) {
    var buttons = $$('.filter-btn');
    if (!buttons.length) return;
    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        buttons.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        var filter = btn.getAttribute('data-filter');
        $$('.photo-tile', grid).forEach(function (tile) {
          var match = filter === 'all' || tile.getAttribute('data-category') === filter;
          tile.classList.toggle('hidden-tile', !match);
        });
      });
    });
  }

  /* ---------------- Lightbox ---------------- */
  var currentIndex = 0;

  function visiblePhotoIndices() {
    var activeFilter = $('.filter-btn.active');
    var filter = activeFilter ? activeFilter.getAttribute('data-filter') : 'all';
    var indices = [];
    photos.forEach(function (photo, i) {
      if (filter === 'all' || photo.category === filter) indices.push(i);
    });
    return indices.length ? indices : photos.map(function (_, i) { return i; });
  }

  function openLightbox(index) {
    currentIndex = index;
    renderLightbox();
    var lb = $('#lightbox');
    if (!lb) return;
    lb.classList.add('open');
    lb.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    var lb = $('#lightbox');
    if (!lb) return;
    lb.classList.remove('open');
    lb.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function renderLightbox() {
    var photo = photos[currentIndex];
    if (!photo) return;
    var imageEl = $('#lightboxImage');
    var captionEl = $('#lightboxCaption');
    if (imageEl) {
      imageEl.innerHTML = '';
      var img = document.createElement('img');
      img.src = photo.src;
      img.alt = photo.alt || '';
      imageEl.appendChild(img);
    }
    if (captionEl) {
      captionEl.textContent = [photo.title, photo.category, photo.year].filter(Boolean).join(' — ');
    }
  }

  function step(direction) {
    var indices = visiblePhotoIndices();
    var pos = indices.indexOf(currentIndex);
    if (pos === -1) pos = 0;
    pos = (pos + direction + indices.length) % indices.length;
    currentIndex = indices[pos];
    renderLightbox();
  }

  function initLightbox() {
    var lb = $('#lightbox');
    if (!lb) return;

    var closeBtn = $('#lightboxClose');
    var prevBtn = $('#lightboxPrev');
    var nextBtn = $('#lightboxNext');

    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
    if (prevBtn) prevBtn.addEventListener('click', function () { step(-1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { step(1); });
    $$('[data-lb-close]', lb).forEach(function (el) { el.addEventListener('click', closeLightbox); });

    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowRight') step(1);
      else if (e.key === 'ArrowLeft') step(-1);
    });

    var touchStartX = null;
    lb.addEventListener('touchstart', function (e) {
      touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (touchStartX === null) return;
      var dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 40) step(dx > 0 ? -1 : 1);
      touchStartX = null;
    }, { passive: true });
  }
})();
