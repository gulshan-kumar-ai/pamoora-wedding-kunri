/*
 * Runs synchronously in <head> before paint (and __gateFill runs immediately after #root) so the
 * single-copy static envelope shows the guest's language and personal name at first paint, handles
 * clicks on Language / Open Invitation / Open Without Music / Quick Details immediately, and hides
 * the gate on returning visits without any flash.
 */
(function () {
  var root = document.documentElement;
  var codes = ['en', 'ur', 'sd'];
  var lang = null;
  var guest = '';

  try {
    lang = localStorage.getItem('wedding-language');
  } catch (e) {}
  if (codes.indexOf(lang) < 0) {
    lang = 'en';
    var preferred = navigator.languages || [navigator.language || 'en'];
    for (var i = 0; i < preferred.length; i += 1) {
      var code = String(preferred[i]).slice(0, 2).toLowerCase();
      if (codes.indexOf(code) >= 0) {
        lang = code;
        break;
      }
    }
  }
  function ensureRtlFonts(code) {
    if (code !== 'ur' && code !== 'sd') return;
    if (document.querySelector('link[data-rtl-fonts]')) return;
    var link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = './fonts/rtl-fonts.css';
    link.setAttribute('data-rtl-fonts', '');
    document.head.appendChild(link);
  }

  ensureRtlFonts(lang);
  root.lang = lang;
  root.dir = lang === 'en' ? 'ltr' : 'rtl';

  var params;
  try {
    params = new URLSearchParams(window.location.search);
    guest = params.get('to') || '';
  } catch (e) {}
  guest = guest.replace(/\s+/g, ' ').trim();
  if (guest.length > 64) {
    var cut = guest.slice(0, 65);
    var lastSpace = cut.lastIndexOf(' ');
    guest = (lastSpace > 0 ? cut.slice(0, lastSpace) : guest.slice(0, 64)).replace(/[,;:\s]+$/, '');
  }
  if (!guest) {
    try {
      var saved = JSON.parse(localStorage.getItem('pamoora-guest') || 'null');
      guest = saved && saved.to ? String(saved.to) : '';
    } catch (e) {
      guest = '';
    }
  }

  var forceIntro = !!(params && params.has('intro'));
  var seen = false;
  try {
    seen = localStorage.getItem('pamoora-opened:' + guest) === '1';
  } catch (e) {}

  if (seen && !forceIntro) {
    root.setAttribute('data-boot-skip', '');
    if (window.__FULL_CSS) {
      var fl = document.createElement('link');
      fl.rel = 'stylesheet';
      fl.href = window.__FULL_CSS;
      fl.setAttribute('data-full-css', '');
      document.head.appendChild(fl);
    }
  } else if (guest) {
    root.setAttribute('data-boot-guest', '');
  }

  function applyGateText(code) {
    lang = code;
    ensureRtlFonts(code);
    root.lang = code;
    root.dir = code === 'en' ? 'ltr' : 'rtl';
    var gate = document.querySelector('[data-static-gate]');
    if (!gate) return;
    var dict = window.__GATE_I18N && window.__GATE_I18N[code];
    if (dict) {
      var nodes = gate.querySelectorAll('[data-boot-t]');
      for (var j = 0; j < nodes.length; j += 1) {
        var key = nodes[j].getAttribute('data-boot-t');
        if (dict[key] != null) nodes[j].textContent = dict[key];
      }
      var group = gate.querySelector('[role="group"]');
      if (group && dict.languageLabel) group.setAttribute('aria-label', dict.languageLabel);
      var trigger = gate.querySelector('.gate-band-trigger');
      if (trigger && dict.gateOpen) trigger.setAttribute('aria-label', dict.gateOpen);
    }
    var btns = gate.querySelectorAll('[role="group"] button[lang]');
    for (var k = 0; k < btns.length; k += 1) {
      var active = btns[k].getAttribute('lang') === code;
      btns[k].setAttribute('aria-pressed', active ? 'true' : 'false');
      if (active) {
        btns[k].className = btns[k].className.replace('text-ivory/90 hover:bg-white/[0.08]', 'bg-[#FAF0DC] text-[#5C1222] shadow-sm');
      } else {
        btns[k].className = btns[k].className.replace('bg-[#FAF0DC] text-[#5C1222] shadow-sm', 'text-ivory/90 hover:bg-white/[0.08]');
      }
    }
  }

  window.__gateFill = function () {
    if (root.hasAttribute('data-boot-skip')) return;
    if (guest) {
      var gEl = document.querySelector('[data-static-gate] [data-guest-name]');
      if (gEl) gEl.textContent = guest;
      var fam = document.querySelector('[data-static-gate] [data-gate-family]');
      var gBox = document.querySelector('[data-static-gate] [data-gate-guest]');
      if (fam) fam.hidden = true;
      if (gBox) gBox.hidden = false;
    }
    if (lang !== 'en') applyGateText(lang);
  };

  document.addEventListener('click', function (event) {
    var target = event.target;
    if (window.__gateLive || !target.closest || !target.closest('[data-static-gate]')) return;
    var choice = target.closest('[role="group"] button[lang]');
    if (choice) {
      var nextLang = choice.getAttribute('lang');
      try {
        localStorage.setItem('wedding-language', nextLang);
      } catch (e) {}
      applyGateText(nextLang);
      return;
    }
    var action = target.closest('[data-gate-action]');
    if (!action && target.closest('button, a, [role="group"]')) return;
    window.__gateRequest = action ? action.getAttribute('data-gate-action') : 'open';
    root.setAttribute('data-boot-pending', '');
  });
})();
