/*!
 * Avish Ramgolam — Portfolio
 * Vanilla JS, no dependencies. Progressive enhancement: all markup works
 * without JS; this file layers on interactivity.
 */
(function () {
  'use strict';

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.addEventListener('DOMContentLoaded', function () {
    setYear();
    initThemeToggle();
    initMobileNav();
    initScrollSpyAndSmoothScroll();
    initHeaderBehaviour();
    initScrollProgress();
    initReveal();
    initTypewriter();
    initCounters();
    initSkillBars();
    initBackToTop();
    initCopyEmail();
    initCommandPalette();
    initKonami();
    initHeroCanvas();
    initVideoFacade();
  });

  /* ---------------- Click-to-load video ----------------
     Keeps the page free of third-party requests and cookies until the
     visitor actually asks for the video. */
  function initVideoFacade() {
    $$('.video-embed[data-video-id]').forEach(function (wrap) {
      var btn = $('.video-play', wrap);
      if (!btn) return;
      btn.addEventListener('click', function () {
        var id = wrap.getAttribute('data-video-id');
        if (!id || !/^[A-Za-z0-9_-]{6,20}$/.test(id)) return;
        var frame = document.createElement('iframe');
        /* youtube-nocookie avoids tracking cookies for viewers who never click through. */
        frame.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0';
        frame.title = wrap.getAttribute('data-video-title') || 'Video';
        frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
        frame.referrerPolicy = 'strict-origin-when-cross-origin';
        frame.setAttribute('allowfullscreen', '');
        wrap.innerHTML = '';
        wrap.appendChild(frame);
      });
    });
  }

  function setYear() {
    var el = $('#year');
    if (el) el.textContent = new Date().getFullYear();
  }

  /* ---------------- Theme toggle ---------------- */
  function initThemeToggle() {
    var btn = $('#themeToggle');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var root = document.documentElement;
      var current = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      var next = current === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) {}
      showToast(next === 'dark' ? 'Dark mode on 🌙' : 'Light mode on ☀️');
    });
  }

  /* ---------------- Mobile nav ---------------- */
  function initMobileNav() {
    var hamburger = $('#hamburger');
    var nav = $('#primaryNav');
    if (!hamburger || !nav) return;

    hamburger.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      hamburger.classList.toggle('open', open);
      hamburger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    $$('a', nav).forEach(function (link) {
      link.addEventListener('click', function () {
        nav.classList.remove('open');
        hamburger.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------------- Smooth scroll + active link spy ---------------- */
  function initScrollSpyAndSmoothScroll() {
    var links = $$('[data-nav-link]');
    var header = $('#siteHeader');
    var headerHeight = header ? header.offsetHeight : 0;

    links.forEach(function (link) {
      var href = link.getAttribute('href') || '';
      if (href.charAt(0) !== '#') return;
      link.addEventListener('click', function (e) {
        var target = document.getElementById(href.slice(1));
        if (!target) return;
        e.preventDefault();
        var top = target.getBoundingClientRect().top + window.pageYOffset - headerHeight + 1;
        window.scrollTo({ top: top, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        history.pushState(null, '', href);
      });
    });

    var sections = $$('main section[id]');
    var navAnchors = $$('.primary-nav a[href^="#"]');
    if (!sections.length || !navAnchors.length) return;

    var setActive = function (id) {
      navAnchors.forEach(function (a) {
        a.classList.toggle('active', a.getAttribute('href') === '#' + id);
      });
    };

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) setActive(entry.target.id);
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

    sections.forEach(function (s) { observer.observe(s); });
  }

  /* ---------------- Header hide-on-scroll ---------------- */
  function initHeaderBehaviour() {
    var header = $('#siteHeader');
    if (!header) return;
    var lastY = window.pageYOffset;
    var ticking = false;

    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var y = window.pageYOffset;
        header.classList.toggle('header-scrolled', y > 8);
        if (y > lastY && y > header.offsetHeight * 2) {
          header.classList.add('header-hidden');
        } else {
          header.classList.remove('header-hidden');
        }
        lastY = y;
        ticking = false;
      });
    }, { passive: true });
  }

  /* ---------------- Scroll progress bar ---------------- */
  function initScrollProgress() {
    var bar = $('#scrollProgress');
    if (!bar) return;
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var doc = document.documentElement;
        var max = doc.scrollHeight - doc.clientHeight;
        var pct = max > 0 ? (window.pageYOffset / max) * 100 : 0;
        bar.style.width = pct + '%';
        ticking = false;
      });
    }, { passive: true });
  }

  /* ---------------- Reveal on scroll ---------------- */
  function initReveal() {
    var items = $$('.reveal');
    if (!items.length) return;
    if (!('IntersectionObserver' in window) || prefersReducedMotion) {
      items.forEach(function (el) { el.classList.add('in-view'); });
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry, i) {
        if (entry.isIntersecting) {
          var el = entry.target;
          setTimeout(function () { el.classList.add('in-view'); }, (i % 6) * 60);
          observer.unobserve(el);
        }
      });
    }, { threshold: 0.15 });
    items.forEach(function (el) { observer.observe(el); });

    /* Safety net: guarantee nothing is left permanently invisible even if an
       observer callback is missed (e.g. an element already scrolled past on load). */
    setTimeout(function () {
      items.forEach(function (el) { el.classList.add('in-view'); });
    }, 2500);
  }

  /* ---------------- Hero typewriter ---------------- */
  function initTypewriter() {
    var el = $('#typewriter');
    if (!el) return;
    var roles = [
      'Computer Science Educator',
      'AI for Education Specialist',
      'Founder of Appran.mu & ATVIS',
      'AI & Robotics Researcher',
      'Social Entrepreneur',
      'Hobbyist Photographer'
    ];

    if (prefersReducedMotion) {
      el.textContent = roles[0];
      return;
    }

    var roleIndex = 0, charIndex = 0, deleting = false;
    var typeSpeed = 55, deleteSpeed = 30, pause = 1400;

    function tick() {
      var current = roles[roleIndex];
      if (!deleting) {
        charIndex++;
        el.textContent = current.slice(0, charIndex);
        if (charIndex === current.length) {
          deleting = true;
          return setTimeout(tick, pause);
        }
        return setTimeout(tick, typeSpeed);
      } else {
        charIndex--;
        el.textContent = current.slice(0, charIndex);
        if (charIndex === 0) {
          deleting = false;
          roleIndex = (roleIndex + 1) % roles.length;
          return setTimeout(tick, 300);
        }
        return setTimeout(tick, deleteSpeed);
      }
    }
    tick();
  }

  /* ---------------- Animated stat counters ---------------- */
  function initCounters() {
    var counters = $$('.stat-number');
    if (!counters.length) return;

    var animate = function (el) {
      var target = parseInt(el.getAttribute('data-count'), 10) || 0;
      if (prefersReducedMotion) { el.textContent = target; return; }
      var start = 0;
      var duration = 900;
      var startTime = null;
      function step(ts) {
        if (startTime === null) startTime = ts;
        var progress = Math.min((ts - startTime) / duration, 1);
        var eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(start + (target - start) * eased);
        if (progress < 1) requestAnimationFrame(step);
        else el.textContent = target;
      }
      requestAnimationFrame(step);
    };

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animate(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });

    counters.forEach(function (el) { observer.observe(el); });
  }

  /* ---------------- Animated skill bars ---------------- */
  function initSkillBars() {
    var bars = $$('.skill-bar');
    if (!bars.length) return;

    var fill = function (bar) {
      var level = bar.getAttribute('data-level') || '0';
      var track = $('.bar-fill', bar);
      if (track) track.style.width = level + '%';
    };

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          fill(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });

    bars.forEach(function (bar) { observer.observe(bar); });
  }

  /* ---------------- Back to top ---------------- */
  function initBackToTop() {
    var btn = $('#backToTop');
    if (!btn) return;
    window.addEventListener('scroll', function () {
      btn.classList.toggle('visible', window.pageYOffset > 500);
    }, { passive: true });
    btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }

  /* ---------------- Copy email to clipboard ---------------- */
  function initCopyEmail() {
    var btn = $('#copyEmailBtn');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var value = $('.contact-value', btn);
      var email = value ? value.textContent.trim() : 'avishramgolam@gmail.com';

      var done = function () { showToast('Email copied to clipboard ✅'); };
      var fail = function () { showToast('Copy failed — email is ' + email); };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(done, fail);
      } else {
        try {
          var ta = document.createElement('textarea');
          ta.value = email;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
          done();
        } catch (e) { fail(); }
      }
    });
  }

  /* ---------------- Toast ---------------- */
  var toastTimer = null;
  function showToast(message) {
    var toast = $('#toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2200);
  }

  /* ---------------- Command palette (press "/" or Ctrl/Cmd+K) ---------------- */
  function initCommandPalette() {
    var palette = $('#commandPalette');
    var input = $('#commandInput');
    var list = $('#commandList');
    if (!palette || !input || !list) return;

    var onIndexPage = /index\.html$|\/$/.test(location.pathname) || location.pathname === '' || $('#home');
    var base = onIndexPage ? '' : 'index.html';

    var commands = [
      { label: 'Home', href: base + '#home' },
      { label: 'AI for Education', href: base + '#ai-education' },
      { label: 'About', href: base + '#about' },
      { label: 'Projects', href: base + '#projects' },
      { label: 'Experience', href: base + '#experience' },
      { label: 'Education', href: base + '#education' },
      { label: 'Skills', href: base + '#skills' },
      { label: 'Achievements', href: base + '#achievements' },
      { label: 'Research & media', href: base + '#research-media' },
      { label: 'FAQ', href: base + '#faq' },
      { label: 'Photography', href: 'photography.html' },
      { label: 'Contact', href: base + '#contact' },
      { label: 'LinkedIn profile', href: 'https://www.linkedin.com/in/avishramgolam/' },
      { label: 'GitHub profile', href: 'https://github.com/avishramgolam' },
      { label: 'Toggle theme', href: '__theme__' },
      { label: 'Copy email address', href: '__copy__' }
    ];

    var activeIndex = 0;
    var filtered = commands.slice();

    function render() {
      list.innerHTML = '';
      filtered.forEach(function (cmd, i) {
        var li = document.createElement('li');
        li.textContent = cmd.label;
        li.className = i === activeIndex ? 'active' : '';
        li.addEventListener('click', function () { runCommand(cmd); });
        list.appendChild(li);
      });
    }

    function runCommand(cmd) {
      close();
      if (cmd.href === '__theme__') {
        var t = $('#themeToggle');
        if (t) t.click();
      } else if (cmd.href === '__copy__') {
        var c = $('#copyEmailBtn');
        if (c) c.click();
        else { navigator.clipboard && navigator.clipboard.writeText('avishramgolam@gmail.com'); showToast('Email copied to clipboard ✅'); }
      } else if (/^https?:\/\//.test(cmd.href)) {
        /* External profiles open in a new tab so the site stays put. */
        window.open(cmd.href, '_blank', 'noopener,noreferrer');
      } else {
        window.location.href = cmd.href;
      }
    }

    var lastFocused = null;

    function open() {
      lastFocused = document.activeElement;
      palette.classList.add('open');
      palette.setAttribute('aria-hidden', 'false');
      input.value = '';
      filtered = commands.slice();
      activeIndex = 0;
      render();
      document.body.style.overflow = 'hidden';
      /* The .open class makes the palette visible synchronously, so focus lands
         on the first try; the rAF is belt-and-braces for slower paints. */
      input.focus();
      if (document.activeElement !== input) {
        requestAnimationFrame(function () { input.focus(); });
      }
    }

    function close() {
      palette.classList.remove('open');
      palette.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      /* Never leave focus inside a hidden dialog. */
      input.blur();
      if (lastFocused && typeof lastFocused.focus === 'function' && lastFocused !== input) {
        lastFocused.focus();
      }
      lastFocused = null;
    }

    document.addEventListener('keydown', function (e) {
      var isOpenShortcut = (e.key === '/' && !isTyping(e.target)) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k');
      if (isOpenShortcut) {
        e.preventDefault();
        palette.classList.contains('open') ? close() : open();
        return;
      }
      if (!palette.classList.contains('open')) return;

      if (e.key === 'Escape') { close(); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); activeIndex = Math.min(activeIndex + 1, filtered.length - 1); render(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); activeIndex = Math.max(activeIndex - 1, 0); render(); }
      else if (e.key === 'Enter') { e.preventDefault(); if (filtered[activeIndex]) runCommand(filtered[activeIndex]); }
    });

    input.addEventListener('input', function () {
      var q = input.value.trim().toLowerCase();
      filtered = commands.filter(function (c) { return c.label.toLowerCase().indexOf(q) !== -1; });
      activeIndex = 0;
      render();
    });

    $$('[data-cp-close]', palette).forEach(function (el) { el.addEventListener('click', close); });

    function isTyping(target) {
      var tag = (target.tagName || '').toLowerCase();
      return tag === 'input' || tag === 'textarea' || target.isContentEditable;
    }
  }

  /* ---------------- Konami code easter egg ---------------- */
  function initKonami() {
    var sequence = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
    var progress = 0;

    document.addEventListener('keydown', function (e) {
      var key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      var expected = sequence[progress];
      if (key === expected) {
        progress++;
        if (progress === sequence.length) {
          progress = 0;
          launchConfetti();
          showToast('🎉 Easter egg unlocked — you really are a geek.');
        }
      } else {
        progress = (key === sequence[0]) ? 1 : 0;
      }
    });
  }

  function launchConfetti() {
    if (prefersReducedMotion) return;
    var canvas = $('#confettiCanvas');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = window.innerWidth + 'px';
      canvas.style.height = window.innerHeight + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    canvas.style.display = 'block';

    var colors = ['#6366f1', '#06b6d4', '#f59e0b', '#ef4444', '#10b981'];
    var pieces = [];
    var count = 140;
    for (var i = 0; i < count; i++) {
      pieces.push({
        x: Math.random() * window.innerWidth,
        y: -20 - Math.random() * window.innerHeight * 0.5,
        w: 6 + Math.random() * 6,
        h: 8 + Math.random() * 10,
        color: colors[(Math.random() * colors.length) | 0],
        vy: 2 + Math.random() * 3,
        vx: -1.5 + Math.random() * 3,
        rot: Math.random() * Math.PI,
        vr: -0.2 + Math.random() * 0.4
      });
    }

    var start = performance.now();
    var duration = 3200;

    function frame(now) {
      var elapsed = now - start;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      pieces.forEach(function (p) {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      if (elapsed < duration) {
        requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        canvas.style.display = 'none';
      }
    }
    requestAnimationFrame(frame);
  }

  /* ---------------- Hero canvas: subtle particle network ---------------- */
  function initHeroCanvas() {
    var canvas = $('#heroCanvas');
    if (!canvas) return;
    if (prefersReducedMotion || window.innerWidth < 640) { canvas.style.display = 'none'; return; }

    var ctx = canvas.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var particles = [];
    var particleCount = 46;
    var maxDist = 130;
    var raf = null;
    var running = true;

    function size() {
      var rect = canvas.parentElement.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      canvas.style.width = rect.width + 'px';
      canvas.style.height = rect.height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return rect;
    }

    var rect = size();

    function makeParticles() {
      particles = [];
      for (var i = 0; i < particleCount; i++) {
        particles.push({
          x: Math.random() * rect.width,
          y: Math.random() * rect.height,
          vx: -0.3 + Math.random() * 0.6,
          vy: -0.3 + Math.random() * 0.6
        });
      }
    }
    makeParticles();

    var accentColor = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#6366f1';

    function draw() {
      ctx.clearRect(0, 0, rect.width, rect.height);
      particles.forEach(function (p) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > rect.width) p.vx *= -1;
        if (p.y < 0 || p.y > rect.height) p.vy *= -1;
      });

      for (var i = 0; i < particles.length; i++) {
        for (var j = i + 1; j < particles.length; j++) {
          var dx = particles[i].x - particles[j].x;
          var dy = particles[i].y - particles[j].y;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < maxDist) {
            ctx.strokeStyle = hexToRgba(accentColor, (1 - dist / maxDist) * 0.35);
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }

      ctx.fillStyle = hexToRgba(accentColor, 0.7);
      particles.forEach(function (p) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.8, 0, Math.PI * 2);
        ctx.fill();
      });

      if (running) raf = requestAnimationFrame(draw);
    }
    raf = requestAnimationFrame(draw);

    document.addEventListener('visibilitychange', function () {
      running = !document.hidden;
      if (running && !raf) raf = requestAnimationFrame(draw);
    });

    var resizeTimer;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        rect = size();
        makeParticles();
      }, 200);
    });

    function hexToRgba(hex, alpha) {
      hex = hex.replace('#', '');
      if (hex.length === 3) hex = hex.split('').map(function (c) { return c + c; }).join('');
      var r = parseInt(hex.substring(0, 2), 16);
      var g = parseInt(hex.substring(2, 4), 16);
      var b = parseInt(hex.substring(4, 6), 16);
      return 'rgba(' + r + ',' + g + ',' + b + ',' + alpha + ')';
    }
  }
})();
