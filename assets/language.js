(() => {
  'use strict';
  const menu = document.querySelector('.menu-btn');
  const nav = document.getElementById('navlinks');
  menu?.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', String(open));
    nav?.classList.toggle('open', open);
  });
  // Propagate published campaign vocabulary only; never free text or personal data.
  const current = new URL(location.href);
  const allowed = {
    utm_source: ['zegkiniadou', 'zeginiadou', 'colleague', 'practice', 'mailchimp', 'instagram'],
    utm_medium: ['social', 'organic_social', 'referral', 'print', 'email'],
    utm_campaign: ['safari_resources', 'safari_book', 'zegkiniadou_2026_10'],
    utm_content: ['reel', 'story', 'bio', 'book', 'checklist_el', 'checklist_en', 'waiting_room_el', 'waiting_room_en', 'colleague_el', 'colleague_en', 'practice_el', 'practice_en']
  };
  const campaign = {};
  for (const [key, values] of Object.entries(allowed)) {
    const value = (current.searchParams.get(key) || '').toLowerCase();
    if (values.includes(value)) campaign[key] = value === 'zeginiadou' ? 'zegkiniadou' : value;
  }
  const referral = (current.searchParams.get('ref') || campaign.utm_source || '').toLowerCase();
  const partner = ['zegkiniadou', 'zeginiadou'].includes(referral) ? 'zegkiniadou' : '';
  if (partner) campaign.utm_source = partner;
  const safeURL = new URL(location.origin + location.pathname);
  for (const [key, value] of Object.entries(campaign)) safeURL.searchParams.set(key, value);
  if (partner) safeURL.searchParams.set('ref', partner);
  document.querySelectorAll('a[href]').forEach(a => {
    const next = new URL(a.href, location.href);
    // Keep attribution in page navigation, not downloads or external destinations.
    if (next.origin !== location.origin || !next.pathname.endsWith('/') || a.getAttribute('href').startsWith('#')) return;
    for (const [key, value] of Object.entries(campaign)) next.searchParams.set(key, value);
    if (partner) next.searchParams.set('ref', partner);
    a.href = next.href;
  });
  let source = 'protocol_website';
  if (partner) source = 'protocol_zegkiniadou';
  else if (campaign.utm_medium === 'print') source = 'protocol_print';
  else if (campaign.utm_medium === 'email') source = 'protocol_email';
  const form = document.querySelector('form.signup');
  const sourceField = form?.querySelector('[name="SFSOURCE"]');
  if (sourceField) sourceField.value = source;
  window.safariContext = Object.freeze({
    page_language: document.documentElement.lang === 'el' ? 'el' : 'en',
    signup_route: 'protocol', referral_source: partner || source,
    page_location: safeURL.href
  });
  form?.addEventListener('submit', () => {
    try { localStorage.setItem('safari_signup_language', JSON.stringify({language: document.documentElement.lang, at: Date.now()})); } catch {}
  });
  if (location.pathname.endsWith('/checklist/thank-you/')) {
    let chosen;
    try {
      const saved = JSON.parse(localStorage.getItem('safari_signup_language'));
      if (saved && Date.now() - saved.at < 30 * 60 * 1000) chosen = saved.language;
    } catch {}
    const target = chosen === 'el' ? '/el/checklist/thank-you/' : chosen === 'en' ? '/checklist/thank-you/' : null;
    if (target && target !== location.pathname) location.replace(target + safeURL.search);
  }
})();
