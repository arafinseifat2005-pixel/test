 /* ==========================================================================
   RAYHAN ACADEMY — SCRIPT.JS
   Shared across index.html, courses.html and testimonials.html.
   Handles: sticky header shadow, mobile menu, cross-page/in-page smooth
   nav with active-link tracking, scroll-reveal animations, animated stat
   counters, course category filtering, and the course details modal.
   Every section is guarded with an existence check since not every page
   contains every element (e.g. only courses.html has the modal/filters).
   ========================================================================== */

document.addEventListener('DOMContentLoaded', function () {

  var currentPage = window.location.pathname.split('/').pop() || 'index.html';

  /* ---------------------------------------------------------------------
     1. STICKY HEADER SHADOW ON SCROLL
     --------------------------------------------------------------------- */
  var header = document.getElementById('siteHeader');
  if (header) {
    function updateHeaderShadow() {
      if (window.scrollY > 8) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    }
    updateHeaderShadow();
    window.addEventListener('scroll', updateHeaderShadow, { passive: true });
  }


  /* ---------------------------------------------------------------------
     2. MOBILE HAMBURGER MENU
     --------------------------------------------------------------------- */
  var navToggle = document.getElementById('navToggle');
  var mainNav = document.getElementById('mainNav');

  function closeMenu() {
    if (mainNav) mainNav.classList.remove('open');
    if (navToggle) {
      navToggle.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    }
  }

  if (navToggle && mainNav) {
    navToggle.addEventListener('click', function () {
      var isOpen = mainNav.classList.toggle('open');
      navToggle.classList.toggle('open', isOpen);
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });
  }


  /* ---------------------------------------------------------------------
     3. NAV LINKS — smooth scroll for in-page anchors, normal navigation
     for links that point to a different page (with or without a hash).
     --------------------------------------------------------------------- */
  var navLinks = document.querySelectorAll('[data-nav-link]');
  var headerEl = document.getElementById('siteHeader');

  navLinks.forEach(function (link) {
    link.addEventListener('click', function (e) {
      var href = link.getAttribute('href') || '';
      var hashIndex = href.indexOf('#');

      if (hashIndex !== -1) {
        var filePart = href.substring(0, hashIndex);
        var hashPart = href.substring(hashIndex);
        var samePage = filePart === '' || filePart === currentPage;

        if (samePage) {
          var target = document.querySelector(hashPart);
          if (target) {
            e.preventDefault();
            var headerHeight = headerEl ? headerEl.offsetHeight : 0;
            var top = target.getBoundingClientRect().top + window.scrollY - headerHeight + 1;
            window.scrollTo({ top: top, behavior: 'smooth' });
            history.pushState(null, '', hashPart);
          }
        }
        /* different page + hash: let the browser navigate normally */
      }
      /* plain page link (e.g. courses.html): let the browser navigate normally */

      closeMenu();
    });
  });


  /* ---------------------------------------------------------------------
     4. ACTIVE NAV LINK — set once for the current page, then refined by
     scroll position for in-page anchor sections (home/about on index.html)
     --------------------------------------------------------------------- */
  var topNavLinks = document.querySelectorAll('.nav-link');

  topNavLinks.forEach(function (link) {
    var href = link.getAttribute('href') || '';
    var filePart = href.split('#')[0];
    if (filePart === '') filePart = 'index.html';
    link.classList.toggle('active', filePart === currentPage);
  });

  var hashNavLinks = Array.prototype.filter.call(topNavLinks, function (link) {
    return (link.getAttribute('href') || '').indexOf('#') !== -1;
  });

  function setActiveLink(id) {
    var matched = hashNavLinks.some(function (link) {
      return (link.getAttribute('href') || '').indexOf('#' + id) !== -1;
    });
    if (!matched) return;
    hashNavLinks.forEach(function (link) {
      var isMatch = (link.getAttribute('href') || '').indexOf('#' + id) !== -1;
      link.classList.toggle('active', isMatch);
    });
  }

  var sections = document.querySelectorAll('main .section[id]');
  if ('IntersectionObserver' in window && sections.length) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          setActiveLink(entry.target.id);
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

    sections.forEach(function (section) { navObserver.observe(section); });
  }


  /* ---------------------------------------------------------------------
     5. SCROLL-REVEAL ANIMATIONS
     --------------------------------------------------------------------- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in-view'); });
  }


  /* ---------------------------------------------------------------------
     6. ANIMATED STAT COUNTERS ("Why Choose" section — home page only)
     --------------------------------------------------------------------- */
  var statNumbers = document.querySelectorAll('.stat-number');

  function animateCount(el) {
    var target = parseInt(el.getAttribute('data-count'), 10) || 0;
    var suffix = el.getAttribute('data-suffix') || '';
    var duration = 1200;
    var startTime = null;

    function step(timestamp) {
      if (!startTime) startTime = timestamp;
      var progress = Math.min((timestamp - startTime) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      var value = Math.round(eased * target);
      el.textContent = value + suffix;
      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    }
    window.requestAnimationFrame(step);
  }

  if ('IntersectionObserver' in window && statNumbers.length) {
    var statObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    statNumbers.forEach(function (el) { statObserver.observe(el); });
  }


  /* ---------------------------------------------------------------------
     7. COURSE FILTERING (courses.html only)
     --------------------------------------------------------------------- */
  var filterButtons = document.querySelectorAll('.filter-btn');
  var courseCards = document.querySelectorAll('.course-card[data-category]');
  var emptyState = document.getElementById('courseEmptyState');

  if (filterButtons.length && courseCards.length) {
    filterButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        filterButtons.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');

        var filter = btn.getAttribute('data-filter');
        var visibleCount = 0;

        courseCards.forEach(function (card) {
          var matches = filter === 'all' || card.getAttribute('data-category') === filter;
          card.style.display = matches ? '' : 'none';
          if (matches) visibleCount++;
        });

        if (emptyState) emptyState.hidden = visibleCount !== 0;
      });
    });
  }


  /* ---------------------------------------------------------------------
     8. COURSE DETAILS MODAL (courses.html only)
     --------------------------------------------------------------------- */
  var modal = document.getElementById('courseModal');
  var modalTitle = document.getElementById('modalTitle');
  var modalDuration = document.getElementById('modalDuration');
  var modalDesc = document.getElementById('modalDesc');
  var modalSubjects = document.getElementById('modalSubjects');
  var modalClose = document.getElementById('modalClose');
  var lastFocusedEl = null;

  if (modal && modalTitle && modalDuration && modalDesc && modalSubjects && modalClose) {
    function openModal(data) {
      modalTitle.textContent = data.title;
      modalDuration.textContent = 'Duration: ' + data.duration;
      modalDesc.textContent = data.desc;
      modalSubjects.textContent = data.subjects;
      lastFocusedEl = document.activeElement;
      modal.hidden = false;
      document.body.style.overflow = 'hidden';
      modalClose.focus();
    }

    function closeModal() {
      modal.hidden = true;
      document.body.style.overflow = '';
      if (lastFocusedEl) lastFocusedEl.focus();
    }

    document.querySelectorAll('[data-view-details]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openModal({
          title: btn.getAttribute('data-title'),
          duration: btn.getAttribute('data-duration'),
          desc: btn.getAttribute('data-desc'),
          subjects: btn.getAttribute('data-subjects')
        });
      });
    });

    modalClose.addEventListener('click', closeModal);
    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !modal.hidden) closeModal();
    });

    var modalContactBtn = document.getElementById('modalContactBtn');
    if (modalContactBtn) {
      modalContactBtn.addEventListener('click', function () {
        closeModal();
      });
    }
  }


  /* ---------------------------------------------------------------------
     9. BACK TO TOP BUTTON
     --------------------------------------------------------------------- */
  var backToTop = document.getElementById('backToTop');
  if (backToTop) {
    function toggleBackToTop() {
      backToTop.classList.toggle('visible', window.scrollY > 480);
    }
    toggleBackToTop();
    window.addEventListener('scroll', toggleBackToTop, { passive: true });

    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

});
