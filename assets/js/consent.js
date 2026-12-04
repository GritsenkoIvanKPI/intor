/*
 * Cookie consent for intor — shared by every page.
 *
 * Categories: "necessary" (always on) and "analytics" (off until the visitor agrees).
 * The site loads no analytics today. To add a tool later, include its script as
 *   <script type="text/plain" data-consent="analytics" src="..."></script>
 * and it will run only after the visitor accepts analytics.
 *
 * Other code can use:  IntorConsent.get()  IntorConsent.open()  IntorConsent.onChange(fn)
 * Any element with [data-cc-open] reopens the settings.
 */
(function () {
  var KEY = 'intor_consent';
  var VERSION = 1;
  var MAX_AGE = 365 * 24 * 60 * 60 * 1000; // ask again after 12 months
  var listeners = [];

  function read() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY));
      if (!v || v.v !== VERSION || Date.now() - v.ts > MAX_AGE) return null;
      return v;
    } catch (e) { return null; }
  }
  function write(analytics) {
    var v = { v: VERSION, necessary: true, analytics: !!analytics, ts: Date.now() };
    try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { /* storage blocked: choice lasts for this page view */ }
    state = v;
    apply();
    listeners.forEach(function (fn) { try { fn(v); } catch (e) {} });
  }
  function apply() {
    if (!state || !state.analytics) return;
    document.querySelectorAll('script[type="text/plain"][data-consent="analytics"]').forEach(function (old) {
      var s = document.createElement('script');
      for (var i = 0; i < old.attributes.length; i++) {
        var a = old.attributes[i];
        if (a.name !== 'type' && a.name !== 'data-consent') s.setAttribute(a.name, a.value);
      }
      s.text = old.text;
      old.parentNode.replaceChild(s, old);
    });
  }

  var state = read();
  var root, analyticsBox, lastFocus;

  function build() {
    root = document.createElement('section');
    root.className = 'cc';
    root.id = 'cc';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-labelledby', 'cc-title');
    root.setAttribute('aria-describedby', 'cc-text');
    var base = document.documentElement.getAttribute('data-root') || '';
    root.innerHTML =
      '<div class="cc-in">' +
        '<h2 class="cc-title" id="cc-title">Your privacy</h2>' +
        '<p class="cc-text" id="cc-text">We use essential storage to make this site work. With your consent, we would also use analytics cookies to understand how visitors use it. You can change your choice at any time. <a href="' + base + 'cookies.html">Cookie Policy</a></p>' +
        '<div class="cc-prefs" id="cc-prefs">' +
          '<div class="cc-row"><div><h3>Strictly necessary</h3><p>Remembers your cookie choice. Always on.</p></div>' +
            '<label class="cc-switch"><input type="checkbox" checked disabled aria-label="Strictly necessary, always on"><span class="cc-track"></span></label></div>' +
          '<div class="cc-row"><div><h3>Analytics</h3><p>Anonymous statistics on how the site is used.</p></div>' +
            '<label class="cc-switch"><input type="checkbox" id="cc-analytics" aria-label="Analytics cookies"><span class="cc-track"></span></label></div>' +
        '</div>' +
        '<div class="cc-actions">' +
          '<button type="button" class="cc-btn primary" data-cc="accept">Accept all</button>' +
          '<button type="button" class="cc-btn ghost" data-cc="reject">Reject</button>' +
          '<button type="button" class="cc-link" data-cc="prefs" aria-expanded="false" aria-controls="cc-prefs">Settings</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(root);
    analyticsBox = root.querySelector('#cc-analytics');

    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-cc]');
      if (!b) return;
      var act = b.getAttribute('data-cc');
      if (act === 'accept') { write(true); close(); }
      else if (act === 'reject') { write(false); close(); }
      else if (act === 'save') { write(analyticsBox.checked); close(); }
      else if (act === 'prefs') { showPrefs(); }
    });
    root.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && state) close();
    });
  }
  function showPrefs() {
    root.classList.add('show-prefs');
    analyticsBox.checked = !!(state && state.analytics);
    var accept = root.querySelector('[data-cc="accept"]');
    var reject = root.querySelector('[data-cc="reject"]');
    accept.textContent = 'Save choices';
    accept.setAttribute('data-cc', 'save');
    reject.textContent = 'Reject all';
    root.querySelector('[data-cc="prefs"]').setAttribute('aria-expanded', 'true');
    analyticsBox.focus();
  }
  function open(withPrefs) {
    if (!root) build();
    lastFocus = document.activeElement;
    root.classList.remove('show-prefs');
    var save = root.querySelector('[data-cc="save"]');
    if (save) { save.textContent = 'Accept all'; save.setAttribute('data-cc', 'accept'); }
    var rej = root.querySelector('[data-cc="reject"]');
    rej.textContent = 'Reject';
    root.querySelector('[data-cc="prefs"]').setAttribute('aria-expanded', 'false');
    requestAnimationFrame(function () { root.classList.add('is-open'); });
    if (withPrefs) showPrefs();
  }
  function close() {
    if (!root) return;
    root.classList.remove('is-open');
    if (lastFocus && lastFocus.focus && document.contains(lastFocus)) lastFocus.focus();
  }

  window.IntorConsent = {
    get: function () { return state; },
    open: function () { open(true); },
    onChange: function (fn) { listeners.push(fn); }
  };

  function init() {
    document.querySelectorAll('[data-cc-open]').forEach(function (el) {
      el.addEventListener('click', function (e) { e.preventDefault(); open(true); });
    });
    if (state) apply();
    else setTimeout(function () { open(false); }, 900);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
