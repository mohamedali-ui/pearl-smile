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

  var TOOTH_D = 'M50,0 C71,0 88,14 88,33 C88,45 83,52 80,60 C77,70 78,84 71,84 C64,84 63,69 60,61 C57,55 43,55 40,61 C37,69 36,84 29,84 C22,84 23,70 20,60 C17,52 12,45 12,33 C12,14 29,0 50,0 Z';
  var MARK_UP = '<g fill="#FFFFFF"><path d="M326 268H209V0H69V698H326Q407 698 464.0 670.0Q521 642 549.5 593.0Q578 544 578 482Q578 426 551.5 377.0Q525 328 468.5 298.0Q412 268 326 268ZM434 482Q434 584 320 584H209V381H320Q378 381 406.0 407.5Q434 434 434 482Z" transform="translate(0.00,0) scale(0.10000,-0.10000)"/><path d="M580 235H175Q180 175 217.0 141.0Q254 107 308 107Q386 107 419 174H570Q546 94 478.0 42.5Q410 -9 311 -9Q231 -9 167.5 26.5Q104 62 68.5 127.0Q33 192 33 277Q33 363 68.0 428.0Q103 493 166.0 528.0Q229 563 311 563Q390 563 452.5 529.0Q515 495 549.5 432.5Q584 370 584 289Q584 259 580 235ZM439 329Q438 383 400.0 415.5Q362 448 307 448Q255 448 219.5 416.5Q184 385 176 329Z" transform="translate(61.30,0) scale(0.10000,-0.10000)"/><path d="M286 563Q348 563 394.5 538.0Q441 513 469 475V554H610V0H469V81Q442 42 394.5 16.5Q347 -9 285 -9Q215 -9 157.5 27.0Q100 63 66.5 128.5Q33 194 33 279Q33 363 66.5 428.0Q100 493 157.5 528.0Q215 563 286 563ZM322 440Q283 440 250.0 421.0Q217 402 196.5 365.5Q176 329 176 279Q176 229 196.5 191.5Q217 154 250.5 134.0Q284 114 322 114Q361 114 395.0 133.5Q429 153 449.0 189.5Q469 226 469 277Q469 328 449.0 364.5Q429 401 395.0 420.5Q361 440 322 440Z" transform="translate(123.50,0) scale(0.10000,-0.10000)"/><path d="M379 562V415H342Q276 415 242.5 384.0Q209 353 209 276V0H69V554H209V468Q236 512 279.5 537.0Q323 562 379 562Z" transform="translate(191.80,0) scale(0.10000,-0.10000)"/><path d="M209 740V0H69V740Z" transform="translate(232.70,0) scale(0.10000,-0.10000)"/><path d="M51 201H201Q204 158 231.5 133.0Q259 108 307 108Q356 108 384.0 131.5Q412 155 412 193Q412 224 393.0 244.0Q374 264 345.5 275.5Q317 287 267 301Q199 321 156.5 340.5Q114 360 83.5 399.5Q53 439 53 505Q53 567 84.0 613.0Q115 659 171.0 683.5Q227 708 299 708Q407 708 474.5 655.5Q542 603 549 509H395Q393 545 364.5 568.5Q336 592 289 592Q248 592 223.5 571.0Q199 550 199 510Q199 482 217.5 463.5Q236 445 263.5 433.5Q291 422 341 407Q409 387 452.0 367.0Q495 347 526.0 307.0Q557 267 557 202Q557 146 528.0 98.0Q499 50 443.0 21.5Q387 -7 310 -7Q237 -7 178.5 18.0Q120 43 86.0 90.0Q52 137 51 201Z" transform="translate(285.30,0) scale(0.10000,-0.10000)"/><path d="M984 325V0H844V306Q844 371 811.0 405.5Q778 440 721 440Q664 440 630.5 405.5Q597 371 597 306V0H457V306Q457 371 424.0 405.5Q391 440 334 440Q276 440 242.5 405.5Q209 371 209 306V0H69V554H209V487Q236 522 278.5 542.0Q321 562 372 562Q437 562 488.0 534.5Q539 507 567 456Q594 504 645.5 533.0Q697 562 757 562Q859 562 921.5 499.5Q984 437 984 325Z" transform="translate(346.70,0) scale(0.10000,-0.10000)"/><path d="M215 554V0H75V554Z" transform="translate(451.50,0) scale(0.10000,-0.10000)"/><path d="M209 740V0H69V740Z" transform="translate(481.00,0) scale(0.10000,-0.10000)"/><path d="M580 235H175Q180 175 217.0 141.0Q254 107 308 107Q386 107 419 174H570Q546 94 478.0 42.5Q410 -9 311 -9Q231 -9 167.5 26.5Q104 62 68.5 127.0Q33 192 33 277Q33 363 68.0 428.0Q103 493 166.0 528.0Q229 563 311 563Q390 563 452.5 529.0Q515 495 549.5 432.5Q584 370 584 289Q584 259 580 235ZM439 329Q438 383 400.0 415.5Q362 448 307 448Q255 448 219.5 416.5Q184 385 176 329Z" transform="translate(509.30,0) scale(0.10000,-0.10000)"/></g><path d="M50,0 C71,0 88,14 88,33 C88,45 83,52 80,60 C77,70 78,84 71,84 C64,84 63,69 60,61 C57,55 43,55 40,61 C37,69 36,84 29,84 C22,84 23,70 20,60 C17,52 12,45 12,33 C12,14 29,0 50,0 Z" transform="translate(453.93,-95.10) scale(0.24150,0.25000)" fill="#FFFFFF"/><path d="M68.5,19.0 Q285.5,41.0 502.5,19.0" fill="none" stroke="#FFFFFF" stroke-width="5.0" stroke-linecap="round"/>';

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
        '<svg class="ci-tooth" viewBox="6 -8 88 100" aria-hidden="true">' +
          '<defs>' +
            '<linearGradient id="ciEn" x1="0.05" y1="0.1" x2="1" y2="0.55">' +
              '<stop offset="0" stop-color="#fffdf7"/>' +
              '<stop offset="0.2" stop-color="#fbf7ec"/>' +
              '<stop offset="0.44" stop-color="#e6f0f2"/>' +
              '<stop offset="0.62" stop-color="#c6dfea"/>' +
              '<stop offset="0.82" stop-color="#a3c6d6"/>' +
              '<stop offset="1" stop-color="#82a8bd"/>' +
            '</linearGradient>' +
            '<radialGradient id="ciSh" cx="0.3" cy="0.16" r="0.52">' +
              '<stop offset="0" stop-color="#ffffff" stop-opacity="0.9"/>' +
              '<stop offset="0.5" stop-color="#ffffff" stop-opacity="0.18"/>' +
              '<stop offset="1" stop-color="#ffffff" stop-opacity="0"/>' +
            '</radialGradient>' +
            '<linearGradient id="ciEdge" x1="0" y1="0" x2="1" y2="0.12">' +
              '<stop offset="0.34" stop-color="#1d4c60" stop-opacity="0"/>' +
              '<stop offset="0.72" stop-color="#1d4c60" stop-opacity="0.14"/>' +
              '<stop offset="1" stop-color="#16414f" stop-opacity="0.42"/>' +
            '</linearGradient>' +
            '<radialGradient id="ciWm" cx="0.93" cy="0.8" r="0.24">' +
              '<stop offset="0" stop-color="#f3cd92" stop-opacity="0.5"/>' +
              '<stop offset="0.5" stop-color="#e9c48e" stop-opacity="0.16"/>' +
              '<stop offset="1" stop-color="#e9c48e" stop-opacity="0"/>' +
            '</radialGradient>' +
            '<radialGradient id="ciNotch" cx="0.5" cy="0.74" r="0.22">' +
              '<stop offset="0" stop-color="#2f6d87" stop-opacity="0.20"/>' +
              '<stop offset="1" stop-color="#2f6d87" stop-opacity="0"/>' +
            '</radialGradient>' +
            '<linearGradient id="ciRm" x1="0.05" y1="0" x2="0.8" y2="1">' +
              '<stop offset="0" stop-color="#ffffff" stop-opacity="0.95"/>' +
              '<stop offset="0.34" stop-color="#d6f5ff" stop-opacity="0.5"/>' +
              '<stop offset="0.72" stop-color="#2f86a3" stop-opacity="0.7"/>' +
              '<stop offset="1" stop-color="#e8c48f" stop-opacity="0.85"/>' +
            '</linearGradient>' +
            '<clipPath id="ciCl"><path d="' + TOOTH_D + '"/></clipPath>' +
          '</defs>' +
          '<path d="' + TOOTH_D + '" fill="url(#ciEn)"/>' +
          '<g clip-path="url(#ciCl)">' +
            '<rect x="6" y="-8" width="88" height="100" fill="url(#ciSh)"/>' +
            '<rect x="6" y="-8" width="88" height="100" fill="url(#ciEdge)"/>' +
            '<rect x="6" y="-8" width="88" height="100" fill="url(#ciWm)"/>' +
            '<rect x="6" y="-8" width="88" height="100" fill="url(#ciNotch)"/>' +
            '<ellipse class="ci-glint" cx="36" cy="26" rx="15" ry="9" fill="#5d8ba3" opacity="0.16"/>' +
            '<ellipse class="ci-glint2" cx="31" cy="17" rx="10" ry="4" transform="rotate(-26 31 17)" fill="#ffffff" opacity="1"/>' +
          '</g>' +
          '<path d="' + TOOTH_D + '" fill="none" stroke="url(#ciRm)" stroke-width="1.15"/>' +
        '</svg>' +
      '</div>' +
      '<svg class="ci-lock" viewBox="0 -103.1 573.0 154.1" role="img" aria-label="Pearl Smile"><g fill="#ffffff">' + MARK_UP + '</g></svg>' +
      '<span class="ci-ar">بيرل سمايل</span>' +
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
