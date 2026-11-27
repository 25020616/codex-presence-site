'use strict';
(() => {
  const isVietnamese = document.documentElement.lang === 'vi';
  const strings = isVietnamese ? {
    openNavigation: 'Mở điều hướng',
    closeNavigation: 'Đóng điều hướng',
    copySuccess: 'Đã sao chép SHA-256',
    copyFailure: 'Chưa thể sao chép. Bạn có thể chọn mã SHA-256 trên trang để sao chép trực tiếp.'
  } : {
    openNavigation: 'Open navigation',
    closeNavigation: 'Close navigation',
    copySuccess: 'SHA-256 copied',
    copyFailure: 'Could not copy the checksum. Select the SHA-256 value on this page to copy it manually.'
  };
  const requestedLanguage = new URLSearchParams(location.search).get('lang');
  if ((requestedLanguage === 'vi' && !isVietnamese) || (requestedLanguage === 'en' && isVietnamese)) {
    const next = new URL(requestedLanguage === 'vi' ? 'vi.html' : './', location.href);
    next.search = location.search;
    next.searchParams.delete('lang');
    next.hash = location.hash;
    location.replace(next);
    return;
  }

  const body = document.body;
  const sidebar = document.querySelector('#navigation');
  const workspace = document.querySelector('.workspace');
  const opener = document.querySelector('.open-menu');
  const closer = document.querySelector('.close-menu');
  const shade = document.querySelector('.drawer-shade');
  const mobile = matchMedia('(max-width: 760px)');
  const dialog = document.querySelector('.image-dialog');
  const zoom = document.querySelector('.zoom-trigger');
  const toast = document.querySelector('.toast');
  const navLinks = [...document.querySelectorAll('.main-nav a')];
  const sections = [...document.querySelectorAll('main > .section')];
  const languageLinks = [...document.querySelectorAll('.language-link')];
  let toastTimer;
  let copyTimer;

  function setMenu(open, returnFocus = false) {
    open = mobile.matches && open;
    body.dataset.menuOpen = String(open);
    sidebar.inert = mobile.matches && !open;
    workspace.inert = open;
    shade.hidden = !open;
    opener.setAttribute('aria-expanded', String(open));
    opener.setAttribute('aria-label', open ? strings.closeNavigation : strings.openNavigation);
    if (open) closer.focus();
    else if (returnFocus) opener.focus();
  }
  body.classList.add('js-ready');
  setMenu(false);
  opener.addEventListener('click', () => setMenu(body.dataset.menuOpen !== 'true'));
  closer.addEventListener('click', () => setMenu(false, true));
  shade.addEventListener('click', () => setMenu(false, true));
  sidebar.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    if (mobile.matches) setMenu(false);
  }));
  mobile.addEventListener('change', () => {
    const wasInSidebar = sidebar.contains(document.activeElement);
    setMenu(false, mobile.matches && wasInSidebar);
  });
  document.addEventListener('keydown', event => {
    if (!mobile.matches || body.dataset.menuOpen !== 'true') return;
    if (event.key === 'Escape') {
      event.preventDefault();
      setMenu(false, true);
    } else if (event.key === 'Tab') {
      const items = [...sidebar.querySelectorAll('a, button')];
      const first = items[0];
      const last = items.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault(); last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault(); first.focus();
      }
    }
  });

  function markSection(id) {
    navLinks.forEach(link => {
      if (link.hash === '#' + id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  function updateLanguageLinks() {
    const hash = sections.some(section => '#' + section.id === location.hash) ? location.hash : '';
    languageLinks.forEach(link => { link.hash = hash; });
  }
  const visibleSections = new Map();
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => visibleSections.set(entry.target.id, entry.isIntersecting));
    const current = sections.findLast(section => visibleSections.get(section.id));
    if (current) markSection(current.id);
  }, {rootMargin: '-15% 0px -55% 0px', threshold: 0});
  sections.forEach(section => observer.observe(section));
  addEventListener('hashchange', () => {
    const id = location.hash.slice(1);
    if (sections.some(section => section.id === id)) markSection(id);
    updateLanguageLinks();
  });
  if (location.hash) markSection(location.hash.slice(1));
  updateLanguageLinks();

  function showMessage(text) {
    clearTimeout(toastTimer);
    toast.textContent = text;
    toast.classList.add('visible');
    toastTimer = setTimeout(() => toast.classList.remove('visible'), 3200);
  }
  const copyButton = document.querySelector('.copy-checksum');
  copyButton.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(document.querySelector('.checksum').textContent.trim());
      showMessage(strings.copySuccess);
      clearTimeout(copyTimer);
      copyButton.querySelector('use').setAttribute('href', '#i-check');
      copyTimer = setTimeout(() => copyButton.querySelector('use').setAttribute('href', '#i-copy'), 2300);
    } catch {
      showMessage(strings.copyFailure);
    }
  });

  zoom.addEventListener('click', () => dialog.showModal());
  document.querySelector('.close-image').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => zoom.focus({preventScroll: true}));
  document.querySelector('#year').textContent = new Date().getFullYear();
})();
