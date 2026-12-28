(() => {
  'use strict';
  // University identity colours, checked 2026-12-28 against official
  // university websites and logos. "verified" means an explicit official
  // brand/logo colour source was found. Others keep the UniBuddy fallback
  // and are labelled pending; no official colour is invented.
  const themes = {
    aiub: { primary: '#034ea1', secondary: '#f2a900', status: 'pending' },
    daffodil_international_university: { primary: '#034ea2', secondary: '#39b54a', status: 'verified' },
    uiu: { primary: '#f15a24', secondary: '#232344', status: 'pending' },
    nsu: { primary: '#002f6c', secondary: '#7fb3d5', status: 'pending' },
    brac_university: { primary: '#253494', secondary: '#999999', status: 'verified' },
    green_university: { primary: '#15803d', secondary: '#8dc63f', status: 'pending' },
    iubat: { primary: '#209144', secondary: '#e22929', status: 'pending' },
    iut: { primary: '#006b3f', secondary: '#c1272d', status: 'pending' },
    uttara_university: { primary: '#1d45b5', secondary: '#dddddd', status: 'verified' },
    asian_university: { primary: '#14532d', secondary: '#f2c200', status: 'pending' },
    east_west_university: { primary: '#0a2f6b', secondary: '#ffffff', status: 'pending' },
    aust: { primary: '#168141', secondary: '#d27528', status: 'pending' },
    iub: { primary: '#213b7a', secondary: '#e87722', status: 'pending' },
    mist: { primary: '#1a7a4c', secondary: '#f7c600', status: 'pending' }
  };
  const fallback = { primary: '#5953c8', secondary: '#0e9f8a', status: 'pending' };
  function apply(element, id) {
    if (!element) return fallback;
    const theme = themes[id] || fallback;
    element.dataset.university = id || '';
    element.dataset.colourStatus = theme.status;
    element.style.setProperty('--uni-primary', theme.primary);
    element.style.setProperty('--uni-secondary', theme.secondary);
    return theme;
  }
  function note(id) {
    const theme = themes[id] || fallback;
    const p = document.createElement('p');
    p.className = 'ub-uni-color-note';
    const swatch = document.createElement('span');
    swatch.className = 'ub-uni-swatch'; swatch.setAttribute('aria-hidden', 'true');
    p.append(swatch, document.createTextNode(theme.status === 'verified'
      ? 'University identity colours'
      : 'Identity colours pending official confirmation'));
    return p;
  }
  window.UniBuddyUniversityTheme = { themes, fallback, apply, note };
})();
