(() => {
  'use strict';
  const arrowPaths = {
    '↗': ['arrow-up-right', 'M7 17 17 7M8 7h9v9'],
    '↖': ['arrow-up-left', 'M17 17 7 7m0 9V7h9'],
    '↘': ['arrow-down-right', 'm7 7 10 10m0-9v9H8'],
    '↙': ['arrow-down-left', 'M17 7 7 17m9 0H7V8'],
    '→': ['arrow-right', 'M5 12h14m-6-6 6 6-6 6'],
    '←': ['arrow-left', 'M19 12H5m6 6-6-6 6-6'],
    '↓': ['chevron-down', 'm6 9 6 6 6-6'],
    '↑': ['chevron-up', 'm6 15 6-6 6 6'],
    '›': ['chevron-right', 'm9 18 6-6-6-6'],
    '»': ['chevron-right', 'm9 18 6-6-6-6'],
    '↵': ['enter', 'M19 15H8a4 4 0 0 1-4-4V8m0 0 4 0m-4 0 0 4']
  };
  const icon = glyph => {
    const [name, d] = arrowPaths[glyph];
    const span = document.createElement('span');
    span.className = `ui-icon ui-icon-${name}`;
    span.setAttribute('aria-hidden', 'true');
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor'); svg.setAttribute('stroke-width', '1.8');
    svg.setAttribute('stroke-linecap', 'round'); svg.setAttribute('stroke-linejoin', 'round');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path'); path.setAttribute('d', d); svg.append(path); span.append(svg);
    return span;
  };
  function replaceArrows(root) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue || !/[↗↖↘↙→←↓↑›»↵]/.test(node.nodeValue)) return NodeFilter.FILTER_REJECT;
        if (node.parentElement?.closest('svg,.ui-icon,script,style,textarea,input,select,option')) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const textNode of nodes) {
      const value = textNode.nodeValue;
      const fragment = document.createDocumentFragment();
      let from = 0;
      for (let i = 0; i < value.length; i++) {
        if (!arrowPaths[value[i]]) continue;
        if (i > from) fragment.append(document.createTextNode(value.slice(from, i)));
        fragment.append(icon(value[i])); from = i + 1;
      }
      if (from < value.length) fragment.append(document.createTextNode(value.slice(from)));
      textNode.replaceWith(fragment);
    }
  }
  let iconObserver;
  const runIcons = () => {
    replaceArrows(document.body);
    if (!iconObserver) {
      iconObserver = new MutationObserver(records => records.forEach(record => record.addedNodes.forEach(node => {
        if (node.nodeType === Node.TEXT_NODE) replaceArrows(node.parentElement || document.body);
        else if (node.nodeType === Node.ELEMENT_NODE && !node.matches('svg,.ui-icon')) replaceArrows(node);
      })));
      iconObserver.observe(document.body, { childList: true, subtree: true });
    }
  };

  let idCount = 0;
  function enhanceSelect(select) {
    if (select.dataset.ubEnhanced === 'true') return;
    select.dataset.ubEnhanced = 'true';
    const label = select.labels?.[0] || select.closest('label');
    const labelText = label ? label.childNodes[0]?.textContent?.trim() || label.textContent.trim().replace(/\s+/g, ' ') : select.getAttribute('aria-label') || 'Choose an option';
    const originalRequired = select.required;
    select.dataset.ubRequired = originalRequired ? 'true' : 'false';
    select.required = false;
    select.tabIndex = -1;
    select.setAttribute('aria-hidden', 'true');
    select.classList.add('ub-native-select');

    const wrapper = document.createElement('div'); wrapper.className = 'ub-select';
    const trigger = document.createElement('button'); trigger.type = 'button'; trigger.className = 'ub-select-trigger';
    trigger.setAttribute('role', 'combobox'); trigger.setAttribute('aria-haspopup', 'listbox'); trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-label', labelText); trigger.setAttribute('aria-required', String(originalRequired));
    const value = document.createElement('span'); value.className = 'ub-select-value';
    const chevron = icon('↓'); chevron.classList.add('ub-select-chevron'); trigger.append(value, chevron);
    const list = document.createElement('div'); list.className = 'ub-select-options'; list.id = `ub-listbox-${++idCount}`; list.setAttribute('role', 'listbox'); list.setAttribute('aria-label', labelText); list.hidden = true;
    trigger.setAttribute('aria-controls', list.id);
    select.before(wrapper); wrapper.append(select, trigger, list);

    const options = () => [...select.options].map((option, index) => ({ option, index }));
    const syncValue = () => {
      const chosen = select.options[select.selectedIndex];
      value.textContent = chosen?.textContent?.trim() || 'Choose an option';
      trigger.disabled = select.disabled;
      trigger.classList.toggle('is-placeholder', !select.value);
      trigger.setAttribute('aria-invalid', select.getAttribute('aria-invalid') || 'false');
      list.replaceChildren();
      options().forEach(({ option, index }) => {
        const item = document.createElement('div'); item.className = 'ub-select-option'; item.id = `${list.id}-option-${index}`;
        item.setAttribute('role', 'option'); item.setAttribute('aria-selected', String(index === select.selectedIndex));
        item.setAttribute('aria-disabled', String(option.disabled)); item.tabIndex = option.disabled ? -1 : 0; item.textContent = option.textContent.trim();
        item.addEventListener('pointerdown', event => event.preventDefault());
        item.addEventListener('click', event => { event.preventDefault(); event.stopPropagation(); if (option.disabled) return; select.selectedIndex = index; select.dispatchEvent(new Event('input', { bubbles: true })); select.dispatchEvent(new Event('change', { bubbles: true })); syncValue(); close(); trigger.focus({ preventScroll: true }); });
        item.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); item.click(); } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); moveFocus(event.key === 'ArrowDown' ? 1 : -1, index); } else if (event.key === 'Escape') { event.preventDefault(); close(); trigger.focus({ preventScroll: true }); } });
        list.append(item);
      });
    };
    const enabledItems = () => [...list.querySelectorAll('[role="option"]:not([aria-disabled="true"])')];
    const close = () => { list.hidden = true; trigger.setAttribute('aria-expanded', 'false'); wrapper.classList.remove('is-open'); };
    const focusItem = item => {
      if (!item) return;
      item.focus({ preventScroll: true });
      const bounds = item.getBoundingClientRect(), container = list.getBoundingClientRect();
      if (bounds.top < container.top) list.scrollTop -= container.top - bounds.top;
      else if (bounds.bottom > container.bottom) list.scrollTop += bounds.bottom - container.bottom;
    };
    const moveFocus = (delta, fromIndex = -1) => {
      const items = enabledItems(); if (!items.length) return;
      const active = Math.max(0, items.findIndex(item => item === document.activeElement));
      const target = fromIndex >= 0 ? Math.max(0, items.indexOf(list.children[fromIndex]) + delta) : (active + delta + items.length) % items.length;
      focusItem(items[Math.min(target, items.length - 1)]);
    };
    const open = () => {
      if (trigger.disabled) return;
      syncValue(); list.hidden = false; trigger.setAttribute('aria-expanded', 'true'); wrapper.classList.add('is-open');
      // Keep the menu within the viewport without moving the page. Focus must not
      // trigger browser scrolling; only the option list itself is scrollable.
      const rect = trigger.getBoundingClientRect();
      const nav = document.querySelector('.bottom-nav, .mobile-nav');
      const navRect = nav?.getBoundingClientRect();
      const visibleBottom = navRect && navRect.height && navRect.top > 0 ? Math.min(window.innerHeight, navRect.top) : window.innerHeight;
      const below = Math.max(0, visibleBottom - rect.bottom - 12);
      const above = Math.max(0, rect.top - 12);
      const showAbove = below < 320 && above > below;
      wrapper.classList.toggle('opens-above', showAbove);
      list.style.maxHeight = `${Math.max(60, Math.min(280, showAbove ? above : below))}px`;
      list.style.left = '0px';
      const listRect = list.getBoundingClientRect();
      const shift = Math.min(0, window.innerWidth - 12 - listRect.right) + Math.max(0, 12 - (listRect.left + Math.min(0, window.innerWidth - 12 - listRect.right)));
      if (shift) list.style.left = `${shift}px`;
      const selected = list.querySelector('[aria-selected="true"]:not([aria-disabled="true"])');
      focusItem(selected || enabledItems()[0]); requestAnimationFrame(()=>{const r2=trigger.getBoundingClientRect();const nb=document.querySelector('.bottom-nav, .mobile-nav')?.getBoundingClientRect();const vb=nb&&nb.height&&nb.top>0?Math.min(window.innerHeight,nb.top):window.innerHeight;const b2=Math.max(0,vb-r2.bottom-12);const a2=Math.max(0,r2.top-12);const sa=b2<320&&a2>b2;wrapper.classList.toggle('opens-above',sa);list.style.maxHeight=`${Math.max(60,Math.min(280,sa?a2:b2))}px`;});

    };
    trigger.addEventListener('click', () => list.hidden ? open() : (close(), trigger.focus()));
    trigger.addEventListener('keydown', event => {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); if (list.hidden) open(); else moveFocus(event.key === 'ArrowDown' ? 1 : -1); }
      else if (event.key === 'Escape' && !list.hidden) { event.preventDefault(); close(); }
      else if (event.key === 'Tab' && !list.hidden) close();
    });
    select.addEventListener('change', syncValue);
    select.addEventListener('input', syncValue);
    const selectObserver = new MutationObserver(syncValue);
    selectObserver.observe(select, { attributes: true, childList: true, subtree: true });
    const form = select.form;
    if (form && originalRequired) form.addEventListener('submit', event => {
      if (select.value) { trigger.removeAttribute('aria-invalid'); return; }
      event.preventDefault(); event.stopImmediatePropagation(); trigger.setAttribute('aria-invalid', 'true'); wrapper.classList.add('has-error'); trigger.focus();
      let error = wrapper.querySelector('.ub-select-error');
      if (!error) { error = document.createElement('span'); error.className = 'ub-select-error'; error.id = `${list.id}-error`; error.textContent = 'Choose an option.'; wrapper.append(error); trigger.setAttribute('aria-describedby', error.id); }
    }, true);
    syncValue();
  }


  /* Mobile chrome 2026-12-28: social-pattern icon bars in UniBuddy brand.
     Top: menu, wordmark, create, search, messages. Bottom: Home, Courses,
     Buddy, Creator, Account. Bars hide on downward scroll and return on
     upward scroll, always visible at page top. */
  const UB_SVG = {
    home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
    courses: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V2H6.5A2.5 2.5 0 0 0 4 4.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
    creator: '<rect x="2.5" y="6" width="15" height="12" rx="4"/><path d="m9 9.5 4.5 2.5L9 14.5z" fill="currentColor" stroke="none"/><path d="M19.5 2.5l.9 2.3 2.3.9-2.3.9-.9 2.3-.9-2.3-2.3-.9 2.3-.9z" fill="currentColor" stroke="none"/>',
    account: '<circle cx="10.5" cy="8" r="3.6"/><path d="M3.8 20.2c.8-3.6 3.4-5.4 6.7-5.4 2 0 3.7.7 4.9 2"/><path class="ub-account-spark" d="m18.7 3.2.8 2.1 2.1.8-2.1.8-.8 2.1-.8-2.1-2.1-.8 2.1-.8z"/>',
    create: '<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M12 8v8M8 12h8"/>',
    library: '<path d="M4 3v18M9 3v18M14 4l5 17"/><path d="M2 21h20"/>',
    community: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.2 3.4-5 6.5-5s5.7 1.8 6.5 5"/><circle cx="17.5" cy="9" r="2.5"/><path d="M16 15.2c2.6.2 4.7 1.9 5.5 4.8"/>',
    messages: '<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5c-1.5 0-3-.4-4.2-1.1L3 20l1.1-5.3A8.5 8.5 0 1 1 21 11.5z"/>',
    scholar: '<path d="m12 3.5 10 4.5-10 4.5L2 8z"/><path d="M6 10.5v4.7c0 1.8 2.7 3.3 6 3.3s6-1.5 6-3.3v-4.7"/><path d="M22 8v6"/><path d="M18.6 2.2l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" fill="currentColor" stroke="none"/>'
  };
  const ubSvg = name => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${UB_SVG[name]}</svg>`;

  function buildMobileChrome() {
    const header = document.querySelector('.site-header');
    const actions = header?.querySelector('.header-actions');
    if (!header || !actions || header.dataset.ubMobileChrome === 'true') return;
    header.dataset.ubMobileChrome = 'true';
    document.documentElement.classList.add('ub-mobile-chrome');

    // Menu button sits left of the wordmark, social-app pattern.
    const menuToggle = actions.querySelector('.menu-toggle');
    const brand = header.querySelector('.brand');
    if (menuToggle && brand) brand.before(menuToggle);
    // Founder 2026-12-28 16:14: Create lives in header section 3 on
    // desktop and mobile, after Search and before Notifications.
    if (!actions.querySelector('.ub-create-btn')) {
      const create = document.createElement('a');
      create.className = 'ub-icon-btn ub-create-btn';
      create.href = 'upload';
      create.setAttribute('aria-label', 'Create or upload');
      create.title = 'Create';
      create.innerHTML = ubSvg('create');
      const search = actions.querySelector('.header-search');
      if (search) search.after(create); else actions.prepend(create);
    }
    // Preview badge on the phone messages icon. Sample only, no real unread.
    const messages = actions.querySelector('a[href="messages"]');
    if (messages && !messages.querySelector('.ub-badge')) {
      messages.classList.add('ub-messages-btn');
      messages.setAttribute('aria-label', 'Messages (sample badge)');
      const badge = document.createElement('span');
      badge.className = 'ub-badge';
      badge.setAttribute('aria-hidden', 'true');
      badge.textContent = '3';
      messages.append(badge);
    }
    // Tag phone-only Buddy/Creator header icons so CSS can yield their space
    // to the social-pattern set; both stay reachable in the bottom bar.
    actions.querySelector('a[href="ai"]')?.classList.add('ub-top-buddy');
    actions.querySelector('a[href="earn"]')?.classList.add('ub-top-creator');
    actions.querySelector('.ub-account-btn')?.classList.add('ub-account-brand');

    // Mobile control bar = desktop header section 2 shortcuts in exact
    // desktop sequence: Home, Courses, Library, Buddy, Scholar,
    // Community, Messages, Creator. Create is in header section 3.
    const bottom = document.querySelector('.bottom-nav');
    if (bottom && bottom.dataset.ubMobileChrome !== 'true') {
      bottom.dataset.ubMobileChrome = 'true';
      const path = location.pathname.replace(/\/index\.html$/, '/').replace(/\.html$/, '');
      const isCurrent = route => route === './' ? (path === '/' || path.endsWith('/UniBuddy') || path.endsWith('/UniBuddy/')) : path.endsWith('/' + route);
      const items = [
        ['./', 'Home', ubSvg('home')],
        ['courses', 'Courses', ubSvg('courses')],
        ['library', 'Library', ubSvg('library')],
        ['ai', 'Buddy', '<span class="ub-buddy-bottom-icon" aria-hidden="true" style="background-image:url(assets/brand/buddy-icon-v8.svg);background-repeat:no-repeat;border-radius:50%;display:block"></span>'],
        ['scholar', 'Scholar', ubSvg('scholar')],
        ['community', 'Community', ubSvg('community')],
        ['messages', 'Messages', ubSvg('messages')],
        ['earn', 'Creator', ubSvg('creator')]
      ];
      bottom.replaceChildren(...items.map(([href, label, iconHtml]) => {
        const a = document.createElement('a');
        a.href = href;
        a.className = 'ub-bottom-item';
        a.setAttribute('aria-label', label);
        if (isCurrent(href)) a.setAttribute('aria-current', 'page');
        a.innerHTML = `${iconHtml}<span>${label}</span>`;
        return a;
      }));
    }
    initChromeScroll(header);
  }

  function initChromeScroll(header) {
    const phone = window.matchMedia('(max-width: 760px)');
    const rootEl = document.documentElement;
    // Deterministic mobile scroll state machine (founder 2026-12-28
    // 15:22). One explicit state, one transition per sustained
    // direction, header/control bar/floating Buddy always in sync.
    // Rules: top always shown; hide after 56px sustained downward
    // travel past y=160; show after 24px sustained upward travel from
    // the deepest point; 300ms minimum dwell between transitions,
    // with a scheduled re-check so a direction change inside the
    // dwell is never dropped when scrolling stops. Menu open or
    // keyboard/text-entry focus locks chrome shown. Touch focus on a
    // header button never locks it. Browser-chrome resize resets
    // anchors without toggling. Overscroll is clamped.
    let state = 'shown';
    let anchorY = Math.max(0, window.scrollY);
    let extremeY = anchorY;
    let lastChangeAt = 0;
    let ticking = false;
    let retryTimer = 0;
    const syncBuddy = () => {
      const fab = document.querySelector('.floating-ai');
      if (!fab) return;
      const hidden = phone.matches && state === 'shown';
      if (hidden) {
        fab.setAttribute('aria-hidden', 'true');
        fab.setAttribute('tabindex', '-1');
        if (document.activeElement === fab) fab.blur();
      } else {
        fab.removeAttribute('aria-hidden');
        fab.removeAttribute('tabindex');
      }
    };
    const setState = next => {
      if (state !== next) {
        state = next;
        rootEl.classList.toggle('ub-chrome-hidden', state === 'hidden');
        lastChangeAt = performance.now();
      }
      syncBuddy();
    };
    const clampedY = () => {
      const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      return Math.min(Math.max(0, window.scrollY), max);
    };
    const lockedShown = () => {
      if (header.querySelector('.menu-toggle')?.getAttribute('aria-expanded') === 'true') return true;
      const el = document.activeElement;
      if (!el || el === document.body) return false;
      if (/INPUT|TEXTAREA|SELECT/.test(el.tagName) || el.isContentEditable) return true;
      const inChrome = header.contains(el) || document.querySelector('.bottom-nav')?.contains(el);
      if (!inChrome) return false;
      try { return el.matches(':focus-visible'); } catch { return false; }
    };
    const scheduleRetry = wait => {
      if (retryTimer) return;
      retryTimer = window.setTimeout(() => { retryTimer = 0; update(); }, Math.max(16, wait));
    };
    function update() {
      ticking = false;
      const y = clampedY();
      if (!phone.matches || y <= 8 || lockedShown()) {
        setState('shown'); anchorY = extremeY = y; return;
      }
      const dwellLeft = 300 - (performance.now() - lastChangeAt);
      if (state === 'shown') {
        if (y < anchorY) anchorY = y;
        if (y - anchorY >= 56 && y > 160) {
          if (dwellLeft > 0) { scheduleRetry(dwellLeft); return; }
          setState('hidden'); extremeY = anchorY = y;
        }
      } else {
        if (y > extremeY) extremeY = y;
        if (extremeY - y >= 24) {
          if (dwellLeft > 0) { scheduleRetry(dwellLeft); return; }
          setState('shown'); anchorY = extremeY = y;
        }
      }
    }
    const queue = () => {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    };
    document.addEventListener('ub-buddy-visibility', syncBuddy);
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('scrollend', queue, { passive: true });
    // Browser chrome show/hide and rotation change viewport height and
    // can shift scrollY without user intent: re-anchor, never toggle.
    let lastWidth = window.innerWidth;
    const onResize = () => {
      const widthChanged = window.innerWidth !== lastWidth;
      lastWidth = window.innerWidth;
      anchorY = extremeY = clampedY();
      if (widthChanged || !phone.matches) setState('shown');
      else syncBuddy();
    };
    window.addEventListener('resize', onResize, { passive: true });
    window.visualViewport?.addEventListener('resize', onResize, { passive: true });
    phone.addEventListener?.('change', () => { anchorY = extremeY = clampedY(); setState('shown'); });
    window.addEventListener('pageshow', () => { anchorY = extremeY = clampedY(); if (clampedY() <= 8) setState('shown'); else syncBuddy(); });
    header.addEventListener('focusin', () => { if (lockedShown()) setState('shown'); });
    document.querySelector('.bottom-nav')?.addEventListener('focusin', () => { if (lockedShown()) setState('shown'); });
    syncBuddy();
  }

  function initBuddyClearance() {
    const fab = document.querySelector('.floating-ai');
    if (!fab) return;
    const phone = window.matchMedia('(max-width: 760px)');
    let ticking = false;
    // Clearance hysteresis: enter only on a real overlap (>18px both
    // axes), leave only when fully clear, and only ever toggle the class
    // on an actual state change. The class shifts Buddy at fixed size; it
    // never hides it while chrome is hidden (founder 2026-12-28 14:44).
    let clearing = false;
    const setClearing = next => {
      if (next === clearing) return;
      clearing = next;
      document.documentElement.classList.toggle('ub-buddy-clearing', clearing);
      document.dispatchEvent(new CustomEvent('ub-buddy-visibility'));
    };
    const check = () => {
      ticking = false;
      if (!phone.matches || !document.documentElement.classList.contains('ub-chrome-hidden')) { setClearing(false); return; }
      const r = fab.getBoundingClientRect();
      let maxOverlap = 0;
      for (const el of document.querySelectorAll('main p, main h1, main h2, main h3, main input, main select, main textarea, main button, main a.button, main .directory-card, main .course-card, main .ub-home-stats > div')) {
        const b = el.getBoundingClientRect();
        if (!b.width || !b.height) continue;
        const ox = Math.min(r.right,b.right)-Math.max(r.left,b.left);
        const oy = Math.min(r.bottom,b.bottom)-Math.max(r.top,b.top);
        if (ox > 0 && oy > 0) maxOverlap = Math.max(maxOverlap, Math.min(ox, oy));
      }
      if (!clearing && maxOverlap > 18) setClearing(true);
      else if (clearing && maxOverlap === 0) setClearing(false);
    };
    const queue = () => { if (!ticking) { ticking = true; requestAnimationFrame(check); } };
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    phone.addEventListener?.('change', queue);
    queue(); setTimeout(queue, 600);
  }


  function initBuddyPosition() {
    const fab = document.querySelector('.floating-ai');
    if (!fab) return;
    let ticking = false;
    const overlaps = (a,b) => Math.min(a.right,b.right)-Math.max(a.left,b.left) > 2 && Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top) > 2;
    const place = () => {
      ticking = false;
      fab.style.setProperty('--ub-fab-dx','0px');fab.style.setProperty('--ub-fab-dy','0px');
      const base = fab.getBoundingClientRect();
      if (!base.width) return;
      const legal = document.querySelector('.footer-bottom');
      const legalTop = legal ? legal.getBoundingClientRect().top : window.innerHeight;
      const maxBottom = Math.min(window.innerHeight - 8, legalTop - 8);
      let dy = Math.min(0, maxBottom - base.bottom);
      const blockers = [...document.querySelectorAll('a,button,input,select,textarea,[role="button"]')]
        .filter(el => el !== fab && !el.closest('.site-header,.bottom-nav,.mobile-menu'))
        .map(el => el.getBoundingClientRect())
        .filter(r => r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < window.innerHeight && r.right > 0 && r.left < window.innerWidth);
      let chosen = null;
      const candidates = [];
      for (let up = 0; up <= 640; up += 12) {
        for (let left = 0; left <= Math.max(0, base.left - 8); left += 12) {
          candidates.push({dx:-left,dy:dy-up,cost:up*1.4+left});
        }
      }
      candidates.sort((a,b) => a.cost-b.cost);
      for (const cand of candidates) {
        const rect = {left:base.left+cand.dx,right:base.right+cand.dx,top:base.top+cand.dy,bottom:base.bottom+cand.dy};
        if (rect.left < 8 || rect.top < 72 || rect.bottom > maxBottom) continue;
        if (!blockers.some(b => overlaps(rect,b))) { chosen = cand; break; }
      }
      if (!chosen) chosen = {dx:0,dy:Math.max(dy - 640, 72 - base.top)};
      fab.style.setProperty('--ub-fab-dx',chosen.dx+'px');fab.style.setProperty('--ub-fab-dy',chosen.dy+'px');
      fab.dataset.ubClamped = String(chosen.dy < 0 || chosen.dx < 0);
    };
    const queue = () => { if (!ticking) { ticking = true; requestAnimationFrame(place); } };
    window.addEventListener('scroll', queue, {passive:true});
    window.addEventListener('resize', queue, {passive:true});
    window.visualViewport?.addEventListener('resize', queue, {passive:true});
    document.addEventListener('ub-buddy-visibility', queue);
    queue(); setTimeout(queue, 350); setTimeout(queue, 1000);
  }

  function init() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.querySelectorAll('img.ub-buddy-tab-icon,img.buddy-card-mark,img.ub-buddy-hero-mark').forEach(img => {
        img.src = img.src.replace('buddy-icon-v8.svg', 'buddy-icon-v7.svg');
      });
    }
    buildMobileChrome();
    initBuddyPosition();
    // Floating Buddy position stays fixed during scrolling (founder
    // 2026-12-28 15:54 shake fix): no clearance shift is applied.
    runIcons();
    document.querySelectorAll('select').forEach(enhanceSelect);
    document.addEventListener('click', event => document.querySelectorAll('.ub-select.is-open').forEach(wrapper => {
      if (!wrapper.contains(event.target)) { wrapper.classList.remove('is-open'); const list = wrapper.querySelector('[role="listbox"]'); const trigger = wrapper.querySelector('[role="combobox"]'); if (list) list.hidden = true; if (trigger) trigger.setAttribute('aria-expanded', 'false'); }
    }));
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      const wrapper = document.querySelector('.ub-select.is-open');
      if (wrapper) { wrapper.querySelector('.ub-select-trigger')?.focus({ preventScroll: true }); wrapper.classList.remove('is-open'); wrapper.querySelector('[role="listbox"]').hidden = true; wrapper.querySelector('[role="combobox"]').setAttribute('aria-expanded', 'false'); }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true }); else init();
})();
