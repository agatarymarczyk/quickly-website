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

  // ---- Animacje ----------------------------------------------------------
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (still || !('IntersectionObserver' in window)) return;

  var all = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };
  var clamp = function (v, a, b) { return Math.min(Math.max(v, a), b); };

  // Owija każde słowo w element; zachowuje zagnieżdżone znaczniki (np. <em>)
  function splitWords(root, wrap) {
    var i = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 1) return walk(n);
        if (n.nodeType !== 3) return;
        var out = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          out.appendChild(/^\s+$/.test(part) ? document.createTextNode(' ') : wrap(part, i++));
        });
        node.replaceChild(out, n);
      });
    })(root);
  }

  function countUp(num) {
    var end = Number(num.dataset.count), start = performance.now();
    requestAnimationFrame(function tick(now) {
      var p = clamp((now - start) / 1400, 0, 1);
      num.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    });
  }

  // Pojawianie się elementów i nagłówków
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      e.target.classList.add(e.target.matches('h1, h2') ? 'words-in' : 'in');
      var num = e.target.querySelector('[data-count]');
      if (num) countUp(num);
    });
  }, { threshold: 0.12 });

  all('h1, h2').forEach(function (h) {
    splitWords(h, function (word, i) {
      var w = document.createElement('span'), s = document.createElement('span');
      w.className = 'w';
      s.textContent = word;
      s.style.setProperty('--i', i);
      w.appendChild(s);
      return w;
    });
    io.observe(h);
  });

  all('.section-intro > :not(h2), .split-text > :not(h2), .cta > :not(h2), .support-inner > div:first-child > :not(h2), ' +
      '.cell, .stat, .split-media, .flow, .chat, .story-step, .mission > .eyebrow, .banner, .info-box, .scheme').forEach(function (el) {
    var i = Array.prototype.indexOf.call(el.parentNode.children, el);
    el.style.setProperty('--d', (i % 5) * 90 + 'ms');
    el.classList.add('reveal');
    io.observe(el);
  });

  // Wartości zależne od przewijania i kursora, wygładzane w jednej pętli.
  // Pętla działa tylko, gdy coś się jeszcze porusza.
  var tracks = [], running = false, last = 0;
  function track(read, write) { tracks.push({ read: read, write: write, cur: null }); }
  function frame(now) {
    var k = 1 - Math.exp(-Math.min(now - last, 50) / 95), moving = false;
    last = now;
    var goals = tracks.map(function (t) { return t.read(); });
    tracks.forEach(function (t, i) {
      var g = goals[i];
      if (t.cur === g) return;
      t.cur = t.cur === null || Math.abs(g - t.cur) < 0.0005 ? g : t.cur + (g - t.cur) * k;
      if (t.cur !== g) moving = true;
      t.write(t.cur);
    });
    if (moving) requestAnimationFrame(frame); else running = false;
  }
  function kick() {
    if (running) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(frame);
  }

  // Sceny przypięte: tylko tam, gdzie jest dość miejsca na ekranie
  var roomy = window.matchMedia('(min-width: 941px) and (min-height: 620px)');
  all('[data-scene]').forEach(function (scene) {
    var pin = scene.firstElementChild;
    var groups = [scene.querySelectorAll('li[data-step]'), scene.querySelectorAll('.toast[data-step]')];
    var isProduct = scene.classList.contains('product');
    var setMode = function () { scene.classList.toggle('live', roomy.matches); kick(); };
    setMode();
    roomy.addEventListener('change', setMode);
    track(function () {
      if (!roomy.matches) return 0;
      var r = scene.getBoundingClientRect(), top = parseFloat(getComputedStyle(pin).top) || 0;
      return clamp((top - r.top) / (r.height - pin.offsetHeight), 0, 1);
    }, function (p) {
      scene.style.setProperty('--p', p.toFixed(4));
      groups.forEach(function (g) {
        var n = g.length, active = Math.min(n - 1, Math.floor(p * n));
        Array.prototype.forEach.call(g, function (el, i) {
          el.classList.toggle('on', isProduct ? p > 0.12 + i * 0.19 : i === active);
          el.style.setProperty('--s', clamp(p * n - i, 0, 1).toFixed(3));
        });
      });
    });
  });

  // Delikatna paralaksa (właściwości translate/scale nie kolidują z transform)
  var viewPos = function (el) {
    var r = el.getBoundingClientRect(), vh = window.innerHeight;
    return clamp((r.top + r.height / 2 - vh / 2) / vh, -1, 1);
  };
  all('.club, .panel, .flow, .chat, .checkout').forEach(function (el) {
    track(function () { return viewPos(el.parentNode); }, function (v) {
      el.style.translate = '0 ' + (v * 46).toFixed(1) + 'px';
      el.style.scale = (1 - Math.max(v, 0) * 0.08).toFixed(4);
    });
  });

  // Hero: terminal odjeżdża przy przewijaniu i lekko podąża za kursorem
  var hero = document.querySelector('.hero');
  if (hero) {
    var device = hero.querySelector('.device'), tilt = hero.querySelector('.device-tilt');
    track(function () { return clamp(window.scrollY / 700, 0, 1); }, function (p) {
      device.style.translate = '0 ' + (p * 90).toFixed(1) + 'px';
      device.style.rotate = (p * 10).toFixed(2) + 'deg';
      device.style.scale = (1 + p * 0.1).toFixed(4);
    });
    if (window.matchMedia('(pointer: fine)').matches) {
      var mx = 0, my = 0;
      hero.addEventListener('pointermove', function (e) {
        mx = e.clientX / window.innerWidth - 0.5;
        my = e.clientY / window.innerHeight - 0.5;
        kick();
      });
      hero.addEventListener('pointerleave', function () { mx = my = 0; kick(); });
      track(function () { return mx; }, function (v) { tilt.style.setProperty('--ry', (v * 22).toFixed(2) + 'deg'); });
      track(function () { return my; }, function (v) { tilt.style.setProperty('--rx', (v * -16).toFixed(2) + 'deg'); });
    }
  }

  // Tekst misji zapala się słowo po słowie
  all('[data-lit]').forEach(function (p) {
    var words = [];
    splitWords(p, function (word) {
      var s = document.createElement('span');
      s.className = 'lit';
      s.textContent = word;
      words.push(s);
      return s;
    });
    track(function () {
      var r = p.getBoundingClientRect(), vh = window.innerHeight;
      // Początek nigdy przed pierwszym ruchem, nawet gdy tekst od razu mieści się w oknie
      var top = r.top + window.scrollY;
      var start = Math.max(0, top - vh * 0.85);
      var end = Math.max(start + 220, top + r.height - vh * 0.65);
      return clamp((window.scrollY - start) / (end - start), 0, 1);
    }, function (v) {
      words.forEach(function (w, i) { w.classList.toggle('on', i < v * words.length); });
    });
  });

  window.addEventListener('scroll', kick, { passive: true });
  window.addEventListener('resize', kick);
  kick();
});
