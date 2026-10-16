(() => {
  'use strict';
  // Existing live GA4 stream confirmed against production page scripts on 16 October 2026.
  const measurementId = 'G-9CCLVKLGP1';
  const key = 'safari_analytics_consent_v1';
  const el = document.documentElement.lang === 'el';
  let choice;
  try { choice = localStorage.getItem(key); } catch {}
  let loaded = false;
  const context = window.safariContext || {
    page_language: el ? 'el' : 'en', signup_route: 'protocol',
    referral_source: 'protocol_website', page_location: location.origin + location.pathname
  };
  let safeReferrer = '';
  try { safeReferrer = new URL(document.referrer).origin + '/'; } catch {}
  const common = {...context, page_referrer: safeReferrer};
  const track = (name, details = {}) => {
    // Events before consent are dropped rather than replayed after consent.
    if (choice !== 'yes' || !loaded || window['ga-disable-' + measurementId]) return;
    window.gtag('event', name, {...common, ...details, transport_type: 'beacon'});
  };
  const load = () => {
    if (loaded) return;
    loaded = true;
    window['ga-disable-' + measurementId] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function() { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', measurementId, {
      ...common, send_page_view: false,
      allow_google_signals: false, allow_ad_personalization_signals: false
    });
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
    document.head.append(script);
    track('page_view');
  };
  const clearAnalyticsCookies = () => {
    document.cookie.split(';').forEach(cookie => {
      const name = cookie.trim().split('=')[0];
      if (!name.startsWith('_ga')) return;
      for (const domain of ['', location.hostname, '.safariprotocol.org']) {
        document.cookie = name + '=; Max-Age=0; path=/' + (domain ? '; domain=' + domain : '');
      }
    });
  };
  const panel = document.createElement('aside');
  panel.className = 'analytics-choice';
  panel.setAttribute('aria-label', el ? 'Προαιρετική μέτρηση επισκέψεων' : 'Optional visit measurement');
  const text = document.createElement('p');
  text.textContent = el
    ? 'Επιτρέπετε τη μέτρηση επισκέψεων και αλληλεπιδράσεων με Google Analytics; Το δωρεάν υλικό και η εγγραφή λειτουργούν και χωρίς αυτή.'
    : 'Allow measurement of visits and interactions with Google Analytics? Free resources and signup also work without it.';
  panel.append(text);
  for (const [value, label] of [['no', el ? 'Χωρίς μέτρηση' : 'Without analytics'], ['yes', el ? 'Να επιτρέπεται' : 'Allow analytics']]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click', () => {
      choice = value;
      try { localStorage.setItem(key, value); } catch {}
      panel.hidden = true;
      if (value === 'yes') {
        window['ga-disable-' + measurementId] = false;
        load();
      } else {
        window['ga-disable-' + measurementId] = true;
        clearAnalyticsCookies();
      }
    });
    panel.append(button);
  }
  document.body.append(panel);
  panel.hidden = ['yes', 'no'].includes(choice);
  if (choice === 'yes') load();
  const settings = document.createElement('button');
  settings.type = 'button';
  settings.className = 'analytics-settings';
  settings.textContent = el ? 'Ρυθμίσεις μέτρησης' : 'Analytics settings';
  settings.addEventListener('click', () => {
    panel.hidden = false;
    panel.querySelector('button').focus();
  });
  document.querySelector('footer .wrap')?.append(settings);

  const form = document.querySelector('form.signup');
  form?.addEventListener('submit', () => {
    if (form.checkValidity()) track('signup_attempt', {form_id: 'protocol_checklist'});
  });
  document.addEventListener('click', event => {
    const anchor = event.target.closest?.('a[href]');
    if (!anchor) return;
    const url = new URL(anchor.href, location.href);
    if (anchor.closest('.language-switch')) {
      const language = anchor.getAttribute('lang');
      if (['el', 'en'].includes(language) && language !== context.page_language) track('language_switch', {target_language: language});
      return;
    }
    // Only shipped resource names, fixed destinations and non-personal fields.
    const resource = url.pathname.match(/^\/downloads\/(SAFARI_(?:12_Week_Checklist|Starter_Kit|Dashboard|Colleague_Handout_A5|Practice_Handout_A5|Waiting_Room_A5)_(?:EL|EN)\.pdf)$/);
    if (url.origin === location.origin && resource) {
      track('resource_download', {resource_name: resource[1], resource_language: resource[1].endsWith('_EL.pdf') ? 'el' : 'en'});
    } else if (['www.amazon.com', 'www.amazon.de'].includes(url.hostname)) {
      track('book_outbound', {destination: 'amazon', edition_language: 'en'});
    } else if (url.hostname === 'drvsarafis.gr' && url.pathname === '/book/') {
      track('book_outbound', {destination: 'greek_book_information', edition_language: 'en'});
    } else if (url.hostname === 'apps.apple.com') {
      track('app_outbound', {destination: 'app_store'});
    } else if (url.hostname === 'play.google.com') {
      track('app_outbound', {destination: 'google_play'});
    }
  });
})();
