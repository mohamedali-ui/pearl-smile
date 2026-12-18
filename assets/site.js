/* ===== طبقة الحركة: بتحمّل cine.css وبعدها cine.js (اختيارية تمامًا) ===== */
(function () {
  'use strict';
  try {
    var s = document.currentScript, i, all;
    if (!s || !s.src) {
      all = document.getElementsByTagName('script');
      for (i = all.length - 1; i >= 0; i--) { if (/site\.js/.test(all[i].src || '')) { s = all[i]; break; } }
    }
    var base = (s && s.src) ? s.src.replace(/site\.js[^\/]*$/, '') : 'assets/';
    if (document.getElementById('cineCss')) return;
    var done = false;
    function injectJs() {
      if (done) return;
      done = true;
      var js = document.createElement('script');
      js.src = base + 'cine.js';
      js.defer = true;
      document.head.appendChild(js);
    }
    var link = document.createElement('link');
    link.id = 'cineCss';
    link.rel = 'stylesheet';
    link.href = base + 'cine.css';
    link.onload = injectJs;
    link.onerror = injectJs;
    document.head.appendChild(link);
    setTimeout(injectJs, 1500);
  } catch (e) {}
})();

/* Pearl Smile · سلوكيات بسيطة: شريط تقدم القراءة + زر الرجوع لأعلى.
   مفيش أي اعتماد على مكتبات، ومفيش أي تعديل على محتوى الصفحة. */
(function () {
  'use strict';
  if (window.__psPremium) return;
  window.__psPremium = true;

  var bar = document.createElement('div');
  bar.className = 'ps-progress';
  bar.setAttribute('aria-hidden', 'true');
  var fill = document.createElement('span');
  bar.appendChild(fill);
  document.body.appendChild(bar);

  var top = document.createElement('button');
  top.className = 'ps-top';
  top.type = 'button';
  top.setAttribute('aria-label', 'ارجع لأول الصفحة');
  top.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5"/><path d="M6 11l6-6 6 6"/></svg>';
  top.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  document.body.appendChild(top);

  var raf = false;
  function update() {
    raf = false;
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    var pct = max > 0 ? (h.scrollTop || document.body.scrollTop) / max : 0;
    fill.style.width = Math.min(100, Math.max(0, pct * 100)) + '%';
    if ((h.scrollTop || document.body.scrollTop) > 600) top.classList.add('show');
    else top.classList.remove('show');
  }
  function onScroll() {
    if (!raf) { raf = true; window.requestAnimationFrame(update); }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();




  /* شاشة افتتاحية في الرئيسية: مرة واحدة في الزيارة، أقل من ثانية، وبتتشال بأي تفاعل */
  try {
    var sp = document.getElementById('psSplash');
    if (sp) {
      var seen = false;
      try { seen = sessionStorage.getItem('ps_splash_seen') === '1'; } catch (e) {}
      if (seen) {
        if (sp.parentNode) sp.parentNode.removeChild(sp);
      } else {
        try { sessionStorage.setItem('ps_splash_seen', '1'); } catch (e) {}
        var done = false;
        var hideSplash = function () {
          if (done) return;
          done = true;
          sp.className = 'splash out';
          setTimeout(function () { if (sp.parentNode) sp.parentNode.removeChild(sp); }, 260);
        };
        var reduce = false;
        try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
        if (reduce) { hideSplash(); }
        else {
          setTimeout(hideSplash, 620);
          sp.addEventListener('click', hideSplash);
          window.addEventListener('scroll', hideSplash, { passive: true, once: true });
          document.addEventListener('keydown', hideSplash, { once: true });
        }
      }
    }
  } catch (e) {}

  /* كل لينكات الواتساب بتقرأ الرقم من clinic-config.js */
  try {
    var waLinks = document.querySelectorAll('a[data-wa]');
    for (var w = 0; w < waLinks.length; w++) {
      var el = waLinks[w];
      var key = el.getAttribute('data-wa') || 'general';
      var txt = el.getAttribute('data-wa-msg') || el.getAttribute('data-msg') || '';
      if (window.pearlWa) el.href = window.pearlWa(key, txt || undefined);
      el.target = '_blank';
      el.rel = 'noopener';
    }
  } catch (e) {}

  /* زرار قائمة الموبايل: بيفتح ويقفل لينكات الناف بار */
  try {
    var nav = document.querySelector('.nav');
    if (nav && !nav.querySelector('.nav-toggle')) {
      var isEn = (document.documentElement.lang || '').toLowerCase().indexOf('en') === 0;
      var tgl = document.createElement('button');
      tgl.type = 'button';
      tgl.className = 'nav-toggle';
      tgl.setAttribute('aria-expanded', 'false');
      tgl.setAttribute('aria-label', isEn ? 'Menu' : 'القائمة');
      tgl.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16"/><path d="M4 12h16"/><path d="M4 17h16"/></svg><span>' + (isEn ? 'Menu' : 'القائمة') + '</span>';
      nav.insertBefore(tgl, nav.firstChild);
      if (!nav.id) nav.id = 'siteNav';
      tgl.setAttribute('aria-controls', nav.id);
      tgl.addEventListener('click', function () {
        var open = nav.classList.toggle('nav-open');
        tgl.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      nav.addEventListener('click', function (e) {
        var t = e.target;
        while (t && t !== nav && t.tagName !== 'A') t = t.parentNode;
        if (t && t.tagName === 'A') {
          nav.classList.remove('nav-open');
          tgl.setAttribute('aria-expanded', 'false');
        }
      });
    }
  } catch (e) {}

  /* aria-current على لينك الصفحة الحالية */
  try {
    var here = location.pathname.replace(/index\.html$/, '').replace(/\/$/, '');
    var navLinks = document.querySelectorAll('.nav a[href]');
    for (var i = 0; i < navLinks.length; i++) {
      var a = navLinks[i];
      if (a.className && String(a.className).indexOf('lang') > -1) continue;
      var u = new URL(a.getAttribute('href'), location.href);
      var p = u.pathname.replace(/index\.html$/, '').replace(/\/$/, '');
      if (p === here) a.setAttribute('aria-current', 'page');
    }
  } catch (e) {}
})();

/* زر الاتصال المباشر + واتساب عائم على الموبايل (نفس الرقم الموجود في الفوتر) */
(function () {
  'use strict';
  if (document.querySelector('.ps-call')) return;
  var PHONE = '+201104195812';
  var WA_NUM = (window.PEARL_NUMBERS && window.PEARL_NUMBERS.general) || '201104195812';
  var WA_MSG = window.PEARL_DEFAULT_MSG || 'أهلاً، عايز أحجز ميعاد في عيادة بيرل سمايل.';
  var WA = 'https://wa.me/' + WA_NUM + '?text=' + encodeURIComponent(WA_MSG);

  var call = document.createElement('a');
  call.className = 'ps-call';
  call.href = 'tel:' + PHONE;
  call.setAttribute('aria-label', 'اتصل بالعيادة');
  call.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 3.5h3l1.6 4-2 1.4a11 11 0 0 0 5.9 5.9l1.4-2 4 1.6v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2Z"/></svg>';
  document.body.appendChild(call);

  var wa = document.createElement('a');
  wa.className = 'ps-wa-m';
  wa.href = WA;
  wa.target = '_blank';
  wa.rel = 'noopener';
  wa.setAttribute('aria-label', 'واتساب العيادة');
  wa.innerHTML = '<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.5 14.4c-.3-.2-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.4.2-.7.1-.3-.2-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.5-.6c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5-.1-.2-.7-1.6-.9-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.2-.3-.2-.6-.4M12 22a10 10 0 0 1-5.1-1.4L3 22l1.4-3.8A10 10 0 1 1 12 22Z"/></svg>';
  document.body.appendChild(wa);
})();
