document.addEventListener('DOMContentLoaded', function () {
  // Menu mobilne
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.querySelector('.main-nav');

  if (toggle && nav) {
    var setOpen = function (open) {
      nav.classList.toggle('open', open);
      document.body.classList.toggle('nav-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.textContent = open ? '✕' : '☰';
    };

    toggle.setAttribute('aria-expanded', 'false');
    toggle.addEventListener('click', function () {
      setOpen(!nav.classList.contains('open'));
    });

    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () { setOpen(false); });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) setOpen(false);
    });

    // Reset przy powrocie do widoku desktop
    window.addEventListener('resize', function () {
      if (window.innerWidth > 940 && nav.classList.contains('open')) setOpen(false);
    });
  }

  // Formularz kontaktowy — obsługa lokalna (bez backendu)
  var form = document.getElementById('contact-form');
  var success = document.getElementById('form-success');

  if (form && success) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      form.hidden = true;
      success.classList.add('show');
      success.setAttribute('tabindex', '-1');
      success.focus();
      success.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }

  // Animacje przy przewijaniu
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var items = document.querySelectorAll(
    '.section-intro, .cell, .stat, .split-text, .split-media, .support-inner > div, .story-step, .mission > *, .banner, .cta > *, .info-box'
  );
  var show = function (el) {
    el.classList.add('in');
    var num = el.querySelector('[data-count]');
    if (!num || still) return;
    var end = Number(num.dataset.count), start = performance.now();
    requestAnimationFrame(function tick(now) {
      var p = Math.min(Math.max((now - start) / 1200, 0), 1);
      num.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    });
  };

  if (still || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        show(e.target);
      });
    }, { threshold: 0.12 });
    items.forEach(function (el) {
      var i = Array.prototype.indexOf.call(el.parentNode.children, el);
      el.style.setProperty('--d', (i % 4) * 90 + 'ms');
      el.classList.add('reveal');
      io.observe(el);
    });
  }
});
