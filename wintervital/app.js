/* WinterVital 360™ — демонстрационна логика на фунията.
   ТЕСТОВ РЕЖИМ: няма реални плащания, няма изпращане на данни, няма съхранение на лични данни.
   Състоянието на поръчката се пази само в sessionStorage на браузъра (без име/имейл). */
(function () {
  'use strict';

  var PRODUCTS = {
    main:     { name: 'WinterVital 360™ — 30-дневна дигитална програма + 4 бонуса', price: 49.90 },
    bump:     { name: 'Семеен зимен планер', price: 9.90 },
    upsell:   { name: 'WinterVital 360 Plus™ — 60-дневна поддържаща програма', price: 29.90 },
    downsell: { name: 'WinterVital 360 Essential™ — 30-дневен план за затвърждаване', price: 14.90 }
  };
  var ORDER_KEY = 'wv360_order';
  var LOG_KEY = 'wv360_log';

  // ---------- helpers ----------
  function eur(n) { return n.toFixed(2).replace('.', ',') + ' €'; }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function read(key, fallback) {
    try { var v = sessionStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch (e) { return fallback; }
  }
  function write(key, val) { try { sessionStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* private mode */ } }
  function getOrder() { return read(ORDER_KEY, null); }
  function saveOrder(o) { write(ORDER_KEY, o); }
  function go(url) { window.location.href = url; }

  // Демонстрационен лог на автоматизациите (симулира CRM/имейл тригери)
  function logEvent(event, detail) {
    var log = read(LOG_KEY, []);
    log.push({ t: new Date().toLocaleTimeString('bg-BG', { hour: '2-digit', minute: '2-digit', second: '2-digit' }), event: event, detail: detail || '' });
    write(LOG_KEY, log);
  }

  function orderLines(o) {
    var lines = [];
    if (!o) return lines;
    if (o.main) lines.push(PRODUCTS.main);
    if (o.bump) lines.push(PRODUCTS.bump);
    if (o.upsell === 'accepted') lines.push(PRODUCTS.upsell);
    else if (o.downsell === 'accepted') lines.push(PRODUCTS.downsell); // никога и двете
    return lines;
  }
  function total(lines) { return lines.reduce(function (s, l) { return s + l.price; }, 0); }

  function renderSummary(listEl, totalEl, lines) {
    if (!listEl) return;
    listEl.innerHTML = '';
    lines.forEach(function (l) {
      var li = document.createElement('li');
      var a = document.createElement('span'); a.textContent = l.name;
      var b = document.createElement('span'); b.textContent = eur(l.price);
      li.appendChild(a); li.appendChild(b); listEl.appendChild(li);
    });
    if (totalEl) totalEl.textContent = eur(total(lines));
  }

  function renderLog(el) {
    if (!el) return;
    var log = read(LOG_KEY, []);
    el.innerHTML = '';
    if (!log.length) { el.innerHTML = '<li class="empty">Все още няма събития. Премини през фунията, за да ги видиш.</li>'; return; }
    log.forEach(function (e) {
      var li = document.createElement('li');
      var t = document.createElement('time'); t.textContent = e.t;
      li.appendChild(t);
      li.appendChild(document.createTextNode(e.event + (e.detail ? ' — ' + e.detail : '')));
      el.appendChild(li);
    });
  }

  // ---------- form validation ----------
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  function validateField(input) {
    var wrap = input.closest('.field, .check');
    var ok;
    if (input.type === 'checkbox') ok = !input.required || input.checked;
    else if (input.type === 'email') ok = EMAIL_RE.test(input.value.trim());
    else ok = !input.required || input.value.trim().length >= 2;
    if (wrap) wrap.classList.toggle('invalid', !ok);
    input.setAttribute('aria-invalid', ok ? 'false' : 'true');
    return ok;
  }
  function validateForm(form) {
    var inputs = $all('input[required]', form);
    var firstBad = null;
    inputs.forEach(function (i) { if (!validateField(i) && !firstBad) firstBad = i; });
    if (firstBad) firstBad.focus();
    return !firstBad;
  }
  function liveValidate(form) {
    $all('input[required]', form).forEach(function (i) {
      i.addEventListener(i.type === 'checkbox' ? 'change' : 'blur', function () { validateField(i); });
    });
  }

  // ---------- pages ----------
  var pages = {
    landing: function () {
      // Нова сесия от landing стартира чиста демо поръчка при клик на CTA
      $all('[data-cta="checkout"]').forEach(function (a) {
        a.addEventListener('click', function () { logEvent('CTA клик', a.getAttribute('data-cta-id') || 'landing'); });
      });
    },

    checkout: function () {
      var form = $('#checkout-form');
      var bump = $('#bump');
      var listEl = $('#summary-list');
      var totalEl = $('#summary-total');
      var o = getOrder();
      if (!o || o.status === 'paid') o = { main: true, bump: false, upsell: null, downsell: null, status: 'checkout' };
      bump.checked = !!o.bump; // по подразбиране НЕ е маркиран
      function refresh() { o.bump = bump.checked; renderSummary(listEl, totalEl, orderLines(o)); $('#inline-total').textContent = eur(total(orderLines(o))); }
      bump.addEventListener('change', function () {
        refresh();
        logEvent(bump.checked ? 'Order Bump добавен' : 'Order Bump премахнат', PRODUCTS.bump.name);
      });
      refresh();
      liveValidate(form);
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!validateForm(form)) return;
        var btn = $('button[type=submit]', form);
        btn.disabled = true; btn.textContent = 'Обработка на тестово плащане…';
        o.status = 'paid';
        o.orderId = 'WV-DEMO-' + Date.now().toString().slice(-6);
        o.marketing = $('#marketing').checked;
        saveOrder(o);
        logEvent('Тестово плащане успешно', o.orderId + ' · ' + eur(total(orderLines(o))));
        logEvent('Таг: Купувач WinterVital 360', o.bump ? '+ Семеен зимен планер' : 'без bump');
        logEvent('Имейл (симулация): Потвърждение на поръчката', 'в опашка');
        // Личните данни от формата НЕ се записват никъде.
        setTimeout(function () { go('upsell.html'); }, 700);
      });
    },

    upsell: function () {
      var o = getOrder();
      if (!o || o.status !== 'paid') return go('checkout.html');
      if (o.upsell === 'accepted' || o.downsell) return go('thank-you.html');
      $('#accept').addEventListener('click', function () {
        o.upsell = 'accepted'; o.downsell = null; saveOrder(o);
        logEvent('Upsell приет', PRODUCTS.upsell.name + ' · ' + eur(PRODUCTS.upsell.price));
        go('thank-you.html'); // при приемане Downsell се прескача
      });
      $('#decline').addEventListener('click', function () {
        o.upsell = 'declined'; saveOrder(o);
        logEvent('Upsell отказан', 'пренасочване към Downsell');
        go('downsell.html');
      });
    },

    downsell: function () {
      var o = getOrder();
      if (!o || o.status !== 'paid') return go('checkout.html');
      if (o.upsell !== 'declined') return go(o.upsell === 'accepted' ? 'thank-you.html' : 'upsell.html');
      if (o.downsell) return go('thank-you.html');
      $('#accept').addEventListener('click', function () {
        o.downsell = 'accepted'; saveOrder(o);
        logEvent('Downsell приет', PRODUCTS.downsell.name + ' · ' + eur(PRODUCTS.downsell.price));
        go('thank-you.html');
      });
      $('#decline').addEventListener('click', function () {
        o.downsell = 'declined'; saveOrder(o);
        logEvent('Downsell отказан', '');
        go('thank-you.html');
      });
    },

    thankyou: function () {
      var o = getOrder();
      if (!o || o.status !== 'paid') { $('#ty-content').hidden = true; $('#ty-empty').hidden = false; return; }
      if (!o.finalLogged) {
        o.finalLogged = true; saveOrder(o);
        logEvent('Поръчка финализирана', o.orderId + ' · общо ' + eur(total(orderLines(o))));
        logEvent('Автоматизация (симулация): серия „Седмични напомняния“', 'старт след активиране');
        logEvent('Автоматизация (симулация): Club оферта', 'насрочена след края на закупените програми');
      }
      $('#order-id').textContent = o.orderId;
      renderSummary($('#summary-list'), $('#summary-total'), orderLines(o));
      renderLog($('#automation-log'));
      $('#restart').addEventListener('click', function () {
        sessionStorage.removeItem(ORDER_KEY); sessionStorage.removeItem(LOG_KEY);
        go('index.html');
      });
    },

    lead: function () {
      var form = $('#lead-form');
      liveValidate(form);
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!validateForm(form)) return;
        var consent = $('#lm-marketing').checked;
        logEvent('Lead magnet заявка', '„7 грешки в зимната грижа за здравето“');
        logEvent('Имейл Lead 0 (симулация)', '„Твоят зимен наръчник е тук“');
        if (consent) logEvent('Имейл серия (симулация)', 'Ден 1, Ден 3, Ден 5 насрочени');
        else logEvent('Без маркетингово съгласие', 'серията НЕ се стартира');
        $('#lm-form-wrap').hidden = true;
        var ok = $('#lm-confirm');
        ok.hidden = false;
        $('#lm-series').hidden = !consent;
        $('#lm-no-series').hidden = consent;
        ok.focus();
        form.reset(); // не пазим имейла
      });
    },

    project: function () {
      renderLog($('#automation-log'));
      var clear = $('#clear-log');
      if (clear) clear.addEventListener('click', function () { sessionStorage.removeItem(LOG_KEY); renderLog($('#automation-log')); });
      var club = $('#club-form');
      if (club) {
        club.addEventListener('submit', function (e) {
          e.preventDefault();
          if (!validateForm(club)) return;
          logEvent('Club (симулация)', 'съгласие за автоматично подновяване получено — реален абонамент НЕ е активиран');
          $('#club-ok').hidden = false;
          renderLog($('#automation-log'));
        });
      }
    }
  };

  // ---------- reveal on scroll ----------
  function reveal() {
    var els = $all('.reveal');
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    els.forEach(function (e) { io.observe(e); });
  }

  function init() {
    var holder = document.querySelector('[data-page]'); // body или обвивка в ConvertBuilder
    var page = holder ? holder.getAttribute('data-page') : '';
    if (pages[page]) pages[page]();
    reveal();
    var y = $('#year'); if (y) y.textContent = new Date().getFullYear();
  }
  // В ConvertBuilder скриптът може да се зареди след DOMContentLoaded
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

  window.WV360 = { eur: eur, PRODUCTS: PRODUCTS }; // за отстраняване на грешки в демото
})();
