/*!
 * Photography gallery + lightbox.
 * Sample/placeholder tiles rendered with CSS gradients (no image files yet) —
 * replace the `photos` array below with real photos when ready:
 *   { title, category, year, gradient: 'linear-gradient(...)', icon: '🏔️' }
 * or point `image` at a real file path (e.g. 'assets/photography/dune.jpg')
 * and the lightbox/grid will use it instead of the gradient placeholder.
 */
(function () {
  'use strict';

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var photos = [
    { title: 'Salt Pans at Dawn', category: 'landscape', year: '2009', icon: '🌅', gradient: 'linear-gradient(135deg,#f97316,#facc15)' },
    { title: 'Souillac Coastline', category: 'landscape', year: '2011', icon: '🌊', gradient: 'linear-gradient(135deg,#0ea5e9,#22d3ee)' },
    { title: 'Market Morning', category: 'street', year: '2010', icon: '🧺', gradient: 'linear-gradient(135deg,#f43f5e,#fb923c)' },
    { title: 'Rush Hour, Port Louis', category: 'street', year: '2012', icon: '🚦', gradient: 'linear-gradient(135deg,#334155,#64748b)' },
    { title: 'Portrait in Natural Light', category: 'portrait', year: '2013', icon: '🧑‍🎨', gradient: 'linear-gradient(135deg,#a855f7,#6366f1)' },
    { title: 'The Craftsman', category: 'portrait', year: '2015', icon: '🛠️', gradient: 'linear-gradient(135deg,#b45309,#f59e0b)' },
    { title: 'Dew on a Leaf', category: 'macro', year: '2014', icon: '🍃', gradient: 'linear-gradient(135deg,#16a34a,#4ade80)' },
    { title: 'Insect Study', category: 'macro', year: '2016', icon: '🐝', gradient: 'linear-gradient(135deg,#ca8a04,#eab308)' },
    { title: 'Sugarcane Fields', category: 'nature', year: '2017', icon: '🌾', gradient: 'linear-gradient(135deg,#84cc16,#22c55e)' },
    { title: 'Storm Over the Lagoon', category: 'nature', year: '2019', icon: '⛈️', gradient: 'linear-gradient(135deg,#1e3a8a,#6366f1)' },
    { title: 'Botanical Garden', category: 'nature', year: '2021', icon: '🌿', gradient: 'linear-gradient(135deg,#059669,#10b981)' },
    { title: 'Insight Contest Winner', category: 'landscape', year: '2009', icon: '🏆', gradient: 'linear-gradient(135deg,#6366f1,#06b6d4)' }
  ];

  document.addEventListener('DOMContentLoaded', function () {
    var grid = $('#galleryGrid');
    if (!grid) return;

    renderGrid(grid);
    initFilters(grid);
    initLightbox();
  });

  function renderGrid(grid) {
    var frag = document.createDocumentFragment();
    photos.forEach(function (photo, index) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'photo-tile';
      btn.setAttribute('data-category', photo.category);
      btn.setAttribute('data-index', index);
      btn.setAttribute('aria-label', 'Open photo: ' + photo.title);

      var bg = document.createElement('div');
      bg.className = 'photo-tile-bg';
      bg.style.background = photo.gradient;
      bg.innerHTML = '<span style="font-size:2.4rem">' + photo.icon + '</span>';

      var caption = document.createElement('div');
      caption.className = 'photo-tile-caption';
      caption.innerHTML = '<strong>' + photo.title + '</strong><span>' + photo.category + ' · ' + photo.year + '</span>';

      btn.appendChild(bg);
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
      imageEl.style.background = photo.gradient;
      imageEl.innerHTML = '<span>' + photo.icon + '</span>';
    }
    if (captionEl) {
      captionEl.textContent = photo.title + ' — ' + photo.category + ', ' + photo.year;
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

    /* Basic touch swipe support */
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
