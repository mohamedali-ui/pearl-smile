/* ==========================================================================
   Pearl Smile · طبقة الحركة والصوت
   - افتتاحية سينمائية على الرئيسية بس (مرة في الجلسة، وقابلة للتخطي)
   - صوت مولَّد في المتصفح (Web Audio) — صفر بايت على الشبكة
   - عنوان الهيرو بيطلع كلمة كلمة، ولمعة على الكروت، وستارة بين الصفحات
   - مبدّل لغة (ع / EN) في الناف بار
   لو أي حاجة هنا فشلت، الموقع بيفضل شغال زي ما هو.
   ========================================================================== */
(function () {
  'use strict';
  if (window.__psCine) return;
  window.__psCine = true;

  var root = document.documentElement;
  var RM = false;
  try { RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  var isEn = (root.lang || '').toLowerCase().indexOf('en') === 0;
  var EASE = 'cubic-bezier(.22,.61,.36,1)';

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function store(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
  function read(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function drop(k) { try { sessionStorage.removeItem(k); } catch (e) {} }

  root.classList.add('cine-on');

  /* ======================================================================
     1) الصوت — كله مولَّد في المتصفح، مفيش ملفات صوت بتتحمّل
     ====================================================================== */
  var Snd = (function () {
    var ctx = null, master = null, started = false, failed = false;

    function make() {
      var C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      try { ctx = new C(); } catch (e) { return null; }
      master = ctx.createGain();
      master.gain.value = 0;
      master.connect(ctx.destination);
      return ctx;
    }
    function noise(sec) {
      var len = Math.max(1, Math.floor(ctx.sampleRate * sec));
      var buf = ctx.createBuffer(1, len, ctx.sampleRate);
      var d = buf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      return buf;
    }
    function ambient() {
      var t = ctx.currentTime;
      var bus = ctx.createGain();
      bus.gain.setValueAtTime(0, t);
      bus.gain.linearRampToValueAtTime(0.9, t + 5.5);
      bus.connect(master);

      var base = [[55, 'sine', 0.55], [82.5, 'sine', 0.3], [110, 'triangle', 0.11]];
      base.forEach(function (o) {
        var osc = ctx.createOscillator();
        osc.type = o[1];
        osc.frequency.value = o[0];
        var g = ctx.createGain();
        g.gain.value = o[2];
        osc.connect(g); g.connect(bus);
        osc.start();
      });

      var air = ctx.createBufferSource();
      air.buffer = noise(4);
      air.loop = true;
      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 760;
      bp.Q.value = 0.65;
      var ag = ctx.createGain();
      ag.gain.value = 0.045;
      air.connect(bp); bp.connect(ag); ag.connect(bus);
      air.start();

      var lfo = ctx.createOscillator();
      lfo.frequency.value = 0.05;
      var lg = ctx.createGain();
      lg.gain.value = 300;
      lfo.connect(lg); lg.connect(bp.frequency);
      lfo.start();

      var sh = ctx.createOscillator();
      sh.type = 'sine';
      sh.frequency.value = 1318.5;
      var shg = ctx.createGain();
      shg.gain.value = 0.005;
      var shl = ctx.createOscillator();
      shl.frequency.value = 0.07;
      var shlg = ctx.createGain();
      shlg.gain.value = 0.004;
      shl.connect(shlg); shlg.connect(shg.gain); shl.start();
      sh.connect(shg); shg.connect(bus);
      sh.start();
    }
    function running() { return ctx && ctx.state === 'running' && !failed; }

    return {
      start: function () {
        if (RM || started || failed) return;
        if (!make()) { failed = true; return; }
        started = true;
        try {
          if (ctx.state === 'suspended') ctx.resume();
          ambient();
          var t = ctx.currentTime;
          master.gain.setValueAtTime(0, t);
          master.gain.linearRampToValueAtTime(0.055, t + 4.5);
        } catch (e) { failed = true; }
      },
      whoosh: function () {
        if (!running()) return;
        try {
          var t = ctx.currentTime, dur = 0.6;
          var src = ctx.createBufferSource();
          src.buffer = noise(dur);
          var bp = ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.Q.value = 1.1;
          bp.frequency.setValueAtTime(380, t);
          bp.frequency.exponentialRampToValueAtTime(2400, t + dur * 0.42);
          bp.frequency.exponentialRampToValueAtTime(520, t + dur);
          var g = ctx.createGain();
          g.gain.setValueAtTime(0.0001, t);
          g.gain.exponentialRampToValueAtTime(0.42, t + dur * 0.4);
          g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
          src.connect(bp); bp.connect(g); g.connect(master);
          src.start(t); src.stop(t + dur + 0.03);
        } catch (e) {}
      },
      chime: function () {
        if (!running()) return;
        try {
          var t = ctx.currentTime;
          [[880, 0.10], [1320, 0.06], [1760, 0.04], [2640, 0.016]].forEach(function (p, i) {
            var o = ctx.createOscillator();
            o.type = 'sine';
            o.frequency.value = p[0];
            var g = ctx.createGain();
            g.gain.setValueAtTime(0.0001, t);
            g.gain.linearRampToValueAtTime(p[1], t + 0.014);
            g.gain.exponentialRampToValueAtTime(0.0001, t + 1.5 - i * 0.12);
            o.connect(g); g.connect(master);
            o.start(t); o.stop(t + 1.7);
          });
        } catch (e) {}
      },
      pause: function (on) {
        if (!ctx || !started) return;
        try { on ? ctx.suspend() : ctx.resume(); } catch (e) {}
      }
    };
  })();

  /* أول تفاعل من الزائر: الصوت يبدأ (المتصفحات بتمنع الصوت قبل كده) */
  var unlockArmed = !RM;
  function unlock() {
    if (!unlockArmed) return;
    unlockArmed = false;
    Snd.start();
    var intro = document.getElementById('cineIntro');
    if (intro && !intro.classList.contains('ci-out')) Snd.chime();
  }
  ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) {
    window.addEventListener(ev, unlock, { passive: true });
  });
  document.addEventListener('visibilitychange', function () {
    Snd.pause(document.hidden);
  });

  /* ======================================================================
     2) الافتتاحية
     ====================================================================== */
  var intro = document.getElementById('cineIntro');
  var introTimers = [];
  var introDone = false;

  function after(ms, fn) { introTimers.push(setTimeout(fn, ms)); }

  function revealPage() {
    root.classList.add('cine-revealed');
    initReveals();
  }

  function finishIntro(skipped) {
    if (introDone) return;
    introDone = true;
    introTimers.forEach(clearTimeout);
    store('ps_cine', '1');
    root.classList.remove('cine-lock');
    if (intro) {
      intro.classList.add('ci-out');
      setTimeout(function () {
        if (intro && intro.parentNode) intro.parentNode.removeChild(intro);
      }, 700);
    }
    root.classList.remove('cine-armed');
    revealPage();
    if (skipped) Snd.whoosh();
  }

  function buildIntro(el) {
    var stage = $('.ci-stage', el) || el;
    var brand = isEn ? 'Pearl Smile' : 'بيرل سمايل';
    var latin = 'PEARL SMILE · DENTAL';
    var skip = isEn ? 'Skip' : 'تخطي';
    stage.innerHTML =
      '<div class="ci-glow"></div>' +
      '<div class="ci-mark">' +
        '<svg class="ci-ring" viewBox="0 0 200 200" aria-hidden="true">' +
          '<circle cx="100" cy="100" r="78"/>' +
        '</svg>' +
        '<div class="ci-pearl"></div>' +
      '</div>' +
      '<div class="ci-word"><b>' + brand + '</b><em>' + latin + '</em></div>' +
      '<svg class="ci-underline" viewBox="0 0 300 24" aria-hidden="true"><path d="M6,5 Q150,27 294,5"/></svg>' +
      '<div class="ci-sweep"></div>' +
      '<button class="ci-skip" type="button">' + skip + '</button>';
  }

  function runIntro() {
    if (!intro) return false;
    buildIntro(intro);
    root.classList.add('cine-lock');
    root.classList.add('cine-armed');

    var skipBtn = $('.ci-skip', intro);
    if (skipBtn) skipBtn.addEventListener('click', function (e) { e.stopPropagation(); finishIntro(true); });
    intro.addEventListener('pointerdown', function () { finishIntro(true); });
    window.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') finishIntro(true);
    }, { once: true });
    window.addEventListener('wheel', function () { finishIntro(true); }, { passive: true, once: true });
    window.addEventListener('touchmove', function () { finishIntro(true); }, { passive: true, once: true });

    after(1850, function () {
      intro.classList.add('ci-open');
      Snd.whoosh();
    });
    after(2500, function () { finishIntro(false); });
    return true;
  }

  /* ======================================================================
     3) عناوين بتطلع من تحت قناع
     ====================================================================== */
  function splitHeading(el) {
    if (!el || el.getAttribute('data-cine-split')) return;
    el.setAttribute('data-cine-split', '1');
    var out = document.createDocumentFragment();

    function unit(node) {
      var s = document.createElement('span');
      s.className = 'cw';
      var i = document.createElement('span');
      i.className = 'cw-i';
      if (typeof node === 'string') i.textContent = node;
      else i.appendChild(node);
      s.appendChild(i);
      return s;
    }
    Array.prototype.slice.call(el.childNodes).forEach(function (n) {
      if (n.nodeType === 3) {
        n.nodeValue.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (!part.trim()) { out.appendChild(document.createTextNode(part)); return; }
          out.appendChild(unit(part));
        });
      } else if (n.nodeType === 1) {
        out.appendChild(unit(n.cloneNode(true)));
      }
    });
    el.innerHTML = '';
    el.appendChild(out);
  }

  /* ======================================================================
     4) ظهور العناصر مع السكرول
     ====================================================================== */
  var revealsDone = false;
  function initReveals() {
    if (revealsDone) return;
    revealsDone = true;
    try {
      var heads = $$('.sec-head h2, .pagehead h1, .pagehead h2, .hero h1');
      heads.forEach(splitHeading);

      var items = $$('.sec-head h2, .pagehead h1, .pagehead h2, .hero h1');
      var quotes = $$('.quote');
      quotes.forEach(function (q, i) { q.style.transitionDelay = (i * 90) + 'ms'; items = items.concat([q]); });

      if (!('IntersectionObserver' in window) || RM) {
        items.forEach(function (el) { el.classList.add('cine-in'); });
        return;
      }
      root.classList.add('cine-anim');
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add('cine-in');
            io.unobserve(en.target);
          }
        });
      }, { rootMargin: '0px 0px -10% 0px' });
      items.forEach(function (el) { io.observe(el); });
    } catch (e) {}
  }

  /* ======================================================================
     5) مبدّل اللغة (ع / EN)
     ====================================================================== */
  function langToggle() {
    var nav = $('.nav');
    if (!nav) return;
    var old = $('a.lang', nav);
    var href = old ? old.getAttribute('href') : (isEn ? '../index.html' : 'en/index.html');
    var box = document.createElement('div');
    box.className = 'cine-lang';
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEn ? 'Language' : 'اللغة');

    var cur = document.createElement('span');
    cur.className = 'on';
    cur.setAttribute('aria-current', 'true');
    cur.textContent = isEn ? 'EN' : 'ع';

    var alt = document.createElement('a');
    alt.href = href;
    alt.textContent = isEn ? 'ع' : 'EN';
    alt.setAttribute('lang', isEn ? 'ar' : 'en');
    alt.setAttribute('hreflang', isEn ? 'ar' : 'en');
    alt.setAttribute('aria-label', isEn ? 'التبديل للعربية' : 'Switch to English');

    box.appendChild(cur);
    box.appendChild(alt);
    if (old && old.parentNode) old.parentNode.replaceChild(box, old);
    else nav.appendChild(box);
  }


  /* الأزرار العائمة تختفي وهي فوق قسم الآراء وترجع بعده */
  function quietZone() {
    var sec = document.getElementById('reviews');
    if (!sec || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        root.classList.toggle('cine-quiet', entries[i].isIntersecting && entries[i].intersectionRatio >= 0.08);
      }
    }, { threshold: [0, 0.08, 0.25, 0.5] });
    io.observe(sec);
  }

  /* ======================================================================
     6) ستارة بين الصفحات
     ====================================================================== */
  var veil = null;
  function initVeil() {
    if (RM) return;
    veil = document.createElement('div');
    veil.className = 'cine-veil';
    veil.setAttribute('aria-hidden', 'true');
    document.body.appendChild(veil);

    if (read('ps_veil') === '1') {
      drop('ps_veil');
      veil.classList.add('in');
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          veil.classList.add('out');
          setTimeout(function () { veil.classList.remove('in', 'out'); }, 560);
        });
      });
    }
    window.addEventListener('pageshow', function (e) {
      if (e.persisted && veil) veil.classList.remove('in', 'out');
    });

    document.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target.closest ? e.target.closest('a[href]') : null;
      if (!a) return;
      if (a.target === '_blank' || a.hasAttribute('download')) return;
      var u;
      try { u = new URL(a.getAttribute('href'), location.href); } catch (err) { return; }
      if (u.origin !== location.origin) return;
      if (!/\.html?$|\/$/.test(u.pathname)) return;
      if (u.pathname === location.pathname && u.hash) return;
      if (a.getAttribute('href').charAt(0) === '#') return;
      e.preventDefault();
      store('ps_veil', '1');
      Snd.whoosh();
      veil.classList.add('in');
      setTimeout(function () { location.href = u.href; }, 330);
    }, true);
  }

  /* ======================================================================
     7) تفاصيل صغيرة: لمعة الزر، وحركة بسيطة لصورة الهيرو
     ====================================================================== */
  function magnet() {
    if (RM) return;
    try { if (!window.matchMedia('(hover:hover) and (pointer:fine)').matches) return; } catch (e) { return; }
    $$('.hero-cta .btn, .cta-actions .btn-blue').forEach(function (btn) {
      btn.addEventListener('pointermove', function (e) {
        var r = btn.getBoundingClientRect();
        var dx = (e.clientX - (r.left + r.width / 2)) / r.width;
        var dy = (e.clientY - (r.top + r.height / 2)) / r.height;
        btn.style.transform = 'translate(' + (dx * 5).toFixed(2) + 'px,' + (dy * 4 - 2).toFixed(2) + 'px)';
      });
      btn.addEventListener('pointerleave', function () { btn.style.transform = ''; });
    });
  }

  function heroLife() {
    if (RM) return;
    var media = $('.hero-media');
    if (!media) return;
    var sw = document.createElement('span');
    sw.className = 'cine-hero-sweep';
    sw.setAttribute('aria-hidden', 'true');
    media.appendChild(sw);
  }

  function heroParallax() {
    if (RM) return;
    var media = $('.hero-media');
    if (!media) return;
    var raf = false;
    function tick() {
      raf = false;
      var y = window.pageYOffset || 0;
      if (y > 900) return;
      media.style.transform = 'translate3d(0,' + (y * -0.05).toFixed(2) + 'px,0)';
    }
    window.addEventListener('scroll', function () {
      if (!raf) { raf = true; requestAnimationFrame(tick); }
    }, { passive: true });
  }

  /* ======================================================================
     8) التشغيل
     ====================================================================== */
  function boot() {
    try { langToggle(); } catch (e) {}
    try { initVeil(); } catch (e) {}
    try { magnet(); } catch (e) {}
    try { quietZone(); } catch (e) {}
    try { heroLife(); } catch (e) {}
    try { heroParallax(); } catch (e) {}

    var seen = read('ps_cine') === '1';
    if (intro && !RM && !seen) {
      if (!runIntro()) { revealPage(); }
    } else {
      if (intro && intro.parentNode) intro.parentNode.removeChild(intro);
      root.classList.remove('cine-armed');
      revealPage();
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
