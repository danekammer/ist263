/* ==========================================================
   enhancements.js  (IST 263 Milestone 7)
   - Scroll-reveal fade-in for cards and sections
   - Animated count-up for the big statistics
   - "On this page" sidebar highlights the current section
   Built with the IntersectionObserver API. Everything is
   progressive: if JavaScript or the API is missing, the page
   still shows all content normally.
   ========================================================== */
(function () {
  'use strict';

  if (!('IntersectionObserver' in window)) { return; }

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. Scroll-reveal + 2. Count-up ---------- */
  if (!reduceMotion) {
    document.documentElement.classList.add('js');

    var revealItems = document.querySelectorAll(
      '.stat, .article-main > section, .side-box, .sidebar .media, .quote-band, .info-card, .moment-card, .lesson-box, .split .media, .moments-layout .media, .card, .why-photo, .why-text, .explore-link'
    );

    // Small stagger for groups of cards (0s, 0.1s, 0.2s ...)
    revealItems.forEach(function (el) {
      el.classList.add('reveal');
      var siblings = el.parentElement ? Array.prototype.slice.call(el.parentElement.children) : [];
      var index = siblings.indexOf(el);
      if (index > 0 && index < 5) {
        el.style.setProperty('--delay', (index * 0.1) + 's');
      }
    });

    var counters = document.querySelectorAll('.count');
    counters.forEach(function (c) {
      c.textContent = '0' + (c.getAttribute('data-suffix') || '');
    });

    var easeOutCubic = function (t) { return 1 - Math.pow(1 - t, 3); };

    var runCounter = function (el) {
      var target = parseFloat(el.getAttribute('data-target'));
      var suffix = el.getAttribute('data-suffix') || '';
      var duration = 1400;
      var start = null;

      function step(timestamp) {
        if (start === null) { start = timestamp; }
        var progress = Math.min((timestamp - start) / duration, 1);
        el.textContent = Math.round(target * easeOutCubic(progress)) + suffix;
        if (progress < 1) { window.requestAnimationFrame(step); }
      }
      window.requestAnimationFrame(step);
    };

    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) { return; }
        entry.target.classList.add('is-visible');
        var counter = entry.target.querySelector('.count');
        if (counter) { runCounter(counter); }
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.15 });

    revealItems.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ---------- 3. Sidebar scroll-spy ---------- */
  var links = document.querySelectorAll('.side-box a[href^="#"]');
  var sections = [];

  links.forEach(function (link) {
    var target = document.getElementById(link.getAttribute('href').slice(1));
    if (target) { sections.push({ link: link, target: target }); }
  });

  if (sections.length) {
    var setCurrent = function (activeLink) {
      links.forEach(function (l) {
        if (l === activeLink) {
          l.setAttribute('aria-current', 'location');
        } else {
          l.removeAttribute('aria-current');
        }
      });
    };

    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) { return; }
        sections.forEach(function (s) {
          if (s.target === entry.target) { setCurrent(s.link); }
        });
      });
    }, { rootMargin: '-15% 0px -65% 0px' });

    sections.forEach(function (s) { spy.observe(s.target); });
  }

  /* ---------- Skip link: make sure <main> really receives focus ---------- */
  var skip = document.querySelector('.skip-link');
  if (skip) {
    skip.addEventListener('click', function () {
      var main = document.getElementById('main-content');
      if (main) { main.focus(); }
    });
  }
})();