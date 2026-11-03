/*
 * GDPR-kompatibilis süti-hozzájárulás.
 * - Alapból semmilyen külső szolgáltatás (Google Analytics, Google Maps) nem töltődik be.
 * - Csak az "Elfogadom" gomb (vagy a térkép-helyőrző gombja) után kerülnek be a DOM-ba.
 * - A döntés localStorage-ban (ennek hiányában süti-ben) tárolódik, és bármikor módosítható.
 */
(function () {
  'use strict';

  var CONFIG = {
    // Cseréld a saját GA4 mérési azonosítóra (pl. G-AB12CD34EF). A helyőrző értéknél a GA nem töltődik be.
    gaId: 'G-XXXXXXXXXX',
    storageKey: 'gms_cookie_consent',
    version: 1,
    maxAgeDays: 365,
    privacyUrl: 'adatkezelesi-tajekoztato.html'
  };

  var banner = null;
  var settingsBtn = null;
  var gaLoaded = false;

  /* ---------- Tárolás ---------- */
  function readCookie(name) {
    var m = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
    return m ? decodeURIComponent(m[1]) : null;
  }

  function writeCookie(name, value, days) {
    var d = new Date();
    d.setTime(d.getTime() + days * 864e5);
    document.cookie = name + '=' + encodeURIComponent(value) + '; expires=' + d.toUTCString() + '; path=/; SameSite=Lax';
  }

  function storeRead() {
    var raw = null;
    try { raw = window.localStorage.getItem(CONFIG.storageKey); } catch (e) { /* tiltott tárhely */ }
    if (raw === null) raw = readCookie(CONFIG.storageKey);
    return raw;
  }

  function storeWrite(value) {
    try {
      window.localStorage.setItem(CONFIG.storageKey, value);
    } catch (e) {
      writeCookie(CONFIG.storageKey, value, CONFIG.maxAgeDays);
    }
  }

  function getConsent() {
    var raw = storeRead();
    if (!raw) return null;
    try {
      var c = JSON.parse(raw);
      var expired = !c.ts || Date.now() - c.ts > CONFIG.maxAgeDays * 864e5;
      if (c.v !== CONFIG.version || expired) return null;
      return { analytics: !!c.analytics, maps: !!c.maps };
    } catch (e) {
      return null;
    }
  }

  function saveConsent(analytics, maps) {
    var consent = { v: CONFIG.version, ts: Date.now(), analytics: !!analytics, maps: !!maps };
    storeWrite(JSON.stringify(consent));
    return consent;
  }

  /* ---------- Google Analytics ---------- */
  function gaConfigured() {
    return /^G-[A-Z0-9]{4,}$/i.test(CONFIG.gaId) && !/^G-X+$/i.test(CONFIG.gaId);
  }

  function loadAnalytics() {
    if (gaLoaded) {
      window['ga-disable-' + CONFIG.gaId] = false;
      return;
    }
    if (!gaConfigured()) return;
    gaLoaded = true;
    window['ga-disable-' + CONFIG.gaId] = false;
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(CONFIG.gaId);
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', CONFIG.gaId, { anonymize_ip: true });
  }

  function expireCookie(name) {
    var host = location.hostname;
    var parts = host.split('.');
    var domains = [host];
    if (parts.length > 1) domains.push('.' + parts.slice(-2).join('.'));
    domains.forEach(function (d) {
      document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=' + d;
    });
    document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
  }

  function unloadAnalytics() {
    // Visszavonáskor a további mérést letiltjuk, a már beállított GA sütiket töröljük.
    window['ga-disable-' + CONFIG.gaId] = true;
    document.cookie.split('; ').forEach(function (c) {
      var name = c.split('=')[0];
      if (name === '_ga' || name.indexOf('_ga_') === 0 || name === '_gid' || name === '_gat') expireCookie(name);
    });
  }

  /* ---------- Google Maps (és egyéb beágyazások) ---------- */
  function embeds() {
    return document.querySelectorAll('.consent-embed[data-consent-category="maps"]');
  }

  function activateMaps() {
    Array.prototype.forEach.call(embeds(), function (box) {
      var frame = box.querySelector('iframe[data-src]');
      if (!frame) return;
      if (!frame.getAttribute('src')) frame.setAttribute('src', frame.getAttribute('data-src'));
      frame.hidden = false;
      box.classList.add('is-active');
    });
  }

  function deactivateMaps() {
    Array.prototype.forEach.call(embeds(), function (box) {
      var frame = box.querySelector('iframe[data-src]');
      if (!frame) return;
      frame.removeAttribute('src');
      frame.hidden = true;
      box.classList.remove('is-active');
    });
  }

  function applyConsent(consent) {
    if (consent && consent.analytics) loadAnalytics(); else if (gaLoaded) unloadAnalytics();
    if (consent && consent.maps) activateMaps(); else deactivateMaps();
  }

  /* ---------- Felület ---------- */
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  function buildBanner() {
    banner = el('div', 'cc-banner');
    banner.id = 'cc-banner';
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-label', 'Süti beállítások');
    banner.hidden = true;

    var inner = el('div', 'cc-inner');
    var text = el('div', 'cc-text');
    text.appendChild(el('p', 'cc-title', 'Az oldal sütiket használ'));

    var p = el('p', 'cc-desc');
    p.appendChild(document.createTextNode(
      'A működéshez szükséges sütik mindig aktívak. Az „Elfogadom” gombbal hozzájárul a statisztikai célú ' +
      'Google Analytics használatához és a Google Térkép megjelenítéséhez is. A döntést bármikor módosíthatja. '
    ));
    var link = el('a', 'cc-link', 'Adatkezelési tájékoztató');
    link.href = CONFIG.privacyUrl;
    p.appendChild(link);
    text.appendChild(p);

    var actions = el('div', 'cc-actions');
    var reject = el('button', 'cc-btn cc-btn--reject', 'Csak a szükségesek');
    reject.type = 'button';
    var accept = el('button', 'cc-btn cc-btn--accept', 'Elfogadom');
    accept.type = 'button';
    actions.appendChild(reject);
    actions.appendChild(accept);

    inner.appendChild(text);
    inner.appendChild(actions);
    banner.appendChild(inner);
    document.body.appendChild(banner);

    accept.addEventListener('click', function () { decide(true, true); });
    reject.addEventListener('click', function () { decide(false, false); });
  }

  function buildSettingsButton() {
    settingsBtn = el('button', 'cc-settings');
    settingsBtn.type = 'button';
    settingsBtn.setAttribute('aria-label', 'Süti beállítások módosítása');
    settingsBtn.setAttribute('title', 'Süti beállítások');
    settingsBtn.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3a9 9 0 1 0 9 9 4 4 0 0 1-4-4 4 4 0 0 1-5-5z"/>' +
      '<circle cx="9" cy="10" r="1"/><circle cx="14" cy="15" r="1"/><circle cx="8" cy="15" r="1"/></svg>';
    settingsBtn.hidden = true;
    settingsBtn.addEventListener('click', function () { showBanner(true); });
    document.body.appendChild(settingsBtn);
  }

  function showBanner(focus) {
    banner.hidden = false;
    settingsBtn.hidden = true;
    // rövid késleltetéssel, hogy a belépő animáció lefusson (háttérben lévő fülön is megbízható)
    window.setTimeout(function () { banner.classList.add('is-visible'); }, 30);
    if (focus) {
      var first = banner.querySelector('.cc-btn');
      if (first) first.focus();
    }
  }

  function hideBanner() {
    banner.classList.remove('is-visible');
    banner.hidden = true;
    settingsBtn.hidden = false;
  }

  function decide(analytics, maps) {
    var consent = saveConsent(analytics, maps);
    applyConsent(consent);
    hideBanner();
  }

  /* ---------- Indítás ---------- */
  function init() {
    buildBanner();
    buildSettingsButton();

    var consent = getConsent();
    if (consent) {
      applyConsent(consent);
      settingsBtn.hidden = false;
    } else {
      deactivateMaps();
      showBanner(false);
    }

    // Térkép-helyőrző gombja és egyéb "süti beállítások" hivatkozások
    document.addEventListener('click', function (e) {
      var mapBtn = e.target.closest('[data-consent-accept="maps"]');
      if (mapBtn) {
        var current = getConsent();
        decide(current ? current.analytics : false, true);
        return;
      }
      var open = e.target.closest('[data-cookie-settings]');
      if (open) {
        e.preventDefault();
        showBanner(true);
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
