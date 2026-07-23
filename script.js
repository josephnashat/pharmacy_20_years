/* =====================================================================
   FUE · 20th ANNIVERSARY — FACULTY ACHIEVEMENT SHOWCASE
   Vanilla JS (no frameworks). All interactions for the single page.
   ===================================================================== */
(function () {
  'use strict';

  var doc = document;
  var on = function (el, ev, fn) { if (el) el.addEventListener(ev, fn); };

  /* ---------- 1. Header: shrink/darken on scroll ---------- */
  var header = doc.getElementById('header');
  var setHeader = function () {
    if (window.scrollY > 40) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
  };
  setHeader();
  on(window, 'scroll', setHeader, { passive: true });

  /* ---------- 2. Mobile menu ---------- */
  var burger = doc.getElementById('burger');
  var mobileNav = doc.getElementById('mobileNav');
  var closeMenu = function () {
    burger.classList.remove('open');
    mobileNav.classList.remove('on');
    header.classList.remove('menu-open');
  };
  on(burger, 'click', function () {
    var open = burger.classList.toggle('open');
    mobileNav.classList.toggle('on', open);
    header.classList.toggle('menu-open', open);
  });
  // close after choosing a link
  Array.prototype.forEach.call(mobileNav.querySelectorAll('a'), function (a) {
    on(a, 'click', closeMenu);
  });

  /* ---------- 3. Smooth scroll with fixed-header offset ---------- */
  var HEADER_OFFSET = 74;
  Array.prototype.forEach.call(doc.querySelectorAll('a[href^="#"]'), function (a) {
    on(a, 'click', function (e) {
      var id = a.getAttribute('href');
      if (id === '#' || id.length < 2) return;
      var target = doc.querySelector(id);
      if (!target) return;
      e.preventDefault();
      var y = target.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET;
      window.scrollTo({ top: y, behavior: 'smooth' });
    });
  });

  /* ---------- 4. Scroll-reveal via IntersectionObserver ---------- */
  var reveals = doc.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -8% 0px' });
    Array.prototype.forEach.call(reveals, function (el) { io.observe(el); });
  } else {
    Array.prototype.forEach.call(reveals, function (el) { el.classList.add('in'); });
  }

  /* ---------- 5. Count-up statistics (runs once, when visible) ---------- */
  var counters = doc.querySelectorAll('.num[data-count]');
  var animateCount = function (el) {
    var target = parseInt(el.getAttribute('data-count'), 10) || 0;
    var suffix = el.querySelector('.suffix');
    var suffixHTML = suffix ? suffix.outerHTML : '';
    var dur = 1400, start = null;
    var tick = function (ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3); // easeOutCubic
      var val = Math.round(eased * target);
      el.innerHTML = val + suffixHTML;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if ('IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { animateCount(en.target); cio.unobserve(en.target); }
      });
    }, { threshold: 0.5 });
    Array.prototype.forEach.call(counters, function (el) { cio.observe(el); });
  } else {
    Array.prototype.forEach.call(counters, function (el) { animateCount(el); });
  }

  /* ---------- 6. Program tabs ---------- */
  var tabs = doc.querySelectorAll('.tab');
  Array.prototype.forEach.call(tabs, function (tab) {
    on(tab, 'click', function () {
      var id = tab.getAttribute('data-panel');
      Array.prototype.forEach.call(tabs, function (t) { t.classList.remove('on'); });
      tab.classList.add('on');
      Array.prototype.forEach.call(doc.querySelectorAll('.panel'), function (p) {
        p.classList.toggle('on', p.id === id);
      });
    });
  });

  /* ---------- 7. Accordions (within programs) ---------- */
  Array.prototype.forEach.call(doc.querySelectorAll('.acc__hd'), function (hd) {
    on(hd, 'click', function () {
      var item = hd.parentElement;
      var body = hd.nextElementSibling;
      var isOpen = item.classList.contains('open');
      // close siblings in the same panel for a clean single-open feel
      var panel = item.closest('.panel');
      if (panel) {
        Array.prototype.forEach.call(panel.querySelectorAll('.acc.open'), function (openItem) {
          if (openItem !== item) {
            openItem.classList.remove('open');
            openItem.querySelector('.acc__bd').style.maxHeight = null;
          }
        });
      }
      if (isOpen) {
        item.classList.remove('open');
        body.style.maxHeight = null;
      } else {
        item.classList.add('open');
        body.style.maxHeight = body.scrollHeight + 'px';
      }
    });
  });
  // keep an open accordion sized correctly on resize
  on(window, 'resize', function () {
    Array.prototype.forEach.call(doc.querySelectorAll('.acc.open .acc__bd'), function (b) {
      b.style.maxHeight = b.scrollHeight + 'px';
    });
  });

  /* ---------- 8. Gallery lightbox ---------- */
  var lightbox = doc.getElementById('lightbox');
  var lbFrame = doc.getElementById('lbFrame');
  var lbCap = doc.getElementById('lbCap');
  var lbClose = doc.getElementById('lbClose');
  var openLightbox = function (label, cap) {
    lbFrame.innerHTML = label;
    lbCap.innerHTML = cap || '';
    lightbox.classList.add('on');
    doc.body.style.overflow = 'hidden';
  };
  var closeLightbox = function () {
    lightbox.classList.remove('on');
    doc.body.style.overflow = '';
  };
  Array.prototype.forEach.call(doc.querySelectorAll('.gal__grid .g'), function (g) {
    on(g, 'click', function () { openLightbox(g.textContent.trim(), g.getAttribute('data-cap')); });
  });
  on(lbClose, 'click', closeLightbox);
  on(lightbox, 'click', function (e) { if (e.target === lightbox) closeLightbox(); });
  on(doc, 'keydown', function (e) { if (e.key === 'Escape') closeLightbox(); });

  /* ---------- 9. Active-section highlight in nav ---------- */
  var navLinks = doc.querySelectorAll('.nav-links a');
  var sections = [];
  Array.prototype.forEach.call(navLinks, function (a) {
    var s = doc.querySelector(a.getAttribute('href'));
    if (s) sections.push({ link: a, el: s });
  });
  var spy = function () {
    var pos = window.scrollY + HEADER_OFFSET + 40;
    var current = null;
    sections.forEach(function (s) { if (s.el.offsetTop <= pos) current = s; });
    navLinks.forEach(function (a) { a.style.opacity = ''; });
    if (current) current.link.style.opacity = '1';
  };
  on(window, 'scroll', spy, { passive: true });
  spy();
})();
