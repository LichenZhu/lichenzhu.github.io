/* Lichen Zhu — homepage behaviour.

   Progressive enhancement only. Nothing here is required to read the page:
   the publication detail blocks render inline without it, and the reveal
   animation is gated behind the `js` class set in <head> so no element can
   ever be stranded at opacity 0. */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* --- Mobile navigation ------------------------------------------------ */
  var toggle = document.querySelector('.nav-toggle');
  var navList = document.getElementById('nav-list');

  if (toggle && navList) {
    toggle.addEventListener('click', function () {
      var open = navList.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
    });

    navList.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        navList.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && navList.classList.contains('is-open')) {
        navList.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.focus();
      }
    });
  }

  /* --- Header goes translucent once the page scrolls -------------------- */
  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* --- Photo viewer -----------------------------------------------------
     Each tile is already a link to the full image, so with scripting off the
     gallery still works — a click just navigates to the file. Here the click
     is intercepted and a <dialog> takes over, which brings the focus trap,
     Escape and scroll lock with it.
     -------------------------------------------------------------------- */
  var photoModal = document.getElementById('photo-modal');
  var photoImg = document.getElementById('photo-modal-img');

  if (photoModal && photoImg && typeof photoModal.showModal === 'function') {
    var lastTile = null;

    document.addEventListener('click', function (e) {
      var link = e.target.closest('.gallery a');
      if (!link || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) { return; }
      e.preventDefault();

      var thumb = link.querySelector('img');
      lastTile = link;
      photoImg.src = link.getAttribute('href');
      photoImg.alt = thumb ? thumb.alt : '';
      // Name the dialog after the photograph rather than leaving the generic
      // label the markup ships with.
      photoModal.setAttribute('aria-label', photoImg.alt || 'Photograph');
      photoModal.showModal();
    });

    photoModal.addEventListener('click', function (e) {
      // The dialog box is the image; anything else is the backdrop.
      if (e.target.closest('.photo-modal-close') || e.target === photoModal) {
        photoModal.close();
      }
    });

    photoModal.addEventListener('close', function () {
      // Drop the full-size image so it is not held in memory between views.
      photoImg.removeAttribute('src');
      if (lastTile) { lastTile.focus(); lastTile = null; }
    });
  }

  /* --- BibTeX copy button -----------------------------------------------
     The <details> already opens, closes and takes keyboard focus on its own;
     this only adds the convenience on top. The click is delegated, so one
     listener serves every button on the page.
     -------------------------------------------------------------------- */
  var canCopy = navigator.clipboard && window.isSecureContext;

  if (canCopy) {
    Array.prototype.forEach.call(document.querySelectorAll('.bibtex pre'), function (pre) {
      var panel = document.createElement('div');
      panel.className = 'bibtex-panel';
      pre.parentNode.insertBefore(panel, pre);
      panel.appendChild(pre);

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bibtex-copy';
      btn.textContent = 'Copy';
      panel.appendChild(btn);
    });

    document.addEventListener('click', function (e) {
      var btn = e.target.closest('.bibtex-copy');
      if (!btn) { return; }
      var pre = btn.parentNode.querySelector('pre');
      if (!pre) { return; }

      navigator.clipboard.writeText(pre.textContent).then(function () {
        btn.textContent = 'Copied';
        clearTimeout(btn._reset);
        btn._reset = setTimeout(function () { btn.textContent = 'Copy'; }, 1600);
      }, function () {
        // Denied or unavailable: the <pre> is still selectable text.
        btn.textContent = 'Select it';
      });
    });
  }

  /* --- Reveal earlier news ---------------------------------------------- */
  var newsToggle = document.querySelector('.news-toggle');
  if (newsToggle) {
    var moreItems = document.querySelectorAll('.news-more');
    newsToggle.addEventListener('click', function () {
      var expanded = newsToggle.getAttribute('aria-expanded') === 'true';
      Array.prototype.forEach.call(moreItems, function (li) { li.hidden = expanded; });
      newsToggle.setAttribute('aria-expanded', String(!expanded));
      newsToggle.querySelector('.news-toggle-label').textContent =
        expanded ? 'Show earlier news' : 'Show fewer';
    });
  }

  /* --- Scroll reveal ----------------------------------------------------
     Classes are applied from here rather than in the markup, so the HTML
     stays free of presentation hooks. Cards in a grid stagger by index.

     The sidebar is deliberately not in this list. It is identical on every
     page, so animating it on each navigation made the one thing that does
     not change look as though it had just arrived — the reader sees the
     same portrait fade in four times. Only the content column moves.
     -------------------------------------------------------------------- */
  if (!reduceMotion && 'IntersectionObserver' in window) {
    var revealed = document.querySelectorAll(
      '.page-head, .section-head, .prose, .tags, ' +
      '.news-list, .news-toggle, .subsection, .entry-list > li'
    );

    var revealObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) { return; }
        entry.target.classList.add('is-in');
        obs.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });

    Array.prototype.forEach.call(revealed, function (el) {
      el.classList.add('reveal');

      revealObserver.observe(el);
    });

    // Safety net. An element that is on screen but still hidden means the
    // observer never delivered — throttled tab, restored scroll position,
    // print/screenshot rendering. Content must never be stranded invisible,
    // so sweep once the page has settled and again on resize.
    var sweep = function () {
      var stuck = document.querySelectorAll('.reveal:not(.is-in)');
      Array.prototype.forEach.call(stuck, function (el) {
        if (el.getBoundingClientRect().top < window.innerHeight) {
          el.classList.add('is-in');
        }
      });
    };
    window.addEventListener('load', function () { setTimeout(sweep, 600); });
    window.addEventListener('resize', sweep, { passive: true });
    setTimeout(sweep, 2500);
  }

  /* --- Footer year ------------------------------------------------------ */
  var year = document.getElementById('year');
  if (year) { year.textContent = String(new Date().getFullYear()); }
})();
