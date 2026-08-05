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
});
